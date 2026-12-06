import {
	type HostCapabilities,
	type ControlId,
	type SurfaceContext,
	type SurfaceControlEvent,
	type SurfaceDrawProps,
	type SurfaceId,
	type SurfaceInstance,
	type SurfacePincodeMap,
	type SurfacePincodeMapPageEntry,
	type SurfaceRegisterProps,
	type SurfaceSchemaBitmapConfig,
	type SurfaceSchemaControlDefinition,
	type SurfaceSchemaControlStylePreset,
	type ModuleLogger,
	createModuleLogger,
	SurfaceFirmwareUpdateInfo,
	SurfaceFirmwareUpdateCache,
	type JsonValue,
	type JsonObject,
} from '@companion-surface/base'
import { DrawingState } from './internal/drawingState.js'
import { SurfaceHostContext } from './context.js'
import { getPixelFormat, getPixelFormatLength, BANNED_PROPS } from './util.js'
import { SurfaceCardGeneratorProxy } from './internal/cardGenerator.js'
import isEqual from 'fast-deep-equal'
import { SurfaceRotation } from './types.js'

const PINCODE_DRAW_STATE = 'locked-pending-draw'

/**
 * A wrapper around a surface to handle pincode locking and other common tasks
 */
export class SurfaceProxy {
	readonly #logger: ModuleLogger
	readonly #host: SurfaceHostContext
	readonly #context: SurfaceProxyContext
	readonly #surface: SurfaceInstance
	readonly #registerProps: SurfaceRegisterProps

	readonly #drawQueue: DrawingState
	#controlEventsConnectionId: string | undefined
	#isReady = false

	#pincodeCharacterCount = 0
	#pincodeRotation: SurfaceRotation = 0

	get surfaceId(): SurfaceId {
		return this.#surface.surfaceId
	}
	get productName(): string {
		return this.#surface.productName
	}

	get registerProps(): SurfaceRegisterProps {
		return this.#registerProps
	}
	get controlEventsConnectionId(): string | undefined {
		return this.#controlEventsConnectionId
	}

	constructor(
		host: SurfaceHostContext,
		context: SurfaceProxyContext,
		surface: SurfaceInstance,
		registerProps: SurfaceRegisterProps,
		controlEventsConnectionId: string | undefined,
	) {
		this.#logger = createModuleLogger(`SurfaceProxy/${surface.surfaceId}`)
		this.#host = host
		this.#context = context
		this.#surface = surface
		this.#registerProps = registerProps
		this.#controlEventsConnectionId = controlEventsConnectionId

		this.#drawQueue = new DrawingState(this.surfaceId, 'preinit')

		// Setup the cyclical reference :(
		context.storeSurface(this, registerProps.pincodeMap)
	}

	async close(): Promise<void> {
		this.#controlEventsConnectionId = undefined
		this.#isReady = false
		this.#drawQueue.abortQueued('closed')

		return this.#surface.close()
	}

	async init(displayHost: string, status: string): Promise<void> {
		// Ensure it doesn't get stuck as locked
		this.#context.setLocked(false)

		this.#logger.debug('Initialising')

		await this.#surface.init()

		this.showStatus(displayHost, status)
	}

	async updateConfig(config: JsonObject): Promise<void> {
		if (this.#surface.updateConfig) {
			await this.#surface.updateConfig(config)
		} else {
			this.#logger.warn(`updateConfig not supported`)
		}
	}

