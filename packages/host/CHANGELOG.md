# Changelog

## [1.5.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.4.2...companion-surface-host-v1.5.0) (2026-12-06)


### Features

* let surfaces describe their face, and plugins declare their models ([#89](https://github.com/bitfocus/companion-surface-api/issues/89)) ([0afe929](https://github.com/bitfocus/companion-surface-api/commit/0afe929668d2ee9ed09aac70014ef6093983adb2))
* optional per control events for surfaces ([#90](https://github.com/bitfocus/companion-surface-api/issues/90)) ([1e3906f](https://github.com/bitfocus/companion-surface-api/commit/1e3906f6b3030e37ace1151f5326fa52f1890840))


### Bug Fixes

* better types for json values ([1a17c33](https://github.com/bitfocus/companion-surface-api/commit/1a17c33d11ec640995ad923bb12afea207b8767f))
* don't draw the pincode value when unlocking ([2b32a62](https://github.com/bitfocus/companion-surface-api/commit/2b32a6220a46662ebc8debc5d8655ecb55856d20))
* don't warn when a plugin predates getSurfaceModels ([5167ff0](https://github.com/bitfocus/companion-surface-api/commit/5167ff08d833ee1212689ac553d3429b547c2ba5))
* redraw the pincode page after it was drawn over while locked ([e2811a3](https://github.com/bitfocus/companion-surface-api/commit/e2811a3341459fafef3e4a1b74aa114bf1c52e80))
* variable values can be undefined ([81ceb81](https://github.com/bitfocus/companion-surface-api/commit/81ceb819c97fb366158e95c30101891b4b0bf682))

## [1.4.2](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.4.1...companion-surface-host-v1.4.2) (2026-10-03)


### Bug Fixes

* expose pressed state ([530325f](https://github.com/bitfocus/companion-surface-api/commit/530325f104d5a42d3badfb7b8018b3c1ca930fdd))

## [1.4.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.4.0...companion-surface-host-v1.4.1) (2026-09-29)


### Bug Fixes

* don't lose a disconnect that arrives while a surface is opening ([1a0f5dc](https://github.com/bitfocus/companion-surface-api/commit/1a0f5dc4108c959b14a9ab4f449135845dbf8188))
* don't lose fnBeforeRunQueue supplied during an in-progress transition ([689865a](https://github.com/bitfocus/companion-surface-api/commit/689865a11b59101fd4b1b700f15cee2a12768288))

## [1.4.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.3.3...companion-surface-host-v1.4.0) (2026-08-25)


### Features

* allow surfaces to provide a delta for rotation events ([c2d781c](https://github.com/bitfocus/companion-surface-api/commit/c2d781cc10f369f673d6f83be2337db28d19a9d2))
* generate manifest schema and validators from a single zod definition ([5af6775](https://github.com/bitfocus/companion-surface-api/commit/5af677539eee79252e4b40fe5c7d99964a83e32f))
* support surface gauge leds ([#75](https://github.com/bitfocus/companion-surface-api/issues/75)) ([a42afb9](https://github.com/bitfocus/companion-surface-api/commit/a42afb9a66785db0d29eccae3b5866712653afbb))


### Bug Fixes

* ensure surface layout matches schema ([71fa68a](https://github.com/bitfocus/companion-surface-api/commit/71fa68a5db50066ac525ebe16ae381eaa4ebf7bc))

## [1.3.3](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.3.2...companion-surface-host-v1.3.3) (2026-07-12)


### Bug Fixes

* add timeout to firmware fetch ([5ceb2ce](https://github.com/bitfocus/companion-surface-api/commit/5ceb2ce3b9ec5b54583eeca7b901fdf70926d5ee))

## [1.3.2](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.3.1...companion-surface-host-v1.3.2) (2026-04-26)


### Bug Fixes

* missing reexports ([703cc29](https://github.com/bitfocus/companion-surface-api/commit/703cc29f5e43a011e701d1463ac12e6e95bc9d5e))

## [1.3.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.3.0...companion-surface-host-v1.3.1) (2026-04-25)


### Bug Fixes

* expose supportsNonSquareButtons capability ([3e5a059](https://github.com/bitfocus/companion-surface-api/commit/3e5a059fac1c85eba69b4b7250f21e7b709635e9))

## [1.3.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.2.0...companion-surface-host-v1.3.0) (2026-04-20)


### Features

* expose rotation of buttons on lock pages ([27d01ac](https://github.com/bitfocus/companion-surface-api/commit/27d01ac1ee3079fc8abe03e9ff4c6f16f1f3c025))

## [1.2.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.5...companion-surface-host-v1.2.0) (2026-04-06)


### Features

* allow surfacs to request ability to change the page ([f18c8bc](https://github.com/bitfocus/companion-surface-api/commit/f18c8bc156b503f0706aa35c3a51f1bdba0d36d7))


### Bug Fixes

* expose canChangePage when opening a surface ([9ea29de](https://github.com/bitfocus/companion-surface-api/commit/9ea29de1ad7e32299f565b9d09f1d4fbefb9b06f))
* ImageWriteQueue not always using full concurrency ([56d6572](https://github.com/bitfocus/companion-surface-api/commit/56d657218df4ec13133ba6aaba9bf4f7b858db1b))

## [1.1.5](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.4...companion-surface-host-v1.1.5) (2026-03-21)


### Bug Fixes

* unable to open discovered surfaces with id clash ([92fd676](https://github.com/bitfocus/companion-surface-api/commit/92fd676ff7b8f061b6cc59103dcd6c546157eb22))

## [1.1.4](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.3...companion-surface-host-v1.1.4) (2026-03-18)


### Bug Fixes

* force version bump ([fd38376](https://github.com/bitfocus/companion-surface-api/commit/fd383769d733bb403afd16161dc7fc8cfbca95da))

## [1.1.3](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.2...companion-surface-host-v1.1.3) (2026-03-18)


### Bug Fixes

* ensure modules dont use a few reserved words as ids ([3fa36e0](https://github.com/bitfocus/companion-surface-api/commit/3fa36e019189e5a659bcac8e66bc2d59d69bcae2))

## [1.1.2](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.1...companion-surface-host-v1.1.2) (2026-01-11)


### Bug Fixes

* report if connected surface is remote ([1d6f71e](https://github.com/bitfocus/companion-surface-api/commit/1d6f71ea3ca76b4e2d9c945b853a324e7cf0bace))

## [1.1.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.1.0...companion-surface-host-v1.1.1) (2026-01-11)


### Bug Fixes

* expose method to close surface ([61b9b81](https://github.com/bitfocus/companion-surface-api/commit/61b9b81f4fe802bed506de3a2be3f724a5d98de2))

## [1.1.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v1.0.0...companion-surface-host-v1.1.0) (2026-01-05)


### Features

* refine surfaceId generation ([#33](https://github.com/bitfocus/companion-surface-api/issues/33)) ([8f23f82](https://github.com/bitfocus/companion-surface-api/commit/8f23f8265fad79f31b243a2d67412b21935eadc2))


### Bug Fixes

* remove unused StableDeviceIdGenerator ([b237c01](https://github.com/bitfocus/companion-surface-api/commit/b237c01c2ff702c709c674444adce1a3fd8df271))

## [1.0.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.5.0...companion-surface-host-v1.0.0) (2025-12-15)


### Features

* publish 1.0 ([49bc303](https://github.com/bitfocus/companion-surface-api/commit/49bc3039a56d963d0b67a66e992dea47ff413bc7))


### Miscellaneous Chores

* release 1.0.0 ([5de1d61](https://github.com/bitfocus/companion-surface-api/commit/5de1d61537723348c736ed49168b88f116ac3919))

## [0.5.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.4.3...companion-surface-host-v0.5.0) (2025-12-01)


### Features

* surface changePage events ([8653bc1](https://github.com/bitfocus/companion-surface-api/commit/8653bc1e5210cf573bd764c5523d2654fbb75e57))

## [0.4.3](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.4.2...companion-surface-host-v0.4.3) (2025-11-25)


### Bug Fixes

* export StableDeviceIdGenerator from host lib ([4eecb0e](https://github.com/bitfocus/companion-surface-api/commit/4eecb0e1884eb5274daca5d18bae70b7c916e49c))

## [0.4.2](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.4.1...companion-surface-host-v0.4.2) (2025-11-23)


### Bug Fixes

* force host bump ([00a118b](https://github.com/bitfocus/companion-surface-api/commit/00a118bd446e5085b97d9cb1ed28d3a35ede3e91))

## [0.4.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.4.0...companion-surface-host-v0.4.1) (2025-11-16)


### Bug Fixes

* force host bump ([10ef9bc](https://github.com/bitfocus/companion-surface-api/commit/10ef9bc33b5c7a4fba8424eca23139b5b1f66eca))

## [0.4.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.3.1...companion-surface-host-v0.4.0) (2025-11-01)


### Features

* custom surface config fields ([ea1a9b5](https://github.com/bitfocus/companion-surface-api/commit/ea1a9b5124f4a48c15292c86ec205ed87f715fab))
* custom surface config fields ([21abdb6](https://github.com/bitfocus/companion-surface-api/commit/21abdb644ed8b814ee8aed36faa0af250445ccb3))

## [0.3.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.3.0...companion-surface-host-v0.3.1) (2025-10-28)


### Bug Fixes

* expose expression to check if remote connections match ([9071e5b](https://github.com/bitfocus/companion-surface-api/commit/9071e5b7082b4f47ffb21a9dfba893fb3d3681da))

## [0.3.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.2.0...companion-surface-host-v0.3.0) (2025-10-28)


### Features

* firmware update check api ([080264a](https://github.com/bitfocus/companion-surface-api/commit/080264a4fd3f5f81a936810b030f5d42672f26de))
* implement firmware update check ([0f5b212](https://github.com/bitfocus/companion-surface-api/commit/0f5b212ec4119f6d6b4e27220a255fdb514cab72))
* implement firmware update check ([ffa137b](https://github.com/bitfocus/companion-surface-api/commit/ffa137bc65bc046bcbdc7f392746d8f0ce598e69))
* remote surfaces api ([3f6a4b5](https://github.com/bitfocus/companion-surface-api/commit/3f6a4b5009971f8f301bdacdf8d12f2b9dfdbd02))
* remote surfaces detection ([0a4b5eb](https://github.com/bitfocus/companion-surface-api/commit/0a4b5eb8deaa540ce40c2613ec4e4e37dcefde97))


### Bug Fixes

* leak when destroy and init plugin ([b3ed89f](https://github.com/bitfocus/companion-surface-api/commit/b3ed89f5dcff4712d8a5dd1505fdc0959b81c3ac))
* remote surfaces location ([0840197](https://github.com/bitfocus/companion-surface-api/commit/0840197468c2aadd32ab77277ac57332c5c9c28c))

## [0.2.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.1.3...companion-surface-host-v0.2.0) (2025-10-23)


### Features

* expose logging utils ([1b12ae0](https://github.com/bitfocus/companion-surface-api/commit/1b12ae0dcd9f70da47d643c7881b3c02d4e5a5d6))

## [0.1.3](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.1.2...companion-surface-host-v0.1.3) (2025-10-20)


### Bug Fixes

* make dependency version stricter ([83351d0](https://github.com/bitfocus/companion-surface-api/commit/83351d029b55fa11387fc256937bba637b9fb520))

## [0.1.2](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.1.1...companion-surface-host-v0.1.2) (2025-10-19)


### Bug Fixes

* export more types ([82d0e80](https://github.com/bitfocus/companion-surface-api/commit/82d0e80c8477e903c15cf0d161df6faf5c5c079e))

## [0.1.1](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.1.0...companion-surface-host-v0.1.1) (2025-10-19)


### Bug Fixes

* force bump ([abd9a9d](https://github.com/bitfocus/companion-surface-api/commit/abd9a9df429c013ba2dfcaf8cbfa4a51b49aab3c))

## [0.1.0](https://github.com/bitfocus/companion-surface-api/compare/companion-surface-host-v0.0.1...companion-surface-host-v0.1.0) (2025-10-19)


### Features

* initial draft ([802f64d](https://github.com/bitfocus/companion-surface-api/commit/802f64daaf91bd61eaeb155ccc285547939f6548))
