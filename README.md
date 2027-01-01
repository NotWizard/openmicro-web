<p align="center">
  <a href="https://notwizard.github.io/openmicro-web/"><img src="assets/icon.png" alt="OpenMicro Web" width="128" height="128"></a>
</p>

<h1 align="center">OpenMicro Web</h1>

<p align="center">
  在浏览器里给 OpenMicroKbd 改键，保存到键盘，关掉网页就能用。
</p>

<p align="center">
  <a href="https://github.com/NotWizard/openmicro-web/releases/latest"><img alt="正式版 v1.2.0" src="assets/badges/release.svg"></a>
  <a href="https://developer.chrome.com/docs/capabilities/hid"><img alt="WebHID" src="assets/badges/browser.svg"></a>
  <a href="#实机验证"><img alt="实测固件 0.9.0" src="assets/badges/firmware.svg"></a>
  <a href="LICENSE"><img alt="MIT 许可证" src="assets/badges/license.svg"></a>
</p>

<p align="center">
  <strong><a href="https://notwizard.github.io/openmicro-web/">打开网页版</a></strong>　·　
  <strong><a href="https://github.com/NotWizard/openmicro-web/releases/latest/download/OpenMicro-Web.html">下载离线版</a></strong>　·　
  <a href="https://github.com/NotWizard/openmicro-web/issues">反馈问题</a>　·　
  <a href="README.en.md">English</a>
</p>