	async readySurface(config: JsonObject): Promise<void> {
		this.#isReady = false
		this.#drawQueue.abortQueued('reinit')

		if (this.#surface.updateConfig) {
			await this.#surface.updateConfig(config)
		}

		await this.#surface.ready()
		this.#isReady = true

		// The reinit discarded any pincode page drawn while waiting for the config, so draw it again
		if (this.#context.isLocked) this.#redrawPincodePage()
	}

	/**
	 * Pass an event for one control to the surface, for the matching open connection.
	 *
	 * This deliberately bypasses the draw queue, and resolves once the surface has taken
	 * the event or it was dropped. Events while the surface is initialising, reinitialising
	 * or locked, and events for unknown controls, are dropped and never replayed.
	 */
	async controlEvent(connectionId: string, controlId: ControlId, event: SurfaceControlEvent): Promise<void> {
		if (
			this.#controlEventsConnectionId !== connectionId ||
			!this.#isReady ||
			this.#context.isLocked ||
			!this.#registerProps.controlEvents?.includes(event) ||
			!this.#surface.controlEvent
		) {
			return
		}

		if (BANNED_PROPS.has(controlId) || !this.#registerProps.surfaceLayout.controls[controlId]) {
			this.#logger.warn(`Dropping control event for unknown controlId: ${controlId}`)
			return
		}

		try {
			await this.#surface.controlEvent(controlId, event)
		} catch (e) {
			this.#logger.warn(`Control event failed: ${e}`)
		}
	}

	async setBrightness(percent: number): Promise<void> {
		return this.#surface.setBrightness(percent)
	}

	blankSurface(): void {
		if (this.#drawQueue.state === 'blank') return

		this.#drawQueue.abortQueued('blank')
		this.#drawQueue.queueJob('blank', async (_key, signal) => {
			if (signal.aborted) return
			await this.#surface.blank()
		})
	}

