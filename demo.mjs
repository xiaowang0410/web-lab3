import { spawn } from 'node:child_process';
process.env.PORT='0';
const {server}=await import('./api/server.mjs');
function ready(){
  const url='http://127.0.0.1:'+server.address().port+'/todos';
  console.log('Open '+url+'  (Ctrl+C to stop)');
  if(process.platform==='win32' && !process.argv.includes('--no-open'))
    spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).unref();
}
if(server.listening)ready();
else server.once('listening',ready);
