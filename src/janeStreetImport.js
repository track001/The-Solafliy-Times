// Local, session-only puzzle material import. No file bytes are sent to the account or a server.
export async function importPuzzleFiles(files,room=12){
 const result=[],errors=[];
 for(const file of Array.from(files).slice(0,12)){
  if(result.length>=room)break;
  if(file.size>20*1024*1024){errors.push(file.name+': file exceeds 20 MB.');continue}
  let loading=null;
  try{
   if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
    const pdfjs=await import('pdfjs-dist');
    const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc=worker.default;
    loading=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
    const doc=await loading.promise;
    for(let page=1;page<=doc.numPages&&result.length<room;page++){
     const sheet=await doc.getPage(page),base=sheet.getViewport({scale:1}),viewport=sheet.getViewport({scale:Math.min(2,1800/Math.max(base.width,base.height))});
     const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     await sheet.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(blob)result.push({label:file.name+' · page '+page,blob});
     sheet.cleanup();
    }
    if(doc.numPages>room)errors.push(file.name+': imported only the pages that fit the 12-layer desk.');
   }else if(/^image\/(png|jpeg|webp|gif|bmp)$/i.test(file.type)||/\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name)){
    const image=await createImageBitmap(file);
    try{
     const scale=Math.min(1,1800/Math.max(image.width,image.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
     canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob)result.push({label:file.name,blob});
    }finally{image.close()}
   }else errors.push(file.name+': choose a PDF or raster image.');
  }catch{errors.push(file.name+': could not read this file.')}
  finally{if(loading)try{await loading.destroy()}catch{}}
 }
 return {result,errors};
}