[![配置器预览，左侧按实物布局选择键帽，右侧设置快捷键](preview.png)](https://notwizard.github.io/openmicro-web/)

## 第一次改键

用 USB 数据线接上键盘，退出其他 OpenMicro 配置程序。打开桌面版 **Chrome 或 Edge**，访问[网页版](https://notwizard.github.io/openmicro-web/)或直接打开下载的 `OpenMicro-Web.html`。无需安装 App、插件或后台服务。

1. **连接**　首次点「连接键盘」并选择 OpenMicro。之后用同一浏览器打开同一来源的页面，只有一块已授权的键盘时会自动读取板载配置。未授权或有多块时需手动连接。连接不会写入，请先导出备份。
2. **选键**　在「实物」视图点击键帽。切到「键位」视图，可以同时查看 13 个按键的映射。
3. **设置**　点「录制快捷键」，在电脑键盘上按下组合键。按 Esc 取消。Ctrl、Shift、Alt、Cmd 均区分左右。要单独绑定右 Command，按下并松开右 Command 即可。也可手选「右 Cmd」，主键选「仅修饰键」。
4. **保存**　点「保存到键盘」，核对每项改动，再点「确认保存」。等页面显示「键盘已确认保存，回读一致」后再拔线。

切换键帽、旋钮方向或摇杆方向会保留当前页面的草稿。保存后再关闭网页，下一次连接时以键盘实物配置为准。

**试试一键截图。** 在 Mac 上选中星形键，勾选左 Shift 和左 Cmd，主键选 4。保存后，即可用星形键触发区域截图。换到 Windows 时，Cmd 对应 Win 键，快捷键的含义由当前系统决定。

## 快速找键

点击「主键」打开搜索面板。输入 `F13`、`回车`、`左箭头` 等即可匹配。用方向键移动，回车确认，Esc 取消。也可以点选常用、字母、数字符号、功能键、导航编辑或小键盘组。

## 用透明键打开或切换 Mac 应用

1. 选择第二排的任意一颗透明键（03–06），点击「打开应用」。选择预设或粘贴访达里的应用路径。预设不是电脑上实际安装的应用列表，请核对路径。
2. 选一个未占用的启动快捷键，应用到草稿，再保存到键盘。Codex 默认使用 `⌃⌥⌘K`，Antigravity 使用 `⌃⌥⌘A`。Codex 的预设路径为 `/Applications/ChatGPT.app`，独立版可选 `Codex.app`。
3. 点「下载 Mac 快速操作」，解压并安装其中的 `.workflow`。它只使用系统自带的「启动应用程序」动作。进入「系统设置 → 键盘 → 键盘快捷键 → 服务」，找到对应的 OpenMicro 操作，设置与键盘相同的快捷键。也可在 Raycast 中直接给应用分配相同热键，两种方法选一种。
4. 关闭网页试用。若个别应用拦截服务快捷键，换一组快捷键并同步修改 Mac 设置，或使用启动器的全局热键。停用时在系统服务设置取消勾选，按需移除 `~/Library/Services` 下对应的工作流。

键盘只保存按键组合，应用关联由 Mac 处理。应用名和路径仅保存在当前浏览器和导出的 JSON 中；在其他电脑上使用需要重新绑定。网页不会自动执行下载的操作或更改系统设置。

## 可以配置什么

| 控件 | 可用设置 |
| --- | --- |
| 13 个按键 | 单键、修饰键组合、媒体键或禁用。按下实物按键时，对应位置会高亮 |
| 旋钮 | 顺时针、逆时针和按压可分别设置，例如调高音量、调低音量和静音 |
| 摇杆 | 四个方向和按压可分别设键。也可以选择鼠标指针或调色拖动模式，调节速度和阈值 |
| 触摸区 | 轻点可绑定一个动作。保留固件预留的两个滑动槽位 |
| 灯光 | 调整亮度，分别设置按键灯和底灯的彩虹效果或固定颜色。预览颜色仅供参考 |
| 配置文件 | 导入、导出 JSON。在保存确认框中也可以下载写入前的备份 |

支持 22 个可配置输入，写入时保留全部 24 个槽位。板载快捷键可离开网页独立工作。打开应用需在 Mac 上绑定一次系统快捷键。键盘不执行脚本或多步宏。

## 实机验证

**已验证拔插后保留键位。** 在 macOS 27.3.1 的 Chrome 上连接固件 0.9.0 的 OpenMicro，把星形键从 `F13` 改成 `Ctrl + F13` 并保存。拔掉 USB 再接入，网页和独立 USB 读取都确认新键位仍在。恢复 `F13` 后，24 个槽位、灯光与摇杆参数均与测试前一致。

| 设备或环境 | 验证情况 |
| --- | --- |
| 原生模式，固件 0.9.0 | 通过实机连接、写入、回读、断电重连和恢复测试 |
| 原生模式，固件 0.10.0、0.10.1 | 已开放连接，尚未实机验证 |
| 其他固件、Codex Micro 兼容模式 | 不支持写入 |
| 桌面版 Chrome | 已在 macOS 实测。Edge 和其他系统尚未完成相同的实机测试 |

## 备份、恢复与隐私

- **恢复备份**　连接设备，导入先前导出的 JSON，核对差异后保存。也可导入官方 OpenMicro 0.15.0 的原生模式纯设备输出配置，只读取当前方案。含桌面自动化的配置会被拒绝。
- **保存失败**　先导出草稿，拔插键盘后重新读取，与备份比较。写入途中断电可能造成部分修改，请勿盲目重试。
- **键位又变了**　官方桌面应用启动时可能自动把本机方案同步到键盘。请退出其他配置程序，避免多个页面同时编辑。
- **数据去向**　配置、快捷键录制和备份均在本地处理。网页没有分析脚本。在线版从 GitHub Pages 加载静态资源，离线版内嵌所有代码和图标。

<details>
<summary>连接失败或想了解写入流程？</summary>

确认 USB 线支持数据传输，浏览器允许 HID 访问，键盘处于 OpenMicro 原生模式。Linux 用户还需要检查设备访问权限。设备标识为 `1209:0001`，厂商集合为 `FF60:0061`。

保存前，页面再次读取固件、模式和设备配置。如果其他程序改过键盘，本次写入会中止。页面只提交有差异的页和参数，回读临时配置并核对，然后发送一次 `SAVE`，最后再次读取。保存成功提示代表设备已应答且当前值一致。要独立确认断电保存效果，请拔插后重新读取。工具没有刷固件、恢复出厂或切换 USB 身份的命令。

</details>

## 开发与贡献

直接打开 `index.html` 即可开发。运行测试和构建离线文件需要 Node.js 22 或更高版本。

```sh
node --test tests/protocol.test.js
node bundle.cjs
# 可选，需安装 Playwright 和桌面 Chrome。测试只使用模拟设备。
node tests/browser.cjs
node tests/shortcuts.cjs
node tests/picker-apps.cjs
```

[通信协议](protocol.js) · [键盘渲染](board.js) · [页面交互](app.js) · [测试用例](tests)

欢迎提交 [Issue](https://github.com/NotWizard/openmicro-web/issues) 或 Pull Request。报告问题时请附上固件、操作系统、浏览器版本和复现步骤，避免上传含私人信息的配置文件。

## 致谢与许可

本项目是面向 [OpenMicroKbd](https://github.com/conol-ai/openmicrokbd) 的独立社区工具，依据公开的[固件协议](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/README.md)、[键位顺序](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/src/keymap.rs)和[桌面配置格式](https://github.com/conol-ai/openmicrokbd/blob/v0.15.0/app/src/config.rs)实现。感谢原项目开放硬件与固件。

[MIT License](LICENSE) © NotWizard and contributors
