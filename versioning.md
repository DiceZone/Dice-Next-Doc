# Dice!Next 版本与发布渠道

## 主项目

在 Release 工作流的 `release_type` 选择本次渠道。`version` 留空时，从最新已发布标签的数字部分自动递增。补丁号到 `9` 后，次版本加一，补丁号回到 `1`。例如 `3.9.9 → 3.10.1`。主版本只能通过 `version` 手动指定。

| 渠道 | 标签示例 | 用途 |
| --- | --- | --- |
| `stable` 正式版 | `v3.0.1` | 日常使用，标签不含构建号 |
| `pre` 预览版 | `v3.0.2-pre(123)` | 正式发布前做最后验证，稳定性高于 Beta |
| `beta` 测试版 | `v3.0.3-beta(124)` | 测试新功能或修复，可能有不稳定行为 |

旧公测序列停在 `v3.0.0-beta.999`。之后选择 `stable` 发布 `v3.0.1`，再开始递增的新序列。`pre` 和 `beta` 在 GitHub 标记为预发布。构建号取该次发布工作流的运行编号；正式版只公开数字版本。旧 Beta 标签和更新清单仍可以读取。

版本在构建前由 `.github/scripts/select-release-version.py` 解析，Windows、Linux、macOS 和 Android 共用这组元数据。CMake 的本地开发构建号不作为公开版本的依据。

同一次发布的两个 Android APK 复用签名，分别使用 WebView 与 Flutter 的包名和更新入口。旧 Beta 993 的命名示例为 `DiceNext-beta-3.0.0-993-arm64-webview.apk` 和 `DiceNext-App-beta-3.0.0-993-arm64.apk`。正式版示例为 `DiceNext-3.0.1-arm64-webview.apk` 和 `DiceNext-App-3.0.1-arm64.apk`。Android 系统升级所需的内部 `versionCode` 独立递增。

## App 仓库

独立客户端从 `1.0.0` 开始，按同一规则递增，例如 `1.9.9 → 1.10.1`。通过 `version` 或显式版本标签手动升主版本。macOS App 使用 DMG。iOS 项目保留远程客户端与签名构建流程，未配置签名时跳过构建，当前不发布 iOS。
