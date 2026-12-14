# 🌋 VolcBox — Figma 全能提效工具箱

<div align="center">

[![Version](https://img.shields.io/badge/version-v2.0.0-blue.svg?style=flat-square)](https://github.com/haifengcy/Figma-VolcBox/releases)
[![Website](https://img.shields.io/badge/website-figma--volcbox.pages.dev-orange.svg?style=flat-square)](https://figma-volcbox.pages.dev)
[![Figma](https://img.shields.io/badge/Figma-Plugin_API-F24E1E?style=flat-square&logo=figma&logoColor=white)](https://www.figma.com)
[![License](https://img.shields.io/badge/license-MIT-green.svg?style=flat-square)](LICENSE)

### 告别机械重复劳动 · 把几十分钟的脏活累活压缩到 10 秒钟

**开源免费 · 开箱即用 · 跨端云同步**

<br>

[🌐 访问官方主页](https://volcbox.pages.dev) · [📦 下载插件安装包 (.zip)](https://volcbox.pages.dev/VolcBox_v2.0.0.zip) · [🐛 提交反馈 / Issue](https://github.com/haifengcy/Figma-VolcBox/issues)

<br>

</div>

---

<div align="center">
  <img src="community_assets/cover_1920x1080.jpg" alt="VolcBox Cover" width="100%" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" />
</div>

---

## 📢 最近更新 · v2.0.0 版本动态

> 💡 **彻底告别「反复点进二级页再点返回」的割裂与花哨噪音：VolcBox v2.0 全面重构为极简灰度单屏豆腐块 + 灵动岛式悬停容器形变浮窗，10 大高频提效工具一屏直达、零功能丢失、大批量画板稳如磐石。**

| 模块 | 🎯 更新亮点 | ⚡ 实际设计收益 |
| :--- | :--- | :--- |
| 🧊 极简豆腐块 · 零跳转浮窗 | **单屏 3 列豆腐块 + 2D 容器形变浮窗 + 长按拖拽排序**<br>解决旧版多 Tab 堆叠、频繁进出二级页打断心流以及原生下拉白底刺眼的痛点。 | 鼠标悬停即平滑展开浮窗、跨模块与切 Tab 丝滑形变伸缩，操作后自动锁窗、点空白才关；支持长按自由拖拽调整常用顺序并自动云同步；全产品替换为深浅色定制下拉菜单。 |
| 🌐 翻译极简提速 | **4 项智能保护全面内嵌常驻 + 浮窗底边贴合进度条**<br>解决翻译选项繁杂、反复勾选保护开关以及盯着底栏找进度的痛点。 | 数据与编码保护（锁定 `CH001` 大小写）、富文本保真、智能大小写与算法防爆框全部默认内嵌生效；进度条直接贴合当前浮窗底缘展示，视线无需离开操作区。 |
| ✏️ 数据填充与多行改名升级 | **默认「自定义内容」+ 词库增删 + 自适应限高 + 自动智能分行**<br>解决几十个 Banner 填充乱序、词库无法删除以及每次粘贴要手动分行的痛点。 | 严格按画布从上到下、从左到右视觉阅读序精准填充与改名；粘贴表格/逗号/顿号全自动分行；文本框随行数在 `76~216px` 间平滑伸缩；词库支持随时新建与悬停一键删除。 |
| 🤖 AI 密钥池双路由解耦 | **1 个共享 AI 密钥池 + 2 条独立路由（配 `?` 悬停解释）**<br>解决配置三方大模型给图层 AI 使用时，误把日常免费翻译通道抢占掉的痛点。 | 6 家服务商（含 SiliconFlow 与自定义 API）统一入池保存；日常翻译继续走「官方免费极速」，图层多语言画板识别可独立选用池内三方模型，互不干扰、绝不清空 Key。 |
| 🛡️ 百图层压测安全与模块隔离 | **分批理序防崩溃 + 独立撤回栈 + 启动期防重名路由守卫**<br>解决几十上百个图层一键理清面板卡死崩溃，以及改动某个功能误伤其他功能的痛点。 | 大批量图层正倒序理清流畅不卡死；翻译、填充、图层命名各拥独立撤回栈互不串台；底层按垂直切片彻底隔离，稳定可靠。 |

---

## 🎯 痛点 vs 收益：VolcBox 能帮你省下多少时间？

| 😫 日常机械痛点 | ✨ VolcBox 秒级解决方案 |
| :--- | :--- |
| **🌐 多语言本地化改到崩溃**<br>复制到网页翻译再粘回，加粗全丢、颜色全乱、格式重排半天 | **1 键翻译 100+ 语种 · 富文本 1:1 保真**<br>局部加粗、下划线、变色精准保留，画板原地翻译或克隆对照 |
| **📝 原型手编假数据耗时又掉价**<br>满屏手打 "Text"、"123"、"张三"，编造名字与价格枯燥耗神 | **1 秒批量注入真实业务数据**<br>高频人名、全球城市、电商真实价格一键填充，自动规范图层名 |
| **🎨 尝试多套主题色解组到头秃**<br>换套配色或暗色系，嵌套 Frame 必须层层解组修改 Fill | **免解组画板全局调色**<br>滑动 HSL 轨道实时推演，支持仅作用于填充或描边，3 秒看效果 |
| **💬 拼长图发群沟通太繁琐**<br>逐个画板切图导出，再找外部工具拼长图拖入微信/飞书汇报 | **微信 / 飞书 ⌘+V 秒级直发**<br>后台静默拼图直接写入系统剪贴板，切到聊天窗口直接粘贴高清大图 |

<br>

### 🛠️ 更多实用提效能力

- 🖼️ **TinyPNG 账号池压缩**：多 API Key 自动轮询调度突破 500 次限额，零 Key 时无损离线引擎兜底，体积立减 70%+。
- 📐 **文本行高一键规范**：批量将画板文本行高转为 Auto，杜绝文本框上下溢出与重叠。
- ☁️ **跨设备配置秒同步**：专属独立密钥加密备份，换电脑无需重复配置 API Key 与词库。

---

## 🚀 极速上手（3 步搞定）

1. **下载安装包**：
   直接下载最新 [VolcBox_v2.0.0.zip](https://volcbox.pages.dev/VolcBox_v2.0.0.zip) 并解压到本地（或 `git clone https://github.com/haifengcy/Figma-VolcBox.git`）；
2. **在 Figma 中导入**：
   Figma 菜单：`Plugins` ➔ `Development` ➔ `Import plugin from manifest...`，选中目录中的 **`manifest.json`**；
3. **即刻提效**：
   在画布中选中任意画板或图层，随时运行 VolcBox！

---

## 📌 适用人群 & 兼容性

| 🎯 适用人群 | ⚠️ 兼容性与提示 |
| :--- | :--- |
| • **UI / UX 设计师**：痛恨机械重复改文字与造假数据<br>• **出海与跨境团队**：面临大量多语言本地化排版挑战<br>• **独立开发者 / 创作者**：需要秒出高逼真原型对齐方案 | • **平台**：完美支持 Figma 桌面客户端（macOS / Win）及 Web 端<br>• **图层**：仅作用于未锁定的 `TEXT` 文本与画板图层<br>• **剪贴板**：桌面端支持系统剪贴板直拷，Web 端生成画布拼图 |

---

## 🌐 官方主页与生态

- 🔗 **官方主页**：[https://volcbox.pages.dev](https://volcbox.pages.dev)
- 📦 **Releases 发版**：[GitHub Releases](https://github.com/haifengcy/Figma-VolcBox/releases)
- 💬 **问题反馈**：[GitHub Issues](https://github.com/haifengcy/Figma-VolcBox/issues)

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 协议开源。
