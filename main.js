const {app,BrowserWindow,dialog,session} = require('electron')
const origin = 'https://hub.atk.pro'
const trusted = url => {try{return new URL(url).origin === origin}catch{return false}}
const mouse = d => d && d.vendorId === 0x373b && d.productId === 0x120a
let win, allowed = false
app.enableSandbox()
if (!app.requestSingleInstanceLock()) app.quit()
else {
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.whenReady().then(()=>{
  const s = session.defaultSession
  s.setPermissionCheckHandler((wc,p,o)=>p==='hid' && trusted(o) && wc===win?.webContents)
  s.setPermissionRequestHandler((wc,p,cb)=>cb(false))
  s.setDevicePermissionHandler(d=>allowed && d.deviceType==='hid' && trusted(d.origin) && mouse(d.device))
  s.on('select-hid-device',(event,details,cb)=>{
   event.preventDefault()
   if(!win || details.frame!==win.webContents.mainFrame || !trusted(details.frame.url)) return cb()
   const device=details.deviceList.find(mouse)
   if(!device){
    dialog.showMessageBox(win,{message:'ไม่พบ ATK A9 Air (373b:120a)',detail:'ลองถอดแล้วเสียบ USB ใหม่ ตรวจสอบรหัสด้วย lsusb แล้วลองอีกครั้ง'})
    return cb()
   }
   if(!allowed) allowed=dialog.showMessageBoxSync(win,{message:'อนุญาตให้ hub.atk.pro ตั้งค่า ATK A9 Air (373b:120a) จนกว่าจะปิดแอปหรือไม่?',buttons:['อนุญาต','ยกเลิก'],defaultId:1,cancelId:1})===0
   cb(allowed ? device.deviceId : undefined)
  })
  win=new BrowserWindow({width:1280,height:840,title:'ATK HUB Desktop',icon:'/usr/share/pixmaps/atk-hub-desktop.png',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true}})
  win.removeMenu()
  win.on('closed',()=>{win=null;app.quit()})
  const w=win.webContents
  w.setWindowOpenHandler(()=>({action:'deny'}))
  for(const name of ['will-navigate','will-redirect']) w.on(name,(e,url)=>{if(!trusted(url)) e.preventDefault()})
  w.setUserAgent(w.getUserAgent().replace(/atk-hub-desktop\/\S+ /i,'').replace(/ Electron\/\S+/,''))
  async function load(){
   try{await win.loadURL(origin)}
   catch(e){if(win && dialog.showMessageBoxSync(win,{message:'เปิด ATK HUB ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต',detail:e.message,buttons:['ลองอีกครั้ง','ปิด'],cancelId:1})===0) load()
   else app.quit()}
  }
  load()
 })
}
