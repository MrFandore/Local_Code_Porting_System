const $=id=>document.getElementById(id);
const icons={term:'M4 5l7 7-7 7m9-1h7',
bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 3h4m-3 2h2M10 9l2 2 2-2m-2 2v6',
code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
gear:'M10 2h4l.7 2.5 2 .9 2.5-1.1 2 3.5-2 2v4.4l2 2-2 3.5-2.5-1.1-2 .9L14 22h-4l-.7-2.5-2-.9-2.5 1.1-2-3.5 2-2V9.8l-2-2 2-3.5 2.5 1.1 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
cube:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
play:'M6 4l13 8-13 8z',folder:'M2 19V5h8l2 3h10v11zM2 11h20',
trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h5',
swap:'M3 8h17l-4-4M21 16H4l4 4',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
close:'M5 5l14 14M5 19 19 5',arrow:'M6 9l6 6 6-6',check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
spin:'M21 12a9 9 0 1 1-9-9'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
document.querySelectorAll('.pick').forEach(el=>el.insertAdjacentHTML('beforeend',icon('arrow')));
const languages={
py:['Python','Py','#83c4ff'],js:['JavaScript','JS','#f7db60'],java:['Java','Ja','#ffac83'],go:['Go','Go','#75dfed'],rs:['Rust','Rs','#f6ae90'],cpp:['C++','C++','#9cb9ff'],c:['C','C','#d4b2ff'],
swift:['Swift','Sw','#ff986c'],rb:['Ruby','Rb','#ff8591'],cs:['C#','C#','#cda3ff'],kt:['Kotlin','Kt','#f9a0de'],php:['PHP','php','#a4b9ff']
};
const src=$('src'),out=$('out'),from=$('from'),to=$('to');
for(const field of [from,to])for(const [key,l] of Object.entries(languages))field.add(new Option(l[0],key));
to.value='js';
const names=['fibonacci','factorial','sum_squares'];
function example(i,lang,style=0){
 const fn=names[i],py=lang==='py',go=lang==='go',rust=lang==='rs',java=lang==='java',js=lang==='js';
 const name=style && (js||java||go||lang==="swift"||lang==="kt"||lang==="php")&&i===2?'sumSquares':fn;

 const expr=i===0?name+'(n - 1) + '+name+'(n - 2)':i===1?'n * '+name+'(n - 1)':'n * n + '+name+'(n - 1)';
 const base=['n','1','0'][i],limit=i===2?'0':'1';
 const label=['Вычисление числа Фибоначчи','Вычисление факториала','Сумма квадратов от 1 до n'][i];
 const intro=(py?'# ':'// ')+label;
 const test='n <= '+limit;
 const val=[10,5,8][i];
 if(py)return [intro,'def '+name+'(n: int) -> int:', '    if '+test+':','        return '+base,'','    return '+expr,'','','number = '+val,'result = '+name+'(number)','print(result)'].join('\n');
 const callText=name+'('+val+')';
 if(lang==='rb')return ['# '+label,'def '+name+'(n)','  return '+base+' if '+test,'','  '+expr,'end','','puts '+callText].join('\n');
 if(lang==='swift'||lang==='kt'){
  const swift=lang==='swift';
  const signature=swift?'func '+name+'(_ n: Int) -> Int':'fun '+name+'(n: Int): Int';
  return [intro,signature+' {','    if '+(swift?test:'('+test+')')+' {','        return '+base,'    }','','    return '+expr,'}','',''+(swift?'print('+callText+')':'fun main() {\n    println('+callText+')\n}')].join('\n');
 }
 if(lang==='cs')return ['using System;','',intro,'static int '+name+'(int n)','{','    if ('+test+') return '+base+';','','    return '+expr+';','}','','Console.WriteLine('+callText+');'].join('\n');
 if(lang==='php')return ['<?php','',intro,'function '+name+'(int $n): int','{','    if ($'+test+') {','        return '+(i===0?'$n':base)+';','    }','','    return '+expr.replace(/\bn\b/g,()=>'$n')+';','}','','echo '+callText+', PHP_EOL;'].join('\n');
 const head=js?'function '+name+'(n)':java?'static int '+name+'(int n)':go?'func '+name+'(n int) int':rust?'fn '+name+'(n: i32) -> i32':'int '+name+'(int n)';
 const end=go?'':';';
 const body=[intro,head+' {','    if '+(go||rust?test:'('+test+')')+' {','        return '+base+end,'    }','','    return '+expr+end,'}'];
 const call=name+'('+val+')';
 if(js)return body.concat(['','','const number = '+val+';','const result = '+name+'(number);','console.log(result);']).join('\n');
 if(java)return 'class Main {\n'+body.map(x=>'    '+x).join('\n')+'\n\n    public static void main(String[] args) {\n        System.out.println('+call+');\n    }\n}';
 if(go)return 'package main\n\nimport "fmt"\n\n'+body.join('\n')+'\n\nfunc main() {\n    fmt.Println('+call+')\n}';
 if(rust)return body.join('\n')+'\n\nfn main() {\n    println!("{}", '+call+');\n}';
 return '#include <stdio.h>\n\n'+body.join('\n')+'\n\nint main(void) {\n    printf("%d\\n", '+call+');\n    return 0;\n}';
}
let index=0,filename='',result='',timer,loading=false,historyList=[],toaster;
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toaster);toaster=setTimeout(()=>$('toast').hidden=true,2400)}
function text(k,v){$(k).textContent=v}
function syncLabels(){
 for(const el of [from,to]){
 const label=languages[el.value][0];text(el.id+'Text',label);
 $(el.id+'Icon').replaceChildren(languageIcon(el.value));
 const picker=$(el.id+'Button');picker.querySelector('img')?.remove();picker.prepend(languageIcon(el.value));
 picker.setAttribute('aria-label',picker.title+' · '+label);
 }
 for(const key of ['model','mode'])text(key+'Text',$(key).value||'Нет моделей');
 text('name',filename||names[index]+'.'+from.value);
 text('outName',outputName||names[index]+'.'+to.value);
}
function status(s,flag='',sym='check'){text('message',s);$('flag').innerHTML=flag?icon(sym)+flag:''}
function count(s){return s? s.split('\n').length+' стр.  ·  '+s.length+' симв.':'0 стр.'}
function paint(el,gutter,s){
 const re=/(\/\/[^\n]*|#[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:def|if|return|function|int|const|let|var|class|fn|public|static|void|func|package|import|using|fun|Int|end|echo|i32|else|for|while|in|true|false)\b|\b\d+\b|\b\w+(?=\s*\())/g;
 const parts=s.split(re),frag=document.createDocumentFragment();
 parts.forEach((v,i)=>{
 if(!(i%2))return frag.append(v);
 const tag=document.createElement('span');
 tag.className=/^(#|\/\/)/.test(v)?'com':/^["']/.test(v)?'str':/^\d/.test(v)?'num':/^(def|if|return|function|int|const|let|var|class|fn|public|static|void|func|package|import|using|fun|Int|end|echo|i32|else|for|while|in|true|false)$/.test(v)?'kw':'fn';
 tag.textContent=v;frag.append(tag);
 });
 el.replaceChildren(frag);text(gutter,s.split('\n').map((_,i)=>i+1).join('\n'));
}
function scrollSrc(){$('paint').scrollTop=$('nums1').scrollTop=src.scrollTop;$('paint').scrollLeft=src.scrollLeft}
src.onscroll=()=>{scrollSrc();if($('sync').checked)out.scrollTop=src.scrollTop};
out.onscroll=()=>{$('nums2').scrollTop=out.scrollTop};
function cursor(){const rows=src.value.slice(0,src.selectionStart).split('\n');text('pos','Стр. '+rows.length+'   ·   Стлб. '+(rows.at(-1).length+1))}
document.addEventListener('selectionchange',cursor);
function redraw(){
 syncLabels();paint($('paint'),'nums1',src.value);paint(out,'nums2',result);scrollSrc();cursor();
 text('count',count(src.value));text('count2',count(result));out.scrollTop=out.scrollLeft=0;
 $('copy').disabled=$('download').disabled=loading||!result;$('run').disabled=!loading&&(!$('model').value||!src.value.trim()||from.value===to.value);
 if(!src.value)$('paint').textContent='Вставьте код или откройте файл…';
 if(!result)out.textContent=loading?'Подготовка результата…':'Здесь появится результат';
}
function load(i){index=i;filename='';src.value=example(i,from.value);reset()}
function reset(){
 stop();outputName='';attempt=0;stage=detail=result='';flag.disabled=true;text('time','');redraw();
 status(!$('model').value?'Запустите Ollama, установите модель и нажмите ↻.':from.value===to.value?'Выберите разные языки.':'Готово к переводу.');
}
function remember(){
 historyList.unshift({index,src:src.value,result,from:from.value,to:to.value,mode:$('mode').selectedIndex,filename,outputName,attempt,detail,stage,model:$('model').value,at:new Date().toLocaleTimeString('ru-RU')});
 historyList.length=Math.min(20,historyList.length);
}
const switcher=$('swap'),canvas=$('mechanism'),ctx=canvas.getContext('2d');
const tau=2*Math.PI,reduce=matchMedia('(prefers-reduced-motion: reduce)');
let goal=0,lastFrame=0,frame=0,look=0,scan=0;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function trace(points,width,alpha=1,fill=false){
 if(alpha<=0||width<=0)return;
 ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.beginPath();
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 if(fill)ctx.fill();else ctx.stroke();
}
function circle(x,y,r,width=0,alpha=1){
 if(r<=0||alpha<=0)return;
 ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,r,0,tau);
 if(width){ctx.lineWidth=width;ctx.stroke()}else ctx.fill();
}
const READ=12800;
let total=26000,plan=[],clockTime=0,returnAt=0,returnPose=0;
const smooth=(x,a,b)=>ease((x-a)/(b-a));
function shade(stops,x=-12,y=-22,x2=12,y2=22){
 const g=ctx.createLinearGradient(x,y,x2,y2);
 stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
 return g;
}
function jewel(x,y,r,color,opacity=1){
 ctx.fillStyle=color;circle(x,y,r,0,opacity);
}
function drawEye(k,light){
 ctx.save();
 const ink=light?'#175e58':'#a9efdc';
 ctx.strokeStyle=ink;
 ctx.globalAlpha=k;
 for(const side of [-1,1]){
  ctx.beginPath();
  ctx.moveTo(-11.65,side*.8);
  ctx.lineTo(-7.6,side*4.45);
  ctx.bezierCurveTo(-3.4,side*8.1,3.4,side*8.1,7.6,side*4.45);
  ctx.lineTo(11.65,side*.8);
  ctx.lineWidth=side<0?1.36:1.04;
  ctx.stroke();
 }
 const x=look*5.3,y=scan*3.04;
 circle(x,y,3.37,1.06,k);
 jewel(x,y,1.24,ink,k);
 ctx.restore();
}
function suspension(t,open,light,background){
 const turn=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
 const roll=t*.78+.42,pitch=t*1.04*open,yaw=-t*1.57*open;
 function project(r,a,level){
  let x=r*Math.cos(a),y=r*Math.sin(a),z=0;
  if(level===2)[x,z]=turn(x,z,yaw);
  if(level>=1)[y,z]=turn(y,z,pitch);
  [x,y]=turn(x,y,roll);
  const q=100/(100-z);
  return [x*q,y*q,z,q];
 }
 const metal=light?['#365e60','#73a29d','#21494e','#5a8783','#214545']:['#76a69f','#d7fff2','#60928d','#a8e6d0','#477872'];
 const rim=shade(metal),edge=light?'#fffdf6':'#172528';
 const radii=[24,19.2,14.7];
 function ring(i,front){
  const radius=radii[i],opacity=i===2?open:1;
  const path=[];
  function stroke(){
   if(path.length<2)return;
   ctx.strokeStyle=edge;trace(path,front?2.55:2.1,opacity*.9);
   ctx.strokeStyle=rim;trace(path,front?1.36:1.05,opacity*(front?1:.52));
  }
  let prev=project(radius,0,i);
  if((prev[2]>=0)===front)path.push(prev);
  for(let j=1;j<=128;j++){
   const p=project(radius,j*tau/128,i);
   if((prev[2]>=0)!==(p[2]>=0)){
    const k=prev[2]/(prev[2]-p[2]);
    const joint=[mix(prev[0],p[0],k),mix(prev[1],p[1],k)];
    path.push(joint);stroke();path.length=0;path.push(joint);
   }
   if((p[2]>=0)===front)path.push(p);
   prev=p;
  }
  stroke();
 }
 function hinges(i,front){
  for(const side of [0,Math.PI]){
   const a=side+i*Math.PI/2;
   const p=project(radii[i],a,i),q=project(radii[i+1],a,i+1);
   if((p[2]>=-1e-6)!==front)continue;
   const opacity=open*(front?1:.64);
   ctx.strokeStyle=edge;trace([p,q],3.15,opacity);
   ctx.strokeStyle=rim;trace([p,q],1.9,opacity);
   for(const [x,y,z,k] of [p,q]){
    jewel(x,y,1.8*k,edge,opacity);
    jewel(x,y,1.34*k,rim,opacity);
    jewel(x,y,.67*k,edge,opacity);
   }
  }
 }
 for(let i=0;i<3;i++){
  ring(i,false);
  if(i<2)hinges(i,false);
 }
 ctx.save();
 ctx.fillStyle=background;ctx.globalAlpha=open;
 ctx.beginPath();ctx.moveTo(-11.65,0);
 for(const s of [-1,1]){
  ctx.lineTo(s*7.6,s*4.45);
  ctx.bezierCurveTo(s*3.4,s*8.1,-s*3.4,s*8.1,-s*7.6,s*4.45);
  ctx.lineTo(-s*11.65,0);
 }
 ctx.fill();ctx.restore();
 drawEye(open,light);
 for(let i=2;i>=0;i--){
  ring(i,true);
  if(i<2)hinges(i,true);
 }
}
function mechanism(t,palette,vertical){
 const bend=smooth(t,0,1.12),split=smooth(t,2.53,3.98);
 const size=smooth(t,5.45,6.85),gear=Number(t>=6.85);
 const soften=smooth(t,9.5,10.6),nest=smooth(t,10.44,11.98);
 const open=smooth(t,11.98,12.92);
 const light=document.body.classList.contains('light');
 const tint=palette.color;
 if(t>=11.98){suspension(Math.max(0,t-11.98),open,light,palette.backgroundColor);return}
 ctx.strokeStyle=tint;
 const u=clamp((t-.68)/1.85),v=clamp((t-2.53)/1.85);
 const orbit=-Math.PI*.5*(1-v)**2;
 const spin=t<2.53?Math.PI*u*u*(2-u):1.5*Math.PI+orbit;
 const slope=orbit+.62*size;
 const ramp=clamp((t-3.12)/.98);
 const pathSpin=1.65*( .98*ramp*ramp*.5+Math.max(0,t-4.10));
 if(vertical)ctx.rotate(Math.PI/2*(1-smooth(t,0,1.6)));
 for(let i=0;i<2;i++){
  const n=i?7:11,sg=i?1:-1;
  
  const travel=i?-pathSpin-(4/7)*Math.max(0,t-5.45)*1.65*smooth(t,5.45,6.85):pathSpin;
  const offset=sg*(mix(13.35,i?14.85:9.45,size)+1.52*size*(1-smooth(t,6.25,6.85)))*split*(1-nest);
  const x=offset*Math.cos(slope);
  const y=offset*Math.sin(slope);
  const radius=mix(mix(16.5,mix(10.55,i?9.45:14.85,size),split),i?19.2:24,nest);
  const curl=smooth(t,3.16,4.38);
  const length=mix(mix(.85*Math.PI,i?tau:tau-.65,curl),tau,gear)-(i?.65*smooth(t,4.38,4.82)*(1-gear):0);
  const reverse=i&&t>=4.38;
  const center=-Math.PI/2+i*Math.PI+spin;
  const points=[];
  for(let j=0;j<=n*12;j++){
   const u=j/(n*12),a=center+(u-.5)*length;
   const h=Math.min(j%12,12-j%12);
   const radiusAt=radius+gear*(1-soften)*(h<=2?1.22:h>=4?-1.65:0);
   const arrowAngle=a+travel;
   const shift=i?Math.PI+Math.PI/n:0;
   const correction=shift+.62-(i?(4/7)*(5.45-3.61)*1.65:0)-i*Math.PI;
   const theta=arrowAngle+size*(correction-Math.round(correction/(tau/n))*(tau/n));
   const px=x+radiusAt*Math.cos(theta),py=y+radiusAt*Math.sin(theta);
   points.push([mix(-sg*(-10+20*u),px,bend),mix(sg*4.7,py,bend)]);
  }
  trace(points,mix(mix(1.95,1.65,gear),1.12,nest),1-nest*.26);
  const tip=5.3*(1-.32*size)*(1-gear)*(i?smooth(Math.abs(t-4.38),0,.31):1)*(1-.42*smooth(t,3,3.5)*(1-smooth(t,4.68,5.15)));
  if(reverse)points.reverse();
  const [tx,ty]=points.at(-1),[bx,by]=points.at(-4);
  const tangent=Math.atan2(ty-by,tx-bx);
  for(const side of [-.78,.78])trace([[tx,ty],[tx-tip*Math.cos(tangent+side),ty-tip*Math.sin(tangent+side)]],1.8,1-gear);
  circle(x,y,mix(radius*.32,i?0:7,nest),1.55,gear*(1-nest));
 }
}
const panes=[...document.querySelectorAll('.edit')];
function clearHighlight(){panes.forEach(p=>p.classList.remove('reading'))}
function prepareReading(input,output){
 const files=[input,output].map(code=>code.split('\n'));
 let at=READ;
 plan=[];
 for(let row=0;row<Math.max(...files.map(f=>f.length));row++){
  for(let side=0;side<2;side++){
   const line=files[side][row]||'';
   const chunks=[];
   for(const m of line.matchAll(/\S{1,2}/gu))chunks.push([m.index,m[0].length]);
   if(!chunks.length)continue;
   const duration=180+chunks.length*94;
   plan.push({row,side,chunks,at,end:at+duration});
   at+=duration;
  }
 }
 total=at+240;

}
function readCode(ms,dt){
 const item=plan.find(x=>x.end>ms);
 if(!item||ms<READ||!loading){clearHighlight();return}
 const {side,row,chunks,at}=item,editor=side?out:src,pane=panes[side];
 const i=Math.min(chunks.length-1,Math.max(0,Math.floor((ms-at-90)/94)));
 const [col,len]=chunks[i],style=getComputedStyle(editor);
 const line=parseFloat(style.lineHeight),left=parseFloat(style.paddingLeft);
 ctx.font=style.fontSize+' '+style.fontFamily;
 const width=ctx.measureText('0').width;
 const x=left+col*width,y=parseFloat(style.paddingTop)+row*line;
 if(y-editor.scrollTop+line>pane.clientHeight||y-editor.scrollTop<0)
  editor.scrollTop=Math.max(0,y-line*2);
 if(x-editor.scrollLeft+(len+1)*width>pane.clientWidth||x-editor.scrollLeft<left)
  editor.scrollLeft=Math.max(0,x-left-pane.clientWidth*.2);
 const px=x-editor.scrollLeft,py=y-editor.scrollTop;
 panes.forEach((p,n)=>p.classList.toggle('reading',n===side));
 pane.style.setProperty('--row',py+'px');pane.style.setProperty('--lh',line+'px');
 pane.style.setProperty('--col',px+'px');pane.style.setProperty('--chars',len*width+'px');
 const box=pane.getBoundingClientRect(),center=switcher.getBoundingClientRect();
 const vx=box.left+px+len*width/2-center.left-center.width/2;
 const vy=box.top+py+line/2-center.top-center.height/2;
 const distance=Math.hypot(vx,vy,110);
 const k=1-Math.exp(-dt*29);
 look+=k*(vx/distance-look);scan+=k*(vy/distance-scan);

}
function draw(){
 ctx.setTransform(4,0,0,4,112,112);ctx.clearRect(-28,-28,56,56);
 ctx.lineCap='round';ctx.lineJoin='round';
 const vertical=panes[1].getBoundingClientRect().top>panes[0].getBoundingClientRect().top+50;
 const palette=getComputedStyle(switcher);
 ctx.save();
 if(returnPose){
  ctx.globalAlpha=1;
  ctx.scale(1-.97*returnPose,1-.97*returnPose);
  mechanism(clockTime,palette,vertical);
  ctx.restore();ctx.save();ctx.scale(returnPose,returnPose);
  mechanism(0,palette,vertical);
 }else mechanism(clockTime,palette,vertical);
 ctx.restore();
}
function animate(now){
 const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;
 if(goal){
  if(reduce.matches)clockTime=goal===1?8.5:13.4;
  else if(goal===1){
   clockTime+=dt*2.5;
   if(clockTime>9.45)clockTime-=tau/11/1.65;
  }else{
   clockTime+=dt*3;
   if(clockTime>=12.8)readCode(READ+((clockTime-12.8)*500)%(total-READ),dt);
  }
 }else if(returnAt){
  returnPose=smooth(now-returnAt,0,760);
  if(returnPose===1){returnPose=0;returnAt=0;clockTime=0}
 }
 draw();frame=(goal&&!reduce.matches)||returnAt?requestAnimationFrame(animate):0;
}
function morph(next){
 if(next===0&&goal!==0&&!reduce.matches) returnAt=performance.now();
 if(next!==0||reduce.matches){returnAt=returnPose=0;clockTime=next===2?9.5:0}
 if(next===1){look=scan=0;}
 goal=next;
 switcher.dataset.stage=['idle','port','check'][goal];
 const hint=['Поменять языки местами','Показать ход портирования','Показать результаты проверки'][goal];
 switcher.title=hint;switcher.setAttribute('aria-label',hint);
 if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(animate)}
}
const report=$('report'),flag=$('flag');
function positionReport(){
 if(report.hidden)return;
 const r=switcher.getBoundingClientRect(),w=report.offsetWidth,h=report.offsetHeight;
 const right=r.right+14+w<innerWidth;
 const x=right?r.right+14:(innerWidth-w)/2;
 const y=right?r.top+r.height/2-h/2:r.bottom+h+16<innerHeight?r.bottom+10:r.top-h-10;
 report.style.left=Math.max(8,x)+'px';
 report.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';
}
function showReport(show){
 report.hidden=!show;
 switcher.setAttribute('aria-expanded',String(show&&goal!==0));
 flag.setAttribute('aria-expanded',String(show));
 if(show){updateReport();positionReport()}
}
let controller=null,stage='',attempt=0,detail='',started=0,modelMap={},outputName='';
function updateReport(){
 text('reportTitle',stage||'Перевод');
 text('engine',$('model').value);
 text('route',direction());
 text('portStep',String(attempt||'—'));
 text('compileStep',detail||'—');
}
$('dismiss').onclick=()=>showReport(false);
flag.onclick=()=>showReport(report.hidden);
document.addEventListener('click',e=>{if(!report.contains(e.target)&&!switcher.contains(e.target)&&!flag.contains(e.target))showReport(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showReport(false)});
addEventListener('resize',positionReport);
addEventListener('scroll',positionReport,true);

function lock(on){
 loading=on;
 for(const id of ['fromButton','toButton','model','mode','refresh','file','clear','open','historyBtn','examples'])$(id).disabled=on;
 src.readOnly=on;
 text('runText',on?'Отменить':'Портировать');
 document.body.classList.toggle('busy',on);
}
function stop(){
 if(controller)controller.abort();
 controller=null;clearInterval(timer);lock(false);clearHighlight();morph(0);showReport(false);
}
async function models(){
 if(loading)return;
 const box=$('model'),last=box.value;
 $('refresh').disabled=true;
 box.replaceChildren();redraw();
 text('modelText','Поиск моделей…');
 try{
  const res=await fetch('/config',{cache:'no-store'});
  if(!res.ok)throw Error('Сервер Portkit недоступен');
  const info=await res.json();
  modelMap=Object.fromEntries(Object.entries(info.languages).map(([k,v])=>[v,k]));
  if(info.error)throw Error('Ollama недоступна. Запустите ollama serve и обновите список.');
  for(const name of info.models)box.add(new Option(name,name));
  if(info.models.includes(last))box.value=last;
  text('connection','Ollama · '+box.length);
  if(!box.length)throw Error('Нет локальных моделей. Установите модель через ollama pull и обновите список.');
  logLine('Ollama','Доступно моделей: '+box.length,'ok');
 }catch(e){
  text('connection','Нет модели');logLine('Ollama',e.message,'warn');
 }finally{
  $('refresh').disabled=false;
  if(last!==box.value)reset();else redraw();
 }
}
function receive(packet){
 const {stage:event,detail:value,attempt:n}=packet;
 if(n)attempt=n;
 if(event==='error')throw Error(value);
 if(event==='generate'){
  clearHighlight();result='';redraw();stage='Генерация';detail='Ожидание кода';morph(1);
  logLine('Ollama','Попытка '+attempt+' · '+$('model').value);
 }else if(event==='check'){
  stage='Проверка';detail='Проверка исходника';
  result=value;redraw();$('copy').disabled=$('download').disabled=true;
  prepareReading(src.value,result);morph(2);logLine('Проверка',languages[to.value][0]);
 }else if(event==='invalid'){
  detail=value;logLine('Ошибка',value,'warn');
 }else if(event==='done'){
  const r=packet.result;
  detail=r.detail;result=r.code;outputName=r.filename;
  stage=r.status==='passed'?'Проверка пройдена':'Проверка пропущена';
  logLine('Готово',stage+' · '+detail,r.status==='passed'?'ok':'warn');
  remember();
 }else throw Error('Неизвестный ответ сервера');
 flag.disabled=false;
 status(stage+' · попытка '+attempt,stage,event==='done'?(packet.result.status==='passed'?'check':'info'):'spin');
 updateReport();positionReport();
}
async function run(){
 if(loading){reset();status('Ожидание отменено. Ollama может завершать текущий запрос.');return}
 if($('run').disabled)return;
 reset();lock(true);redraw();flag.disabled=false;
 const job=new AbortController();controller=job;
 const body={source:modelMap[from.value],target:modelMap[to.value],model:$('model').value,code:src.value,idiomatic:$('mode').selectedIndex===1};
 started=performance.now();
 timer=setInterval(()=>text('time',((performance.now()-started)/1000).toFixed(1)+' с'),200);
 status('Подключение к Ollama…','Запрос','spin');
 try{
  const res=await fetch('/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:job.signal});
  if(!res.ok)throw Error((await res.json()).error||'HTTP '+res.status);
  const stream=res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer='',done=false;
  while(!done){
   const block=await stream.read();
   if(controller!==job)return;
   if(block.done)break;
   buffer+=block.value;
   const lines=buffer.split('\n');buffer=lines.pop();
   for(const line of lines){
    if(!line.trim())continue;
    const packet=JSON.parse(line);
    receive(packet);
    done=packet.stage==='done';
   }
  }
  if(!done)throw Error('Соединение прервано до получения результата');
 }catch(e){
  if(controller!==job)return;
  result='';stage='Ошибка';detail=e.message;
  status(detail,stage,'info');logLine('Ошибка',detail,'error');
 }finally{
  if(controller===job){
   clearInterval(timer);controller=null;lock(false);clearHighlight();morph(0);
   text('time',((performance.now()-started)/1000).toFixed(1)+' с');
   redraw();updateReport();positionReport()
  }
 }
}
flag.disabled=true;morph(0);draw();
$('refresh').onclick=models;
$('run').onclick=run;
$('home').onclick=()=>src.focus();
document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!document.querySelector('dialog[open]')){e.preventDefault();run()}};
$('theme').firstElementChild.innerHTML=icon('moon')+icon('sun');
let themeTimer;
const bridge=false;
function setTheme(choice,save=false){
 pref=choice;
 const light=pref==='light'||pref==='system'&&sysTheme.matches;
 if(save){
  document.body.classList.add('changing');
  try{localStorage.setItem('portkit-theme',pref)}catch{}
 }
 document.body.classList.toggle('light',light);
 $('themePref').value=pref;
 $('theme').setAttribute('aria-checked',String(light));
 const mode=light?'light':'dark';
 $('brand').src=art['icon-'+mode];$('guideLogo').src=art['logo-'+mode];
 $('favicon').href=art['icon-'+mode];
 clearTimeout(themeTimer);
 themeTimer=setTimeout(()=>{document.body.classList.remove('changing');draw();},420)
}
$('theme').onclick=()=>setTheme(document.body.classList.contains('light')?'dark':'light',true);
$('themePref').onchange=e=>setTheme(e.target.value,true);
sysTheme.addEventListener('change',()=>{if(pref==='system')setTheme('system')});
$('help').onclick=()=>{$('guide').showModal();$('guide').scrollTop=0};
document.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();if(!document.querySelector('dialog[open]'))$('help').click()}});
$('settings').onclick=()=>$('prefs').showModal();
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('size').onchange=e=>document.documentElement.style.setProperty('--size',e.target.value+'px');
$('lines').onchange=e=>document.body.classList.toggle('noNums',!e.target.checked);
$('stack').onchange=e=>document.body.classList.toggle('stack',e.target.checked);
$('historyBtn').onclick=()=>{
 $('records').replaceChildren();
 historyList.forEach(h=>{
 const b=document.createElement('button');b.className='hist';b.append(languageIcon(h.from),languages[h.from][0],'→',languageIcon(h.to),languages[h.to][0],names[h.index],h.at);
 b.onclick=()=>{stop();filename=h.filename;index=h.index;src.value=h.src;result=h.result;from.value=h.from;to.value=h.to;
 outputName=h.outputName;attempt=h.attempt;detail=h.detail;stage=h.stage;
 $('mode').selectedIndex=h.mode;redraw();flag.disabled=true;status('История · '+h.model+' · '+stage);$('log').close()};
 $('records').append(b)
 });$('log').showModal()
};
$('examples').onchange=e=>{if(e.target.value!==''){stop();if(from.value===to.value)to.value=from.value==='py'?'js':'py';load(+e.target.value);logLine('Пример',direction());e.target.value=''}};
$('swap').onclick=()=>{
 if(goal!==0){showReport(report.hidden);return}
 const old=result;[from.value,to.value]=[to.value,from.value];filename=outputName;
 if(old)src.value=old;
 reset();
};
from.onchange=()=>{filename='';const known=names.some((_,i)=>Object.keys(languages).some(l=>[0,1].some(m=>example(i,l,m)===src.value)));if(known)src.value=example(index,from.value);reset()};
to.onchange=$('model').onchange=$('mode').onchange=reset;
src.oninput=reset;
src.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();src.setRangeText('    ',src.selectionStart,src.selectionEnd,'end');reset()}};
$('clear').onclick=()=>{src.value='';filename='untitled.'+from.value;reset();src.focus()};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>12000)return toast('Лимит файла — 12 000 байт');
 const ext=f.name.split('.').pop().toLowerCase();
 src.value=await f.text();if(Object.hasOwn(languages,ext))from.value=ext;
 filename=f.name;reset()
};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(result);toast('Код скопирован')}
 catch{const range=document.createRange();range.selectNodeContents(out);getSelection().removeAllRanges();getSelection().addRange(range);toast('Код выделен. Нажмите Ctrl+C')}
};
$('download').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([result],{type:'text/plain'}));a.download=$('outName').textContent;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
};
const consoleBox=$('linesLog'),input=$('command'),past=[];
let pointer=0;
function direction(){return $('name').textContent+'  →  '+$('outName').textContent}
function logLine(label,value,cls=''){
 const row=document.createElement('div');
 row.className='entry '+cls;
 for(const [name,v] of [['time',new Date().toLocaleTimeString('ru-RU')],['b',label],['span',value]]){
  const part=document.createElement(name);part.textContent=v;row.append(part)
 }
 consoleBox.append(row);
 if(consoleBox.children.length>150)consoleBox.firstChild.remove();
 consoleBox.scrollTop=consoleBox.scrollHeight;
}
function fold(flag){
 document.body.classList.toggle('folded',flag);
 $('toggle').setAttribute('aria-expanded',String(!flag));
 consoleBox.scrollTop=consoleBox.scrollHeight;
}
$('toggle').onclick=$('fold').onclick=()=>fold(!document.body.classList.contains('folded'));
$('wipe').onclick=()=>consoleBox.replaceChildren();
const handle=$('handle');
handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);e.preventDefault()};
handle.onpointermove=e=>{
 if(!handle.hasPointerCapture(e.pointerId))return;
 const h=Math.max(125,Math.min(innerHeight-250,$('terminal').getBoundingClientRect().bottom-e.clientY));
 document.body.style.setProperty('--height',h+'px');
};
handle.ondblclick=()=>document.body.style.removeProperty('--height');
function command(raw){
 const cmd=raw.trim().toLowerCase();if(!cmd)return;
 past.push(raw);pointer=past.length;logLine('›',raw);
 switch(cmd){
 case 'help':logLine('Команды','run — старт  ·  stop — отмена  ·  status — параметры  ·  theme — тема  ·  clear — очистить');break;
 case 'clear':consoleBox.replaceChildren();break;
 case 'theme':$('theme').click();break;
 case 'status':logLine('Статус',direction()+'  ·  '+$('model').value+'  ·  '+(loading?'занято':'ожидание'));break;
 case 'run':if(loading||$('run').disabled)logLine('Статус',$('message').textContent,'warn');else run();break;
 case 'stop':if(loading)run();else logLine('Статус','Нет активного перевода');break;
 default:logLine('Ошибка','Неизвестная команда. Введите help.','warn')
 }
}
$('commands').onclick=()=>{fold(false);command('help');input.focus()};
$('prompt').onsubmit=e=>{e.preventDefault();command(input.value);input.value=''};
input.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();pointer=Math.max(0,Math.min(past.length,pointer+(e.key==='ArrowUp'?-1:1)));input.value=past[pointer]||''
};
function languageIcon(key){
 const img=new Image();img.src=langArt[key];img.className='logoLang '+key;img.alt='';return img;
}
const menu=$('languageMenu');
let anchor;
function dismissMenu(focus=false){
 menu.hidden=true;
 if(anchor){anchor.setAttribute('aria-expanded','false');if(focus)anchor.focus()}
}
function showMenu(field){
 const button=$(field.id+'Button');
 if(!menu.hidden&&anchor===button){dismissMenu();return}
 dismissMenu();anchor=button;anchor.setAttribute('aria-expanded','true');
 menu.setAttribute('aria-label',button.title);
 menu.replaceChildren();
 for(const key of Object.keys(languages)){
  const item=document.createElement('button'),ext=document.createElement('small');
  item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String(key===field.value));
  item.dataset.key=key;ext.textContent='.'+key;
  item.append(languageIcon(key),languages[key][0],ext);
  if(key===field.value)item.insertAdjacentHTML('beforeend',icon('check'));
  item.onclick=()=>{dismissMenu(true);if(field.value!==key){field.value=key;field.dispatchEvent(new Event('change'))}};
  menu.append(item)
 }
 menu.hidden=false;const box=anchor.getBoundingClientRect();
 menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,box.right-menu.offsetWidth))+'px';
 menu.style.top=Math.max(8,Math.min(innerHeight-menu.offsetHeight-8,box.bottom+5))+'px';
 menu.querySelector('[aria-checked=true]').focus({preventScroll:true});
 menu.querySelector('[aria-checked=true]').scrollIntoView({block:'nearest'});
}
for(const field of [from,to]){
 const trigger=$(field.id+'Button');trigger.onclick=()=>showMenu(field);
 trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();showMenu(field)}}
}
menu.onkeydown=e=>{
 const items=[...menu.children],n=items.indexOf(document.activeElement);
 if(e.key==='Escape'||e.key==='Tab'){dismissMenu(true);return}
 let i=({ArrowDown:n+1,ArrowUp:n-1,Home:0,End:items.length-1})[e.key];
 if(i===undefined&&e.key.length===1&&e.key!==' ')i=items.findIndex(el=>el.textContent.toLowerCase().startsWith(e.key.toLowerCase()));
 if(i!==undefined){e.preventDefault();items[(i+items.length)%items.length].focus()}
};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!anchor?.contains(e.target))dismissMenu()});
addEventListener('resize',()=>dismissMenu());
addEventListener('scroll',e=>{if(e.target!==menu&&!menu.hidden)dismissMenu()},true);
setTheme(pref);
load(0);models();
