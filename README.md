<h1 align="center">ATK HUB Desktop for Ubuntu</h1>

<p align="center">
  Configure compatible ATK mice offline on Ubuntu. No browser or account required.<br>
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/download/v2.0.1/atk-hub-desktop_2.0.1_amd64.deb"><strong>Download v2.0.1 (.deb)</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="https://github.com/Kittanate-Th/atk-driver-for-linux/releases/tag/v2.0.1">Checksums &amp; release notes</a>
</p>

[![Offline sensitivity and polling controls using a simulated mouse](docs/offline-demo.png)](docs/offline-demo.png)

**Version 2 replaces the online ATK interface** with a local mouse configurator powered by [OpenATK](https://github.com/SunnybeeXD/OpenATK). The screenshot shows demo mode. Try it without a mouse using **Try a simulated mouse**.

## Compatibility

Check your wired mouse or 2.4 GHz receiver with `lsusb`. Look up the exact **vendor:product** pair in [devices.json](devices.json). Wired and receiver IDs can differ.

| Example | Candidate USB ID |
| --- | --- |
| ATK A9 Air | `373b:120a` |
| ATK A9 Mini + | `373b:1251`, `373b:1269`, `373b:128e` |
| ATK F1 Ultimate 2.0 | `373b:11e4` |
| ATK X1 Ultra Max 2.0 | `373b:11ec` |
| ATK Dragonfly F1 Pro | `3554:f502` |

The 318 entries include receivers and variants. They are candidates derived from OpenATK's mouse registry, with legacy F-series hexadecimal IDs mapped to vendor 3554 and the rest to 373b. The app also filters for COMPX or BITMOUSE HID collections. This build was tested with a simulated device, not physical mice. Firmware, button mappings and available controls vary. Bluetooth, cloud services and firmware updates are unsupported.

## Switching to 2.4 GHz

For the A9 Air setup tested in simulation, the cable is `373b:120a` and the 8K dongle-L is `373b:11d9`. Other receivers can have different IDs.

1. Unplug the mouse cable, insert the receiver, switch the mouse to 2.4 GHz and wake it. Check whether the pointer moves with the app closed.
2. Open the app and click **Connect mouse**. Select **2.4 GHz receiver · 8K dongle-L (373b:11d9)** if that matches your receiver. USB authorization for the cable does not authorize the receiver.
3. After a disconnect the app checks for a single previously authorized device. When there are several, select the one you want manually.

If the pointer works but the app cannot open the receiver, close other HID tools and reconnect the receiver after reloading udev rules. If the pointer does not work at all, check power, mode and pairing using the manufacturer's instructions. USB detection alone does not confirm a radio link.

## Install

Target: Ubuntu 26.04 LTS on AMD64. Download the DEB and SHA256SUMS from the same release into one folder. APT may need internet to install missing system libraries. The installed configurator works offline.

```bash
sha256sum -c SHA256SUMS &&
sudo apt install ./atk-hub-desktop_2.0.1_amd64.deb
sudo udevadm control --reload-rules
```

Quit other mouse tools and reconnect USB. Open **ATK HUB Desktop → Connect mouse**, then select your device. Changes can persist immediately on the mouse. Record existing settings before editing. Stop if the detected model looks wrong.

<details>
<summary>Offline connection screen</summary>

![Connect a mouse or start the demo](docs/connect.png)

</details>

<details>
<summary>Earlier online version (v1.0.0) and screenshots</summary>

[Previous release](https://github.com/Kittanate-Th/atk-driver-for-linux/releases/tag/v1.0.0) uses the ATK web service and is restricted to the A9 Air. Both versions use the same package name.

![A9 Air in the previous online client](docs/device.png)

| DPI presets | Macro editor |
| --- | --- |
| ![DPI](docs/dpi.png) | ![Macros](docs/macros.png) |

</details>

## Permissions and removal

The package grants the active local user access to hidraw nodes matching the listed USB IDs. Other programs under that user also get this access. The sandboxed app serves bundled files at an internal HTTPS origin intercepted by Electron. It opens no local web server. Run it as your normal user.

```bash
sudo apt remove atk-hub-desktop
sudo udevadm control --reload-rules
```

Reconnect the device. A separately installed atk-a9-air-webhid rule remains active until removed.

## Build from source

From the repository root on Ubuntu with curl, unzip and dpkg installed, run

```bash
curl -fL https://github.com/electron/electron/releases/download/v45.8.3/electron-v45.8.3-linux-x64.zip -o electron.zip
bash build.sh electron.zip atk-hub-desktop_2.0.1_amd64.deb
```

The build checks the Electron archive against a pinned SHA-256 digest. The package includes Electron's sandbox helper and license notices. The bundled mouse page, style, controls, registry and image are adapted from [OpenATK at 3da94ba](https://github.com/SunnybeeXD/OpenATK/tree/3da94baf55f0bd09b9653fb8bf398008f76ad183) under its [MIT license](offline/LICENSE). Remote fonts, skins and unrelated device pages are omitted. Run `node test.js` to check registry and rule consistency. This project is independent of ATK.

[Report a problem](https://github.com/Kittanate-Th/atk-driver-for-linux/issues) with your Ubuntu version, USB ID and connection type.
