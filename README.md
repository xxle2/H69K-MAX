# H69K MAX 移植版

适用于 HINLINK H69K MAX，RK3568，板型标识 `hinlink,opc-h69k`。这是个人移植的 Mwrt 版本，基于 ImmortalWrt 24.10。上游版本和移植修订号分开维护。

[下载最新升级包](https://github.com/xxle2/H69K-MAX/releases/latest) · [历史版本](https://github.com/xxle2/H69K-MAX/releases)

## r2.17 维护版

USB OTG 网络模式新增 **NCM（CDC Network Control Model）**。内核启用 `CONFIG_USB_CONFIGFS_NCM`、`CONFIG_USB_F_NCM` 和 `kmod-usb-gadget-ncm`，OTG 页面增加 NCM 选项；NCM 在设备和电脑端均可使用 CDC NCM 驱动，支持以太网帧聚合。当前版为 **r2.17**（整数 OTA 序号 20，GitHub 标签 `port-r20`）；r2.16 使用序号 19。

## r2.16 维护版

新增「服务 → USB OTG 管理」页面，沿用 H69K MAX 移植版的紫色渐变主题。页面显示控制器、当前 Host/Device 角色、USB 绑定状态和设备服务状态，支持切换 Host/Device、USB 网络 RNDIS/ECM、ADB 调试、串口桥接，并把配置写入 `/etc/config/h69k_usb`、随系统启动生效。USB2 OTG 与 SATA0 共用 PHY 的处理保持 r2.15 的修复不变。r2.16 使用序号 19，GitHub 标签 `port-r19`；r2.15 使用序号 18。

## r2.15 维护版

基于 Mwrt 5.1.1169，修复内置 128G M.2 SATA SSD 不识别的问题。r2.6 为 Type-C USB2 OTG 启用 `usb@fcc00000` 时，同时引用了与 SATA0 共用的 USB3 PHY；该 PHY 被 USB3 占用后，`ata1` 一直 `SATA link down`。r2.15 保留 USB2 OTG，但移除 `usb@fcc00000` 的 USB3 PHY 引用，让 SATA0 独占该 PHY，恢复内置 M.2 SSD。r2.15 使用序号 18，GitHub 标签 `port-r18`；上一版 r2.14 使用序号 17。

## r2.14 维护版

基于 Mwrt 5.1.1169，合并近期维护。r2.14 使用序号 17，GitHub 标签 `port-r17`；上一版 r2.13 使用序号 16，r2.12 使用序号 15，r2.11 使用序号 14，r2.10 使用序号 13，r2.9 使用序号 12，r2.8 使用序号 11，r2.7 使用序号 10，r2.6 使用序号 9，r2.5 使用序号 8，r2.4 使用序号 7，r2.3 使用序号 6，r2.2 使用序号 5，r2.1 使用序号 3。

- 蜂窝管理按模组能力显示拨号、漫游、锁频等选项。信号曲线平滑显示，导出保留原始采样。调整 5G 模组温度缓存有效期，减少周期性断点。
- 无线设置支持启停热点、单频网卡和重新检测。重新检测会修复旧 UCI 中失效的无线路径，适配同型号 MT7916 在不同机器或 PCIe 路径上的识别；新增热点默认关闭。
- 在线更新增加自动镜像选择、清单签名校验，以及每 24 小时自动检查 H69K MAX 移植版。发现新版会在页面顶部提示并进入通知中心；不会自动下载或升级。自动检查受「自动检查更新」开关控制。检查/下载默认先走当前出口，失败时按源地址自动尝试其他默认路由（5G、USB 网卡、第二 WAN 等），保留本机 DNS；也可在 `/usr/share/h69k-ota/egress` 追加接口名或源地址。
- 全量镜像增量更新：发布时同时提供全量包和相邻版本的 `zstd` 增量；设备在 eMMC 保存当前版本的完整基准镜像，校验基准后用增量还原完整镜像，仍按原签名和 SHA-256 校验后刷写。没有基准、版本不相邻、增量下载或还原失败时自动下载全量；首次从 r2.3 升级到 r2.4 仍为全量，r2.4 在后台准备基准后，后续相邻小版本可走增量。
- r2.5 修复基准镜像种子逻辑：后台准备基准时复用自动检查已经选定的出口和源地址，避免重复探测；检查发现没有基准时会复用当前版本清单并在后台下载保存。
- r2.6 重新启用 H69K MAX Type-C 的 RK3568 USB2 OTG：打开 `usb@fcc00000` 与 `usb2phy@fe8a0000/otg-port`，启用 DWC3 dual-role、gadget 和 RNDIS/ACM/CDC 模块。默认 Device；`h69k-usb-mode host|device|status` 切换角色，`h69k-usb-gadget ether|serial|cdc|none` 加载/卸载基础 gadget；`/etc/config/h69k_usb` 可配置开机模式。内核已验证 Device 模式 UDC 和 `g_ether` 生成 `usb0`，Host 模式注册 xHCI root hub；本环境未接 Type-C 外设做物理枚举测试。ADB/FunctionFS、RNDIS+ACM 复合 gadget 和 Type-C 隐藏 TTL UART 尚未包含在 r2.6。
- r2.7 修复每次重启后历史短信再次通知的问题：短信元数据只返回本次开机后到达的未读短信，不再按程序文件时间把旧短信重复推出。移植版更新提示合并进原版系统更新通知，不再额外显示独立的移植版横幅。
- r2.7 调整菜单：短信转发移到短信管理下方，USB 网络摄像头从蜂窝设置移到系统选项分组；旧摄像头地址保留兼容入口。
- r2.8 增加 Type-C 复合 gadget：RNDIS 网卡 + 两个 ACM 串口 + FunctionFS ADB，三个功能可同时存在。`h69k-usb-gadget composite` 创建并启动，`h69k-usb-gadget none` 关闭；r2.8 起默认 UCI `gadget` 为 `composite`，从 r2.7 升级时自动把旧的默认 `none` 迁移为 `composite`。ADB 使用静态 adbd（来自 mu300-linux/AOSP，见其 `tools/adbd/build.sh`），默认开放认证：任何能接上 Type-C 的电脑都会得到 root shell；请按实际安全需要关闭或改用密钥。
- r2.9 修复在线更新页面的版本标签仍显示 `r11`/`r10` 的问题，实际使用界面中的 `portLabel` 映射已补齐 r2.7、r2.8、r2.9。
- r2.10 新增增强版「CPU 性能优化调节」页面（保留原 CPU 频率页并改名为「CPU 频率」）：按 H69K 实际 IRQ 自动分类 5G USB、Wi-Fi、网口、存储；实时采样中断占比、CPU 占用与网络软中断；提供原厂均衡、5G 吞吐增强、无线响应优先、全核开放四个预设与拓扑预览；支持 RPS/XPS packet steering、6 项 TCP 稳定参数、开机与热插拔自动重应用，并校验 `effective_affinity`，写入不生效会明确报错。
- r2.11 将 CPU 性能优化界面按 H69K 现有 Mwrt 主题重做：紫色渐变调度头图、玻璃感卡片、品牌蓝/紫按钮与选中态，保留全部原有功能与数据。
- r2.12 修复历史短信在重启后再次弹通知：短信通知改用短信原始 `timestamp` 判断是否属于本次开机后，并对两个模组来源中的重复记录去重；开机时从模组重新导入的旧短信不再算作新短信。
- r2.13 新增「5G 天线」页面：读取 RM520N 的 `AT+QRSRP`/`AT+QENG`，显示主集、分集、MIMO1、MIMO2 四路 RSRP、RSRQ/SINR、频段/PCI、有效路差值和最近约 96 秒趋势，用于手动物理对准参考；不改变基站波束。H69K 的 RK3568 与 H5000M 的 MT7987 平台不同，未移植 Higo2 的 CPU 超频。
- r2.14 修正 H69K CPU 型号：RK3568 实际为 4 核 Cortex-A55（CPU part 0xd05），CPU 性能优化页不再显示 Cortex-A53。
- 跨页切换在菜单展开或悬停时预取管理员 HTML（8 秒私有缓存）和对应 view 模块，覆盖所有 view/template 页面；首页空闲预取常用页。动作型菜单（如释放内存）不预取。预取层独立为 `mwrt-prefetch.js`，并在菜单数据中标记安全目标。
- 保留 r2 的 USB 摄像头、USB 声卡、音乐播放器、通知中心和 OLED 小猫，不含鲲鹏无限。

## A/B 双系统调研结论（r2.5）

r2.5 调研了 H69K MAX 的 bootloader 与升级链路，结论是当前 vendor U-Boot 上不适合直接实现带自动回退的 A/B 双系统：

- U-Boot 2024.10 ImmortalWrt，`bootcmd=bootflow scan -lb`；`boot.scr` 固定从 p1 读取 `kernel.img`、以 p2 作为 rootfs。没有 bootcount、altbootcmd、bootmenu，也没有可持久保存的环境配置（`fw_printenv` 无配置）。
- eMMC 只有一个 boot 分区和一个 rootfs 分区；`sysupgrade` 在分区布局变化时会整盘写入，镜像内还内嵌 vendor U-Boot。
- 要安全实现 A/B，需要改 vendor U-Boot/分区表、实现 bootcount/失败回退和只写非活动槽的升级器，并具备变砖恢复手段。

因此 r2.5 不修改 bootloader，不启用 A/B；保留全量+增量更新、基准镜像和校验失败回退全量。该结论供后续具备 U-Boot 源码和串口恢复条件时继续。

## 内置功能

| 组件 | 版本 | 使用位置 |
| --- | --- | --- |
| USB 网络摄像头 | 1.5.4 | 首页 USB 设备预览或 Mwrt 商店 |
| USB 音频驱动、ALSA 与 FFmpeg | 1.0.1 | 插入兼容的 USB 声卡后使用 |
| 音乐播放器 | 1.0.1 | 首页播放器可选浏览器或 USB 声卡输出 |

包含音乐分区管理、通知中心、首页接线图、SIM 卡槽指示和 OLED 小猫。未内置鲲鹏无限。已安装旧版独立插件的用户升级后请先查看当前版本，避免用旧包覆盖内置组件。

## 在线更新

1. 在「系统选项 → 在线更新」找到「H69K MAX 移植版」，点击「检查移植版更新」；开启「自动检查更新」后会每 24 小时在后台检查，发现新版会提示。
2. 有新版时查看说明，点击「下载并校验」。路由器使用内置 usign 公钥验证更新清单，核对机型、文件大小和 SHA-256，再运行系统升级预检。
3. 先导出配置备份，保存独立插件的安装包。点击「升级并重启」，确认后才刷写。设备会断网重启，请保持供电。默认按系统规则保留配置，手动安装的插件可能需要重新安装。

旧固件没有移植版入口时，请从正式发布页下载 `h69k.img.gz`，核对 SHA-256 后，通过本机 LuCI 的备份与升级页面手动上传一次。仅适用于分区兼容的同型号设备。不要强制刷写，也不要用 H5000M 或其他机型固件。

## 发布文件

| 文件 | 用途 |
| --- | --- |
| `h69k.img.gz` | H69K MAX squashfs 系统升级镜像 |
| `h69k.json` 和 `h69k.sig` | 版本、大小、摘要、说明和清单签名 |
| `SHA256SUMS` | 手工核对下载文件 |

仓库保存更新工具和说明。镜像只存放在 Releases 中，不含路由器的运行备份和发布私钥。验签公钥指纹为 `3db6d8ae94406d61`。使用已信任的公钥可执行 `usign -V -m h69k.json -p port.pub -x h69k.sig`，再核对清单内的镜像摘要。

固件包含第三方组件，相关名称和权利归各自作者。此项目与官方升级服务独立。
