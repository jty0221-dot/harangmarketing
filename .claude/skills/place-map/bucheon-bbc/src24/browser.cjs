/* eslint-disable @typescript-eslint/no-require-imports */
// 이 컴퓨터에 있는 Edge 나 Chrome 을 화면 없이 연다
const fs=require('fs'),path=require('path')
let pw;for(const m of [path.join(__dirname,'..','node_modules','playwright-core'),'playwright-core','playwright'])try{pw=require(m);break}catch{}
const list=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe']
exports.open=()=>{const exe=process.platform==='win32'&&list.find(f=>fs.existsSync(f));return pw.chromium.launch(exe?{executablePath:exe,headless:true}:{})}
