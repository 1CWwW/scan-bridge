const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright');
const {launchOptions}=require('./helpers.cjs');
const {startServer}=require('./receiver-server.cjs');

(async()=>{
  const server=await startServer(),browser=await chromium.launch(launchOptions);
  try{
    const context=await browser.newContext({viewport:{width:1500,height:1100},acceptDownloads:true});
    await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:server.url});
    const page=await context.newPage();
    page.setDefaultTimeout(15000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      const NativeWorker=window.Worker;
      window.Worker=class extends NativeWorker{
        constructor(url,...args){
          if(url==='receiver-store.js')throw new DOMException('Storage fixture is unavailable','SecurityError');
          super(url,...args);
        }
      };
      navigator.mediaDevices.getDisplayMedia=async()=>{
        window.displayStream=displayCanvas.captureStream(12);
        return displayStream;
      };
    });
    await page.goto(server.url+'/receiver/');
    await page.waitForFunction(()=>document.getElementById('storage-state').textContent.includes('接收存储未就绪'));
    assert(await page.locator('#screen').isDisabled());
    await page.locator('#receive-mode').selectOption('text');
    assert(await page.locator('#screen').isEnabled());
    await page.evaluate(()=>{
      window.displayCanvas=document.createElement('canvas');
      displayCanvas.width=1200;displayCanvas.height=840;
      const sender=document.createElement('iframe');
      sender.id='sender';sender.src='../scan-bridge.html';sender.width=1400;sender.height=950;
      document.body.appendChild(sender);
      const ctx=displayCanvas.getContext('2d');
      setInterval(()=>{
        const code=sender.contentDocument?.getElementById('plainqr');
        ctx.fillStyle='white';ctx.fillRect(0,0,displayCanvas.width,displayCanvas.height);
        if(code&&!code.hidden)ctx.drawImage(code,Math.floor((displayCanvas.width-code.width)/2),Math.floor((displayCanvas.height-code.height)/2));
      },84);
    });
    const sender=page.frameLocator('#sender');
    const one='\uFEFF  中文😀\n\t<script>是普通文本</script>\n ';
    await sender.locator('#text').fill(one);
    await sender.locator('#prepare').click();
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);

    await page.locator('#screen').click();
    await page.locator('#text-output').waitFor();
    assert.equal(await page.locator('#text-output').inputValue(),one);
    assert(await page.evaluate(()=>displayStream.getVideoTracks()[0].readyState==='ended'));
    await page.locator('#copy-output').click();
    await page.waitForFunction(()=>document.getElementById('text-status').textContent.includes('已复制'));
    const clipboard=await page.evaluate(()=>navigator.clipboard.readText());
    assert.equal(clipboard.replaceAll('\r\n','\n'),one);
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#save-output').click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'scan-text.txt');
    assert.deepEqual(await readFile(await download.path()),Buffer.from(one));
    await page.locator('#clear-output').click();
    assert(await page.locator('#text-output').isHidden());

    const multiple='A'.repeat(1000)+'\n  结尾😀\t\n ';
    await sender.locator('#plain-limit').selectOption('600');
    await sender.locator('#plain-numbered').check();
    await sender.locator('#text').fill(multiple);
    await sender.locator('#prepare').click();
    await sender.locator('#next').click();
    await page.locator('#screen').click();
    await page.waitForFunction(()=>document.getElementById('text-status').textContent.includes('已接收 1 / 3 张，刚识别第 2 张'));
    const count=await page.evaluate(()=>ScanReceiver.getDiagnostics().completed);
    await page.waitForFunction(count=>ScanReceiver.getDiagnostics().completed>=count+3,count);
    assert.match(await page.locator('#text-status').textContent(),/已接收 1 \/ 3 张/);
    assert(await page.locator('#copy-output').isDisabled());
    await sender.locator('#next').click();
    await page.waitForFunction(()=>document.getElementById('text-status').textContent.includes('已接收 2 / 3 张，刚识别第 3 张'));
    await sender.locator('#previous').click();
    await sender.locator('#previous').click();
    await page.locator('#text-output').waitFor();
    assert.equal(await page.locator('#text-output').inputValue(),multiple);
    assert.deepEqual(errors,[]);
    console.log('PASS: offline ordinary QR and numbered QR decode without OPFS, Unicode and whitespace, clipboard/TXT, out-of-order recovery, duplicate handling, and stream cleanup.');
  }finally{await browser.close();await server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
