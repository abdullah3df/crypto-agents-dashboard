/* Live prices on signal cards — REAL data only, fetched in the visitor's
   browser from CoinGecko's free public API (no key, no agent, no tokens).
   Adds to every crypto signal card: the live price, the 24h change, and —
   for open paper trades — how much the trade is winning/losing so far,
   computed live from the card's own documented entry price. It also
   refreshes the card's "progress toward target" from the live price.
   On any failure nothing is invented: cards simply keep their old state. */
(function(){
'use strict';
var IDS={BTC:'bitcoin',ETH:'ethereum',SOL:'solana',TAO:'bittensor',FET:'fetch-ai',RENDER:'render-token',RNDR:'render-token',NEAR:'near',AKT:'akash-network',VIRTUAL:'virtual-protocol',XRP:'ripple',ADA:'cardano',DOGE:'dogecoin',LINK:'chainlink',AVAX:'avalanche',DOT:'polkadot',LTC:'litecoin',WLD:'worldcoin',SUI:'sui',APT:'aptos',ATOM:'cosmos',FIL:'filecoin',ARB:'arbitrum',OP:'optimism',INJ:'injective',GRT:'the-graph',AAVE:'aave',UNI:'uniswap',SEI:'sei-network',TIA:'celestia',STX:'blockstack',IMX:'immutable-x',ENA:'ethena',ONDO:'ondo-finance',JUP:'jupiter-exchange-solana',PYTH:'pyth-network',HBAR:'hedera-hashgraph',VET:'vechain',ALGO:'algorand',XLM:'stellar',ICP:'internet-computer',ETC:'ethereum-classic',BCH:'bitcoin-cash',TON:'the-open-network',TRX:'tron',SHIB:'shiba-inu',PEPE:'pepe',POL:'polygon-ecosystem-token',MATIC:'matic-network'};
var prices={};
function money(n){if(!isFinite(n))return '—';var d=n>=1?2:(n>=0.01?4:6);return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
function parseMoney(t){var m=String(t||'').replace(/,/g,'').match(/([0-9]+(\.[0-9]+)?)/);return m?parseFloat(m[1]):NaN;}
function load(){
 var ids=[];Object.keys(IDS).forEach(function(k){if(ids.indexOf(IDS[k])<0)ids.push(IDS[k]);});
 fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids='+ids.join(',')+'&price_change_percentage=24h')
 .then(function(r){if(!r.ok)throw new Error('cg-http');return r.json();})
 .then(function(rows){
  var byId={};rows.forEach(function(x){byId[x.id]=x;});
  Object.keys(IDS).forEach(function(sym){var x=byId[IDS[sym]];if(x&&x.current_price>0)prices[sym]={p:x.current_price,c:(typeof x.price_change_percentage_24h==='number')?x.price_change_percentage_24h:null};});
  apply();
 })
 .catch(function(){});
}
function cardSym(card){
 var h=card.querySelector('.lux-name h3');if(!h)return '';
 var m=(h.textContent||'').match(/\(([A-Za-z0-9]+)\)\s*$/);
 return m?m[1].toUpperCase():'';
}
function apply(){
 var cards=document.querySelectorAll('article.luxwrap');
 for(var i=0;i<cards.length;i++){
  var card=cards[i];
  var sym=cardSym(card);
  if(!sym||!prices[sym])continue;
  var mid=card.querySelector('.lux-mid');
  if(!mid)continue;
  var d=prices[sym];
  var row=card.querySelector('.live-price-row');
  if(!row){row=document.createElement('div');row.className='live-price-row';mid.parentNode.insertBefore(row,mid.nextSibling);}
  var html='<span class="lp-label"><span class="lp-dot"></span>السعر المباشر</span><span class="lp-price">'+money(d.p)+'</span>';
  if(d.c!==null)html+='<span class="lp-chg '+(d.c>=0?'up':'down')+'">'+(d.c>=0?'+':'')+d.c.toFixed(2)+'% اليوم</span>';
  var statusEl=card.querySelector('.lux-status');
  var isOpen=!!(statusEl&&(statusEl.textContent||'').indexOf('مفتوحة')>=0);
  var entryEl=card.querySelector('.lux-price.entry b');
  var entry=entryEl?parseMoney(entryEl.textContent):NaN;
  if(isOpen&&isFinite(entry)&&entry>0){
   var pnl=(d.p-entry)/entry*100;
   html+='<span class="lp-pnl '+(pnl>=0?'up':'down')+'">'+(pnl>=0?'الصفقة رابحة حتى الآن +':'الصفقة خاسرة حتى الآن ')+pnl.toFixed(2)+'%</span>';
   var tgtEl=card.querySelector('.lux-price.target b');
   var tgt=tgtEl?parseMoney(tgtEl.textContent):NaN;
   if(isFinite(tgt)&&tgt>entry){
    var prog=Math.max(0,Math.min(100,(d.p-entry)/(tgt-entry)*100));
    var inds=card.querySelectorAll('.ind');
    for(var j=0;j<inds.length;j++){
     var lab=inds[j].querySelector('.ind-top span');
     if(lab&&(lab.textContent||'').indexOf('التقدم نحو الهدف')>=0){
      var b=inds[j].querySelector('.ind-top b');
      if(b)b.innerHTML='<bdi dir="ltr">'+(Math.round(prog*10)/10)+'%</bdi>';
      var bar=inds[j].querySelector('.ind-bar i');
      if(bar)bar.style.width=prog+'%';
     }
    }
   }
  }
  if(row._h!==html){row.innerHTML=html;row._h=html;}
 }
}
load();
setInterval(load,60000);
setInterval(apply,5000);
})();
