#!/bin/bash
set -eu
umask 022
p=$(mktemp -d)
d=$p/opt/atk-hub
mkdir -p "$d/resources/app"
echo "274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c  $1" | sha256sum -c -
unzip -q "$1" -d "$d"
mv "$d/electron" "$d/atk-hub-desktop"
cp -R offline devices.json main.js package.json "$d/resources/app/"
install -Dm644 control "$p/DEBIAN/control"
install -Dm644 atk-hub-desktop.desktop "$p/usr/share/applications/atk-hub-desktop.desktop"
install -Dm644 atk-hub-desktop.png "$p/usr/share/pixmaps/atk-hub-desktop.png"
install -Dm644 71-atk-hub-desktop.rules "$p/usr/lib/udev/rules.d/71-atk-hub-desktop.rules"
chmod -R a+rX "$p"
chmod 4755 "$d/chrome-sandbox"
dpkg-deb -Zzstd -z12 --root-owner-group --build "$p" "$2"
