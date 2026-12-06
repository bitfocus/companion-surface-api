import { describe, it, expect, vi } from 'vitest'
import { mock } from 'vitest-mock-extended'
import { SurfaceProxy, SurfaceProxyContext } from '../surfaceProxy.js'
import type { SurfaceHostContext } from '../context.js'
import type { SurfaceInstance, SurfaceRegisterProps } from '@companion-surface/base'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

function makeProxy() {
	const host = mock<SurfaceHostContext>()

	const surface = mock<SurfaceInstance>()
	surface.draw.mockResolvedValue(undefined)
	surface.blank.mockResolvedValue(undefined)
	surface.showStatus.mockResolvedValue(undefined)
	surface.ready.mockResolvedValue(undefined)

	const controls: SurfaceRegisterProps['surfaceLayout']['controls'] = { pin: { row: 0, column: 10 } }
	for (const d of DIGITS) controls[`k${d}`] = { row: 0, column: d }

	const registerProps: SurfaceRegisterProps = {
		brightness: false,
		surfaceLayout: {
			stylePresets: { default: {} },
			controls,
		},
		surfaceAppearance: null,
		modelId: null,
		pincodeMap: {
			type: 'single-page',
			pincode: 'pin',
			0: 'k0',
			1: 'k1',
			2: 'k2',
			3: 'k3',
			4: 'k4',
			5: 'k5',
			6: 'k6',
			7: 'k7',
			8: 'k8',
			9: 'k9',
		},
		location: null,
		configFields: null,
	}

	const context = new SurfaceProxyContext(host, 'surf1', vi.fn())
	const proxy = new SurfaceProxy(host, context, surface, registerProps, undefined)

	return { proxy, surface }
}

async function flush() {
	for (let i = 0; i < 10; i++) await new Promise((resolve) => setImmediate(resolve))
}

function drawnControls(surface: ReturnType<typeof makeProxy>['surface']): string[] {
	return surface.draw.mock.calls.map((c) => c[1].controlId).sort()
}

const FULL_PAGE = ['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'pin'].sort()

describe('SurfaceProxy locked state', () => {
	it('only redraws the pincode value while the pincode page is shown', async () => {
		const { proxy, surface } = makeProxy()

		proxy.showLockedStatus(true, 0, 0)
		await flush()
		expect(drawnControls(surface)).toEqual(FULL_PAGE)

		surface.draw.mockClear()
		proxy.showLockedStatus(true, 1, 0)
		await flush()
		expect(drawnControls(surface)).toEqual(['pin'])
	})

	it('does not draw the pincode value when unlocking', async () => {
		const { proxy, surface } = makeProxy()

		proxy.showLockedStatus(true, 0, 0)
		await flush()

		surface.draw.mockClear()
		proxy.showLockedStatus(false, 0, 0)
		await flush()
		expect(drawnControls(surface)).toEqual([])
	})

	it('redraws the whole pincode page after a status card was shown while locked', async () => {
		const { proxy, surface } = makeProxy()

		proxy.showLockedStatus(true, 0, 0)
		await flush()

		// Connection lost and restored, the lock state is unchanged
		proxy.showStatus('host', 'Connecting')
		await flush()
		expect(surface.showStatus.mock.calls.length).toBeGreaterThan(0)

		surface.draw.mockClear()
		surface.blank.mockClear()
		proxy.showLockedStatus(true, 0, 0)
		await flush()
		expect(surface.blank.mock.calls.length).toBeGreaterThan(0)
		expect(drawnControls(surface)).toEqual(FULL_PAGE)
	})

	it('redraws the pincode page after readySurface when locked before ready', async () => {
		const { proxy, surface } = makeProxy()

		proxy.showLockedStatus(true, 0, 0)
		await proxy.readySurface({})
		await flush()

		expect(drawnControls(surface)).toEqual(FULL_PAGE)
	})
})
