# 🌋 VolcBox — Figma 全能提效工具箱

<div align="center">

[![Version](https://img.shields.io/badge/version-v1.1.7-blue.svg?style=flat-square)](https://github.com/haifengcy/Figma-VolcBox/releases)
[![Website](https://img.shields.io/badge/website-figma--volcbox.pages.dev-orange.svg?style=flat-square)](https://figma-volcbox.pages.dev)
[![Figma](https://img.shields.io/badge/Figma-Plugin_API-F24E1E?style=flat-square&logo=figma&logoColor=white)](https://www.figma.com)
[![License](https://img.shields.io/badge/license-MIT-green.svg?style=flat-square)](LICENSE)

### 告别机械重复劳动 · 把几十分钟的脏活累活压缩到 10 秒钟

**开源免费 · 开箱即用 · 跨端云同步**

<br>

[🌐 访问官方主页](https://volcbox.pages.dev) · [📦 下载插件安装包 (.zip)](https://volcbox.pages.dev/VolcBox_v1.1.7.zip) · [🐛 提交反馈 / Issue](https://github.com/haifengcy/Figma-VolcBox/issues)

<br>

</div>

---

<div align="center">
  <img src="community_assets/cover_1920x1080.jpg" alt="VolcBox Cover" width="100%" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" />
</div>

---

## 📢 最近更新 · v1.1.7 版本动态

> 💡 **解决中文混排业务编码与标点后英文被误转小写、以及表单冒号/括号被误删的痛点：新增源文内嵌编码与专有词大小写无损锁定，升级标点分界智能首字母规范。**

| 模块 | 🎯 更新亮点 | ⚡ 实际设计收益 |
| :--- | :--- | :--- |
| 🔒 内嵌编码与专有词锁定 | **业务编号与品牌词跨语种大小写原样保护**<br>解决中文混排文案（如 `渠道代码：CH001`、`升级 Pro 会员`、`支持 TRC20`）翻译后编码被强转为 `ch001` 小写的痛点。 | 自动提取源文中的字母数字混合编号、大写缩写（`KYC`、`UID`、`PRO`）与驼峰品牌词，在 100+ 目标语种与富文本标签中 100% 锁定原大小写；独立编号图层自动豁免翻译。 |
| ✍️ 标点分界智能大小写 | **冒号 / 斜杠 / 括号分界首字母精准规范**<br>解决紧跟在 `：`、`/`、`()`、`【】` 后的单词在句中被误转小写的痛点。 | `登录/注册` 精准输出 `Login/Register`，`提示：请检查...` 输出 `Tip: Please check...`，`【公告】系统升级...` 输出 `[Notice] System...`，告别手动逐个改大写。 |
| 🛡️ 表单标点与括号无损保留 | **识别源文意图保留末尾冒号、问号与外层括号**<br>解决表单标签（如 `渠道代码：`）或辅助说明（如 `（可选）`）在极简化时被误删符号的痛点。 | 仅清理机器翻译多余补全的句末句号，原文自带的末尾 `：` / `？` / `！` / `...` 及外层括号 100% 无损保留，中译西文全角冒号自动规范为半角空格排版。 |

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
   直接下载最新 [VolcBox_v1.1.7.zip](https://volcbox.pages.dev/VolcBox_v1.1.7.zip) 并解压到本地（或 `git clone https://github.com/haifengcy/Figma-VolcBox.git`）；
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
