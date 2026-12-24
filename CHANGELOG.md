# Changelog

All notable changes to the WhoDisGit project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.7.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.6.1...whodisgit-v1.7.0) (2026-12-24)


### Features

* **comparison:** load two profiles side by side from a link ([6c6ff3f](https://github.com/AtaCanYmc/WhoDisGit/commit/6c6ff3ff4211ea3b9563e5ff5503f53b4cb53b25))
* **comparison:** load two profiles side by side from a link ([ea550d7](https://github.com/AtaCanYmc/WhoDisGit/commit/ea550d733f0988648e70d23b3d0afc1313625f7e))
* **comparison:** show both profiles in paired tables ([659b847](https://github.com/AtaCanYmc/WhoDisGit/commit/659b847f02955c7af24c1e5a7c6049beaeca39c7))
* **comparison:** show both profiles in paired tables ([775c060](https://github.com/AtaCanYmc/WhoDisGit/commit/775c0602f929a44eb65b701d20c76c14a868324c))
* **repositories:** show maintenance checks for a selected repository ([88b598c](https://github.com/AtaCanYmc/WhoDisGit/commit/88b598c3864355a7028b3d50cd20f272e4139803))
* **repositories:** show maintenance checks for a selected repository ([0146e3e](https://github.com/AtaCanYmc/WhoDisGit/commit/0146e3e0c3d07189291c9d0c918f78a1f49750d6))


### Bug Fixes

* **repositories:** count nothing inside of HTML blocks in a README ([ed8d193](https://github.com/AtaCanYmc/WhoDisGit/commit/ed8d193e48298650f54fae786108f82cc6eb7fcf))
* **repositories:** end HTML comments in a README like browsers do ([f467d05](https://github.com/AtaCanYmc/WhoDisGit/commit/f467d05f084936f8b5367a771aa945438bfe19ad))

## [1.6.1](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.6.0...whodisgit-v1.6.1) (2026-12-19)


### Bug Fixes

* **i18n:** deduplicate concurrent locale chunk loads ([2a53c47](https://github.com/AtaCanYmc/WhoDisGit/commit/2a53c477061cf1daf6e547a3773ebe4cc6626e11))

## [1.6.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.5.0...whodisgit-v1.6.0) (2026-12-19)


### Features

* add transactional IndexedDB history storage ([9d21169](https://github.com/AtaCanYmc/WhoDisGit/commit/9d2116916c349c943408d233f75a2159c322b05a))
* capture and manage local observation history ([efe7e4e](https://github.com/AtaCanYmc/WhoDisGit/commit/efe7e4e9bd0b469d79512d0812d2b1910bc6002a))
* **history:** compare any two observations and show growth ([4a62b81](https://github.com/AtaCanYmc/WhoDisGit/commit/4a62b8110a523781bc9ead843733efc4e7a407a7))
* **history:** compare any two observations and show growth ([abfa544](https://github.com/AtaCanYmc/WhoDisGit/commit/abfa5443f2b5142a2b0840cab3178562a13383f2))
* **history:** manage saved observations by date and account ([d4ebe3a](https://github.com/AtaCanYmc/WhoDisGit/commit/d4ebe3a57bd842dbf5a0cd4d27e850bd58a9ebec))
* **history:** manage saved observations by date and account ([33b6272](https://github.com/AtaCanYmc/WhoDisGit/commit/33b62724b7cc762d1e09245ad79bb9e2112f80a6))
* **history:** show repository changes between observations ([66c1b69](https://github.com/AtaCanYmc/WhoDisGit/commit/66c1b6969e808356386a9e227b72c10ee1ca3bc5))
* **history:** show repository changes between observations ([3396270](https://github.com/AtaCanYmc/WhoDisGit/commit/339627011c9c766c1de169f74b2619538070ef93))
* **history:** show who was added and removed between observations ([70416c0](https://github.com/AtaCanYmc/WhoDisGit/commit/70416c08830df89cdf67944953dece84bed7f69c))
* **history:** show who was added and removed between observations ([2bfa32d](https://github.com/AtaCanYmc/WhoDisGit/commit/2bfa32d9dd927377cf37e76d0ee2d184ba907099))
* load selected repository details on demand ([97d2e5f](https://github.com/AtaCanYmc/WhoDisGit/commit/97d2e5fb7ccb54b1be2446fb925f60c6e3197941))
* migrate and validate versioned history files ([04d72c4](https://github.com/AtaCanYmc/WhoDisGit/commit/04d72c4f5203ed9b779e912f71c442645cb33cb7))
* **profile:** show top repositories, public fields and milestones ([ed59c8d](https://github.com/AtaCanYmc/WhoDisGit/commit/ed59c8dc1b3d122b84ad48b4f9082e0e5414cea8))
* **profile:** show top repositories, public fields and milestones ([54ea4c6](https://github.com/AtaCanYmc/WhoDisGit/commit/54ea4c65110e5b76f77181378bb52e3250930f15))
* **profile:** start with the main counts and their changes ([8ba8756](https://github.com/AtaCanYmc/WhoDisGit/commit/8ba87561238b0ff89c0bf8fbc07092414821ba7b))
* **profile:** start with the main counts and their changes ([917d68f](https://github.com/AtaCanYmc/WhoDisGit/commit/917d68f453ee067d191c7c6925135a002898c2b5))
* **repositories:** check README and license of a selected repository ([e686101](https://github.com/AtaCanYmc/WhoDisGit/commit/e68610186b55833af3d8687d0361ccaba2f45a2a))
* **repositories:** check README and license of a selected repository ([2b25636](https://github.com/AtaCanYmc/WhoDisGit/commit/2b25636739b555ec33dcdc105022ccf915ad4519))


### Bug Fixes

* account for quota across session requests ([3339207](https://github.com/AtaCanYmc/WhoDisGit/commit/333920725532697c96d1aa91a818b42701d0e7b1))
* preserve unknown repository facts in analytics and exports ([fc2ff0d](https://github.com/AtaCanYmc/WhoDisGit/commit/fc2ff0d26e24c978cf7351c75790fed84b91cb77))
* **profile:** make repository links high enough to touch ([0d45710](https://github.com/AtaCanYmc/WhoDisGit/commit/0d457109bb9e16a2085cb6bf5f0c6de6f3e25ba7))
* **repositories:** count underlined headings in a README ([858445e](https://github.com/AtaCanYmc/WhoDisGit/commit/858445e78c7e16355f23760cccb4c537015ac423))
* **repositories:** count underlined headings in a README ([a3023cd](https://github.com/AtaCanYmc/WhoDisGit/commit/a3023cd24e203426754c78dba595e1eedce9ccd2))
* verify dataset counts before absence claims ([b6f7d50](https://github.com/AtaCanYmc/WhoDisGit/commit/b6f7d504fdc01333fdda1f6700f1e75c24c25b43))


### Performance Improvements

* **i18n:** load only the language that is shown ([f088e6a](https://github.com/AtaCanYmc/WhoDisGit/commit/f088e6aa3afd0ae41f204d8ff7c45774f9f69486))
* **i18n:** load only the language that is shown ([8d64e5c](https://github.com/AtaCanYmc/WhoDisGit/commit/8d64e5c11f4804b3ad9073bef2f488d61dff6818))
* **i18n:** load the texts of results with the first result ([fd60132](https://github.com/AtaCanYmc/WhoDisGit/commit/fd6013230e678c2a8c31cbe06ab3eea659572fac))

## [1.5.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.4.0...whodisgit-v1.5.0) (2026-12-19)


### Features

* **card:** create an identity card as PNG or SVG ([68636fc](https://github.com/AtaCanYmc/WhoDisGit/commit/68636fcc7b01e3abcc0c5640c501e13a58d84cd5))
* **card:** create an identity card as PNG or SVG ([18231b0](https://github.com/AtaCanYmc/WhoDisGit/commit/18231b00403f2dce62107c9cef82c4cf4c0c8f74))


### Bug Fixes

* **ui:** finish the Spectral Atlas polish and propose the identity card ([5397637](https://github.com/AtaCanYmc/WhoDisGit/commit/5397637545db93144f74e9add279353c0c809dca))
* **ui:** keep labels, outlines and the start page clear of each other ([cc5bcc0](https://github.com/AtaCanYmc/WhoDisGit/commit/cc5bcc0add92f0289f754fbe06676c5cc1187ab6))
* **ui:** show the demo from the first paint ([f4be2be](https://github.com/AtaCanYmc/WhoDisGit/commit/f4be2be3a8a80bd811a85a3f49cb40e361520804))
* **ui:** show the demo from the first paint, and describe release 1.4.0 ([2940d38](https://github.com/AtaCanYmc/WhoDisGit/commit/2940d380c28fd9ae84e3957ee778be9918f3d8f3))

## [1.4.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.3.0...whodisgit-v1.4.0) (2026-12-19)


### Features

* **docs:** replace mermaid diagrams with SVG images for architecture and deployment ([9bed216](https://github.com/AtaCanYmc/WhoDisGit/commit/9bed2166cdec1ca37bb57f15fa5d3d5eb92c9288))
* **ui:** add motion, phone layouts, quality limits and launch material ([c0aa727](https://github.com/AtaCanYmc/WhoDisGit/commit/c0aa7271c7715dee432709d42419424da5c3972e))
* **ui:** keep the account list short on desktop and enforce quality limits ([3fa8aef](https://github.com/AtaCanYmc/WhoDisGit/commit/3fa8aef2e082f9c418fc2f30d134f9ecead850bb))
* **ui:** make every change easy to follow ([23b2a4d](https://github.com/AtaCanYmc/WhoDisGit/commit/23b2a4d93c1d92188386d97d4f5bc2ad88d5f825))


### Bug Fixes

* **ui:** keep content clear of the camera on phones on their side ([36c7c26](https://github.com/AtaCanYmc/WhoDisGit/commit/36c7c262249884c8189b1620cdf7b74d06ccafc7))

## [1.3.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.2.0...whodisgit-v1.3.0) (2026-12-18)


### Features

* **network:** show follows as a figure linked to the lists ([adc1cbd](https://github.com/AtaCanYmc/WhoDisGit/commit/adc1cbdb05259afd0cc72e3732b6400388cbebb7))
* **network:** show follows as a figure linked to the lists ([d912fd3](https://github.com/AtaCanYmc/WhoDisGit/commit/d912fd3818223a8b97f893cd56e8f39a1b20e417))
* **ui:** add the landing page and a demo profile ([21bff53](https://github.com/AtaCanYmc/WhoDisGit/commit/21bff53cd069580819c4c00b67fab4fa0d830f80))
* **ui:** add the workspace with addressable views ([aa6ffd1](https://github.com/AtaCanYmc/WhoDisGit/commit/aa6ffd1775a867f90c2a4e54084ab233c4a17de2))
* **ui:** introduce the Spectral Atlas identity and design system ([6d7830f](https://github.com/AtaCanYmc/WhoDisGit/commit/6d7830f7f74e6e8b0823469af2b460ec39353958))
* **ui:** new Spectral Atlas interface with landing page, demo and workspace ([4c299d3](https://github.com/AtaCanYmc/WhoDisGit/commit/4c299d35766827d302139cb9ec2f995f23974f30))

## [1.2.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.1.0...whodisgit-v1.2.0) (2026-12-18)


### Features

* rebuild the foundation for correct, private and tested analysis ([d38dd17](https://github.com/AtaCanYmc/WhoDisGit/commit/d38dd176cf785c55ff4da7b414f6463af7281cd4))
* rebuild the foundation for correct, private and tested analysis ([9ed30a4](https://github.com/AtaCanYmc/WhoDisGit/commit/9ed30a44211ac69071eeaeb21add8b937c3f1240))


### Bug Fixes

* **dashboard:** show "user not found" for unknown usernames ([f4b19ba](https://github.com/AtaCanYmc/WhoDisGit/commit/f4b19ba80bbb0e8d9718925217350ba4fd7afca6))
* **dashboard:** stop analysis when the user is not found ([ae36b74](https://github.com/AtaCanYmc/WhoDisGit/commit/ae36b74557f7bdce16cfec3c8b6ab0aabc4d98c4))

## [1.1.0](https://github.com/AtaCanYmc/WhoDisGit/compare/whodisgit-v1.0.0...whodisgit-v1.1.0) (2026-11-20)


### Features

* implement roadmap 1.1.0 features (rate-limit countdown, snapshots, exports, filters) ([798a648](https://github.com/AtaCanYmc/WhoDisGit/commit/798a648da5b0444ca9fd757c0886a04cecad8b5e))
* **repos:** add archived repository indicator badge and export metadata ([30b6627](https://github.com/AtaCanYmc/WhoDisGit/commit/30b6627c8a623eab1498822e6fcddc74e106efb8))


### Bug Fixes

* **ci:** decouple build and deploy jobs in GitHub Pages workflow ([6a1ce74](https://github.com/AtaCanYmc/WhoDisGit/commit/6a1ce74f52ba2fbe3be91bc931db1be9386aa7f0))
* **security:** patch CVEs, prevent CSV formula injection, sanitize URLs, and scrub PAT from history ([9ba0bf6](https://github.com/AtaCanYmc/WhoDisGit/commit/9ba0bf6e4ef8845e7b95c19a5bf3dea5d7c95e95))

## [1.0.0] - 2026-08-09

### Added
- Single page web dashboard for GitHub network and profile analytics.
- Unfollowers detection via set-difference algorithm (`Following \ Followers`).
- Tabbed categorization for unfollowers, fans (followers not followed back), and mutual connections.
- GitHub REST API v3 traversal with automatic pagination (`per_page=100`) for high-count profiles.
- Aggregate star count summation across all public user repositories.
- Optional Personal Access Token (PAT) authentication to raise rate limit quotas from 60 to 5,000 requests per hour.
- LocalStorage credential persistence toggle for remembered sessions.
- Multilingual interface supporting English, Turkish, Spanish, German, and French.
- Dark and light theme toggle support implemented with Tailwind CSS v4 custom variants.
- Export functionality for follower and repository tables to CSV and JSON formats.
- Deep linking support via URL query parameters (`?username=`, `?pat=`, `?raw=1`).
- Public repository explorer with keyword filtering, fork indicators, and sorting controls.
- PWA manifest and responsive icons for mobile and desktop home screen installation.
- Automated CI and CD workflows for GitHub Pages deployment.

### Changed
- Migrated codebase to strict TypeScript (`.tsx`).
- Configured class-based dark mode selector targeting `@custom-variant dark`.
