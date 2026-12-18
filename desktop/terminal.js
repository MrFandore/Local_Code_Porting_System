let term,fit,connected=false,opening=false;
function terminalTheme(){
 if(!term)return;
 const style=getComputedStyle(document.body);
 const color=k=>style.getPropertyValue('--'+k).trim();
 term.options.theme={background:color('background'),foreground:color('text'),cursor:color('accent-text'),
  selectionBackground:color('surface-raised'),green:color('success'),red:color('danger'),yellow:color('warning')};
}
function fitConsole(){
 if(term&&$('cmdView').clientWidth&&$('cmdView').clientHeight>30)fit.fit()
}
function switchTab(cmd){
 fold(false);
 $('terminal').classList.toggle('inCmd',cmd);
 $('toggle').setAttribute('aria-selected',String(!cmd));
 $('cmdTab').setAttribute('aria-selected',String(cmd));
 for(const id of ['cmdView','cmdHint','endCmd'])$(id).hidden=!cmd;
 if(!cmd){input.focus();return}
 if(!term){
  term=new Terminal({fontFamily:'"JetBrains Mono", Consolas, monospace',fontSize:14,lineHeight:1.12,
   cursorBlink:true,scrollback:5000,allowProposedApi:false,windowsPty:{backend:'conpty'},minimumContrastRatio:4.5});
  fit=new FitAddon.FitAddon();term.loadAddon(fit);terminalTheme();term.open($('cmdView'));
  term.onData(data=>{if(connected)bridge.postMessage('write:'+data)});
  term.onResize(({cols,rows})=>{if(connected)bridge.postMessage('size:'+cols+':'+rows)});
  new ResizeObserver(fitConsole).observe($('cmdView'));
  document.fonts.ready.then(fitConsole);
 }
 fitConsole();term.focus();
 if(!connected&&!opening){
  opening=true;term.reset();
  bridge.postMessage('start:'+term.cols+':'+term.rows)
 }
}
bridge.addEventListener('message',e=>{
 const msg=e.data;
 if(msg==='started'){opening=false;connected=true;fitConsole();bridge.postMessage('size:'+term.cols+':'+term.rows)}
 else if(msg.startsWith('data:'))term.write(msg.slice(5));
 else if(msg==='closed'||msg.startsWith('error:')){
  opening=connected=false;
  const reason=msg==='closed'?'Сеанс CMD завершён':msg.slice(6);
  switchTab(false);logLine('CMD',reason,msg==='closed'?'ok':'error');
 }
});
$('cmdTab').onclick=()=>switchTab(true);
$('toggle').onclick=()=>{if($('terminal').classList.contains('inCmd'))switchTab(false);else fold(!document.body.classList.contains('folded'))};
$('endCmd').onclick=()=>bridge.postMessage('close');
$('fold').onclick=()=>{fold(!document.body.classList.contains('folded'));fitConsole()};
