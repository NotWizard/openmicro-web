# OpenMicro Web

[打开网页版](https://notwizard.github.io/openmicro-web/) · [离线单文件](https://github.com/NotWizard/openmicro-web/releases/tag/v0.2.0) · [反馈问题](https://github.com/NotWizard/openmicro-web/issues)

用浏览器给 [OpenMicroKbd](https://github.com/conol-ai/openmicrokbd) 配置快捷键。键位保存在键盘上，关闭网页后依然可用。无需安装 App、扩展、驱动或后台服务。

A standalone WebHID configurator for OpenMicroKbd in native mode. Use desktop Chrome or Edge. Read the board, edit shortcuts, review the changes and save to onboard flash. No runtime dependencies or cloud account. This independent project is not affiliated with the hardware vendor.

![实物视图与键位设置](preview.png)

「实物」视图显示图标、透明键帽和灯光示意。「键位」视图显示当前映射。点击旋钮和摇杆可继续选择方向或按压。灯光按草稿预览，实际色彩和亮度取决于硬件。

## 第一次使用

1. 退出其他 OpenMicro 配置程序。通过 USB 数据线连接键盘，在桌面版 Chrome 或 Edge 打开[配置页面](https://notwizard.github.io/openmicro-web/)。
2. 点「连接键盘」，在浏览器的设备列表中选择 OpenMicro。连接时仅读取。预览模式显示示例布局，请以实物读取结果为准。
3. 先点「导出配置」保留原始备份。选中键帽再点「录制快捷键」，用电脑键盘按下组合键。Esc 取消录制。浏览器或系统拦截的快捷键请手动选取。
4. 点「保存到键盘」，核对所有变更，确认后保持连接，直到设备确认保存且回读一致。
5. 关闭网页即可使用。要确认掉电保存效果，请拔插后重新连接并检查键位。官方桌面应用可能自动同步其当前配置，覆盖其他工具写入的键位。

例如，想让按键 01 在 macOS 触发区域截图，选中 01，勾选 Shift 和 Cmd，主键选 4。Windows 下 Cmd 对应 Win 键，复制通常用 Ctrl + C。

## 支持范围

- 原生模式 OpenMicro，USB 1209:0001，厂商集合 FF60:0061。版本白名单为 0.9.0、0.10.0、0.10.1。Codex Micro 兼容模式及其他硬件不会进入写入流程。
- 13 个键位，旋钮顺时针、逆时针和按压，摇杆四向和按压，以及触摸轻点。另两个预留槽位原样保留。按下实物时可观察页面高亮。
- 单个键码和修饰键、媒体键、禁用、摇杆模式与阈值、灯光亮度及按键灯和底灯配色。摇杆处于鼠标或调色模式时，由固件控制移动与按压。
- 导入导出本工具的 JSON，兼容官方 0.15.0 原生模式的纯设备输出配置。仅导入当前原生配置，不运行脚本，也不还原桌面程序的自动化、标签或其他配置组。
- 推荐支持 WebHID 的桌面版 Chromium 浏览器。连接失败时检查浏览器权限、数据线、固件、其他占用接口的程序。Linux 还需确认设备访问权限。

## 写入和隐私

页面仅在点击连接后申请设备访问。配置、录制和备份在本地处理。没有分析脚本或第三方运行时依赖。直接访问线上版时，静态资源由 GitHub Pages 提供。也可下载发行版 HTML，离线打开。

保存前再次读取版本、模式、全部键位和设备参数，避免覆盖其他程序的修改。只写有差异的页及设置，回读临时配置完全匹配后才发一次 SAVE，然后再次读取。固件会把整个当前配置持久化，回读验证的是当前运行值。没有固件升级、重置或切换 USB 身份的命令。

写入中断时不能保证事务原子性。若临时写入失败且连接仍可靠，工具会尝试恢复初始运行值。若保存应答丢失、回读异常或连接断开，请先导出草稿、拔插重读，再比较原始备份。请勿同时在多个标签页或多个配置程序里编辑。

## 测试状态

当前为预发布。已用 0.9.0 实物只读获取协议报文，离线核对解析结果。Chrome 自动化使用模拟 HID 设备，覆盖连接、录制、编辑、导入导出、确认、写入回读和断线。尚未验证浏览器直连实物的写入及重新上电，也未在 0.10.x 实物上验证。

## 开发

直接打开 index.html，或使用本地静态服务器。Node.js 22+ 可运行测试及构建单文件。

```sh
node --test tests/protocol.test.js
node bundle.cjs
# 可选，开发者环境需有 Playwright 和桌面 Chrome
node tests/browser.cjs
```

- protocol.js 负责原生 HID 通信、配置校验和写入流程。
- board.js 绘制可交互的 SVG 键盘预览。
- app.js 管理页面、快捷键录制、草稿与确认交互。
- tests/mock.js 仅用于测试，模拟设备不会打包进页面。

参考 [OpenMicroKbd 固件协议](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/README.md)、[键位顺序](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/src/keymap.rs) 和 [桌面配置格式](https://github.com/conol-ai/openmicrokbd/blob/v0.15.0/app/src/config.rs)。网页独立实现，按 [MIT](LICENSE) 许可发布。
