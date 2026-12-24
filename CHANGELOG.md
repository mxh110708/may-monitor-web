# Changelog

## 0.1.2 — 2026-12-24

节点编辑新增流量重置周期、时区、已用量校准与国旗覆盖。统计方式统一为双向、单向最大、单向最小、上传、下载。账单保存失败时保留表单。使用配套 Server 0.1.2 发行包。

## 0.1.1 — 2026-12-23

Search nodes by name, IP, group, remark or UUID. Preserve existing expiry times on date edits. Correct static asset paths, OS icons and narrow-screen settings.

## 0.1.0-rc.1 — 2026-10-24

Update the locked dependencies and DOMPurify, sanitize remote HTML, isolate plugin frames, synchronize POST mutations and first-run setup headers. Restore the missing onboarding regression entry and permit deterministic build timestamps.

Initial prerelease based on Komari. Security defaults remain enabled. Existing Komari, Deploy and Route installations are not modified by publishing this release. See SECURITY.md and the shared review for test coverage and limits.

Private API responses are never runtime-cached by the Service Worker; immutable assets remain precached. The generated worker has an isolated policy regression test.