	async draw(data: SurfaceDrawProps): Promise<void> {
		if (this.#context.isLocked) return

		if (this.#drawQueue.state !== 'draw') {
			// Abort any other draws and blank the surface
			this.#drawQueue.abortQueued('draw', async () => this.#surface.blank())
		}

		this.#drawQueue.queueJob(data.controlId, async (_key, signal) => {
			if (signal.aborted) return

			const controlId = data.controlId

			if (BANNED_PROPS.has(controlId)) throw new Error(`Control id "${controlId}" is a reserved word`)

			const controlInfo = this.#registerProps.surfaceLayout.controls[controlId]
			if (!controlInfo) throw new Error(`Received draw for unknown controlId: ${controlId}`)

			let drawData = data

			// Validate the leds buffer length against the control's declared segment count.
			// If it doesn't match, warn and drop the value rather than passing a malformed buffer to the surface.
			if (drawData.leds) {
				const ledsConfig = this.#getStyleForPreset(controlInfo.stylePreset).leds
				const expectedLength = ledsConfig ? ledsConfig.segments * 3 : 0
				if (drawData.leds.length !== expectedLength) {
					this.#logger.warn(
						`Dropping leds for control "${controlId}": expected ${expectedLength} bytes but got ${drawData.leds.length}`,
					)
					drawData = { ...drawData, leds: undefined }
				}
			}

			await this.#surface.draw(signal, drawData)
		})
	}

	onVariableValue(name: string, value: JsonValue | undefined): void {
		if (BANNED_PROPS.has(name)) {
			this.#logger.warn(`Variable name "${name}" is a reserved word`)
			return
		}

		if (this.#surface.onVariableValue) {
			this.#surface.onVariableValue(name, value)
		} else {
			this.#logger.warn(`Variable value not supported`)
		}
	}

	showLockedStatus(locked: boolean, characterCount: number, rotation: SurfaceRotation): void {
		const wasLocked = this.#context.isLocked
		// Redraw the whole page unless the pincode page is still what is on the surface. Something else
		// (eg a status card while reconnecting) may have been drawn over it while it stayed locked
		const redraw = !wasLocked || rotation !== this.#pincodeRotation || this.#drawQueue.state !== PINCODE_DRAW_STATE

		this.#context.setLocked(locked)
		this.#pincodeCharacterCount = characterCount
		this.#pincodeRotation = rotation

		if (redraw) {
			this.#redrawPincodePage()
		} else if (locked && this.#context.pincodeMap) {
			this.#drawPincodeStatus()
		}

		if (this.#surface.showLockedStatus) {
			this.#surface.showLockedStatus(locked, characterCount)
		}
	}

	#redrawPincodePage(): void {
		// Always discard the previous draw
		this.#drawQueue.abortQueued(PINCODE_DRAW_STATE, async () => this.#surface.blank())

		if (!this.#context.pincodeMap) {
			this.#logger.warn(`Pincode layout not supported`)
			return
		}

		this.drawPincodePage()
	}

	#lastPincodePageDraw = new Set<ControlId>()
	drawPincodePage(): void {
		if (!this.#context.isLocked) return

		this.#drawPincodeStatus()

		const previousDraw = this.#lastPincodePageDraw
		this.#lastPincodePageDraw = new Set<ControlId>()

		// Draw the number buttons and other details
		this.#drawPincodeNumber(0)
		this.#drawPincodeNumber(1)
		this.#drawPincodeNumber(2)
		this.#drawPincodeNumber(3)
		this.#drawPincodeNumber(4)
		this.#drawPincodeNumber(5)
		this.#drawPincodeNumber(6)
		this.#drawPincodeNumber(7)
		this.#drawPincodeNumber(8)
		this.#drawPincodeNumber(9)

		// Clear any buttons which weren't drawn this time
		for (const controlId of previousDraw.values()) {
			if (this.#lastPincodePageDraw.has(controlId)) continue

			this.#drawPincodeButton(
				controlId,
				async (bitmapStyle) =>
					Buffer.alloc(bitmapStyle.w * bitmapStyle.h * getPixelFormatLength(getPixelFormat(bitmapStyle)), 0),
				'#000000',
				'',
			)
		}

		if (this.#context.pincodeMap?.type === 'multiple-page') {
			this.#drawPincodeButton(
				this.#context.pincodeMap.nextPage,
				async (bitmapStyle) => this.#host.lockingGraphics.generatePincodeChar(bitmapStyle, '+', this.#pincodeRotation),
				'#ffffff',
				'+',
			)
		}
	}

	#drawPincodeStatus() {
		if (!this.#context.pincodeMap || this.#context.pincodeMap.type === 'custom') return
		const pincodeXy = this.#context.pincodeMap.pincode
		if (!pincodeXy) return

		this.#drawPincodeButton(
			pincodeXy,
			async (bitmapStyle) =>
				this.#host.lockingGraphics.generatePincodeValue(
					bitmapStyle,
					this.#pincodeCharacterCount,
					this.#pincodeRotation,
				),
			'#ffffff',
			'*'.repeat(this.#pincodeCharacterCount),
		)
	}

	#drawPincodeNumber(key: keyof SurfacePincodeMapPageEntry) {
		const pincodeMap = this.#context.pincodeMap
		if (!pincodeMap) return

		const controlId = this.#context.currentPincodePage?.[key]
		if (!controlId) return

		this.#lastPincodePageDraw.add(controlId)

		this.#drawPincodeButton(
			controlId,
			async (bitmapStyle) => this.#host.lockingGraphics.generatePincodeChar(bitmapStyle, key, this.#pincodeRotation),
			'#ffffff',
			`${key}`,
		)
	}

	#drawPincodeButton(
		controlId: ControlId,
		bitmapFn: (bitmapFormat: SurfaceSchemaBitmapConfig) => Promise<Uint8Array>,
		color: string,
		text: string,
	) {
		if (BANNED_PROPS.has(controlId)) return

		const controlInfo = this.#registerProps.surfaceLayout.controls[controlId]

		// Missing the control for some reason.. Probably using the old api.
		if (!controlInfo) return

		const stylePreset = this.#getStyleForPreset(controlInfo.stylePreset)

		this.#drawQueue.queueJob(controlId, async (_key, signal) => {
			if (signal.aborted) return

			const image = stylePreset.bitmap ? await bitmapFn(stylePreset.bitmap) : undefined

			if (signal.aborted) return

			await this.#surface.draw(signal, {
				controlId,
				image,
				color,
				text,
				pressed: false,
			})
		})
	}

	showStatus(hostname: string, status: string): void {
		// Always discard the previous draw
		this.#drawQueue.abortQueued('status')

		this.#drawQueue.queueJob('blank', async (_key, signal) => {
			if (signal.aborted) return

			const generator = new SurfaceCardGeneratorProxy(this.#host.cardsGenerator, hostname, status)

			await this.#surface.showStatus(signal, generator, status)
		})
	}

	#getStyleForPreset(stylePreset: string | undefined): SurfaceSchemaControlStylePreset {
		if (stylePreset && BANNED_PROPS.has(stylePreset)) {
			return this.#registerProps.surfaceLayout.stylePresets.default
		}
		return (
			(stylePreset && this.#registerProps.surfaceLayout.stylePresets[stylePreset]) ||
			this.#registerProps.surfaceLayout.stylePresets.default
		)
	}

	#lastFirmwareUpdateInfo: SurfaceFirmwareUpdateInfo | null = null
	async checkForFirmwareUpdates(
		versionsCache: SurfaceFirmwareUpdateCache,
	): Promise<SurfaceFirmwareUpdateInfo | null | false> {
		const newUpdateInfo = (await this.#surface.checkForFirmwareUpdates?.(versionsCache)) ?? null

		// No change
		if (isEqual(this.#lastFirmwareUpdateInfo, newUpdateInfo)) return false

		// Something changed, track and report it
		this.#lastFirmwareUpdateInfo = newUpdateInfo
		return newUpdateInfo
	}
}

export class SurfaceProxyContext implements SurfaceContext {
	readonly #logger: ModuleLogger
	readonly #host: SurfaceHostContext
	readonly #surfaceId: SurfaceId

	readonly disconnect: SurfaceContext['disconnect']

	#surface: SurfaceProxy | null = null
	#pincodeMap: SurfacePincodeMap | null = null

	#isLocked = false
	#lockButtonPage = 0

	get isLocked(): boolean {
		return this.#isLocked
	}

	get pincodeMap(): SurfacePincodeMap | null {
		return this.#pincodeMap
	}

	get currentPincodePage(): SurfacePincodeMapPageEntry | undefined {
		const pincodeMap = this.#pincodeMap
		if (!pincodeMap) return undefined

		if (pincodeMap.type === 'custom') return undefined

		if (pincodeMap.type === 'single-page') return pincodeMap

		if (this.#lockButtonPage >= pincodeMap.pages.length) {
			this.#lockButtonPage = 0
		}
		return pincodeMap.pages[this.#lockButtonPage] as SurfacePincodeMapPageEntry
	}

	get capabilities(): HostCapabilities {
		return this.#host.capabilities
	}

	constructor(host: SurfaceHostContext, surfaceId: SurfaceId, onDisconnect: SurfaceContext['disconnect']) {
		this.#logger = createModuleLogger(`SurfaceProxyContext/${surfaceId}`)
		this.#host = host
		this.#surfaceId = surfaceId

		this.disconnect = onDisconnect
	}

	storeSurface(surfaceProxy: SurfaceProxy, pincodeMap: SurfacePincodeMap | null): void {
		if (this.#surface) throw new Error('Surface already set')
		this.#surface = surfaceProxy
		this.#pincodeMap = pincodeMap
	}

	setLocked(locked: boolean): void {
		if (!this.isLocked && locked) {
			this.#lockButtonPage = 0
		}

		this.#isLocked = locked
	}

	#getControlById(controlId: ControlId): SurfaceSchemaControlDefinition | null {
		if (!this.#surface) throw new Error('Surface not set')

		if (BANNED_PROPS.has(controlId)) return null

		return this.#surface.registerProps.surfaceLayout.controls[controlId] ?? null
	}

	keyDownById(controlId: ControlId): void {
		if (this.#isLocked) {
			this.#pincodePressByControlId(controlId)
			return
		}

		const control = this.#getControlById(controlId)
		if (!control) {
			this.#logger.warn(`Control ${controlId} not found in keyDownById`)
			return
		}

		this.#host.surfaceEvents.inputPress(this.#surfaceId, controlId, true)
	}
	keyUpById(controlId: ControlId): void {
		if (this.#isLocked) return

		const control = this.#getControlById(controlId)
		if (!control) {
			this.#logger.warn(`Control ${controlId} not found in keyUpById`)
			return
		}

		this.#host.surfaceEvents.inputPress(this.#surfaceId, controlId, false)
	}
	keyDownUpById(controlId: ControlId): void {
		if (this.#isLocked) {
			this.#pincodePressByControlId(controlId)
			return
		}

		const control = this.#getControlById(controlId)
		if (!control) {
			this.#logger.warn(`Control ${controlId} not found in keyDownUpById`)
			return
		}

		this.#host.surfaceEvents.inputPress(this.#surfaceId, controlId, true)

		setTimeout(() => {
			if (!this.#isLocked) {
				this.#host.surfaceEvents.inputPress(this.#surfaceId, controlId, false)
			}
		}, 20)
	}
	rotateLeftById(controlId: ControlId, amount = 1): void {
		this.#rotateById(controlId, -Math.abs(amount), 'rotateLeftById')
	}
	rotateRightById(controlId: ControlId, amount = 1): void {
		this.#rotateById(controlId, Math.abs(amount), 'rotateRightById')
	}
	rotateById(controlId: ControlId, delta: number): void {
		this.#rotateById(controlId, delta, 'rotateById')
	}

	#rotateById(controlId: ControlId, delta: number, caller: string): void {
		if (this.#isLocked) return

		if (!Number.isFinite(delta) || delta === 0) {
			this.#logger.warn(`Ignoring ${caller} for ${controlId} with invalid delta ${delta}`)
			return
		}

		const control = this.#getControlById(controlId)
		if (!control) {
			this.#logger.warn(`Control ${controlId} not found in ${caller}`)
			return
		}

		this.#host.surfaceEvents.inputRotate(this.#surfaceId, controlId, delta)
	}

	changePage(forward: boolean): void {
		if (this.#isLocked) return

		if (!this.#surface?.registerProps.canChangePage) {
			this.#logger.debug(`changePage called but surface has not registered changePage; ignoring`)
			return
		}

		this.#host.surfaceEvents.changePage(this.#surfaceId, forward)
	}

	sendVariableValue(variable: string, value: JsonValue | undefined): void {
		if (this.#isLocked) return

		if (BANNED_PROPS.has(variable)) {
			this.#logger.warn(`Variable name "${variable}" is a reserved word`)
			return
		}

		this.#host.surfaceEvents.setVariableValue(this.#surfaceId, variable, value)
	}

	#pincodePressByControlId(controlId: ControlId): void {
		const pincodeMap = this.#pincodeMap
		if (!pincodeMap) return

		if (pincodeMap.type === 'custom') return

		if (pincodeMap.type === 'multiple-page' && pincodeMap.nextPage === controlId) {
			this.#lockButtonPage = (this.#lockButtonPage + 1) % pincodeMap.pages.length
			this.#surface?.drawPincodePage()
			return
		}

		const pageInfo = pincodeMap.type === 'single-page' ? pincodeMap : pincodeMap.pages[this.#lockButtonPage]
		if (!pageInfo) return

		const index = Object.entries(pageInfo).find(([, v]) => controlId === v)?.[0]
		if (!index) return

		const indexNumber = Number(index)
		if (isNaN(indexNumber)) return

		this.#host.surfaceEvents.pincodeEntry(this.#surfaceId, indexNumber)
	}
}
