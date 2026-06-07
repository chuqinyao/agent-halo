# AgentHalo

AgentHalo 是一个轻量、常驻的跨平台 AI 智能体控制中心。它位于 macOS 或 Windows 屏幕顶部中央，
任务运行时保持为紧凑胶囊，点击后展开为包含对话、工具活动与审批的专注面板。

首个版本提供完整离线演示、OpenAI 兼容流式 API，以及 Hermes Agent 集成。项目使用 Tauri 2、
Rust、React 与 TypeScript 构建。

> AgentHalo 是独立的第三方开源项目，与 Nous Research、Hermes、OpenAI、Apple 或 Microsoft
> 没有官方隶属或背书关系。相关名称和商标归各自权利人所有。项目不附带第三方 API 服务，
> 用户需自行承担服务访问与模型 API 费用。

[English](README.md)

## 主要能力

- 顶部悬浮胶囊与可展开桌面面板
- 完整离线演示：流式文本、工具、审批、错误、取消
- OpenAI 兼容 Chat Completions 与 Responses API
- Hermes 健康检查、会话头与结构化工具进度
- API Key 存入系统凭据管理器
- SQLite 对话历史与基础搜索
- 全局快捷键、系统托盘、开机启动、通知与脱敏诊断
- 中英文、浅色/深色/跟随系统
- 默认且当前完全关闭遥测

## 快速开始

需要 Node.js 22+、pnpm 10+、Rust stable，以及
[Tauri 平台依赖](https://v2.tauri.app/start/prerequisites/)。

```bash
git clone https://github.com/agent-halo/agent-halo.git
cd agent-halo
pnpm install
pnpm tauri dev
```

首次启动会进入离线演示。可以尝试输入“使用工具”、“请求审批”或“error”。

## 连接 Hermes

1. 单独安装并配置 Hermes。
2. 在 `~/.hermes/.env` 中启用 API Server。
3. 运行 `hermes gateway`。
4. 在 AgentHalo 设置中选择 **Hermes Local**。

Hermes 官方默认地址是 `http://127.0.0.1:8642/v1`。AgentHalo 不会自动安装、修改或删除用户的
Hermes 环境。

## 连接 OpenAI 兼容服务

选择 **OpenAI-Compatible**，填写 Base URL、模型与 API 模式，再保存 API Key。密钥仅存入
macOS Keychain 或 Windows Credential Manager，不会写入普通设置文件。

## 检查与构建

```bash
pnpm check
pnpm tauri build
```

macOS：`pnpm tauri build --bundles app,dmg`

Windows PowerShell：`pnpm tauri build --bundles nsis`

更多信息见 [本地开发](docs/development.md)、[架构](docs/architecture.md) 与
[发布说明](docs/release.md)。从安装、使用到自行发布的完整步骤见
[完整操作流程](docs/完整操作流程.md)。

## 许可证

MIT。Lucide 图标按 ISC 许可证使用。
