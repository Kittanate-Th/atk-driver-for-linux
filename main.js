const { app, BrowserWindow, dialog, session, Menu } = require('electron')
const { readFileSync, writeFileSync } = require('node:fs')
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
const onlineOrigin = 'https://hub.atk.pro'
const onlinePage = url => URL.canParse(url) && new URL(url).origin === onlineOrigin && url.startsWith(onlineOrigin + '/')
const preference = path.join(app.getPath('userData'), 'mode.txt')
let win, mode
app.enableSandbox()
app.commandLine.appendSwitch('disable-background-networking')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app.whenReady().then(() => {
    const offline = session.fromPartition('persist:offline-v2')
    // Reuse v1's disk-backed profile. An unprefixed partition loses all site data on exit.
    const online = session.defaultSession
    online.webRequest.onBeforeRequest((_details, done) => done({ cancel: mode !== 'Online' }))
    app.on('before-quit', () => {
      online.flushStorageData()
      offline.flushStorageData()
    })
    configureOffline(offline)
    configureHid(offline, origin, url => url === start)
    configureHid(online, onlineOrigin, onlinePage)

    function switchMode(next) {
      if (mode === next) return
      const previous = win
      mode = next
      const remote = mode === 'Online'
      const title = 'ATK HUB Desktop — ' + mode
      const current = new BrowserWindow({
        ...(previous?.getBounds() ?? { width: 1280, height: 840 }), title,
        icon: '/usr/share/pixmaps/atk-hub-desktop.png',
        webPreferences: { session: remote ? online : offline, nodeIntegration: false, contextIsolation: true, sandbox: true }
      })
      win = current
      if (previous?.isMaximized()) current.maximize()
      previous?.webContents.session.flushStorageData()
      previous?.destroy()
      current.on('closed', () => {
        if (win === current) { win = null; app.quit() }
      })
      current.on('page-title-updated', event => event.preventDefault())
      current.setMenu(Menu.buildFromTemplate([
        { label: 'Mode', submenu: ['Online', 'Offline'].map((name, i) => ({
          label: name + (i ? ' — OpenATK' : ' — ATK HUB'), type: 'radio',
          checked: name === mode, accelerator: 'Ctrl+' + (i + 1),
          click: () => switchMode(name)
        })) },
        { label: 'App', submenu: [{ role: 'reload' }, { role: 'quit' }] }
      ]))
      try { writeFileSync(preference, mode) } catch (err) { console.warn(err.message) }
      const w = current.webContents
      w.setWindowOpenHandler(() => ({ action: 'deny' }))
      for (const event of ['will-navigate', 'will-redirect']) {
        w.on(event, (e, url) => { if (!(remote ? onlinePage(url) : local(url))) e.preventDefault() })
      }
      if (remote) w.setUserAgent(w.getUserAgent().replace(/atk-hub-desktop\/\S+ /i, '').replace(/ Electron\/\S+/, ''))
      async function load() {
        try { await current.loadURL(remote ? onlineOrigin + '/' : start) }
        catch (error) {
          if (win !== current || error.code === 'ERR_ABORTED') return
          const { response } = await dialog.showMessageBox(current, {
            message: 'Could not load ' + mode + ' mode', detail: error.message,
            buttons: ['Retry', remote ? 'Use Offline' : 'Use Online', 'Cancel'], cancelId: 2
          })
          if (win !== current) return
          if (response === 0) load()
          if (response === 1) switchMode(remote ? 'Offline' : 'Online')
        }
      }
      load()
    }
    let initial = 'Online'
    try { if (readFileSync(preference, 'utf8') === 'Offline') initial = 'Offline' } catch {}
    switchMode(initial)
  })
}

function configureOffline(s) {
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
}

function configureHid(s, trustedOrigin, allowed) {
  s.setPermissionCheckHandler((wc, permission, requestingOrigin) =>
    wc === win?.webContents && permission === 'hid' && (requestingOrigin === trustedOrigin || requestingOrigin === trustedOrigin + '/') && allowed(wc.getURL()))
  s.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
  // Let Electron remember the explicitly selected HID device only in this session.
  s.on('select-hid-device', (event, details, callback) => {
    event.preventDefault()
    if (!win || details.frame !== win.webContents.mainFrame || !allowed(details.frame.url)) return callback()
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
}
