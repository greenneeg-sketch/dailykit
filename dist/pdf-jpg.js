'use strict';
if(tool==='pdf-jpg'){
 form(`<label class="file-picker">${T('PDF 선택 (최대 50MB)','Choose PDF (up to 50MB)')}<input id="jpgPdf" type="file" accept="application/pdf,.pdf"></label><div class="fields">${field('pdfPassword',T('PDF 암호 (필요한 경우)','PDF password (if needed)'),'','password','autocomplete="off"')}${field('pdfPages',T('페이지 (예: 1,3-5 · 비우면 전체)','Pages (e.g. 1,3-5 · empty for all)'),'','text')}${select('pdfDpi',T('해상도','Resolution'),[['1','72 DPI'],['2','144 DPI'],['3','216 DPI']])}${select('pdfQuality',T('JPG 품질','JPG quality'),[['0.9',T('높음','High')],['0.75',T('보통','Standard')],['0.6',T('작은 용량','Smaller file')]])}</div><p class="muted">${T('한 번에 최대 50페이지. PDF는 서버로 보내지 않습니다. JPG는 글자 검색·선택 기능을 유지하지 않습니다.','Up to 50 pages per conversion. PDFs stay on your device. JPG does not preserve searchable or selectable text.')}</p><div class="actions">${btn('renderPdf',T('JPG로 변환','Convert to JPG'))}${btn('cancelPdf',T('취소','Cancel'),'secondary')}${btn('zipPdf',T('전체 JPG 내려받기 (ZIP)','Download all JPGs (ZIP)'),'secondary')}</div><p id="pdfJpgStatus" role="status" aria-live="polite"></p><div id="pdfJpgResults" class="pdf-jpg-results"></div>`);
 let busy=false,cancelled=false,outputs=[],doc=null,renderTask=null,base='pages';
 const status=s=>$('#pdfJpgStatus').textContent=s;
 const controls=()=>{for(const id of ['jpgPdf','pdfPassword','pdfPages','pdfDpi','pdfQuality','renderPdf'])$('#'+id).disabled=busy;$('#cancelPdf').disabled=!busy;$('#zipPdf').disabled=busy||!outputs.length};
 const clear=()=>{outputs.forEach(x=>URL.revokeObjectURL(x.url));outputs=[];$('#pdfJpgResults').replaceChildren()};
 $('#jpgPdf').onchange=()=>{clear();status('');controls()};
 $('#cancelPdf').onclick=()=>{cancelled=true;renderTask?.cancel();status(T('취소 중…','Cancelling…'))};
 $('#renderPdf').onclick=async()=>{
  const file=$('#jpgPdf').files[0];if(!file){status(T('PDF 파일을 선택하세요.','Choose a PDF file.'));return}if(file.size>50*1024*1024){status(T('50MB 이하의 PDF를 선택하세요.','Choose a PDF no larger than 50MB.'));return}
  busy=true;cancelled=false;clear();controls();status(T('PDF 여는 중…','Opening PDF…'));
  try{
   const pdf=await import('/vendor/pdfjs/pdf.mjs');pdf.GlobalWorkerOptions.workerSrc='/vendor/pdfjs/pdf.worker.mjs';
   const data=new Uint8Array(await file.arrayBuffer());if(cancelled)throw Error('CANCEL');
   doc=await pdf.getDocument({data,password:val('pdfPassword')||undefined,cMapUrl:'/vendor/pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/pdfjs/standard_fonts/',isEvalSupported:false}).promise;
   const pages=HaruPdfPages.parse(val('pdfPages'),doc.numPages);base=file.name.replace(/\.pdf$/i,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,120)||'pages';let total=0;
   for(const n of pages){
    if(cancelled)throw Error('CANCEL');status(T(`${n}페이지 변환 중 · ${outputs.length}/${pages.length} 완료`,`Rendering page ${n} · ${outputs.length}/${pages.length} complete`));
    const page=await doc.getPage(n),viewport=page.getViewport({scale:Number(val('pdfDpi'))}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);
    if(w*h>20000000||w>8000||h>8000)throw Error('DIMENSIONS');
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    try{renderTask=page.render({canvasContext:canvas.getContext('2d'),viewport,background:'rgb(255,255,255)'});await renderTask.promise;if(cancelled)throw Error('CANCEL');
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',Number(val('pdfQuality'))));if(!blob)throw Error('ENCODE');total+=blob.size;if(total>100*1024*1024)throw Error('OUTPUT_SIZE');
     const url=URL.createObjectURL(blob),name=`${base}-page-${String(n).padStart(3,'0')}.jpg`;outputs.push({blob,url,name});
     const card=document.createElement('div');card.className='pdf-jpg-card';const img=document.createElement('img');img.src=url;img.alt=T(`${n}페이지 미리보기`,`Preview of page ${n}`);img.loading='lazy';const a=document.createElement('a');a.href=url;a.download=name;a.textContent=T(`${n}페이지 JPG 저장 (${w}×${h})`,`Save page ${n} JPG (${w}×${h})`);card.append(img,a);$('#pdfJpgResults').append(card);
    }finally{canvas.width=canvas.height=0;page.cleanup();renderTask=null}
   }
   status(T(`${outputs.length}페이지 변환 완료. 페이지별 저장 또는 ZIP을 선택하세요.`,`${outputs.length} pages converted. Save individually or download a ZIP.`));
  }catch(e){clear();status(cancelled||e.message==='CANCEL'?T('변환을 취소했어요.','Conversion cancelled.'):e.name==='PasswordException'?T('암호가 필요하거나 올바르지 않습니다. 암호를 입력하고 다시 변환하세요.','A password is required or incorrect. Enter it and convert again.'):e.message==='PAGES'?T('페이지 범위는 실제 문서 안의 정수로 입력하세요. 예: 1,3-5','Enter valid page numbers within the document, e.g. 1,3-5.'):e.message==='LIMIT'?T('한 번에 최대 50페이지입니다. 페이지 범위를 나누어 변환하세요.','Convert up to 50 pages at a time. Split the page range.'):e.message==='DIMENSIONS'?T('페이지가 너무 큽니다. 해상도를 낮추세요. 최대 2천만 픽셀·한 변 8,000px입니다.','Page too large. Lower the resolution. Limit: 20 million pixels and 8,000px per side.'):e.message==='OUTPUT_SIZE'?T('결과가 100MB를 넘었습니다. 페이지 수나 품질을 낮추세요.','Output exceeded 100MB. Reduce page count or quality.'):T('PDF를 읽거나 변환할 수 없습니다. 파일 손상·브라우저 지원·메모리 부족을 확인하고 작은 범위로 다시 시도하세요.','Unable to read or convert this PDF. Check the file, browser support or available memory, then try a smaller range.'));
  }finally{await doc?.destroy();doc=null;$('#pdfPassword').value='';busy=false;controls()}
 };
 $('#zipPdf').onclick=async()=>{if(busy||!outputs.length)return;busy=true;controls();$('#cancelPdf').disabled=true;try{status(T('ZIP 만드는 중…','Creating ZIP…'));if(!window.JSZip)await localScript('/vendor/jszip.min.js');const zip=new JSZip();outputs.forEach(x=>zip.file(x.name,x.blob));saveBlob(await zip.generateAsync({type:'blob',compression:'STORE'}),base+'-jpg.zip');status(T('ZIP을 저장했어요.','ZIP download started.'))}catch(e){status(T('ZIP 생성에 실패했습니다. 페이지별 저장을 사용하세요.','ZIP creation failed. Save the pages individually.'))}finally{busy=false;controls()}};
 window.addEventListener('pagehide',clear);controls();
}
