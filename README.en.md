<p align="center">
  <a href="https://notwizard.github.io/openmicro-web/"><img src="assets/icon.png" alt="OpenMicro Web" width="128" height="128"></a>
</p>

<h1 align="center">OpenMicro Web</h1>

<p align="center">Remap your OpenMicroKbd in the browser. Save to the board, close the tab and keep using your shortcuts.</p>

<p align="center">
  <a href="https://github.com/NotWizard/openmicro-web/releases/latest"><img alt="Release v1.2.0" src="assets/badges/release.svg"></a>
  <a href="https://developer.chrome.com/docs/capabilities/hid"><img alt="WebHID" src="assets/badges/browser.svg"></a>
  <a href="#hardware-test"><img alt="Tested on firmware 0.9.0" src="assets/badges/firmware.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="assets/badges/license.svg"></a>
</p>

<p align="center">
  <strong><a href="https://notwizard.github.io/openmicro-web/">Open configurator</a></strong> ·
  <strong><a href="https://github.com/NotWizard/openmicro-web/releases/latest/download/OpenMicro-Web.html">Download offline HTML</a></strong> ·
  <a href="https://github.com/NotWizard/openmicro-web/issues">Report a bug</a> ·
  <a href="README.md">简体中文</a>
</p>

[![Hardware view and shortcut editor](preview.png)](https://notwizard.github.io/openmicro-web/)

## First remap

Connect the board with a USB data cable and quit other configurators. Open the [web app](https://notwizard.github.io/openmicro-web/) or the downloaded HTML in desktop Chrome or Edge. The interface is in Simplified Chinese. No app, extension or background service is required.

1. Click **连接键盘** (Connect), then choose OpenMicro. On later visits, a single previously authorized device on the same origin is read automatically. Multiple devices require a manual choice. Connecting never writes. Use **导出配置** (Export) to keep a backup.
2. Click a key in **实物** (Hardware) or select **键位** (Mappings) to see the current assignments.
3. Click **录制快捷键** (Record) and press the shortcut on your computer keyboard. Ctrl, Shift, Alt and Cmd distinguish left from right. For right Command alone, press and release it, or choose **右 Cmd** with **仅修饰键**. Esc cancels. Edits stay in the tab while you switch controls.
4. Click **保存到键盘** (Save to keyboard), review the differences and choose **确认保存** (Confirm). Keep the board connected until it acknowledges the save and readback matches.

For example, to take a region screenshot on macOS, select the star key, enable Shift and Cmd, choose 4 and save. Cmd maps to the Windows key on Windows.

## Find a key

Click **主键** (Main key) to search for a key by name, browse six groups, or use the arrows and Enter. Esc cancels.

## Launch or focus an app on macOS

Choose a translucent key (03–06), click **打开应用** (Open app) and pick a preset or paste a Finder path. Verify the actual path. The Codex preset targets ChatGPT.app, with a separate Codex.app option. Apply the draft and save to the board.

Download the Mac Quick Action, unzip and install the workflow, then assign its matching shortcut under System Settings → Keyboard → Keyboard Shortcuts → Services. It uses only the built-in Launch Application action. Alternatively, assign the same hotkey in Raycast. If an app intercepts the shortcut, change it on both sides. Disable obsolete shortcuts in Services and remove their workflows from `~/Library/Services` as needed.

The board stores only a key combination. The Mac handles activation even with the page closed. Labels and paths stay in browser storage and exported JSON. Each Mac needs its own setup.

## Controls

| Input | Options |
| --- | --- |
| 13 keys | Key with optional modifiers, media control or disabled. Press a physical key to see it light up on screen. |
| Rotary encoder | Clockwise, counterclockwise and press actions |
| Joystick | Four directions and press in key mode, plus pointer and color-grading modes with adjustable speed and threshold |
| Touch pad | Tap action. Two reserved swipe slots are preserved. |
| Lights | Brightness, rainbow or solid colors for key lights and underglow. Preview colors are approximate. |
| Backup | JSON import and export, with a second chance to download the original settings before writing |

The board has 22 configurable inputs and 24 stored slots. App launching requires a one-time Mac shortcut binding. The board does not run scripts or multi-step macros.

## Hardware test

On macOS 27.3.1 with Chrome and firmware 0.9.0, we changed the star key from `F13` to `Ctrl + F13`, saved, unplugged the USB cable and reconnected it. Both the browser and an independent USB read confirmed the new mapping. After restoring `F13`, all 24 slots, lights and joystick settings matched the original backup.

| Environment | Status |
| --- | --- |
| Native OpenMicro, firmware 0.9.0 | Connection, write, readback, power cycle and restore verified |
| Native OpenMicro, firmware 0.10.0 and 0.10.1 | Enabled, awaiting hardware verification |
| Other firmware or Codex Micro compatibility mode | Writes unavailable |
| Desktop Chrome | Tested on macOS. Edge and other operating systems still need hardware testing. |

## Data and recovery

- To restore a backup, choose **导入** (Import), review the differences and save. The native output-only profile from OpenMicro 0.15.0 is also accepted. Profiles with host actions are rejected.
- If a write is interrupted, export the draft, reconnect the board and compare it with your backup before retrying. Other configurators may rewrite the device on launch. Edit in one tab at a time.
- Configuration, key recording and backups stay local. No analytics are included. GitHub Pages serves static files. The offline HTML embeds all code and icons.

<details>
<summary>Connection and write protocol</summary>

Check the USB data connection, browser permissions, native mode and Linux device permissions where applicable. The vendor collection is `FF60:0061` on USB `1209:0001`.

Saving checks the firmware, device mode and current settings for external changes, writes changed pages and parameters to RAM, and compares the temporary configuration before issuing a single `SAVE`. A second read verifies the active values. Reconnect the board to check persistence after power loss. The tool does not flash firmware, reset the board or switch USB identities.

</details>

## Development

Open `index.html` directly. Use Node.js 22+ for the test suite and single-file build.

```sh
node --test tests/protocol.test.js
node bundle.cjs
# Optional browser test with Playwright and desktop Chrome. Uses only a mock device.
node tests/browser.cjs
node tests/shortcuts.cjs
node tests/picker-apps.cjs
```

[Protocol](protocol.js) · [Hardware rendering](board.js) · [Interface](app.js) · [Tests](tests)

Issues and pull requests are welcome. Include the firmware, OS, browser version and steps to reproduce. Keep personal configuration files private.

## Credits and license

An independent community project for [OpenMicroKbd](https://github.com/conol-ai/openmicrokbd). Thanks to the upstream developers for publishing the [firmware protocol](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/README.md), [slot order](https://github.com/conol-ai/openmicrokbd/blob/v0.12.1/fw/src/keymap.rs) and [desktop configuration format](https://github.com/conol-ai/openmicrokbd/blob/v0.15.0/app/src/config.rs).

[MIT License](LICENSE) © NotWizard and contributors
