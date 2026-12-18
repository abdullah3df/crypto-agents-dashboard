/* Market overview module — REAL live data only:
   Fear & Greed from api.alternative.me, global market caps from
   api.coingecko.com/api/v3/global. Nothing is hardcoded or invented;
   on failure an honest error state is shown, and values from a previous
   successful load are kept instead of being replaced by an error. */
(function(){
'use strict';
var state=document.getElementById('marketState'),body=document.getElementById('marketBody');
if(!state||!body)return;
var fngValue=document.getElementById('fngValue'),fngClass=document.getElementById('fngClass'),fngDot=document.getElementById('fngDot'),
    mcapTotal=document.getElementById('mcapTotal'),mcapBtc=document.getElementById('mcapBtc'),btcDom=document.getElementById('btcDom'),
    mcapAlt=document.getElementById('mcapAlt'),bar=document.getElementById('marketBar');
var loaded=false;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var FNG_AR={'Extreme Fear':'خوف شديد','Fear':'خوف','Neutral':'محايد','Greed':'طمع','Extreme Greed':'طمع شديد'};
function fngColor(v){return v<25?'#F87171':v<45?'#FB923C':v<56?'#FACC15':v<75?'#4ADE80':'#34D399'}
function fmtCap(v){
 if(!(v>0))return '—';
 if(v>=1e12)return '$'+(v/1e12).toFixed(2)+'T';
 if(v>=1e9)return '$'+(v/1e9).toFixed(1)+'B';
 if(v>=1e6)return '$'+(v/1e6).toFixed(1)+'M';
 return '$'+Math.round(v).toLocaleString('en-US');
}
function renderFng(d){
 var item=d&&d.data&&d.data[0];
 if(!item)throw new Error('fng-shape');
 var v=parseInt(item.value,10);
 if(isNaN(v))throw new Error('fng-value');
 v=Math.max(0,Math.min(100,v));
 fngValue.textContent=esc(v);
 fngValue.style.color=fngColor(v);
 fngClass.textContent=esc(FNG_AR[item.value_classification]||'غير محدد');
 fngClass.style.color=fngColor(v);
 fngDot.style.left=v+'%';
}
function renderGlobal(d){
 var g=d&&d.data;
 if(!g||!g.total_market_cap||!(g.total_market_cap.usd>0))throw new Error('global-shape');
 var total=g.total_market_cap.usd;
 var dom=Number(g.market_cap_percentage&&g.market_cap_percentage.btc);
 var btcCap=isNaN(dom)?null:total*dom/100;
 mcapTotal.textContent=esc(fmtCap(total));
 mcapBtc.textContent=esc(btcCap==null?'—':fmtCap(btcCap));
 btcDom.textContent=esc(isNaN(dom)?'—':dom.toFixed(1)+'%');
 mcapAlt.textContent=esc(btcCap==null?'—':fmtCap(total-btcCap));
 var p=Number(g.market_cap_change_percentage_24h_usd);
 if(isNaN(p)){bar.hidden=true;return}
 bar.hidden=false;
 if(p>=0){bar.className='mk-bar up';bar.textContent='حالة السوق: مرتفع ▲ +'+p.toFixed(2)+'% (24 ساعة)'}
 else{bar.className='mk-bar down';bar.textContent='حالة السوق: هابط ▼ '+p.toFixed(2)+'% (24 ساعة)'}
}
function fngFail(){fngValue.textContent='—';fngClass.textContent='غير متاح الآن';fngClass.style.color=''}
function fail(){
 if(loaded)return;
 state.hidden=false;state.className='mk-state err';state.textContent='تعذّر تحميل بيانات السوق الآن';
 body.hidden=true;
}
function load(){
 fetch('https://api.coingecko.com/api/v3/global').then(function(r){if(!r.ok)throw new Error('cg-http');return r.json()})
  .then(function(d){renderGlobal(d);loaded=true;state.hidden=true;body.hidden=false})
  .catch(fail);
 fetch('https://api.alternative.me/fng/?limit=1').then(function(r){if(!r.ok)throw new Error('fng-http');return r.json()})
  .then(function(d){try{renderFng(d)}catch(e){fngFail()}})
  .catch(fngFail);
}
load();setInterval(load,60000);
})();
