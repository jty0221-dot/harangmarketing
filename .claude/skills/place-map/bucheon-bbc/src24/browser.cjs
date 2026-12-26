/* eslint-disable @typescript-eslint/no-require-imports */
// 이 컴퓨터에 있는 Edge 나 Chrome 을 화면 없이 연다
const fs=require('fs'),path=require('path')
let pw;for(const m of [path.join(__dirname,'..','node_modules','playwright-core'),'playwright-core','playwright'])try{pw=require(m);break}catch{}
const list=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe']
// gl: 3D 그림을 그래픽 카드 없이 계산으로 그리게 해서 어느 컴퓨터에서나 똑같이 확인한다
exports.open=gl=>{const exe=process.platform==='win32'&&list.find(f=>fs.existsSync(f)),args=gl?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[];return pw.chromium.launch(exe?{executablePath:exe,headless:true,args}:{args})}
// 검사용 주소를 연다. 윈도우가 골라 주는 번호에는 브라우저가 막아 둔 번호(5060, 6000 등)가 섞이므로 20000번대부터 직접 고른다
exports.listen=server=>new Promise((ok,no)=>{let n=0;const go=()=>server.listen(20000+Math.floor(Math.random()*28000),'127.0.0.1');server.on('error',e=>++n>50?no(e):setTimeout(go,5));server.on('listening',()=>ok('http://127.0.0.1:'+server.address().port+'/'));go()})
// 다 만든 그림만 제 이름으로 남긴다. 백신이 잠깐 붙잡고 있으면 기다렸다가 다시 바꾼다
exports.save=(f,b)=>{fs.writeFileSync(f+'.tmp',b);for(let i=0;;i++)try{return fs.renameSync(f+'.tmp',f)}catch(e){if(i>30)throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100)}}
