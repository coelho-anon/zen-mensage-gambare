// Lê os títulos dos slides de um .pptx, na ordem, ignorando os ocultos.
async function lerPptx(file){
  const buf=await file.arrayBuffer(),v=new DataView(buf),files={};
  let end=buf.byteLength-22;while(end>0&&v.getUint32(end,true)!==0x06054b50)end--;
  let p=v.getUint32(end+16,true);
  for(let i=v.getUint16(end+10,true);i>0;i--){
    const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),off=v.getUint32(p+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl)),start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
    files[name]=async(raw)=>{let b=new Blob([new Uint8Array(buf,start,size)]);if(method)b=await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();return raw?b:new DOMParser().parseFromString(await b.text(),'application/xml')};
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  const tags=(d,t)=>[...d.getElementsByTagName(t)],rel={},out=[];
  for(const x of tags(await files['ppt/_rels/presentation.xml.rels'](),'Relationship'))rel[x.getAttribute('Id')]=x.getAttribute('Target').replace(/^\/?(ppt\/)?/,'ppt/');
  for(const id of tags(await files['ppt/presentation.xml'](),'p:sldId')){
    const d=await files[rel[id.getAttribute('r:id')]]();
    if(d.documentElement.getAttribute('show')==='0')continue;
    const sh=tags(d,'p:sp').find(x=>tags(x,'p:ph').some(h=>/title/i.test(h.getAttribute('type'))));
    let img='';
    try{
      const r=rel[id.getAttribute('r:id')].replace('slides/','slides/_rels/')+'.rels';
      const m=tags(await files[r](),'Relationship').map(x=>x.getAttribute('Target')).filter(t=>/\.(png|jpe?g)$/i.test(t));
      const blobs=await Promise.all(m.map(t=>files[t.replace('..','ppt')](true)));
      if(blobs.length)img=await miniatura(blobs.sort((x,y)=>y.size-x.size)[0]);
    }catch(_){}
    out.push({t:sh?tags(sh,'a:t').map(t=>t.textContent).join('').slice(0,40):'',img});
  }
  return out;
}
async function miniatura(blob){
  const i=await createImageBitmap(blob),c=document.createElement('canvas');c.width=160;c.height=90;
  const k=Math.max(160/i.width,90/i.height);c.getContext('2d').drawImage(i,(160-i.width*k)/2,(90-i.height*k)/2,i.width*k,i.height*k);
  return c.toDataURL('image/jpeg',.6);
}
