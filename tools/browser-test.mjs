import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('.');
const browser=process.env.CHROME_PATH||process.env.CHROMIUM_BIN||'chromium';
const profile=await mkdtemp(join(tmpdir(),'marrow-browser-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'text/plain'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn(browser,['--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let stderr='',launchError,ws;
chrome.stderr.on('data',data=>{stderr=(stderr+data).slice(-4000);});
chrome.on('error',error=>{launchError=error;});
try{
  let port;
  for(let i=0;i<300 && !port;i++){
    if(launchError)throw launchError;
    if(chrome.exitCode!==null)throw Error('Chromium exited: '+stderr);
    await delay(100);
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>'' )).split('\n')[0];
  }
  assert(port,'Chromium did not start: '+stderr);
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const queue=new Map(),exceptions=[];
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data),slot=queue.get(data.id);
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.text);
    if(!slot)return;
    queue.delete(data.id);
    if(data.error)slot.reject(new Error(data.error.message));else slot.resolve(data.result);
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{
    queue.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const open=async path=>{
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+path});
    for(let i=0;i<100;i++){
      await delay(40);
      if(await run('location.pathname==='+JSON.stringify(path)+'&&document.readyState==="complete"'))return;
    }
    throw Error('Page never loaded: '+path);
  };
  const tag='marrow-lantern-shutter';
  await cdp('Runtime.enable');
  await open('/');
  assert.equal(await run('customElements.get("marrow-pressure-lens") && customElements.get("marrow-drift-trim") && !!customElements.get("'+tag+'")'),true);
  assert.equal(await run('document.querySelector(".station-art img").naturalWidth'),1100);
  await open('/lantern-shutter/');
  assert.equal(await run('!!customElements.get("'+tag+'") && !customElements.get("marrow-pressure-lens")'),true);
  const setup=`
    window.h=document.querySelector('${tag}');
    window.b=h.shadowRoot.querySelector('button');
    window.blade=h.shadowRoot.querySelector('.blade');
    window.clutch=h.shadowRoot.querySelector('.clutch');
    window.bloom=h.shadowRoot.querySelector('.bloom');
    window.changes=[];
    h.addEventListener('marrow-change',e=>changes.push([e.detail.open,e.bubbles,e.composed]));
    window.read=()=>[
      b.getAttribute('aria-pressed'),getComputedStyle(blade).transform,
      getComputedStyle(clutch).transform,Number(getComputedStyle(bloom).opacity)
    ];
  `;
  await run(setup);
  assert.deepEqual(await run('read()'),['false','none','none',.19]);
  await cdp('Page.bringToFront');
  await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  await run('b.focus()');
  for(const type of ['rawKeyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key:' ',code:'Space',windowsVirtualKeyCode:32});
  assert.deepEqual(await run('changes'),[[true,true,true]]);
  const early=await run(`(()=>{
    read();
    const animations=h.shadowRoot.getAnimations();
    for(const transition of animations){transition.pause();transition.currentTime=67;}
    return read();
  })()`);
  assert.equal(early[0],'true');
  assert(['none','matrix(1, 0, 0, 1, 0, 0)'].includes(early[1]));
  assert.notEqual(early[2],'none');
  assert.equal(early[3],.19);
  await run('h.shadowRoot.getAnimations().forEach(a=>a.finish())');
  const settled=await run('read()');
  assert.notEqual(settled[1],'none');
  assert.equal(settled[3],1);
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await run('h.removeAttribute("open");h.open=true;h.open=false');
  assert.deepEqual(await run('read()'),['false','none','none',.19]);
  assert.equal(await run('changes.length'),1,'Property and attribute writes emit no user event');
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  const key=async (key,code,keyCode)=>{
    for(const type of ['rawKeyDown','keyUp']){
      await cdp('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:keyCode});
    }
  };
  const isolated=async (slug,localTag,others)=>{
    await open('/'+slug+'/');
    assert.equal(await run('!!customElements.get('+JSON.stringify(localTag)+') && '+others.map(x=>'!customElements.get('+JSON.stringify(x)+')').join(' && ')),true);
    await run(`
      window.h=document.querySelector('${localTag}');
      window.i=h.shadowRoot.querySelector('input');
      window.events=[];
      h.addEventListener('marrow-input',e=>events.push([e.detail.value,e.bubbles,e.composed]));
      i.focus();
    `);
    assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  };
  await isolated('pressure-lens','marrow-pressure-lens',[tag,'marrow-drift-trim']);
  const bitmap='h.shadowRoot.querySelector("canvas").toDataURL()';
  const neutral=await run(bitmap);
  await key('End','End',35);
  assert.deepEqual(await run('[h.value,i.getAttribute("aria-valuetext"),events]'),[1100,'1100 meters',[[1100,true,true]]]);
  const deep=await run(bitmap);
  assert.notEqual(deep,neutral,'Deep water redraws the optics');
  assert.equal(await run(`new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(${bitmap}))))`),deep,'Reduced-motion optics render without a settling animation');
  await key('Home','Home',36);
  assert.equal(await run('h.value'),0);
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const target=await run(`(()=>{
    i.scrollIntoView({block:'center'});
    const b=i.getBoundingClientRect();
    return [b.left+b.width*.74,b.top+b.height*.5];
  })()`);
  await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target[0],y:target[1]}]});
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.ok((await run('h.value'))>0,'Mobile touch changes the depth from minimum');
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});

  await cdp('Emulation.clearDeviceMetricsOverride');
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await isolated('drift-trim','marrow-drift-trim',[tag,'marrow-pressure-lens']);
  await run(`
    window.read=()=>['.vane','.far','.near'].map(sel=>getComputedStyle(h.shadowRoot.querySelector(sel)).transform);
    window.phase=ms=>{
      read();
      for(const a of h.shadowRoot.getAnimations()){a.pause();a.currentTime=ms;}
      return read();
    };
  `);
  const still=await run('read()');
  await key('End','End',35);
  const first=await run('phase(60)');
  assert.notEqual(first[0],still[0]);
  assert.deepEqual(first.slice(1),still.slice(1),'The vane moves before either kelp layer');
  const follow=await run('phase(144)');
  assert.notEqual(follow[1],still[1]);
  assert.equal(follow[2],still[2],'Near kelp trails the deeper layer');
  await run('h.shadowRoot.getAnimations().forEach(a=>a.finish())');
  assert.notEqual((await run('read()'))[2],still[2]);
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await run('h.value=0;events.length=0;i.focus()');
  await key('Home','Home',36);
  assert.deepEqual(await run('[h.value,i.getAttribute("aria-valuetext"),events]'),[-45,'45 degrees, port',[[-45,true,true]]]);
  const west=await run('getComputedStyle(h.shadowRoot.querySelector(".vane")).transform');
  await key('End','End',35);
  assert.equal(await run('h.value'),45);
  const east=await run('getComputedStyle(h.shadowRoot.querySelector(".vane")).transform');
  assert.notEqual(west,east);
  assert.equal(await run('h.shadowRoot.getAnimations().length'),0);
  await run('h.shadowRoot.querySelector("button").focus()');
  await key(' ','Space',32);
  assert.deepEqual(await run('[h.value,i.getAttribute("aria-valuetext"),events]'),[0,'0 degrees, center',[[-45,true,true],[45,true,true],[0,true,true]]]);
  assert.deepEqual(exceptions,[]);
  console.log('Chromium verified the gallery art and three isolated components; shutter staging, keyboard events, mobile touch depth, SVG direction, reduced motion, and layout passed.');
}finally{
  ws?.close();
  if(chrome.exitCode===null)chrome.kill();
  server.close();
  await delay(180);
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
