# Codex Worklog Commentary（Antigravity 插件）

[![npm version](https://img.shields.io/npm/v/antigravity-codex-worklog.svg)](https://www.npmjs.com/package/antigravity-codex-worklog)
[![GitHub release](https://img.shields.io/github/v/release/lemonxiny55/antigravity-codex-worklog)](https://github.com/lemonxiny55/antigravity-codex-worklog/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

[English](./README.md) | 简体中文

> **受够了 AI 闷头在折叠 `Thought` 块里跑完十几个工具，最后只丢出一句“改好了”？**  
> 为 Google Antigravity 注入类似 OpenAI Codex 的「里程碑式工程日志（高信息密度、阶段内静默连跑不刷屏）」，让你在关键节点实时看清依据、发现跑偏并中途插话纠偏。

<!-- TODO: 录制 20 秒演示 GIF 后替换此处占位 -->
<!-- ![Codex Worklog 演示](./assets/demo.gif) -->

---

## 10 秒快速上手

```bash
npx antigravity-codex-worklog@latest
```

重启 Antigravity（或新开会话），即可在左侧 **Skills & Customizations** 面板随时开启或关闭 **Codex Worklog Commentary**。

---

## 装完前后对比（Before / After）

**没装插件前（默认静默工具链）：**
```text
[折叠的 Thought 思考块]
> 静默连续调用了 12 个工具...
“已经帮你改好了，测试也看过了，没有问题！”
```

**装上 `codex-worklog` 后（实时穿插证据日志）：**
```text
开局宣告：
我会从最新 origin/main 创建独立文档工作树处理本次修改，不触碰原仓库既有未提交改动，完成后核验站内链接与 CI 状态。

> 运行了 3 个命令（git status、git worktree add、链接校验）

独立工作树已创建，未改动原仓库 4 项本地修改。76 个站内链接已完成本地核验，另有 2 个外链连接超时正在单独复查。下一步我将补测外链并创建 PR。

> 运行了 2 个命令（curl 复查、gh pr create）

文档 PR #18 已创建，Node 22/24 CI 均通过，当前无待处理审查意见。
```

> **中途纠偏技巧**：由于每段汇报都会明确写明**下一步动作预告**，一旦发现它准备改错文件或方向跑偏，无需先点停止，直接在底部输入框发消息告诉它如何调整。Antigravity 会在当前命令刚结束时立即拦截原路线并按你的新指示转向。

---

## 设计灵感与原理

参考 OpenAI 开源项目 [`openai/codex`](https://github.com/openai/codex) 与 [`openai/harmony`](https://github.com/openai/harmony) 的公开规范，Codex 之所以透明可控，源于它把输出切分为三层：

1. **内部思考（`analysis`）**：底层草稿推演，隐藏在折叠区中。
2. **穿插解说（`commentary` / `MessagePhase::Commentary`）**：在 `default.md`（*Preamble messages*）与 `gpt_5_codex_prompt.md`（*Sharing progress updates*）中定义的阶段性进展汇报，穿插于工具执行卡片之间。
3. **最终交付（`final_answer`）**：结论与路径索引直接交付，避免把整段文件源码倾倒进对话（*Presenting your work*）。

Antigravity 默认提示词偏向“静默连续调用工具 + 隐藏思考块/`update_focus` 状态栏 + 末尾统一总结”。**Codex Worklog Commentary v0.3.1** 借鉴 `openai/codex` 开源提示词工程与真实避坑经验（如 `openai/codex#7900` 防早停护栏），在 Antigravity 全局插件层实现自适应节奏——兼顾 2–5 步短链静默连跑与长任务防黑盒兜底，避免逐条刷屏也避免几分钟失联。

---

## 核心特性（v0.3.1）

1. **不可替代的可见通道 + 2–5 步短链静默**：明确 `thought` 思考块、`update_focus` 与 `update_steps` 仅作折叠辅助，**不能替代可见对话正文里的进展汇报**；同时禁止逐条命令解说，同一子目标内的 2–5 个关联探测、快速重试与局部小改默认静默连跑。
2. **自适应里程碑 + 长任务间隔兜底（防刷屏 & 防黑盒）**：简单问答与 1~2 次快速查询完全静默；多步任务先发 1–2 句开局宣告，并在里程碑达成/关键发现、阻塞转向、高风险/外部操作前，以及**连续静默约 5–6 个工具调用后**（含纯只读长排查或刚打通报错路径时）输出 1–2 句实情更新。
3. **去模板化的高密度证据更新**：每段 1~3 句直接报告精确计数、路径、报错原因、通过/失败差值、PR/CI 状态以及外部重试前的幂等/去重核实，在必要时补充未动文件边界与下一步方向。
4. **防提前结束回合护栏**：规避 `openai/codex#7900` 典型坑——严禁在刚输出“接下来我将……”后未附带工具调用就提前结束回合。
5. **Plan / Execute 双阶段穿透**：兼容 Antigravity 的 `exit_plan_mode` 规划-执行双模型切换，在进入实际改代码阶段后继续保持不可替代的可见更新与自适应节奏。
6. **自动语言镜像与工单口吻**：规则内核采用高指令遵循度的英文编写，输出语言自动跟随用户（中文提问即输出干练中文工程日志），去除客套寒暄且结尾只引用文件路径而不倾倒整份源码。

---

## 其他安装与状态查看

### 查看 `npx` 安装状态与完整性

```bash
npx antigravity-codex-worklog@latest status
```

### 通过 `git clone` 手动安装

将仓库直接克隆到 Antigravity 全局插件目录（`~/.gemini/config/plugins/codex-worklog`）：

#### Windows (PowerShell)

```powershell
git clone https://github.com/lemonxiny55/antigravity-codex-worklog.git "$env:USERPROFILE\.gemini\config\plugins\codex-worklog"
```

#### macOS / Linux

```bash
git clone https://github.com/lemonxiny55/antigravity-codex-worklog.git ~/.gemini/config/plugins/codex-worklog
```

### 启用生效

1. 重启 Antigravity（或重载服务端后新开会话），系统会自动发现并加载该全局插件。
2. 在左侧 **Skills & Customizations** 面板中找到 **Codex Worklog Commentary**，可随时一键开启或关闭，无需手动删文件。

---

## 更新与卸载

### 更新到最新版

```bash
# 通过 npx 一键更新
npx antigravity-codex-worklog@latest update
```

```powershell
# 或通过 git 更新（Windows PowerShell）
git -C "$env:USERPROFILE\.gemini\config\plugins\codex-worklog" pull
```

```bash
# 或通过 git 更新（macOS / Linux）
git -C ~/.gemini/config/plugins/codex-worklog pull
```

### 彻底卸载

```bash
# 通过 npx 一键卸载
npx antigravity-codex-worklog@latest uninstall
```

```powershell
# 或手动卸载（Windows PowerShell）
Remove-Item -Recurse -Force "$env:USERPROFILE\.gemini\config\plugins\codex-worklog"
```

```bash
# 或手动卸载（macOS / Linux）
rm -rf ~/.gemini/config/plugins/codex-worklog
```

---

## 仓库结构

```text
antigravity-codex-worklog/
├── package.json        # npm 包配置与 npx CLI 入口
├── plugin.json         # Antigravity 插件清单
├── bin/
│   └── cli.mjs         # 零依赖跨平台一键安装/更新/卸载脚本
├── rules/
│   └── AGENTS.md       # 全局常驻穿插式工程日志规范（无 frontmatter）
├── assets/
│   └── logo.svg        # 适配深浅双主题的矢量图标
├── README.md           # 英文说明文档
├── README.zh-CN.md     # 中文说明文档
├── LICENSE             # MIT 开源协议
└── .gitignore
```

---

## 开源协议

[MIT](./LICENSE) © 2026 [lemonxiny55](https://github.com/lemonxiny55)
