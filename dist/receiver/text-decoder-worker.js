/* Scan Bridge text QR worker. MIT License. */
'use strict';
importScripts('jsQR.js');
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
self.onmessage=({data})=>{
  const started=performance.now();
  try{
    const {pixels,width,height}=data;
    const result=jsQR(pixels,width,height,{inversionAttempts:'dontInvert'});
    let text=null;
    if(result){
      try{text=utf8.decode(Uint8Array.from(result.binaryData));}
      catch{text=result.data||null;}
    }
    postMessage({frame:true,text,elapsedMs:performance.now()-started});
  }catch(error){postMessage({error:error.message});}
};
postMessage({ready:true});
