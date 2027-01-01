const { app, BrowserWindow, dialog, session } = require('electron')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const models = require('./devices.json')

// HTTPS gives WebHID a secure origin. No server or socket is used.
const origin = 'https://atk-offline.invalid'
const start = origin + '/mouse/index.html'
const files = new Map([
  ['/mouse/index.html', 'text/html; charset=utf-8'],
  ['/ui.css', 'text/css'],
  ['/controls.js', 'text/javascript'],
  ['/assets/mouse.webp', 'image/webp']
])
const usbId = d => [d.vendorId, d.productId].map(n => n.toString(16).padStart(4, '0')).join(':')
const local = url => url === start || url === start + '?demo=1'
let win
app.enableSandbox()
app.commandLine.appendSwitch('disable-background-networking')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app.whenReady().then(() => {
    const s = session.fromPartition('persist:offline-v2')
    s.protocol.handle('https', request => {
      const url = new URL(request.url)
      const mime = files.get(url.pathname)
      if (url.origin !== origin || !mime) return new Response(null, { status: 403 })
      return new Response(readFileSync(path.join(__dirname, 'offline', url.pathname)), {
        headers: { 'Content-Type': mime, 'Cache-Control': 'no-store' }
      })
    })
    s.webRequest.onBeforeRequest((details, done) => {
      done({ cancel: !details.url.startsWith(origin + '/') && !details.url.startsWith('blob:' + origin + '/') })
    })
    s.setPermissionCheckHandler((wc, permission, requestingOrigin) =>
      wc === win?.webContents && permission === 'hid' && (requestingOrigin === origin || requestingOrigin === origin + '/') && wc.getURL() === start)
    s.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
    // Let Electron remember the explicitly selected HID device only in this session.
    s.on('select-hid-device', (event, details, callback) => {
      event.preventDefault()
      if (!win || details.frame !== win.webContents.mainFrame || details.frame.url !== start) return callback()
      const devices = details.deviceList.filter(d => models[usbId(d)])
      if (!devices.length) {
        dialog.showMessageBox(win, { message: 'No compatible mouse found',
          detail: 'Reconnect the USB receiver or cable, close other mouse tools and check your USB ID in devices.json.' })
        return callback()
      }
      const index = dialog.showMessageBoxSync(win, {
        message: 'Which mouse should ATK HUB configure?',
        detail: 'Settings can be written directly to the selected device.',
        buttons: ['Cancel', ...devices.map(d => (usbId(d) === '373b:11d9' ? '2.4 GHz receiver · 8K dongle-L' : models[usbId(d)]) + ' (' + usbId(d) + ')')],
        cancelId: 0, defaultId: 0
      })
      callback(devices[index - 1]?.deviceId)
    })
    win = new BrowserWindow({
      width: 1280, height: 840, title: 'ATK HUB Desktop',
      icon: '/usr/share/pixmaps/atk-hub-desktop.png',
      webPreferences: { session: s, nodeIntegration: false, contextIsolation: true, sandbox: true }
    })
    win.removeMenu()
    win.on('closed', () => { win = null; app.quit() })
    const w = win.webContents
    w.setWindowOpenHandler(() => ({ action: 'deny' }))
    w.on('will-navigate', (event, url) => { if (!local(url)) event.preventDefault() })
    win.loadURL(start)
  })
}
