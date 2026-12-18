/* News page module — data-driven from data.json signals (the only real feed).
   Honesty rules (publish gate): a price is shown only when the structured price
   field is exactly one clean $ amount; % change and price charts are never
   invented because data.json carries no such fields.
   Designer fix item 3: titles render in <h3 dir="auto"> so mixed-direction
   titles keep their logical order (bidi colon stays after "(MARKET)"). */
(function(){
'use strict';
var featured=document.getElementById('newsFeatured'),list=document.getElementById('newsList'),empty=document.getElementById('newsEmpty');
if(!featured||!list)return;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* coin gradients per AI Studio Neon spec: [from, to, text] */
var COLORS={BTC:['#F5B942','#D9821E','#1B1406'],ETH:['#5B7CFA','#3B5BDB','#FFFFFF'],SOL:['#A855F7','#7E22CE','#FFFFFF'],TAO:['#34D399','#059669','#06241B'],NEAR:['#2DD4BF','#0D9488','#06241B'],FET:['#38BDF8','#0284C7','#FFFFFF'],AKT:['#F08A4B','#E4572E','#FFFFFF'],RENDER:['#F06A8A','#D94F70','#FFFFFF'],RNDR:['#F06A8A','#D94F70','#FFFFFF'],VIRTUAL:['#A78BFA','#8A6FE8','#FFFFFF'],MARKET:['#F6D365','#C68422','#1B1406']};
var STOCKS={AAPL:1,MSFT:1,NVDA:1,AMZN:1,GOOGL:1,GOOG:1,META:1,TSLA:1,AMD:1,NFLX:1};
var FOREX={EURUSD:1,GBPUSD:1,USDJPY:1,XAUUSD:1,GBPJPY:1,AUDUSD:1,USDCAD:1,USDCHF:1};
var ANALYSTS={'راصد الشموع':1,'محقق العملة':1,'محقق الأخبار':1};
var CATS={warning:'عاجل',watch:'تحديث',opportunity:'فرصة',paper_open:'صفقة',report:'تحليل',alert:'عاجل'};
var filter='all',items=[];
var saved={};try{saved=JSON.parse(localStorage.getItem('newsBookmarks')||'{}')}catch(e){}
function base(agent){return String(agent||'').split(' (')[0]}
function catOf(s){return CATS[s.type]||'خبر'}
function isUrgent(s){return s.type==='warning'||s.type==='alert'}
function matches(s){
 if(filter==='all')return true;
 if(filter==='urgent')return isUrgent(s);
 if(filter==='forex')return !!FOREX[s.coin]||s.type==='forex';
 if(filter==='crypto')return !STOCKS[s.coin]&&!FOREX[s.coin]&&s.coin!=='MARKET';
 if(filter==='analysis')return !!ANALYSTS[base(s.agent)];
 return true;
}
function hhmm(iso){try{return new Intl.DateTimeFormat('ar',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso))}catch(e){return ''}}
function cleanPrice(s){var m=/^\s*\$([\d,]+(?:\.\d+)?)\s*$/.exec(String(s&&s.price||''));return m?('$'+m[1]):''}
function readMins(s){var w=String((s.title||'')+' '+(s.summary||'')).trim().split(/\s+/).length;return Math.max(1,Math.round(w/60))}
function dot(coin,size){var c=COLORS[coin]||['#31517A','#1E3A56','#FFFFFF'];var fs=coin.length<=3?(size==='lg'?14:12):(coin.length===4?11:8.5);return '<span class="coin-dot '+size+'" style="background:linear-gradient(135deg,'+c[0]+','+c[1]+');color:'+c[2]+';font-size:'+fs+'px" aria-hidden="true">'+esc(coin)+'</span>'}
function openSignal(s){try{state.q=s.coin;var q=document.getElementById('q');if(q)q.value=s.coin;showTab('signals');render()}catch(e){}}
function renderNews(){
 var vis=items.filter(matches);
 empty.hidden=vis.length>0;
 if(!vis.length){featured.innerHTML='';list.innerHTML='';return}
 var f=vis[0],price=cleanPrice(f);
 var meta='';
 if(price&&!STOCKS[f.coin])meta+='<span class="pair">'+esc(f.coin)+'/USDT</span><span class="pair">'+esc(price)+'</span>';
 else if(price)meta+='<span class="pair">'+esc(f.coin)+'</span><span class="pair">'+esc(price)+'</span>';
 featured.innerHTML='<button type="button" class="news-featured" id="nfCard" aria-label="الخبر الأبرز: '+esc(f.title||'')+'">'
  +'<span class="nf-top">'+dot(f.coin,'lg')+'<span class="nf-chip">'+esc(hhmm(f.created_at))+' • '+esc(catOf(f))+'</span></span>'
  +'<h3 dir="auto">'+esc(f.title||'')+'</h3>'
  +'<span class="nf-meta">'+meta+'<span class="sp"></span><span>قراءة: '+readMins(f)+' د</span>'
  +'<span class="nf-book" id="nfBook" role="button" tabindex="0" aria-pressed="'+(saved[f.id]?'true':'false')+'" aria-label="حفظ الخبر"><svg viewBox="0 0 24 24" fill="'+(saved[f.id]?'#F6D365':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4.2L6 21z"/></svg></span></span></button>';
 var card=document.getElementById('nfCard');
 card.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#nfBook'))return;openSignal(f)});
 var book=document.getElementById('nfBook');
 function toggle(ev){ev.stopPropagation();if(saved[f.id])delete saved[f.id];else saved[f.id]=1;try{localStorage.setItem('newsBookmarks',JSON.stringify(saved))}catch(e){}renderNews()}
 book.addEventListener('click',toggle);
 book.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();toggle(ev)}});
 list.innerHTML=vis.slice(1).map(function(s){
  var c=COLORS[s.coin]||['#31517A','#1E3A56','#FFFFFF'];
  return '<button type="button" class="news-row" data-nid="'+esc(s.id)+'" style="border:1px solid '+c[0]+'55" aria-label="'+esc(s.title||'')+'">'
  +dot(s.coin,'sm')
  +'<span style="flex:1;min-width:0"><h3 dir="auto">'+esc(s.title||'')+'</h3>'
  +'<span class="nr-meta"><span>'+esc(hhmm(s.created_at))+'</span><span>•</span><span class="nr-chip">'+esc(catOf(s))+'</span></span></span></button>'}).join('');
 list.querySelectorAll('[data-nid]').forEach(function(b){b.addEventListener('click',function(){var s=items.find(function(x){return x.id===b.dataset.nid});if(s)openSignal(s)})});
}
document.querySelectorAll('[data-news-filter]').forEach(function(b){b.addEventListener('click',function(){filter=b.dataset.newsFilter;document.querySelectorAll('[data-news-filter]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});renderNews()})});
function load(){fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){items=((d&&d.signals)||[]).slice().sort(function(a,b){return String(b.created_at||'').localeCompare(String(a.created_at||''))});renderNews()}).catch(function(){empty.hidden=false;empty.textContent='تعذّر تحميل الأخبار الآن — تحقق من الاتصال ثم أعد المحاولة.'})}
load();setInterval(load,60000);
})();
