# 扫码桥 · Scan Bridge

把文字和文件通过屏幕传到手机或另一台电脑，也可用本机浏览器扫描远程会话窗口。可以粘贴普通文本直接扫码复制，也可以拖入 Word、Excel、PPT、PDF、图片、压缩包或整个文件夹。

An offline browser tool for sending text and files from a desktop screen. Receive with a phone camera or scan a shared window using a desktop browser.

![文本扫码界面](docs/images/direct-text.png)

![办公文件传输界面](docs/images/file-transfer.png)

## 下载与运行

从 [Releases](https://github.com/1CWwW/scan-bridge/releases) 下载 **`scan-bridge.html`**，双击并用现代浏览器打开，无需安装 Python、Node.js 或其他运行环境。也可以克隆仓库后打开 `dist/scan-bridge.html`。

电脑发送端的依赖全部嵌入 HTML，运行时没有 HTTP/HTTPS 请求。手机接收网页首次加载需要联网，资源缓存完整后可离线重开；Android 还可选用上游接收应用，但旧应用仍逐卷保存。内容通过屏幕与相机传递，电脑不需要与手机处于同一网络。

**本机接收**可下载 [Windows 本机接收包](https://github.com/1CWwW/scan-bridge/releases/latest/download/scan-bridge-desktop.zip)，解压后双击 `open-desktop-receiver.cmd`，在 Chrome 或 Edge 中选择「扫描窗口 / 标签页」。同一个接收页支持文本二维码和彩色文件码。启动器需要 Node.js，包内也有 Python 启动说明。[本机接收与自托管说明](docs/receiver.md#用电脑扫描窗口或标签页)

## 固定使用 1.5.2 扫描

直接在原来的手机浏览器普通模式打开 [固定 1.5.2 接收页](https://1cwww.github.io/scan-bridge/receiver-v1.5.2/)。电脑发送方式无需改变；也可在发送页“自托管接收地址”中填入该网址，再更新接收二维码。先关闭其他扫码接收标签页，同一浏览器、同一来源已写盘的完整块可以继续恢复，未完成块需重扫。

固定页的采集、解码器及存储代码来自 v1.5.2（`59d30bf`），使用独立程序缓存，保持 1.5.2，不自动切换到默认版本。仅添加固定版本提示并隔离程序缓存命名。选择固定页不会增加光学带宽。无痕模式的存储或相机限制仍由浏览器决定。

## 更新接收页与灰色相机按钮（v1.5.3）

普通模式仍显示旧版时，打开 [更新入口](https://1cwww.github.io/scan-bridge/update-receiver.html)，点击“检查并更新程序”。入口位于旧接收缓存控制范围外，确认新版本已激活后才允许进入。先关闭其他接收标签页，更新不会清除已写盘数据块；未完成块重新打开后需重扫。无须清除网站数据或改用无痕模式。

相机按钮为灰色，表示接收存储尚未就绪，程序尚未请求相机权限。新版在相机附近显示存储状态、错误原文和重新检测入口；后台连续 20 秒无响应会提示，持续报告进度的大文件恢复可以继续。请用浏览器普通模式，先处理页面显示的存储或标签页占用问题。

## 扫描速度与进度（v1.5.2）

相机新帧通知停滞时自动回退为兼容采集，也可在接收页手动选择；不再只依赖可能不更新的视频时间戳。暂停后继续、切换采集方式保留当前块解码状态，电脑须继续发送同一块。刷新或系统重载页面只恢复已写盘完整块。新增采集帧率、提交 / 返回数量与解码等待提示，单帧解码超过 30 秒会明确报错；提示不再把上一次识别成功显示成持续接收。升级缓存重新获取配套资源。

源码 / 文本通常能大幅压缩，压缩包、视频等未必如此。本地实际恢复一个不可压缩的 8 MiB 数据块需要约 1,131 张有效码图，5 FPS 理想情况也约 3 分 46 秒；这不是手机实测速度。建议手动等手机写盘后切块；定时循环默认停留改为 600 秒，仍无接收确认。详见 [扫描诊断](docs/receiver.md#当前数据块进度慢时)。

## 支持哪些内容

| 内容 | 用法 | 手机收到什么 |
| --- | --- | --- |
| 普通文字、会议记录、网址、代码 | 粘贴文本，生成黑白二维码 | 扫码读取并复制原文 |
| 单个 Word / Excel / PPT / PDF / 图片等文件 | 拖入文件，点击“准备发送” | 原文件，保留原格式和原字节 |
| 多个文件、文件夹 | 拖入后准备发送 | ZIP / 大批量 TAR，解压恢复目录与原文件 |
| 长文本、文件加说明 | 文件模式中粘贴文字说明 | ZIP 内的 `pasted-text.txt` 和所选文件 |

不限制扩展名：DOC / DOCX、XLS / XLSX、PPT / PPTX、WPS 文件、PDF、TXT、图片、音视频及其他二进制文件都按原字节处理。不依赖 Office，不转换文档格式。手机查看、编辑或播放文件，需要对应软件。

默认**单文件保持原格式，多文件自动打包**。小批量生成 ZIP，原始内容超过 64 MiB 自动改为流式 TAR；也可手动选 TAR。现有 ZIP 按普通原文件处理。摘要和开发目录过滤默认关闭，普通文件夹中的 `build`、`target` 不会自动排除。

## 电脑与手机

| 设备 | 使用方式 | 说明 |
| --- | --- | --- |
| Windows、macOS、Linux 电脑 | Chrome / Chromium / Edge / Firefox 等现代浏览器打开本地 HTML | 文件模式需要图形加速；文件夹拖入受浏览器支持影响，可改用“选择文件夹” |
| iPhone / iPad | Safari 打开 [网页接收端](https://1CWwW.github.io/scan-bridge/receiver/) | 允许相机，自动写盘并恢复进度，固定 B 模式 |
| Android（小米、OPPO、vivo、三星等） | 支持相机的浏览器打开接收页，或使用 [CFC 接收应用](https://github.com/sz3/cfc/releases) | CFC 上游当前正式支持 arm64-v8a，适用范围以其说明为准 |
| HarmonyOS、其他手机系统 | 支持相机与相关网页能力的系统浏览器打开接收页 | 先用小文件验证，不假设这些系统都能安装 Android 应用 |

文本模式使用支持**纯文本读取和复制**的扫码工具。部分系统相机只处理网址而不显示完整文本，需换用文本扫码工具。手机品牌不参与编码；实际接收能力取决于浏览器、相机和接收工具。

## 快速使用

**传文字**：粘贴文字并点击“生成文本二维码”。手机可直接扫单张普通文本码，也可在扫码桥接收页选择“文本 · 黑白二维码”，扫到后复制或保存为 TXT。需要接收多张时，发送端勾选“长文本由扫码桥自动拼接”，每扫到一张再翻页，扫齐后会自动拼接并校验。

**传文件**：切换文件模式 → 拖入或选择文件 → “准备发送” → 手机扫描小二维码打开接收页并允许相机 → 电脑“开始传输” → 手机对准完整彩色动画 → 接收完成后保存原文件或解压 ZIP。

**v1.5 新增大文件自动接收。** 手机打开 [扫码桥接收页](https://1CWwW.github.io/scan-bridge/receiver/)，每块会校验并写入浏览器磁盘存储，支持乱序、去重、刷新恢复、缺块提示和整文件 SHA-256。收齐后点击“保存完整文件”，无需逐卷保存或手动合并。逻辑文件没有 20 MB 或 2 GB 固定上限，实际容量取决于浏览器配额和设备空间。手机上的多 GB 接收和最终导出仍属于待实机验证的能力。

发送端保留安全的 8 MiB 光学数据块，避免固定内存编码器因单次流过大而崩溃；超过 8 MiB 自动切块。可按手机提示手动切换，或选择定时循环所有块，缺块按块号补扫。**定时切换没有接收确认**，停留时间需要按实测进度调整。小文件仍直接保留原格式，多文件或大文件夹使用 ZIP / TAR。

[自动接收界面](docs/images/receiver.png) · [大文件与接收协议说明](docs/large-files.md) · [自托管接收页](docs/receiver.md)。仍可使用旧 CIMBAR/CFC 接收器保存 `.sbpart`，再用附带的 HTML / Python 工具还原；旧 HTML 合并器在没有流式写盘接口时限 128 MiB，此限制不适用于新的 OPFS 自动接收页。

扫码吞吐量仍受光学链路限制：**即使实际达到 100 KiB/s，2 GiB 的纯数据也要约 5.8 小时**，还未计冗余和操作时间。取消容量限制并不提高传输速度。完成状态以手机为准，电脑没有接收反馈通道。

详细操作见 [使用说明](docs/usage.zh-CN.md)，平台验证范围见 [兼容性说明](docs/compatibility.md)。

## 开发与测试

Python 3.10+ 使用标准库离线构建，并校验本地依赖 SHA-256：

```sh
python3 source/build.py
```

输出 `dist/scan-bridge.html`、兼容早期入口的 `dist/code-bridge.html` 和可检查的 `dist/cimbar-engine.html`。还会生成离线分卷还原页面 `dist/merge-parts.html` 和标准库合并脚本 `dist/merge-parts.py`。还会生成 `dist/receiver/`，包含相机接收页、持久存储 Worker、离线缓存及本地 WASM 解码器。构建结果可重复生成。

测试需要 Node.js 22+ 和 Python 3.10+，首次安装测试依赖需联网：

```sh
npm ci
npx playwright install chromium
python3 -m pip install -r tests/requirements.txt
python3 source/build.py
python3 tests/create_documents.py
npm test
python3 tests/verify_plain_decode.py
python3 tests/verify_code_zip.py
python3 tests/verify_documents.py
python3 tests/verify_large_files.py
```

Linux CI 使用 `npx playwright install --with-deps chromium`。可设置 `CHROME_PATH` 指向现有 Chrome / Chromium。测试产物写入忽略目录 `test-results/`，办公文档和其他样例全部是合成内容。

工作流在 Windows、Ubuntu、macOS 上检查构建和 Chromium 集成测试。覆盖真实磁盘拖入、独立 QR 解码、Office 与二进制文件原字节校验、单文件直传、多文件 ZIP、目录和空文件、可选摘要、编辑失效、动画启停及发送端离线运行。大文件测试实际完整读取一个超过 2 GiB 的文件并验证首末卷，单次读取最多 8 MiB；35 MiB 样例完成浏览器及独立 Python 合并，并独立检查 TAR 路径与校验值。新接收器还实际接收并导出 201 MiB 文件，覆盖乱序、去重、损坏数据、撕裂日志、刷新恢复、单写入锁及离线重开；本地普通 Chrome 还完整接收、写盘、导出并独立校验了 2 GiB + 129 字节文件。17 MiB 可压缩文件通过真实生成的彩色帧、原版 WASM 解码器和 OPFS 完整恢复；另以 1080 × 1920 画布完整恢复 8 MiB 随机数据块并独立核对 SHA-256。相机停滞回退、恒定时间戳、暂停继续、单帧超时有独立回归测试。**真实手机摄像头链路仍需各设备实测**，自动测试不等同于认证所有品牌手机。

## 许可证与上游

自有界面、构建工具和测试采用 [MIT](LICENSE)。**CIMBAR 及其修改部分采用 MPL-2.0**；其他库及底层依赖保留各自许可证。发行文件嵌入完整授权声明。

来源、版本和对应源码见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。感谢 [CIMBAR](https://github.com/sz3/libcimbar)、[CFC](https://github.com/sz3/cfc)、[fflate](https://github.com/101arrowz/fflate)、[js-sha256](https://github.com/emn178/js-sha256) 和 [Project Nayuki](https://www.nayuki.io/page/qr-code-generator-library)。
