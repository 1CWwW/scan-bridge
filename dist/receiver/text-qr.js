/* Optional numbered text QR format. Ordinary single-symbol text stays UTF-8. */
'use strict';
const TextQr=(()=>{
  const maxBytes=20*1024*1024;
  const maxParts=50000;
  const headerBytes=100;
  const pattern=/^SCANBRIDGE-TEXT-1 ([a-f0-9]{64}) ([1-9][0-9]{0,4})\/([1-9][0-9]{0,4})\n/;
  function read(text){
    const header=pattern.exec(text);
    if(!header)return null;
    const [,hash,index,total]=header;
    if(+total>maxParts||+index>+total||header[0].length===text.length)return null;
    return {hash,index:+index,total:+total,text:text.slice(header[0].length)};
  }
  function write(text,hash,index,total){
    return `SCANBRIDGE-TEXT-1 ${hash} ${index}/${total}\n${text}`;
  }
  return {maxBytes,maxParts,headerBytes,read,write};
})();
