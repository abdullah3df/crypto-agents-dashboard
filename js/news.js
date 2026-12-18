/* News page module — renders REAL economic/crypto news from data.json "news"
   array (published by the news agent with sources), NOT agent signals.
   Honesty rules: items without a source are never rendered; no invented
   prices, % changes or charts. Titles render in <h3 dir="auto"> so
   mixed-direction titles keep logical order (bidi fix). */
(function(){
'use strict';
var featured=document.getElementById('newsFeatured'),list=document.getElementById('newsList'),empty=document.getElementById('newsEmpty');
if(!featured||!list)return;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var COLORS={BTC:['#F5B942','#D9821E','#1B1406'],ETH:['#5B7CFA','#3B5BDB','#FFFFFF'],SOL:['#A855F7','#7E22CE','#FFFFFF'],TAO:['#34D399','#059669','#06241B'],NEAR:['#2DD4BF','#0D9488','#06241B'],FET:['#38BDF8','#0284C7','#FFFFFF'],AKT:['#F08A4B','#E4572E','#FFFFFF'],RENDER:['#F06A8A','#D94F70','#FFFFFF'],RNDR:['#F06A8A','#D94F70','#FFFFFF'],VIRTUAL:['#A78BFA','#8A6FE8','#FFFFFF'],MARKET:['#F6D365','#C68422','#1B1406'],EURUSD:['#93C7EA','#3E6FA3','#FFFFFF'],XAUUSD:['#F6D365','#C68422','#1B1406']};
var CATS={crypto:'عملات رقمية',forex:'فوركس',analysis:'تحليلات',urgent:'عاجل'};
var filter='all',items=[];
var saved={};try{saved=JSON.parse(localStorage.getItem('newsBookmarks')||'{}')}catch(e){}
function matches(n){
 if(filter==='all')return true;
 return n.category===filter;
}
function hhmm(iso){try{return new Intl.DateTimeFormat('ar',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso))}catch(e){return ''}}
function readMins(n){var w=String((n.title||'')+' '+(n.summary||'')).trim().split(/\s+/).length;return Math.max(1,Math.round(w/60))}
function dot(coin,size){coin=coin||'MARKET';var c=COLORS[coin]||['#31517A','#1E3A56','#FFFFFF'];var fs=coin.length<=3?(size==='lg'?14:12):(coin.length===4?11:8.5);return '<span class="coin-dot '+size+'" style="background:linear-gradient(135deg,'+c[0]+','+c[1]+');color:'+c[2]+';font-size:'+fs+'px" aria-hidden="true">'+esc(coin)+'</span>'}
function openSource(n){if(n&&n.source_url){window.open(n.source_url,'_blank','noopener')}}
function renderNews(){
 var vis=items.filter(matches);
 empty.hidden=vis.length>0;
 if(!vis.length){featured.innerHTML='';list.innerHTML='';if(items.length&&filter!=='all'){empty.hidden=false;empty.textContent='لا أخبار في هذا القسم بعد.'}return}
 var f=vis[0];
 featured.innerHTML='<button type="button" class="news-featured" id="nfCard" aria-label="الخبر الأبرز: '+esc(f.title||'')+'">'
  +'<span class="nf-top">'+dot(f.coin,'lg')+'<span class="nf-chip">'+esc(hhmm(f.created_at))+' • '+esc(CATS[f.category]||'خبر')+'</span></span>'
  +'<h3 dir="auto">'+esc(f.title||'')+'</h3>'
  +(f.summary?'<span class="nf-sum" dir="auto">'+esc(f.summary)+'</span>':'')
  +'<span class="nf-meta"><span>'+esc(f.source_name||'')+'</span><span class="sp"></span><span>قراءة: '+readMins(f)+' د</span>'
  +'<span class="nf-book" id="nfBook" role="button" tabindex="0" aria-pressed="'+(saved[f.id]?'true':'false')+'" aria-label="حفظ الخبر"><svg viewBox="0 0 24 24" fill="'+(saved[f.id]?'#F6D365':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12V21l-6-4.2L6 21z"/></svg></span></span></button>';
 var card=document.getElementById('nfCard');
 card.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#nfBook'))return;openSource(f)});
 var book=document.getElementById('nfBook');
 function toggle(ev){ev.stopPropagation();if(saved[f.id])delete saved[f.id];else saved[f.id]=1;try{localStorage.setItem('newsBookmarks',JSON.stringify(saved))}catch(e){}renderNews()}
 book.addEventListener('click',toggle);
 book.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();toggle(ev)}});
 list.innerHTML=vis.slice(1).map(function(n){
  var c=COLORS[n.coin]||['#31517A','#1E3A56','#FFFFFF'];
  return '<button type="button" class="news-row" data-nid="'+esc(n.id)+'" style="border:1px solid '+c[0]+'55" aria-label="'+esc(n.title||'')+'">'
  +dot(n.coin,'sm')
  +'<span style="flex:1;min-width:0"><h3 dir="auto">'+esc(n.title||'')+'</h3>'
  +'<span class="nr-meta"><span>'+esc(hhmm(n.created_at))+'</span><span>•</span><span class="nr-chip">'+esc(CATS[n.category]||'خبر')+'</span><span>•</span><span>'+esc(n.source_name||'')+'</span></span></span></button>'}).join('');
 list.querySelectorAll('[data-nid]').forEach(function(b){b.addEventListener('click',function(){var n=items.find(function(x){return x.id===b.dataset.nid});if(n)openSource(n)})});
}
document.querySelectorAll('[data-news-filter]').forEach(function(b){b.addEventListener('click',function(){filter=b.dataset.newsFilter;document.querySelectorAll('[data-news-filter]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});renderNews()})});
function load(){fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){items=((d&&d.news)||[]).filter(function(n){return n&&n.title&&n.source_url}).slice().sort(function(a,b){return String(b.created_at||'').localeCompare(String(a.created_at||''))});renderNews()}).catch(function(){empty.hidden=false;empty.textContent='تعذّر تحميل الأخبار الآن — تحقق من الاتصال ثم أعد المحاولة.'})}
load();setInterval(load,60000);
})();
