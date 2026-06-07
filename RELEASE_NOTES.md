# AgentHalo v0.1.1

AgentHalo 是一个独立第三方开源桌面应用，用统一的顶部悬浮胶囊管理 AI Agent 会话、工具调用、审批、历史记录和诊断信息。

## 本次发布

- 支持完整中文与英文界面切换。
- 设置页顶部提供醒目的红色“退出 AgentHalo”按钮。
- 提供离线 Mock、OpenAI-compatible、Hermes CLI 和禁用 CLI 适配器。
- 支持流式输出、停止生成、工具审批、文件元数据、会话历史和诊断日志。
- 凭据存入系统安全存储，日志会自动隐藏敏感内容。
- 提供托盘菜单、开机启动、通知和 macOS 安装包。
- 修复 Windows 没有 `HOME` 环境变量时，诊断日志普通文本被错误替换的问题。
- 修正自动发布流程，正式版本会自动附带 macOS、Windows 安装包和统一校验文件。

## 已验证

- macOS 26.5.1，Apple Silicon。
- `pnpm check` 全部通过，包括格式、代码检查、类型检查、前端测试、前端构建、Rust 检查和 Rust 测试。
- 前端测试：5 个测试文件、12 个测试通过。
- Rust 测试：7 个测试通过。
- 已成功生成 `.app` 和 `.dmg`。
- GitHub Actions 已验证 macOS 与 Windows 自动构建。

## 下载与安装

Apple Silicon Mac 用户下载 `.dmg`，打开后将 AgentHalo 拖入“应用程序”文件夹。Windows 用户可下载 `.msi` 或安装程序。

当前安装包尚未进行商业代码签名。Mac 首次打开时，可能需要在“系统设置 > 隐私与安全性”中允许打开；Windows 也可能显示 SmartScreen 提示。

每个正式版本会附带 `SHA256SUMS.txt`。

## 已知限制

- Windows 自动构建已通过，但尚未在真实 Windows 设备上完成交互体验验证。
- 刘海屏安全区、跟随光标显示器定位、固定显示器身份和完整文本/PDF 内容提取仍在路线图中。
- 正式分发前仍需配置 Apple Developer ID 签名和公证。

完整使用、开发、构建和发布流程请查看 `docs/完整操作流程.md`。
