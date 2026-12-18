let requestId=0;
function desktopFetch(path,options={}){
 const id=++requestId,prefix='api:'+id+':';
 const stream=new ReadableStream({
  start(controller){
   function close(){bridge.removeEventListener('message',handle)}
   function handle(e){
    if(!e.data.startsWith(prefix))return;
    const data=e.data.slice(prefix.length);
    if(data.startsWith('line:'))controller.enqueue(new TextEncoder().encode(data.slice(5)+'\n'));
    else{
     close();
     if(data==='end')controller.close();
     else controller.error(Error('Запустите сервер Portkit на 127.0.0.1:8765 или дождитесь окончания перевода.'));
    }
   }
   bridge.addEventListener('message',handle);
   options.signal?.addEventListener('abort',()=>{close();try{controller.error(Error('Отменено'))}catch{}},{once:true});
   bridge.postMessage(prefix+(options.body||''));
  }
 });
 return Promise.resolve(new Response(stream));
}
