<h1 align="center">ATK HUB Desktop for Ubuntu</h1>

<p align="center">
  Choose ATK HUB online or OpenATK offline in one Ubuntu application.<br>
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/download/v2.1.1/atk-hub-desktop_2.1.1_amd64.deb"><strong>Download v2.1.1 (.deb)</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/tag/v2.1.1">Checksums &amp; release notes</a>
</p>

## Choose a mode

Open the **Mode** menu in the application window. Online opens on first launch, including after an upgrade from 2.0.x. The app remembers your last choice.

| Online · Ctrl+1 | Offline · Ctrl+2 |
|:---:|:---:|
| [![ATK HUB with A9 Air connected](docs/device.png)](docs/device.png) | [![OpenATK simulated mouse](docs/offline-demo.png)](docs/offline-demo.png) |
| Loads [ATK HUB](https://hub.atk.pro/) over the internet. Choose **Add Device**. | Runs the bundled [OpenATK](https://github.com/SunnybeeXD/OpenATK) controls locally. Choose **Connect mouse** or try the simulator. |

Save edits and wait for device operations to finish before switching. Switching closes the previous window. Each mode has separate browser storage and USB authorization. Device settings written to the mouse can carry over. If ATK HUB fails to load, select **Use Offline** or press **Ctrl+2**.

## Missing macros after upgrading

> An ATK A9 Air user confirmed that their missing macro profile reappeared in Online mode after upgrading to v2.1.1.

Online mode in **2.1.0** used temporary browser storage. Before closing an existing session, export any visible settings if available. Avoid resetting the device or overwriting an empty profile.

**2.1.1** uses the original v1 desktop profile again. Saved site data can reappear if it is still on disk. Select the same device, connection type, account and configuration slot. Also check Chrome if you originally created your macros there. Offline mode has its own storage.

The update cannot reconstruct temporary data after 2.1.0 exits. Persistent browser storage only retains data the site actually saves. Keep separate backups of important macros.

## Compatibility

Check your wired mouse or 2.4 GHz receiver with `lsusb`. Look up the exact **vendor:product** pair in [devices.json](devices.json). Wired and receiver IDs can differ.

| Example | Candidate USB ID |
| --- | --- |
| ATK A9 Air | `373b:120a` |
| ATK A9 Mini + | `373b:1251`, `373b:1269`, `373b:128e` |
| ATK F1 Ultimate 2.0 | `373b:11e4` |
| ATK X1 Ultra Max 2.0 | `373b:11ec` |
| ATK Dragonfly F1 Pro | `3554:f502` |

The 318 entries include receivers and variants. They are candidates derived from OpenATK's mouse registry, with legacy F-series hexadecimal IDs mapped to vendor 3554 and the rest to 373b. Offline mode also filters for COMPX or BITMOUSE HID collections. This build was tested with a simulated device, not physical mice. Firmware, button mappings and available controls vary. Online features depend on ATK. Offline mode has no cloud services. Bluetooth and firmware updates are unsupported.

## Switching to 2.4 GHz

For the A9 Air setup tested in simulation, the cable is `373b:120a` and the 8K dongle-L is `373b:11d9`. Other receivers can have different IDs.

1. Unplug the mouse cable, insert the receiver, switch the mouse to 2.4 GHz and wake it. Check whether the pointer moves with the app closed.
2. Click **Add Device** online or **Connect mouse** offline. Select **2.4 GHz receiver · 8K dongle-L (373b:11d9)** if that matches your receiver. USB authorization for the cable does not authorize the receiver.
3. After a disconnect Offline mode checks for a single previously authorized device. When there are several, select the one you want manually.

If the pointer works but the app cannot open the receiver, close other HID tools and reconnect the receiver after reloading udev rules. If the pointer does not work at all, check power, mode and pairing using the manufacturer's instructions. USB detection alone does not confirm a radio link.

## Install

Target: Ubuntu 26.04 LTS on AMD64. Download the DEB and SHA256SUMS from the same release into one folder. APT may need internet to install missing system libraries. The installed configurator works offline.

```bash
sha256sum -c SHA256SUMS &&
sudo apt install ./atk-hub-desktop_2.1.1_amd64.deb
sudo udevadm control --reload-rules
```

Quit other mouse tools and reconnect USB. Open **ATK HUB Desktop** and click **Add Device** (Online) or **Connect mouse** (Offline), then select your device. Changes can persist immediately on the mouse. Record existing settings before editing. Stop if the detected model looks wrong.

<details>
<summary>Offline connection screen</summary>

![Connect a mouse or start the demo](docs/connect.png)

</details>

<details>
<summary>More ATK HUB screenshots (from v1.0.0)</summary>

[Previous release](https://github.com/Kittanate-Th/atk-driver-for-linux/releases/tag/v1.0.0) uses the ATK web service and is restricted to the A9 Air. Both versions use the same package name.

![A9 Air in the previous online client](docs/device.png)

| DPI presets | Macro editor |
| --- | --- |
| ![DPI](docs/dpi.png) | ![Macros](docs/macros.png) |

</details>

## Permissions and removal

The package grants the active local user access to hidraw nodes matching the listed USB IDs. Other programs under that user also get this access. Online mode connects to ATK and allows the ATK HUB page to communicate with the device you select. Offline mode serves bundled files at an internal HTTPS origin intercepted by Electron. It opens no local web server. Run it as your normal user.

```bash
sudo apt remove atk-hub-desktop
sudo udevadm control --reload-rules
```

Reconnect the device. A separately installed atk-a9-air-webhid rule remains active until removed.

## Build from source

From the repository root on Ubuntu with curl, unzip and dpkg installed, run

```bash
curl -fL https://github.com/electron/electron/releases/download/v45.8.3/electron-v45.8.3-linux-x64.zip -o electron.zip
bash build.sh electron.zip atk-hub-desktop_2.1.1_amd64.deb
```

The build checks the Electron archive against a pinned SHA-256 digest. The package includes Electron's sandbox helper and license notices. The bundled mouse page, style, controls, registry and image are adapted from [OpenATK at 3da94ba](https://github.com/SunnybeeXD/OpenATK/tree/3da94baf55f0bd09b9653fb8bf398008f76ad183) under its [MIT license](offline/LICENSE). Remote fonts, skins and unrelated device pages are omitted. Run `node test.js` to check registry and rule consistency. This project is independent of ATK.

[Report a problem](https://github.com/Kittanate-Th/atk-driver-for-linux/issues) with your Ubuntu version, USB ID and connection type.
