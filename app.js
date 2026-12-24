'use strict';
const $ = id => document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
let data=[], selected=0, busy=false;
let chartState=null, activePointer=null;
const nowHour=()=>Math.floor(Date.now()/3600000)*3600000;
const jstDate=t=>new Date(t+9*3600000).toISOString().slice(0,10);
const hour=t=>new Date(t+9*3600000).toISOString().slice(11,16);
const fmt=n=>Number.isFinite(n)?`${n>0?'+':''}${n.toFixed(1)} hPa`:'—';
const valueAt=t=>data.find(r=>r.t===t)?.p;
function svg(tag,attrs,text){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
function render(){
 const now=nowHour(), current=valueAt(now), before=valueAt(now-3*3600000), after=valueAt(now+6*3600000);
 $('current').textContent=Number.isFinite(current)?current.toFixed(1):'—';
 $('asof').textContent=`${jstDate(now)} ${hour(now)}（日本時間）`;
 $('past').textContent=fmt(Number.isFinite(current)&&Number.isFinite(before)?current-before:NaN);$('future').textContent=fmt(Number.isFinite(after)&&Number.isFinite(current)?after-current:NaN);
 const day=jstDate(now+selected*86400000), arr=data.filter(r=>jstDate(r.t)===day);
 $('date').textContent=day.replaceAll('-',' / ');const chart=$('chart');chart.replaceChildren();$('rows').replaceChildren();$('detail').textContent='';chartState=null;resetPoint();
 const values=arr.map(r=>r.p).filter(Number.isFinite);if(!values.length){$('detail').textContent='この日のデータはありません。';return;}
 const lo=Math.floor((Math.min(...values)-1)/2)*2, hi=Math.max(lo+4,Math.ceil((Math.max(...values)+1)/2)*2);
 const x=h=>42+h*12.5,y=p=>168-(p-lo)/(hi-lo)*146;
 for(let i=0;i<=4;i++){const p=lo+(hi-lo)*i/4;chart.append(svg('line',{x1:42,x2:330,y1:y(p),y2:y(p),stroke:'#53666b','stroke-dasharray':'3 3'}),svg('text',{x:36,y:y(p)+4,fill:'#b1c2c3','font-size':10,'text-anchor':'end'},p.toFixed(1)));}
 for(const h of [0,6,12,18,23])chart.append(svg('text',{x:x(h),y:188,fill:'#b1c2c3','font-size':10,'text-anchor':'middle'},`${h}時`));
 for(let i=1;i<arr.length;i++){const a=arr[i-1],b=arr[i];if(!Number.isFinite(a.p)||!Number.isFinite(b.p)||b.t-a.t!==3600000)continue;const future=b.t>now;chart.append(svg('line',{x1:x(Number(hour(a.t).slice(0,2))),x2:x(Number(hour(b.t).slice(0,2))),y1:y(a.p),y2:y(b.p),stroke:future?'#edbc86':'#8ec8c5','stroke-width':2.6,'stroke-linecap':'round','stroke-dasharray':future?'5 4':'none'}));}
 if(day===jstDate(now)&&Number.isFinite(current)){const cx=x(Number(hour(now).slice(0,2)));chart.append(svg('line',{x1:cx,x2:cx,y1:16,y2:168,stroke:'#b1c2c3','stroke-dasharray':'2 4'}),svg('circle',{cx,cy:y(current),r:4,fill:'#e6e9e7'}));}
 for(const r of arr){const tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');a.textContent=hour(r.t)+(r.t>now?'（予報）':'');b.textContent=Number.isFinite(r.p)?r.p.toFixed(1):'—';tr.append(a,b);$('rows').append(tr);}
 const marker=svg('g',{'pointer-events':'none','aria-hidden':'true'});chart.append(marker);
 chartState={arr,now,x,y,marker,h:null};
 if(day===jstDate(now)&&Number.isFinite(current)) showPoint(Number(hour(now).slice(0,2)));
 $('detail').textContent=`日内の最低 ${Math.min(...values).toFixed(1)} / 最高 ${Math.max(...values).toFixed(1)} hPa（モデル値）`;
}
function resetPoint(){
 $('point-time').textContent='時刻を選択';$('point-kind').textContent='';$('point-value').textContent='—';$('chart-readout').dataset.future='false';
}
function showPoint(h){
 const state=chartState;if(!state)return;h=Math.max(0,Math.min(23,Math.round(h)));state.h=h;
 const r=state.arr.find(r=>Number(hour(r.t).slice(0,2))===h),future=r?r.t>state.now:false;
 $('point-time').textContent=`${String(h).padStart(2,'0')}:00`;
 $('point-kind').textContent=r?(future?'予報値':'モデル推定値'):'データなし';
 $('point-value').textContent=Number.isFinite(r?.p)?r.p.toFixed(1):'—';$('chart-readout').dataset.future=String(future);
 const cx=state.x(h), color=future?'#edbc86':'#8ec8c5';state.marker.replaceChildren(svg('line',{x1:cx,x2:cx,y1:16,y2:168,stroke:color,'stroke-width':1.3}));
 if(Number.isFinite(r?.p))state.marker.append(svg('circle',{cx,cy:state.y(r.p),r:4.8,fill:color,stroke:'#19252b','stroke-width':1.5}));
}
function pointFromEvent(e){
 const chart=$('chart'),matrix=chart.getScreenCTM();if(!matrix||!chartState)return;
 const point=chart.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
 const local=point.matrixTransform(matrix.inverse());showPoint((local.x-42)/12.5);
}
const interactiveChart=$('chart');
interactiveChart.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;activePointer=e.pointerId;pointFromEvent(e);try{interactiveChart.setPointerCapture(e.pointerId);}catch{}});
interactiveChart.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerId===activePointer)pointFromEvent(e);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])interactiveChart.addEventListener(name,e=>{if(e.pointerId===activePointer)activePointer=null;});
interactiveChart.addEventListener('keydown',e=>{if(!chartState)return;const h=chartState.h??0;if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Home'||e.key==='End'){e.preventDefault();showPoint(e.key==='Home'?0:e.key==='End'?23:e.key==='ArrowLeft'?h-1:h+1);}});
async function refresh(){if(busy)return;busy=true;$('refresh').disabled=true;$('status').textContent='取得中…';const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);try{
 const url=new URL('https://api.open-meteo.com/v1/forecast');url.search=new URLSearchParams({latitude:'34.585',longitude:'133.772',hourly:'pressure_msl',timezone:'Asia/Tokyo',timeformat:'unixtime',past_days:'1',forecast_days:'3'}).toString();
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});if(!res.ok)throw new Error('HTTP');const json=await res.json();const t=json.hourly?.time,p=json.hourly?.pressure_msl;if(!Array.isArray(t)||!Array.isArray(p)||t.length!==p.length||t.length>200||!t.every(Number.isFinite))throw new Error('format');
 const next=t.map((v,i)=>({t:v*1000,p:typeof p[i]==='number'&&p[i]>800&&p[i]<1200?p[i]:null}));if(!next.some(r=>Number.isFinite(r.p)))throw new Error('empty');data=next;render();$('status').textContent=`取得日時：${new Date().toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})}`;
 }catch{ $('status').textContent=data.length?'更新できませんでした。前回取得したデータを表示中。':'気象データを取得できませんでした。通信を確認して更新してください。'; }finally{clearTimeout(timer);busy=false;$('refresh').disabled=false;}}
 document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{selected=Number(b.dataset.day);document.querySelectorAll('nav button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));render();}));$('refresh').addEventListener('click',refresh);refresh();
