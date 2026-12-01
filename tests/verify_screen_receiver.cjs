const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {launchOptions}=require('./helpers.cjs');
const {startServer}=require('./receiver-server.cjs');

(async()=>{
  const server=await startServer(),browser=await chromium.launch(launchOptions);
  try{
    const page=await browser.newPage({viewport:{width:1500,height:1050}});
    page.setDefaultTimeout(40000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      navigator.mediaDevices.getDisplayMedia=async options=>{
        if(options.audio!==false)throw new Error('Window scanning requested audio');
        if(!window.displayCanvas)throw new DOMException('Picker dismissed','NotAllowedError');
        window.displayStream=displayCanvas.captureStream(10);
        requestAnimationFrame(()=>displayCanvas.getContext('2d').fillRect(0,0,1,1));
        return displayStream;
      };
    });
    await page.goto(server.url+'/receiver/?desktop');
    const screen=page.locator('#screen'),status=page.locator('#status');
    await screen.click();
    await page.waitForFunction(()=>document.getElementById('status').textContent.includes('未取得窗口共享权限'));
    assert(await screen.isEnabled());

    await page.evaluate(()=>{
      window.displayCanvas=document.createElement('canvas');
      displayCanvas.width=1200;displayCanvas.height=1200;
      displayCanvas.getContext('2d').fillRect(0,0,1200,1200);
      const sender=document.createElement('iframe');
      sender.id='sender';sender.src='../scan-bridge.html';sender.width=1450;sender.height=1000;
      document.body.appendChild(sender);
    });
    await screen.click();
    await page.waitForFunction(()=>document.getElementById('status').textContent.includes('正在扫描选中的画面'));
    assert(await page.locator('#camera').isDisabled());
    await page.evaluate(()=>{
      const [track]=displayStream.getVideoTracks();
      track.stop();
      track.dispatchEvent(new Event('ended'));
    });
    assert(await screen.isEnabled());
    assert.match(await status.textContent(),/已停止共享画面/);

    const sender=page.frameLocator('#sender');
    await sender.locator('#mode').selectOption('files');
    await page.waitForFunction(()=>document.getElementById('sender').contentWindow.eval('engineReady'));
    await page.evaluate(()=>{
      const sender=document.getElementById('sender').contentWindow;
      const file=new Uint8Array(8*1024**2+123);
      for(let offset=0;offset<file.length;offset+=65536)file.fill(offset/65536%251,offset,offset+65536);
      window.expected=sender.sha256(file);
      sender.ScanBridge.addFiles([{file:new File([file],'screen-test.bin')}]);
      const engine=sender.document.getElementById('engine').contentWindow;
      const encode=engine.Module._cimbare_encode;
      window.encoded=false;
      engine.Module._cimbare_encode=(...args)=>{
        const result=encode(...args);
        if(result===0)window.encoded=true;
        return result;
      };
      const code=engine.document.getElementById('canvas'),context=displayCanvas.getContext('2d');
      window.drawDisplay=setInterval(()=>{
        if(!encoded)return;
        engine.Module._cimbare_next_frame(0);engine.Module._cimbare_render();
        context.fillStyle='white';context.fillRect(0,0,displayCanvas.width,displayCanvas.height);
        context.drawImage(code,Math.floor((displayCanvas.width-code.width)/2),Math.floor((displayCanvas.height-code.height)/2));
      },100);
    });
    await sender.locator('#prepare').click();
    for(let index=0;index<2;index++){
      await page.evaluate(async index=>{
        window.encoded=false;
        await document.getElementById('sender').contentWindow.ScanBridge.selectVolume(index);
      },index);
      await sender.locator('#start').click();
      if(index===0)await screen.click();
      await page.waitForFunction(count=>ScanReceiver.getState()?.received===count,index+1);
      await sender.locator('#stop').click();
    }
    const result=await page.evaluate(async()=>{
      clearInterval(drawDisplay);
      const {file}=await ScanReceiver.call('export');
      const sender=document.getElementById('sender').contentWindow;
      return {hash:await sender.ScanLarge.hashBlob(file),expected,ended:displayStream.getVideoTracks()[0].readyState==='ended'};
    });
    assert.equal(result.hash,result.expected);
    assert(result.ended,'Completed scanning should stop sharing');
    assert(await screen.isEnabled());
    assert.deepEqual(errors,[]);
    console.log('PASS: window picker cancel/retry, sharing ended, two CIMBAR blocks from a simulated display stream, durable export SHA-256, and automatic sharing cleanup.');
  }finally{await browser.close();await server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
