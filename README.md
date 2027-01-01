<h1 align="center">ATK HUB Desktop for Ubuntu</h1>

<p align="center">
  Configure your <strong>ATK A9 Air</strong> in a dedicated desktop window.<br>
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/download/v1.0.0/atk-hub-desktop_1.0.0_amd64.deb"><strong>Download v1.0.0 (.deb)</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/tag/v1.0.0">Checksums &amp; release notes</a>
</p>

<p align="center">
  <a href="docs/device.png"><img src="docs/device.png" width="760" alt="ATK HUB showing a connected ATK A9 Air with 65% battery"></a>
</p>

| DPI presets | Macro editor |
|:---:|:---:|
| [![Four sensitivity levels from 400 to 1600 DPI](docs/dpi.png)](docs/dpi.png) | [![M1 macro editor with recording and input controls](docs/macros.png)](docs/macros.png) |
| Set sensitivity levels and adjust each axis. | Record a sequence or insert mouse and keyboard actions. |

This unofficial Electron client loads [ATK HUB](https://hub.atk.pro/) and includes a USB access rule for the active desktop user. Select any screenshot to open it at full size.

## Install

Target system: Ubuntu 26.04 LTS on x86-64. An internet connection is required. Connect the receiver or cable and run `lsusb -d 373b:120a`. Only this USB ID is supported. Bluetooth is unsupported.

Download the DEB and SHA256SUMS from the release into the same directory. Run these commands there.

```bash
sha256sum -c SHA256SUMS &&
sudo apt install ./atk-hub-desktop_1.0.0_amd64.deb
sudo udevadm control --reload-rules
```

Reconnect the USB device. Open **ATK HUB Desktop → Add Device** and approve access. Select your mouse to see DPI, button mapping and macro options. Available controls depend on firmware and the live ATK service.

<details>
<summary>What should I see before connecting the mouse?</summary>

![ATK HUB waiting for a USB device with the Add Device button visible](docs/home.png)

</details>

## Permissions and removal

Linux can move the pointer while denying raw HID access. The bundled udev rule grants the local active user access to matching hidraw nodes, including from other programs running as that user. The client limits device access to hub.atk.pro and the matching USB ID. Quit the app to end its session. Run it as your normal user.

```bash
sudo apt remove atk-hub-desktop
sudo udevadm control --reload-rules
```

Reconnect the device. A separately installed atk-a9-air-webhid rule remains active until removed.

## Build from source

From the repository root on Ubuntu with curl, unzip and dpkg installed, run

```bash
curl -fL https://github.com/electron/electron/releases/download/v45.8.3/electron-v45.8.3-linux-x64.zip -o electron.zip
bash build.sh electron.zip atk-hub-desktop_1.0.0_amd64.deb
```

The build checks the Electron archive against a pinned SHA-256 digest. The package includes Electron's sandbox helper and license notices. ATK owns its service and branding. This project is independent of ATK.

[Report a problem](https://github.com/Kittanate-Th/atk-driver-for-linux/issues) with your Ubuntu version, USB ID and connection type.
