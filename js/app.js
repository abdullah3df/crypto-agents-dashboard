(function(){var HASH='52447ada4c1247d4f061dc420539f68afc13ca5359e99495ea03bedede7f337b',screen=document.getElementById('lockScreen'),form=document.getElementById('lockForm'),input=document.getElementById('lockPassword'),button=document.getElementById('lockButton'),error=document.getElementById('lockError');function unlock(){try{sessionStorage.setItem('ca-unlocked','1')}catch(e){}document.documentElement.classList.remove('locked');screen.remove()}try{if(sessionStorage.getItem('ca-unlocked')==='1'){document.documentElement.classList.remove('locked');screen.remove();return}}catch(e){}document.documentElement.classList.add('locked');setTimeout(function(){input.focus()},50);form.addEventListener('submit',function(ev){ev.preventDefault();button.disabled=true;error.textContent='';crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.value)).then(function(buf){var hex=Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0')}).join('');if(hex===HASH){unlock()}else{error.textContent='كلمة المرور غير صحيحة، حاول مرة أخرى';form.classList.remove('shake');void form.offsetWidth;form.classList.add('shake');input.value='';setTimeout(function(){button.disabled=false;input.focus()},900)}}).catch(function(){error.textContent='تعذّر التحقق في هذا المتصفح';button.disabled=false})});document.addEventListener('click',function(ev){if(ev.target&&ev.target.id==='lockNowBtn'){try{sessionStorage.removeItem('ca-unlocked')}catch(e){}location.reload()}})})();
;

'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AGENTS=[
{name:'مدقق الحلال والمخاطر',time:'07:34',kind:'guardian',color:'#34d399',role:'فحص الشرعية والمخاطر'},
{name:'راصد الشموع',time:'09:20',kind:'scout',color:'#38d6e8',role:'الزخم والشموع الفنية'},
{name:'محقق العملة',time:'11:48',kind:'detective',color:'#b18cff',role:'البحث الأساسي للعملة'},
{name:'محقق الأخبار',time:'13:03',kind:'reporter',color:'#2ee6a8',role:'رصد الأخبار والمحفزات'},
{name:'راصد الأسهم',time:'14:50',kind:'stocks',color:'#e8b64c',role:'أسهم عالمية وأمريكية سائلة مفحوصة شرعيا — أخبار وأرباح ومؤشرات وحجم وشموع، دخول وخروج ووقف'}, {name:'صياد الفرص',time:'18:42',kind:'hunter',color:'#ff9a3d',role:'اقتناص الفرص والأهداف'}];
const FALLBACK={schema_version:'1.2',updated_at:'2026-12-14T12:00:00+01:00',signals:[
{id:'akt-watch',type:'opportunity',agent:'صياد الفرص',coin:'AKT',created_at:'2026-12-14T18:42:00+01:00',title:'AKT — للمراقبة',summary:'للمراقبة، لا إشارة دخول مؤكدة.',confidence:'منخفضة',confidence_score:30,risk_score:55,halal_status:'مصنفة حلالاً في مصدر الفحص',price:'حوالي $0.35',trade_mode:'investment',action:'wait',entry_zone:'غير محدد بعد — بانتظار تأكيد المؤشرات والشموع',exit_zone:'يحدد عند الدخول',stop_loss:'يحدد عند الدخول',current_condition:'للمراقبة، لا إشارة دخول مؤكدة'},
{id:'fet-quick',type:'opportunity',agent:'راصد الشموع',coin:'FET',created_at:'2026-12-14T09:20:00+01:00',title:'FET — مضاربة سريعة مشروطة',summary:'انتظار إغلاق فوق المقاومة مع تأكيد.',confidence:'منخفضة',confidence_score:30,risk_score:70,halal_status:'يلزم التحقق من الحلال أولاً',price:'حوالي $0.078–$0.080',trade_mode:'quick',action:'wait',entry_zone:'إغلاق فوق $0.0867 مع شمعة تأكيد وRSI فوق 30 وحجم',exit_zone:'$0.095 ثم $0.105',stop_loss:'إغلاق تحت $0.0774',take_profit_1:'$0.095',take_profit_2:'$0.105',current_condition:'بانتظار التأكيد والتحقق من الحلال'},
{id:'tao-hold',type:'opportunity',agent:'صياد الفرص',coin:'TAO',created_at:'2026-12-14T18:42:00+01:00',title:'TAO — مركز اختباري',summary:'مركز اختباري قائم، لا بيع قبل موافقة عبدالله.',confidence:'متوسطة',confidence_score:55,risk_score:60,price:'$147.30',trade_mode:'investment',action:'hold_paper',entry_zone:'$147.30',exit_zone:'$294.60',stop_loss:'إغلاق تحت $132',take_profit_1:'$220 تنبيه/مراجعة',take_profit_2:'$294.60 هدف المضاعفة',current_condition:'مركز اختباري — التقدم 0%',progress_percent:0,owner_approval:'لا بيع قبل موافقة عبدالله'}]};
const state={data:FALLBACK,signals:[],mode:'all',agent:'',q:'',coin:'all',type:'all',sort:'new',fallback:true,first:true,critical:localStorage.getItem('criticalOnly')==='1',seen:new Set(JSON.parse(localStorage.getItem('seenSignalIds')||'[]'))};
function charSVG(kind,color){
 const g='g'+kind;
 const extra={
 muse:'<path d="M32 30 L40 12 L50 26 L60 10 L70 26 L80 12 L88 30 Z" fill="#ffc94d" stroke="#9a6508" stroke-width="2"/><circle cx="60" cy="82" r="9" fill="#ffc94d"/><path d="M60 76 l2 4 4 .6 -3 3 .8 4.4 -3.8-2 -3.8 2 .8-4.4 -3-3 4-.6z" fill="#7a4d00"/>',
 guardian:'<path d="M60 58 L88 68 V92 C88 106 76 114 60 120 C44 114 32 106 32 92 V68 Z" fill="url(#'+g+')" stroke="#d9fff0" stroke-width="2.5"/><path d="M48 88 l9 9 17-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M60 18 q14-10 24-4 q-12 4-16 12z" fill="#34d399"/>',
 scout:'<rect x="38" y="34" width="7" height="18" rx="2" fill="#37e08b"/><rect x="50" y="28" width="7" height="24" rx="2" fill="#ff5d73"/><rect x="62" y="38" width="7" height="14" rx="2" fill="#37e08b"/><rect x="74" y="30" width="7" height="20" rx="2" fill="#ffc94d"/><path d="M34 96 L50 82 L64 90 L86 70" fill="none" stroke="#38d6e8" stroke-width="5" stroke-linecap="round"/><path d="M78 68 h10 v10" fill="none" stroke="#38d6e8" stroke-width="5" stroke-linecap="round"/>',
 detective:'<ellipse cx="60" cy="30" rx="34" ry="9" fill="#5b3ea8"/><path d="M40 30 a20 16 0 0 1 40 0z" fill="#7a55d6"/><rect x="40" y="25" width="40" height="7" fill="#2c1a5e"/><circle cx="86" cy="92" r="17" fill="rgba(177,140,255,.25)" stroke="#d9c8ff" stroke-width="5"/><path d="M98 104 L112 118" stroke="#d9c8ff" stroke-width="8" stroke-linecap="round"/>',
 reporter:'<path d="M92 34 a26 26 0 0 1 0 36 M102 26 a38 38 0 0 1 0 52" fill="none" stroke="#2ee6a8" stroke-width="5" stroke-linecap="round"/><rect x="52" y="74" width="16" height="30" rx="8" fill="#0e2436" stroke="#2ee6a8" stroke-width="2.5"/><circle cx="60" cy="70" r="13" fill="url(#'+g+')" stroke="#d9fff0" stroke-width="2"/><rect x="48" y="88" width="24" height="12" rx="3" fill="#ffc94d"/>',
 hunter:'<circle cx="60" cy="90" r="24" fill="#fff"/><circle cx="60" cy="90" r="17" fill="#ff5d73"/><circle cx="60" cy="90" r="10" fill="#fff"/><circle cx="60" cy="90" r="4.5" fill="#ff5d73"/><path d="M60 90 L96 54" stroke="#ffc94d" stroke-width="5" stroke-linecap="round"/><path d="M96 54 l-14 1 8 8z" fill="#ffc94d"/><path d="M34 30 q26-16 52 0 l4 8 q-30-10-60 0z" fill="#c75b12"/>'}[kind]||'';
 return '<svg viewBox="0 0 120 132" aria-hidden="true" style="width:100%;height:auto;display:block"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".35" stop-color="'+color+'"/><stop offset="1" stop-color="#0a1e2e"/></linearGradient></defs><ellipse cx="60" cy="124" rx="38" ry="7" fill="rgba(0,0,0,.45)"/><path d="M34 78 q-16 8-14 28 l14 4 q2-16 8-24z" fill="url(#'+g+')"/><path d="M86 78 q16 8 14 28 l-14 4 q-2-16-8-24z" fill="url(#'+g+')"/><path d="M38 70 h44 l7 48 q1 8-8 8 H39 q-9 0-8-8z" fill="url(#'+g+')" stroke="rgba(255,255,255,.45)" stroke-width="2"/><rect x="30" y="26" width="60" height="50" rx="16" fill="url(#'+g+')" stroke="rgba(255,255,255,.55)" stroke-width="2"/><rect x="38" y="38" width="44" height="26" rx="12" fill="#07131f"/><circle cx="51" cy="51" r="5" fill="#b8ffe4"/><circle cx="69" cy="51" r="5" fill="#b8ffe4"/><path d="M52 60 q8 5 16 0" fill="none" stroke="#b8ffe4" stroke-width="3" stroke-linecap="round"/><path d="M60 26 V14" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="11" r="5" fill="'+color+'"/><ellipse cx="46" cy="34" rx="12" ry="5" fill="rgba(255,255,255,.5)" transform="rotate(-18 46 34)"/>'+extra+'</svg>';
}
function isStock(s){const m=String(s.market||'').toLowerCase(),t=String(s.type||'').toLowerCase(),tm=String(s.trade_mode||'').toLowerCase();return s.agent==='راصد الأسهم'||m==='stocks'||m==='stock'||m.includes('أسهم')||t==='stocks'||t==='stock'||tm==='stocks'} function modeOf(s){if(isStock(s))return'stocks';if(s.trade_mode)return s.trade_mode;const t=(s.title||'')+(s.summary||'');if(/مضاربة سريعة|سريعة/.test(t))return'quick';if(/استثمار|مضاعفة|طويل/.test(t))return'investment';return'watch'}
function veto(s){return /مرفوض/.test((s.halal_status||'')+' '+(s.risk_status||'')+' '+(s.muse_verdict||''))}
function actionOf(s){if(veto(s))return'no_entry';return s.action||'wait'}
const MODE={quick:'⚡ مضاربة سريعة',investment:'◆ استثمار مضاربي',watch:'👁 مراقبة',stocks:'📈 أسهم'};
const ACTION={enter_paper:'🟢 دخول اختباري الآن',wait:'⏳ انتظر — لا دخول بعد',hold_paper:'📌 احتفاظ با',no_entry:'⛔ ممنوع الدخول',exit_paper_after_approval:'🎯 خروج اختباري بعد موافقة عبدالله'};
function normalize(s){return Object.assign({},s,{_mode:modeOf(s),_action:actionOf(s),_halal:s.halal_status||'غير مذكور — يلزم التحقق',_entry:s.entry_zone||s.entry||'غير محدد بعد',_exit:s.exit_zone||s.target||s.take_profit_1||'يحدد عند الدخول',_stop:s.stop_loss||s.invalidation||'يحدد عند الدخول',_cond:s.current_condition||s.summary||'—',_conf:Number(s.confidence_score!=null?s.confidence_score:(s.confidence==='عالية'?80:s.confidence==='متوسطة'?55:30)),_risk:Number(s.risk_score!=null?s.risk_score:50)})}
function berlinMinutes(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());return (+p.find(x=>x.type==='hour').value%24)*60+(+p.find(x=>x.type==='minute').value)}
function nextAgent(){const now=berlinMinutes();let best=null;AGENTS.forEach(a=>{const t=a.time.split(':');let d=(+t[0])*60+(+t[1])-now;if(d<=0)d+=1440;if(!best||d<best.d)best={a:a,d:d}});return best}
function fmtDate(v){const d=new Date(v);return isNaN(d)?'غير معروف':new Intl.DateTimeFormat('ar',{timeZone:'Europe/Berlin',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(d)}
function canon(name){const n=String(name||'');const a=AGENTS.find(x=>n.indexOf(x.name)>=0||x.name.indexOf(n)>=0);return a?a.name:n} function agentColor(name){const a=AGENTS.find(x=>x.name===canon(name));return a?a.color:'#2ee6a8'}function agentColor(name){const a=AGENTS.find(x=>x.name===canon(name));return a?a.color:'#2ee6a8'}
function nums(v){return (String(v||'').match(/\d+(?:\.\d+)?/g)||[]).map(Number).filter(n=>n>0)}
function ladder(s){
 const pts=[['وقف',nums(s._stop)[0]],['دخول',nums(s._entry)[0]],['الآن',nums(s.price)[0]],['هدف1',nums(s.take_profit_1)[0]],['هدف2',nums(s.take_profit_2)[0]]].filter(p=>p[1]);
 if(pts.length<3)return '<div class="ladder-steps">'+pts.map(p=>'<span class="chip">'+p[0]+': $'+p[1]+'</span>').join('')+'</div>';
 const vals=pts.map(p=>Math.log(p[1]));let mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);if(mx-mn<.05){mx+=.05;mn-=.05}
 return '<div class="ladder" aria-label="سلم السعر"><div class="track">'+pts.map(p=>{const x=4+92*(Math.log(p[1])-mn)/(mx-mn);return '<span class="pt" style="left:'+x+'%"></span><span class="lab" style="left:'+x+'%">'+p[0]+'<br>$'+p[1]+'</span>'}).join('')+'</div></div><div style="height:34px"></div>';
}
function filtered(){
 const list=state.signals.filter(s=>{
  if(state.reco&&!(typeof isOpp==='function'?isOpp(s):(s.type==='opportunity'||s._action==='enter_paper'||s._action==='hold_paper')))return false;
  if(state.mode!=='all'&&s._mode!==state.mode)return false;
  if(state.agent&&canon(s.agent)!==state.agent)return false;
  if(state.coin!=='all'&&s.coin!==state.coin)return false;
  if(state.type==='stocks'&&!isStock(s))return false;if(state.type!=='all'&&state.type!=='stocks'&&s.type!==state.type)return false;
  if(state.q&&(s.coin+' '+s.agent+' '+s.title+' '+s.summary+' '+s._cond+' '+s._halal).toLowerCase().indexOf(state.q.toLowerCase())<0)return false;
  return true});
 if(state.sort==='confidence')list.sort((a,b)=>{const x=a.confidence_score,y=b.confidence_score;if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return y-x});
 else if(state.sort==='risk')list.sort((a,b)=>{const x=a.risk_score,y=b.risk_score;if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return x-y});
 else{const rank=s=>({enter_paper:0,exit_paper_after_approval:1,hold_paper:2,no_entry:3,wait:4}[s._action]??5);list.sort((a,b)=>(rank(a)-rank(b))||(new Date(b.created_at||0)-new Date(a.created_at||0)));}
 return list;
}
function signalCard(s){
 const blocked=s._action==='no_entry',wait=s._action==='wait';
 return '<article class="card signal" style="--c:'+agentColor(s.agent)+'">'
 +'<div class="sig-head"><span class="coin">'+esc(s.coin||'؟')+'</span><span class="mode '+s._mode+'">'+MODE[s._mode]+'</span><span class="chip">'+esc(s.agent||'')+'</span><span class="chip">'+esc(fmtDate(s.created_at))+'</span></div>'
 +'<div class="decision '+(blocked?'blocked':wait?'wait':'')+'">القرار الآن: '+esc(ACTION[s._action]||s._action)+(blocked?' — فيتو الحلال/المخاطر':'')+'</div>'
 +'<div class="zones"><div class="zone entry"><b>🟢 الدخول</b><span>'+esc(s._entry)+'</span></div>'
 +'<div class="zone exit"><b>🎯 الخروج / جني الربح</b><span>'+esc(s._exit)+'</span></div>'
 +'<div class="zone stop"><b>🛑 وقف الخسارة</b><span>'+esc(s._stop)+'</span></div>'
 +'<div class="zone now"><b>📍 الشرط الحالي</b><span>'+esc(s.price?s.price+' — ':'')+esc(s._cond)+'</span></div></div>'
 +ladder(s)
 +'<div class="meters"><div>الثقة '+s._conf+'%<div class="meter"><i style="width:'+Math.min(100,s._conf)+'%"></i></div></div><div>المخاطرة '+s._risk+'%<div class="meter risk"><i style="width:'+Math.min(100,s._risk)+'%"></i></div></div></div>'
 +'<p class="halal">🛡️ الحلال: '+esc(s._halal)+'</p>'
 +'<div class="details" id="det-'+esc(s.id)+'" hidden><p><b>'+esc(s.title||'')+'</b></p><p>'+esc(s.summary||'')+'</p>'
 +(s.score_note?'<p>📝 '+esc(s.score_note)+'</p>':'')+(s.muse_verdict?'<p>👑 حكم Muse: '+esc(s.muse_verdict)+'</p>':'')
 +(s.take_profit_1?'<p>🎯 هدف أول: '+esc(s.take_profit_1)+(s.take_profit_2?' · هدف ثانٍ: '+esc(s.take_profit_2):'')+'</p>':'')
 +(s.owner_approval?'<p>✋ '+esc(s.owner_approval)+'</p>':'')+(s.progress_percent!=null?'<p>📈 التقدم: '+esc(s.progress_percent)+'%</p>':'')+(s.rsi!=null?'<p>RSI: '+esc(s.rsi)+'</p>':'')+'</div>'
 +'<div class="sig-actions"><button type="button" class="btn ghost" data-act="expand" data-id="'+esc(s.id)+'">التفاصيل ▾</button><button type="button" class="btn ghost" data-act="copy" data-id="'+esc(s.id)+'">📋 نسخ الملخص</button></div></article>';
}
function render(){
 state.signals=(state.data.signals||[]).map(normalize);
 const now=berlinMinutes(),nx=nextAgent();
 const ageH=(Date.now()-new Date(state.data.updated_at))/36e5;
 const banner=$('#banner');
 if(state.fallback){banner.className='banner show stale';banner.textContent='⚠️ تعذر جلب data.json — تعرض بيانات احتياطية صادقة حتى يعود الاتصال.'}
 else if(ageH>24){banner.className='banner show stale';banner.textContent='⚠️ البيانات قديمة: آخر تحديث '+fmtDate(state.data.updated_at)+' — انتظر تشغيل الوكلاء التالي قبل أي قرار.'}
 else{banner.className='banner';banner.textContent=''}
 $('#freshness').textContent='آخر تحديث: '+fmtDate(state.data.updated_at)+' (برلين) · المخطط '+(state.data.schema_version||'1.2')+' · تحديث تلقائي كل 60 ثانية من data.json.'+(ageH>24?' ⚠️ قديمة الآن.':'');
 $('#agents').innerHTML=AGENTS.map(a=>{const t=a.time.split(':');const done=now>=(+t[0])*60+(+t[1]);const mine=state.signals.filter(s=>canon(s.agent)===a.name).length;const isNext=nx.a.name===a.name;const count=state.signals.filter(s=>canon(s.agent)===a.name).length;const hh=state.data.agents_health&&state.data.agents_health[a.name];const health=hh?(typeof hh==='string'?hh:(hh.status==='ok'?'عمل بنجاح ✅':hh.status||'')):'';
  return '<button type="button" class="agent'+(state.agent===a.name?' sel':'')+'" style="--c:'+a.color+'" data-act="agent" data-agent="'+esc(a.name)+'" aria-pressed="'+(state.agent===a.name)+'"><span class="count">'+count+'</span><span class="char" style="display:block">'+charSVG(a.kind,a.color)+'</span><span class="name">'+esc(a.name)+'</span><span class="role">'+esc(a.role)+'</span><span class="meta"><span class="time">🕒 '+a.time+'</span><span class="chip"><span class="dot '+(isNext?'next':done?'done':'')+'"></span> '+esc(health||(isNext?'التالي':mine?('بآخر تحديث: '+mine+' إشارة'):done?'لا إشارة منه بآخر تحديث':'بانتظار الدور'))+'</span></span></button>'}).join('');
 const latest=state.signals.slice().sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0))[0];
 $('#latest').innerHTML=latest?'<b>📡 أحدث إشارة: '+esc(latest.coin)+' — '+MODE[latest._mode]+'</b><span>'+esc(ACTION[latest._action]||'')+' · الدخول: '+esc(latest._entry)+' · الخروج: '+esc(latest._exit)+'</span><button type="button" class="btn" data-act="tab" data-tab="signals">عرض الإشارات</button>':'<b>لا إشارات بعد</b><span>ستظهر هنا عند تحديث الوكلاء لملف data.json.</span>';
 const modes=[['all','الكل'],['quick','⚡ مضاربة سريعة'],['investment','◆ استثمار مضاربي'],['watch','👁 مراقبة'],['stocks','📈 أسهم']];
 $('#modes').innerHTML=modes.map(m=>'<button type="button" data-act="mode" data-mode="'+m[0]+'" aria-pressed="'+(state.mode===m[0])+'">'+m[1]+'<small>'+(m[0]==='all'?state.signals.length:state.signals.filter(s=>s._mode===m[0]).length)+' إشارة</small></button>').join('');
 $('#agentChip').innerHTML=state.agent?'<span class="chip gold">الوكيل: '+esc(state.agent)+' <button type="button" data-act="clear-agent" aria-label="إلغاء فلتر الوكيل" style="background:none;border:0;font-weight:950">✕</button></span>':'';
 const list=filtered();
 $('#sigCount').textContent=list.length+' من '+state.signals.length+' إشارة';
 $('#signals').innerHTML=list.length?list.map(signalCard).join(''):'<div class="card empty">لا إشارات مطابقة للفلاتر الحالية.<br><button type="button" class="btn ghost" data-act="reset" style="margin-top:10px">إعادة تعيين الفلاتر</button></div>';
 const coins=[];state.signals.forEach(s=>{if(s.coin&&coins.indexOf(s.coin)<0)coins.push(s.coin)});
 $('#coinSel').innerHTML='<option value="all">كل العملات والأسهم</option>'+coins.map(c=>'<option value="'+esc(c)+'"'+(state.coin===c?' selected':'')+'>'+esc(c)+'</option>').join('');
const types=[];state.signals.forEach(s=>{if(s.type&&types.indexOf(s.type)<0)types.push(s.type)});const TYPE={opportunity:'فرص',warning:'تحذيرات',watch:'مراقبة',news:'أخبار'};$('#typeSel').innerHTML='<option value="all">كل الأنواع</option><option value="stocks">📈 أسهم</option>'+types.filter(t=>t!=='stocks'&&t!=='stock').map(t=>'<option value="'+esc(t)+'">'+esc(TYPE[t]||t)+'</option>').join('');$('#typeSel').value=state.type;
 $('#sched').innerHTML='<div class="sched-row"><span>👑 Muse — القائد</span><span>مراجعة مستمرة</span></div>'+AGENTS.map(a=>'<div class="sched-row"><span>'+esc(a.name)+'</span><span>'+a.time+'</span></div>').join('');
 updateNotifStatus();
}
function updateNotifStatus(){
 const el=$('#notifStatus');if(!('Notification' in window)){el.textContent='هذا المتصفح لا يدعم الإشعارات.';return}
 el.textContent='حالة الإذن: '+(Notification.permission==='granted'?'مفعلة ✅':Notification.permission==='denied'?'مرفوضة من المتصفح ⛔':'لم تفعل بعد')+' · تعمل أثناء فتح الصفحة فقط، وليست إشعارات دفع عند إغلاقها.';
}
function isCritical(s){return s._action==='enter_paper'||s._action==='exit_paper_after_approval'||veto(s)||s._conf>=80}
function notifyNew(list){
 list.forEach(s=>{
  if(state.seen.has(s.id))return;
  state.seen.add(s.id);
  if(state.first)return;
  if(state.critical&&!isCritical(s))return;
  if('Notification' in window&&Notification.permission==='granted'){
   try{new Notification('وكلاء العملات والأسهم: '+s.coin+' — '+MODE[s._mode],{body:(ACTION[s._action]||'')+' · الدخول: '+s._entry+' · الخروج: '+s._exit,icon:'icon-192.png',tag:s.id})}catch(e){}
  }
 });
 localStorage.setItem('seenSignalIds',JSON.stringify(Array.from(state.seen).slice(-200)));
}
async function loadData(){
 try{
  const r=await fetch('data.json?v='+Date.now(),{cache:'no-store'});
  if(!r.ok)throw new Error(r.status);
  state.data=await r.json();state.fallback=false;
 }catch(e){if(state.first){state.data=FALLBACK;state.fallback=true}}
 render();notifyNew(state.signals);state.first=false;
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function showTab(tab){
 $('#view-agents').hidden=tab!=='agents';
 $('#view-signals').hidden=!(tab==='signals'||tab==='recommendations');
 const nv=document.getElementById('view-news');if(nv)nv.hidden=tab!=='news';
 const sv=document.getElementById('view-signals');if(sv)sv.classList.toggle('reco-mode',tab==='recommendations');
 const rh=document.getElementById('recoHead');if(rh)rh.hidden=tab!=='recommendations';
 if(tab==='recommendations'){state.reco=true;render()}
 else if(state.reco){state.reco=false;render()}
 document.querySelectorAll('.bottomnav [data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
 window.scrollTo({top:0,behavior:'smooth'});
}
function openSettings(){$('#drawer').classList.add('open');$('#overlay').classList.add('open');$('#drawer').setAttribute('aria-hidden','false')}
function closeSettings(){$('#drawer').classList.remove('open');$('#overlay').classList.remove('open');$('#drawer').setAttribute('aria-hidden','true')}
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#installBtn').hidden=false});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act;
 if(act==='tab')showTab(b.dataset.tab);
 else if(act==='agent'){state.agent=state.agent===b.dataset.agent?'':b.dataset.agent;render();if(state.agent)showTab('signals')}
 else if(act==='clear-agent'){state.agent='';render()}
 else if(act==='mode'){state.mode=b.dataset.mode;render()}
 else if(act==='open-settings')openSettings();
 else if(act==='close-settings')closeSettings();
 else if(act==='reset'){Object.assign(state,{mode:'all',agent:'',q:'',coin:'all',type:'all',sort:'new'});$('#q').value='';$('#typeSel').value='all';$('#sortSel').value='new';render();toast('تمت إعادة تعيين الفلاتر')}
 else if(act==='expand'){const d=document.getElementById('det-'+b.dataset.id);if(d){d.hidden=!d.hidden;b.textContent=d.hidden?'التفاصيل ▾':'إخفاء ▴'}}
 else if(act==='copy'){const s=state.signals.find(x=>x.id===b.dataset.id);if(!s)return;const txt=s.coin+' — '+MODE[s._mode]+'\nالقرار الآن: '+(ACTION[s._action]||s._action)+'\nالدخول: '+s._entry+'\nالخروج/جني الربح: '+s._exit+'\nوقف الخسارة: '+s._stop+'\nالشرط الحالي: '+(s.price?s.price+' — ':'')+s._cond+'\nالحلال: '+s._halal+' · الثقة '+s._conf+'% · المخاطرة '+s._risk+'%';try{await navigator.clipboard.writeText(txt)}catch(err){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}toast('تم نسخ الملخص 📋')}
 else if(act==='notify'){try{if(!('Notification' in window)){toast('الإشعارات غير مدعومة في هذا المتصفح — افتح اللوحة من Chrome');var _cs=document.getElementById('notifyStatus');if(_cs)_cs.textContent='الإشعارات غير مدعومة هنا — افتحها من Chrome';return}if(Notification.permission==='granted'){toast('الإشعارات مفعلة أصلاً ✅');return}if(Notification.permission==='denied'){toast('الإشعارات محظورة من إعدادات المتصفح ⛔');return}const p=await Notification.requestPermission();updateNotifStatus();toast(p==='granted'?'تم تفعيل الإشعارات ✅':p==='denied'?'رُفض الإذن ⛔':'أُغلقت نافذة الإذن — حاول مجدداً');if(p==='granted')try{new Notification('وكلاء العملات والأسهم',{body:'ستصلك تنبيهات الفرص الجديدة أثناء فتح الصفحة.',icon:'icon-192.png'})}catch(err){}}catch(err){toast('تعذّر تفعيل الإشعارات في هذا المتصفح')}}
 else if(act==='install'&&installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('#installBtn').hidden=true}
});
$('#q').addEventListener('input',e=>{state.q=e.target.value.trim();render()});
$('#coinSel').addEventListener('change',e=>{state.coin=e.target.value;render()});
$('#typeSel').addEventListener('change',e=>{state.type=e.target.value;render()});
$('#sortSel').addEventListener('change',e=>{state.sort=e.target.value;render()});
$('#criticalOnly').checked=state.critical;
$('#criticalOnly').addEventListener('change',e=>{state.critical=e.target.checked;localStorage.setItem('criticalOnly',state.critical?'1':'0');toast(state.critical?'الحرجة فقط 🔔':'كل الإشعارات 🔔')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSettings()});
function tick(){$('#clock').textContent=new Intl.DateTimeFormat('ar',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}).format(new Date())}
tick();setInterval(tick,1000);
render();loadData();setInterval(loadData,60000);

;

(function(){
'use strict';
var CHAR={muse:['muse.webp','شخصية Muse القائد: تاج فوق الرأس ونجمة على الصدر والوجه واضح تماماً'],guardian:['halal.webp','مدقق الحلال والمخاطر: درع بعلامة صح بجانب الجسم والوجه واضح تماماً'],scout:['candles.webp','راصد الشموع: لوحة شموع بجانب الجسم والوجه واضح تماماً'],detective:['detective.webp','محقق العملة: عدسة مكبرة بجانب الجسم والوجه واضح تماماً'],reporter:['news.webp','محقق الأخبار: صحيفة وموجات إشارة بجانب الجسم والوجه واضح تماماً'],stocks:['stocks.webp','راصد الأسهم: لوحة رسم أسهم وحقيبة بجانب الجسم والوجه واضح تماماً'],hunter:['hunter.webp','صياد الفرص: هدف بجانب الجسم والوجه واضح تماماً']};
charSVG=function(kind){var c=CHAR[kind]||CHAR.muse;return '<span class="charwrap"><img src="assets/agents/'+c[0]+'" alt="'+c[1]+'" width="512" height="512" decoding="async"><i class="eye e1"></i><i class="eye e2"></i><i class="mouth"></i></span>'};
var _mc=document.getElementById('museChar');if(_mc)_mc.innerHTML=charSVG('muse');
var origCard=signalCard;
signalCard=function(s){
 var lvl=String(s.volume_level||'').toLowerCase();
 var map={low:['ضعيف',1],weak:['ضعيف',1],'ضعيف':['ضعيف',1],normal:['طبيعي',2],medium:['طبيعي',2],'طبيعي':['طبيعي',2],high:['قوي',3],strong:['قوي',3],'قوي':['قوي',3]};
 var m=map[lvl];
 var has=s.volume_24h!=null||s.volume_change_percent!=null||m;
 var bars='<span class="bars" aria-hidden="true">'+[10,16,22].map(function(h,i){return '<i class="'+(m&&i<m[1]?'on':'')+'" style="height:'+h+'px"></i>'}).join('')+'</span>';
 var html;
 if(has){
  html='<div class="volume">📊 الفوليوم: '+(m?m[0]:'متوفر')+bars
   +(s.volume_24h!=null?'حجم 24 ساعة: '+esc(s.volume_24h)+' ':'')
   +(s.volume_change_percent!=null?'تغير الفوليوم: '+esc(s.volume_change_percent)+'%':'')
   +'<small>تأكيد الفوليوم مطلوب قبل أي دخول.</small></div>';
 }else{
  html='<div class="volume">📊 الفوليوم: غير متوفر في بيانات هذه الإشارة'+bars+'<small>لا دخول قبل تأكيد الفوليوم من الوكيل المسؤول.</small></div>';
 }
 return origCard(s).replace('<div class="details"',html+'<div class="details"');
};
var hero=document.querySelector('.hero');
var radar=document.createElement('section');
radar.className='card radar-card';radar.setAttribute('aria-label','رادار البحث عن فرصة');
radar.innerHTML='<h3>📡 رادار الفرص — البحث عن فرصة</h3><div class="radar" aria-hidden="true"><i class="ring r1"></i><i class="ring r2"></i><div class="sweep"></div><div id="blips"></div></div>'
 +'<div class="radar-body"><p id="radarText">جارٍ مسح إشارات الوكلاء…</p><span class="chip" id="notifyStatus">الإشعارات غير مفعلة</span></div>'
 +'<button type="button" class="btn" data-act="notify"><svg width="21" height="21" viewBox="0 0 24 24" style="vertical-align:-5px" aria-hidden="true"><circle cx="12" cy="2.8" r="1.3" fill="#402D05"/><path d="M12 4.6a5.6 5.6 0 0 1 5.6 5.6c0 3.1 1.1 4.5 1.9 5.4H4.5c.8-.9 1.9-2.3 1.9-5.4A5.6 5.6 0 0 1 12 4.6z" fill="#402D05"/><path d="M7.6 9.2a4.4 4.4 0 0 1 2.2-3.4" stroke="rgba(255,240,200,.55)" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="12" cy="19.4" r="2.1" fill="#402D05"/></svg> تفعيل إشعارات الفرص</button>';
 
if(hero){hero.parentNode.insertBefore(radar,hero.nextSibling)}else{var _ag=document.getElementById('agents');if(_ag)_ag.parentNode.insertBefore(radar,_ag)}
var banner=document.createElement('div');banner.id='oppBanner';banner.setAttribute('role','alert');
banner.innerHTML='<span class="msg" id="oppMsg"></span><button type="button" class="btn" data-act="tab" data-tab="signals">عرض الإشارات</button><button type="button" class="btn ghost" id="oppClose">✕</button>';
var oldBanner=document.getElementById('banner');oldBanner.parentNode.insertBefore(banner,oldBanner.nextSibling);
banner.querySelector('#oppClose').addEventListener('click',function(){banner.classList.remove('show')});
var sigBtn=document.querySelector('.bottomnav [data-tab="signals"]');
var badge=document.createElement('span');badge.className='unread';badge.hidden=true;badge.textContent='0';sigBtn.appendChild(document.createTextNode(' '));sigBtn.appendChild(badge);
var unread=0,baseTitle=document.title;
function setUnread(n){unread=n;badge.hidden=!n;badge.textContent=n;document.title=n?'🔔 ('+n+') '+baseTitle:baseTitle}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-tab="signals"]'))setUnread(0)},true);
function isOpp(s){return s.type==='opportunity'||s._action==='enter_paper'||isCritical(s)}
var origNotify=notifyNew;
notifyNew=function(list){
 var fresh=list.filter(function(s){return !state.seen.has(s.id)});
 var first=state.first;
 origNotify(list);
 if(first)return;
 var opps=fresh.filter(function(s){return isOpp(s)&&(!state.critical||isCritical(s))});
 if(!opps.length)return;
 setUnread(unread+opps.length);
 var s=opps[opps.length-1];
 document.getElementById('oppMsg').textContent='🚨 فرصة جديدة: '+s.coin+' — '+(ACTION[s._action]||s._action)+' · الدخول: '+s._entry+' · الخروج: '+s._exit;
 banner.classList.add('show');
};
function updateRadar(){
 var seen={},list=(state.signals||[]).filter(function(s){if(!s.coin||seen[s.coin])return false;seen[s.coin]=1;return true}).slice(0,6);
 var colors={enter_paper:'#37e08b',hold_paper:'#38d6e8',wait:'#ffc94d',no_entry:'#ff5d73',exit_paper_after_approval:'#2ee6a8'};
 document.getElementById('blips').innerHTML=list.map(function(s,i){
  
  var ang=-90+i*(360/Math.max(list.length,1)),rad=(i%2?33:27);
  var x=50+rad*Math.cos(ang*Math.PI/180),y=50+rad*Math.sin(ang*Math.PI/180);
  return '<span class="blip" style="left:'+x+'%;top:'+y+'%;--bc:'+(colors[s._action]||'#ffc94d')+';animation-delay:-'+(i*.4)+'s"><i></i><b>'+esc(s.coin||'')+'</b></span>';
 }).join('');
 document.getElementById('radarText').textContent=list.length?('يرصد الوكلاء الآن '+list.length+' عملات من إشارات السوق الحالية. أسماء العملات ظاهرة على الرادار نفسه.'):'لا توجد إشارات حالياً.';
 var cs=document.getElementById('notifyStatus');
 if(cs)cs.textContent=('Notification' in window)?('الإشعارات: '+(Notification.permission==='granted'?'مفعلة ✅':Notification.permission==='denied'?'محظورة ⛔':'غير مفعلة')):'الإشعارات غير مدعومة';
}
render();updateRadar();setInterval(updateRadar,5000);
})();

;
(function(){var track=document.getElementById('tickerTrack'),box=document.getElementById('newsTicker');if(!track||!box)return;var COLORS={'مدقق الحلال والمخاطر':'#34d399','راصد الشموع':'#38d6e8','محقق العملة':'#b18cff','محقق الأخبار':'#2ee6a8','راصد الأسهم':'#e8b64c','صياد الفرص':'#ff9a3d'};function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}function item(s,dup){var base=String(s.agent).split(' (')[0],c=COLORS[base]||'#ffc94d';return '<button type="button" class="ticker-item" style="--ac:'+c+'" data-ticker-agent="'+esc(base)+'"'+(dup?' tabindex="-1" aria-hidden="true"':'')+' title="عرض إشارات '+esc(base)+'"><span class="ticker-dot"></span><span class="ticker-agent">'+esc(base)+'</span>'+(s.coin?'<span class="ticker-coin">'+esc(s.coin)+'</span>':'')+'<span>'+esc(s.title||s.headline||'')+'</span></button>'}function render(data){var sigs=(data&&data.signals)||[],counts={},picked=[];sigs.slice().sort(function(a,b){return String(b.created_at||b.ts||'').localeCompare(String(a.created_at||a.ts||''))}).forEach(function(s){if(s&&s.agent&&(s.title||s.headline)){var k=String(s.agent).split(' (')[0];if((counts[k]||0)<2){counts[k]=(counts[k]||0)+1;picked.push(s)}}});if(!picked.length){track.innerHTML='<span class="ticker-empty">بانتظار أول إشارة من الوكلاء…</span>';track.style.animation='none';return}track.innerHTML=picked.map(function(s){return item(s,false)}).join('')+picked.map(function(s){return item(s,true)}).join('');track.style.animation='';track.style.setProperty('--ticker-duration',Math.max(40,picked.length*9)+'s')}function load(){fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(render).catch(function(){})}load();setInterval(load,60000);track.addEventListener('click',function(e){var b=e.target.closest('[data-ticker-agent]');if(!b)return;var name=b.getAttribute('data-ticker-agent'),btn=document.querySelector('[data-act="agent"][data-agent="'+CSS.escape(name)+'"]');if(btn&&!btn.classList.contains('sel'))btn.click();var target=document.getElementById('signalsTitle')||document.getElementById('signals')||btn;if(target)target.scrollIntoView({behavior:'smooth',block:'start'})});['touchstart','pointerdown'].forEach(function(ev){box.addEventListener(ev,function(){box.classList.add('paused')},{passive:true})});['touchend','touchcancel','pointerup','pointercancel'].forEach(function(ev){box.addEventListener(ev,function(){box.classList.remove('paused')},{passive:true})})})();
;
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
;

(function(){
var FACES={
 muse:{e:[44,56],ey:38.3,mx:50,my:46.6,ac:'#ffc94d',dl:'0s',bd:'4.4s',ld:'5.2s',td:'1.1s',kd:'.92s'},
 halal:{e:[44,56],ey:38.5,mx:50,my:46.7,ac:'#2ee6a8',dl:'-.8s',bd:'5.1s',ld:'6s',td:'1.28s',kd:'1.04s'},
 candles:{e:[44,56],ey:38.4,mx:50,my:46.6,ac:'#38d6e8',dl:'-1.6s',bd:'4.7s',ld:'5.6s',td:'1.02s',kd:'.84s'},
 detective:{e:[44,56],ey:38.3,mx:50,my:46.5,ac:'#a78bfa',dl:'-2.3s',bd:'5.4s',ld:'6.4s',td:'1.36s',kd:'1.12s'},
 news:{e:[44,56],ey:38.4,mx:50,my:46.6,ac:'#ff9f43',dl:'-3s',bd:'4.9s',ld:'5.8s',td:'1.18s',kd:'.98s'},
 stocks:{e:[44,56],ey:38.5,mx:50,my:46.7,ac:'#37e08b',dl:'-3.7s',bd:'5.2s',ld:'6.1s',td:'1.24s',kd:'1.08s'},
 hunter:{e:[44,56],ey:38.3,mx:50,my:46.5,ac:'#ff5d73',dl:'-4.2s',bd:'4.5s',ld:'5.4s',td:'1.06s',kd:'.88s'}
};
function enhance(){
 document.querySelectorAll('.charwrap').forEach(function(wrap){
  if(wrap.dataset.live)return;
  var img=wrap.querySelector('img');if(!img)return;
  var key=(img.getAttribute('src')||'').split('/').pop().replace('.webp','');
  var f=FACES[key];if(!f)return;
  wrap.dataset.live=key;
  var live=document.createElement('span');live.className='live';live.setAttribute('aria-hidden','true');
  live.style.cssText='--ac:'+f.ac+';--dl:'+f.dl+';--bd:'+f.bd+';--ld:'+f.ld+';--td:'+f.td+';--kd:'+f.kd+';--mx:'+f.mx+'%;--my:'+f.my+'%;--ey:'+f.ey+'%';
  var keys='';for(var i=0;i<14;i++)keys+='<i></i>';
  live.innerHTML='<span class="lid" style="--ex:'+f.e[0]+'%"></span><span class="lid" style="--ex:'+f.e[1]+'%"></span>'
   +'<span class="pupil" style="--ex:'+f.e[0]+'%"></span><span class="pupil" style="--ex:'+f.e[1]+'%"></span>'
   +'<span class="talk"></span><span class="kb">'+keys+'</span>'
   +'<span class="hand l"><i></i><i></i><i></i></span><span class="hand r"><i></i><i></i><i></i></span>';
  wrap.appendChild(live);
 });
}
enhance();setInterval(enhance,1500);
})();

;

(function(){
'use strict';
var OFFICIAL={TAO:'Bittensor',FET:'Artificial Superintelligence Alliance',NEAR:'NEAR Protocol',AKT:'Akash Network',BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',XRP:'XRP',ADA:'Cardano',DOGE:'Dogecoin',LINK:'Chainlink',AVAX:'Avalanche',DOT:'Polkadot',POL:'Polygon',MATIC:'Polygon',LTC:'Litecoin',UNI:'Uniswap',ATOM:'Cosmos',FIL:'Filecoin',ARB:'Arbitrum',OP:'Optimism',INJ:'Injective',RENDER:'Render',RNDR:'Render',GRT:'The Graph',AAVE:'Aave',SUI:'Sui',APT:'Aptos',HBAR:'Hedera',VET:'VeChain',ALGO:'Algorand',XLM:'Stellar',ICP:'Internet Computer',ETC:'Ethereum Classic',BCH:'Bitcoin Cash',TON:'Toncoin',TRX:'TRON',SHIB:'Shiba Inu',PEPE:'Pepe',WLD:'Worldcoin',SEI:'Sei',TIA:'Celestia',STX:'Stacks',IMX:'Immutable',ENA:'Ethena',ONDO:'Ondo',JUP:'Jupiter',PYTH:'Pyth Network',AAPL:'Apple Inc.',MSFT:'Microsoft Corporation',NVDA:'NVIDIA Corporation',AMZN:'Amazon.com, Inc.',GOOGL:'Alphabet Inc.',GOOG:'Alphabet Inc.',META:'Meta Platforms, Inc.',TSLA:'Tesla, Inc.',AMD:'Advanced Micro Devices, Inc.',NFLX:'Netflix, Inc.'};
function officialText(s){var sym=String(s.coin||s.symbol||s.ticker||'').trim();var name=String(s.official_name||s.company_name||s.name||OFFICIAL[sym.toUpperCase()]||sym).trim();return name&&sym&&name.toUpperCase()!==sym.toUpperCase()?name+' ('+sym+')':(name||sym);}
var prevCard=signalCard;
signalCard=function(s){var html=prevCard(s);if(html.indexOf('class="official"')>=0)return html;var txt=officialText(s);var row='<div class="official"><input type="text" readonly value="'+esc(txt)+'" aria-label="الاسم الرسمي الكامل والرمز" dir="ltr"><button type="button" data-copy-official="'+esc(txt)+'">📋 نسخ الاسم</button></div>';return html.replace('<div class="decision',row+'<div class="decision');};
document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-copy-official]'):null;if(!b)return;var txt=b.getAttribute('data-copy-official');var input=b.parentNode?b.parentNode.querySelector('input'):null;function done(){var old=b.textContent;b.textContent='✅ تم النسخ';b.classList.add('copied');if(typeof toast==='function')toast('✅ تم النسخ: '+txt);setTimeout(function(){b.textContent=old;b.classList.remove('copied');},2000);}function fallback(){if(input){input.focus();input.select();try{document.execCommand('copy');}catch(err){}}done();}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fallback);}else{fallback();}});
if(typeof render==='function')render();
})();

;

(function(){return;
'use strict';
var OFFICIAL={TAO:'Bittensor',FET:'Artificial Superintelligence Alliance',NEAR:'NEAR Protocol',AKT:'Akash Network',BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',XRP:'XRP',ADA:'Cardano',DOGE:'Dogecoin',LINK:'Chainlink',AVAX:'Avalanche',DOT:'Polkadot',LTC:'Litecoin',BCH:'Bitcoin Cash',UNI:'Uniswap',ATOM:'Cosmos',XLM:'Stellar',FIL:'Filecoin',ARB:'Arbitrum',OP:'Optimism',INJ:'Injective',SUI:'Sui',APT:'Aptos',RENDER:'Render',GRT:'The Graph',AAVE:'Aave',MATIC:'Polygon',POL:'Polygon'};
var GLYPH={TAO:'τ',BTC:'₿',ETH:'Ξ',ADA:'₳',DOGE:'Ð',LTC:'Ł'};
var DECISION={enter_paper:'دخول اختباري',enter:'دخول اختباري',buy:'شراء اختباري',hold:'احتفاظ',hold_paper:'احتفاظ',exit_paper_after_approval:'خروج بعد موافقة عبدالله',wait:'انتظار',watch:'مراقبة',no_entry:'لا دخول',exit:'خروج بعد موافقة عبدالله',sell:'بيع بعد موافقة عبدالله'};
function E(v){v=v==null?'':String(v);if(typeof esc==='function')return esc(v);return v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pick(s,keys){for(var i=0;i<keys.length;i++){var v=s[keys[i]];if(v!==undefined&&v!==null&&String(v).trim()!=='')return v;}return '';}
function txt(v){if(v==null||v==='')return 'غير محدد بعد';if(Array.isArray(v))return v.map(function(x){return typeof x==='object'?(x.name||x.title||x.url||JSON.stringify(x)):x;}).join('، ')||'غير محدد بعد';if(typeof v==='object')return v.name||v.title||v.url||JSON.stringify(v);return String(v);}
function num(v){if(typeof v==='number'&&isFinite(v))return v;if(v==null)return NaN;var m=String(v).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):NaN;}
function money(n){if(!isFinite(n))return 'غير محدد بعد';var d=n>=1?2:(n>=0.01?4:6);return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
function pct(v){var n=num(v);return isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):null;}
function row(label,value){return '<div class="lux-row"><dt>'+E(label)+'</dt><dd>'+value+'</dd></div>';}
function sourcesHtml(s){var src=s.sources||s.source||s.references;if(!src||(Array.isArray(src)&&!src.length))return 'غير محدد بعد';if(!Array.isArray(src))src=[src];return src.map(function(x){if(typeof x==='object'&&x){var u=String(x.url||x.href||'');var n=String(x.name||x.title||u||'مصدر');return /^https?:\/\//.test(u)?'<a href="'+E(u)+'" target="_blank" rel="noopener noreferrer">'+E(n)+'</a>':E(n);}var t=String(x);return /^https?:\/\//.test(t)?'<a href="'+E(t)+'" target="_blank" rel="noopener noreferrer">'+E(t)+'</a>':E(t);}).join('<br>');}
function pathHtml(vals){var v=vals.filter(function(x){return isFinite(x)&&x>0;});if(v.length<3)return '<span class="none">مسار السعر: غير محدد بعد</span>';var logs=v.map(Math.log),mn=Math.min.apply(null,logs),mx=Math.max.apply(null,logs);if(mx===mn)return '<span class="none">مسار السعر: غير محدد بعد</span>';var pts=v.map(function(x,i){var px=(8+i*(304/(v.length-1))).toFixed(1);var py=(32-((Math.log(x)-mn)/(mx-mn))*26).toFixed(1);return px+','+py;});var dots=pts.map(function(p){var a=p.split(',');return '<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.5" fill="#ffd97a"/>';}).join('');return '<svg viewBox="0 0 320 36" preserveAspectRatio="none" role="img" aria-label="مسار السعر من الوقف والدخول إلى الهدف"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#f2c14e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+dots+'</svg>';}
signalCard=function(s){
s=s||{};
var sym=String(pick(s,['coin','symbol','ticker'])||'').trim().toUpperCase();
var officialName=String(pick(s,['official_name','name_en','full_name'])||OFFICIAL[sym]||sym||'غير محدد بعد');
var official=sym&&officialName!==sym?officialName+' ('+sym+')':officialName;
var glyph=GLYPH[sym]||sym.slice(0,4)||'؟';
var action=String(pick(s,['_action','action','decision'])||'');
var decision=DECISION[action]||(typeof ACTION!=='undefined'&&typeof ACTION[action]==='string'?ACTION[action]:'')||txt(action);
var rawStatus=String(pick(s,['status','state'])||'').toLowerCase();
var status=rawStatus==='open'||action==='hold'||action==='hold_paper'||action==='exit_paper_after_approval'||action==='enter_paper'||action==='enter'||action==='buy'?'مفتوحة':(rawStatus==='closed'||action==='no_entry'?'مغلقة':(action==='wait'?'بانتظار الشرط':'مراقبة'));
var entryRaw=pick(s,['_entry','entry_zone','entry','entry_price']);
var exitRaw=pick(s,['_exit','exit_plan','exit','exit_price']);
var stopRaw=pick(s,['_stop','stop_loss','stop','sl']);
var tp1Raw=pick(s,['take_profit_1','tp1','target_1','target1','target']);
var tp2Raw=pick(s,['take_profit_2','tp2','target_2','target2']);
var nowRaw=pick(s,['price_now','current_price','price','last_price']);
var entryN=num(entryRaw),stopN=num(stopRaw),targetN=isFinite(num(tp1Raw))?num(tp1Raw):num(exitRaw),nowN=num(nowRaw);
var conf=pct(pick(s,['_conf','confidence_score','confidence']));
var risk=pct(pick(s,['_risk','risk_score','risk']));
var modeKey=String(pick(s,['_mode','mode'])||'');
var modeLabel=(typeof MODE!=='undefined'&&MODE[modeKey])?MODE[modeKey]:modeKey;
var typeRaw=String(pick(s,['type','signal_type','trade_type','category'])||'');var typeLabel={opportunity:'فرصة',alert:'تنبيه',news:'خبر',stock:'سهم',stocks:'أسهم'}[typeRaw]||typeRaw;
var kind=[modeLabel,typeLabel].filter(function(x,i,a){return x&&a.indexOf(x)===i;}).join(' — ');
var volParts=[];
[['volume_level','مستوى الفوليوم'],['volume_change_percent','تغير الفوليوم %'],['volume_24h','حجم 24 ساعة'],['volume','الفوليوم'],['volume_change_24h','تغير الفوليوم 24 ساعة'],['volume_ratio','نسبة الفوليوم'],['liquidity','السيولة'],['market_cap','القيمة السوقية']].forEach(function(p){if(s[p[0]]!==undefined&&s[p[0]]!==null&&String(s[p[0]]).trim()!=='')volParts.push(p[1]+': '+txt(s[p[0]]));});
var timeRaw=pick(s,['created_at','time','date','updated_at']);
var timeTxt='غير محدد بعد';
if(timeRaw){try{timeTxt=(typeof fmtDate==='function'?fmtDate(timeRaw):String(timeRaw))||String(timeRaw);}catch(e){timeTxt=String(timeRaw);}}
var desc=pick(s,['summary','description','thesis','reason','note','title']);
var warn=pick(s,['warning','risk_warning','alert']);
var approval=pick(s,['owner_approval','approval']);
var id=E(pick(s,['id','signal_id'])||sym||'signal');
var meter=function(label,val){return '<span class="lux-meter">'+label+' '+(val===null?'غير محدد بعد':val+'%')+'</span>';};
var details=''
+row('الشرط الحالي',E(txt(pick(s,['_cond','condition','entry_condition','trigger','conditions']))))
+row('الدخول',E(txt(entryRaw)))+row('هدف 1',E(txt(tp1Raw)))+row('هدف 2',E(txt(tp2Raw)))
+row('الخروج',E(txt(exitRaw)))+row('الوقف',E(txt(stopRaw)))
+row('نوع الصفقة',E(txt(kind)))
+row('الحلال',E(txt(pick(s,['_halal','halal_status','halal','shariah_status']))))
+row('الفوليوم',E(volParts.length?volParts.join('، '):'غير محدد بعد'))
+row('الوكيل',E(txt(pick(s,['agent_name','agent','agent_id']))))
+row('الوقت',E(timeTxt))
+row('السعر الحالي',E(isFinite(nowN)?money(nowN):txt(nowRaw)))
+row('السوق',E(txt(pick(s,['market','exchange','venue']))))
+row('الثقة والمخاطرة',E((conf===null?'الثقة غير محددة بعد':'الثقة '+conf+'%')+' — '+(risk===null?'المخاطرة غير محددة بعد':'المخاطرة '+risk+'%')))
+row('حالة المخاطرة',E(txt(pick(s,['risk_status']))))
+row('حكم Muse',E(txt(pick(s,['muse_verdict','verdict']))))
+row('ملاحظة النقاط',E(txt(pick(s,['score_note']))))
+row('التقدم',s.progress_percent!==undefined&&s.progress_percent!==null?E(s.progress_percent+'%'):E(txt(pick(s,['progress','progress_note']))))
+row('العنوان',E(txt(pick(s,['title']))))+row('الوصف',E(txt(desc)))
+row('المصادر',sourcesHtml(s));
return '<article class="card signal luxwrap">'
+'<section class="lux'+(officialName.length>20?' long-name':'')+'" aria-label="بطاقة '+E(official)+'">'
+'<div class="lux-head"><div class="lux-name"><h3><span dir="ltr">'+E(officialName)+'</span>'+(sym?' <span class="sym">('+E(sym)+')</span>':'')+'</h3><p class="lux-sub">صفقة اختبارية '+E(status)+'</p></div>'
+'<button type="button" class="lux-copy" data-lux-copy="'+E(official)+'" aria-label="نسخ الاسم الرسمي '+E(official)+'"><span aria-hidden="true">⧉</span> <span class="txt">نسخ الاسم</span></button></div>'
+'<div class="lux-mid"><span class="lux-coin'+(glyph.length===3?' len3':glyph.length>=4?' len4':'')+'" aria-hidden="true">'+E(glyph)+'</span><span class="lux-status">'+E(status)+'</span><div class="lux-decision"><small>القرار الآن</small><strong>'+E(decision)+'</strong></div></div>'
+'<div class="lux-path">'+pathHtml([stopN,entryN,nowN,targetN])+'</div>'
+'<div class="lux-prices"><div class="lux-price"><span>الوقف</span><b>'+E(money(stopN))+'</b></div><div class="lux-price"><span>الدخول</span><b>'+E(money(entryN))+'</b></div><div class="lux-price"><span>الهدف</span><b>'+E(money(targetN))+'</b></div></div>'
+'<div class="lux-foot">'+meter('الثقة',conf)+meter('المخاطرة',risk)+'<button type="button" class="lux-details-btn" data-lux-toggle aria-expanded="false" aria-controls="det-'+id+'">اضغط للتفاصيل ▾</button></div>'
+'</section>'
+'<section class="lux-details" id="det-'+id+'" hidden aria-label="تفاصيل '+E(official)+'">'
+'<div class="official"><input type="text" readonly dir="ltr" value="'+E(official)+'" aria-label="الاسم الرسمي القابل للنسخ"><button type="button" data-lux-copy="'+E(official)+'">نسخ الاسم</button></div>'
+'<dl>'+details+'</dl>'
+'<p class="lux-warn">اختباري فقط — بلا مال حقيقي، ولا بيع قبل موافقة عبدالله.'+(warn?' '+E(txt(warn)):'')+(approval?' '+E(txt(approval)):'')+'</p>'
+'</section></article>';
};
document.addEventListener('click',function(ev){
var copyBtn=ev.target.closest?ev.target.closest('[data-lux-copy]'):null;
if(copyBtn){var value=copyBtn.getAttribute('data-lux-copy')||'';var done=function(){var old=copyBtn.innerHTML;copyBtn.classList.add('copied');copyBtn.textContent='تم النسخ ✓';if(typeof toast==='function')toast('تم النسخ');setTimeout(function(){copyBtn.classList.remove('copied');copyBtn.innerHTML=old;},1600);};var fallback=function(){var ta=document.createElement('textarea');ta.value=value;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done();}catch(e){}ta.remove();};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(value).then(done).catch(fallback);}else{fallback();}return;}
var toggle=ev.target.closest?ev.target.closest('[data-lux-toggle]'):null;
if(!toggle&&ev.target.closest){var face=ev.target.closest('.lux');if(face&&!ev.target.closest('button,input,a,select,textarea')){var wrap=face.parentElement;toggle=wrap?wrap.querySelector('[data-lux-toggle]'):null;}}
if(toggle){var panel=document.getElementById(toggle.getAttribute('aria-controls'));if(panel){var open=panel.hidden;panel.hidden=!open;toggle.setAttribute('aria-expanded',open?'true':'false');toggle.textContent=open?'إغلاق التفاصيل ▴':'اضغط للتفاصيل ▾';}}
});
if(typeof render==='function')render();
})();

;

(function(){
var NAMES={TAO:'Bittensor',FET:'Artificial Superintelligence Alliance',NEAR:'NEAR Protocol',AKT:'Akash Network',BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',XRP:'XRP',ADA:'Cardano',DOGE:'Dogecoin',LINK:'Chainlink',AVAX:'Avalanche',DOT:'Polkadot',LTC:'Litecoin'};
var GLYPH={TAO:'τ',BTC:'₿',ETH:'Ξ',ADA:'₳',DOGE:'Ð',LTC:'Ł'};
var DEC={enter_paper:'دخول اختباري',hold_paper:'احتفاظ',hold:'احتفاظ',wait:'انتظار',watch:'مراقبة',no_entry:'لا دخول',exit_paper_after_approval:'خروج بعد موافقة عبدالله'};
function E(v){return esc(v==null?'':String(v));}
function pick(s,ks){for(var i=0;i<ks.length;i++){var v=s[ks[i]];if(v!==undefined&&v!==null&&String(v).trim()!=='')return v;}return '';}
function txt(v){if(v==null||v==='')return 'غير محدد بعد';if(Array.isArray(v))return v.map(function(x){return typeof x==='object'?(x.name||x.title||x.url||''):x;}).join('، ')||'غير محدد بعد';if(typeof v==='object')return v.name||v.title||v.url||'غير محدد بعد';return String(v);}
function num(v){if(typeof v==='number')return v;var m=String(v==null?'':v).replace(/,/g,'').match(/-?[0-9]+(\.[0-9]+)?/);return m?parseFloat(m[0]):NaN;}
function money(n){if(!isFinite(n))return 'غير محدد بعد';var d=n>=1?2:(n>=0.01?4:6);return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
function pct(v){var n=num(v);return isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):null;}
function path(vals){var v=vals.filter(function(x){return isFinite(x)&&x>0;});if(v.length<3)return '<span class="none">مسار السعر: غير محدد بعد</span>';var lg=v.map(Math.log);var mn=Math.min.apply(null,lg);var mx=Math.max.apply(null,lg);if(mx===mn)return '<span class="none">مسار السعر: غير محدد بعد</span>';var pts=v.map(function(x,i){return (8+i*(304/(v.length-1))).toFixed(1)+','+(32-((Math.log(x)-mn)/(mx-mn))*26).toFixed(1);});var dots=pts.map(function(p){var a=p.split(',');return '<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.5" fill="#ffd97a"/>';}).join('');return '<svg viewBox="0 0 320 36" preserveAspectRatio="none" role="img" aria-label="مسار السعر"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#f2c14e" stroke-width="2.5"/>'+dots+'</svg>';}
function luxCard(s){
s=s||{};
var sym=String(pick(s,['coin','symbol','ticker'])||'').toUpperCase();
var name=String(pick(s,['official_name','name_en','full_name'])||NAMES[sym]||sym||'غير محدد بعد');
var official=sym&&name!==sym?name+' ('+sym+')':name;
var glyph=GLYPH[sym]||sym.slice(0,4)||'؟';
var action=String(pick(s,['_action','action'])||'');
var decision=DEC[action]||txt(action);
var status=(action==='hold_paper'||action==='enter_paper')?'مفتوحة':(action==='wait'?'بانتظار الشرط':(action==='no_entry'?'مغلقة':'مراقبة'));
var entry=pick(s,['_entry','entry_zone','entry']);
var exit=pick(s,['_exit','exit_plan','exit']);
var stop=pick(s,['_stop','stop_loss','stop']);
var tp1=pick(s,['take_profit_1','tp1','target']);
var tp2=pick(s,['take_profit_2','tp2']);
var now=pick(s,['price_now','current_price','price']);
var target=isFinite(num(tp1))?num(tp1):num(exit);
var conf=(s.confidence_score===null||s.confidence_score===undefined)?null:pct(s.confidence_score);
var risk=(s.risk_score===null||s.risk_score===undefined)?null:pct(s.risk_score);
var modeKey=String(pick(s,['_mode','mode'])||'');
var mode=(typeof MODE!=='undefined'&&MODE[modeKey])?MODE[modeKey]:modeKey;
var vol=[];
if(s.volume_level)vol.push('مستوى الفوليوم: '+txt(s.volume_level));
if(s.volume_change_percent!==undefined&&s.volume_change_percent!==null)vol.push('تغير الفوليوم: '+txt(s.volume_change_percent)+'%');
if(s.volume)vol.push('الفوليوم: '+txt(s.volume));
var timeRaw=pick(s,['created_at','time','date']);
var timeTxt=timeRaw?String(typeof fmtDate==='function'?fmtDate(timeRaw):timeRaw):'غير محدد بعد';
var rows=[['الشرط الحالي',pick(s,['_cond','condition','trigger'])],['الدخول',entry],['هدف 1',tp1],['هدف 2',tp2],['الخروج',exit],['الوقف',stop],['نوع الصفقة',mode],['الحلال',pick(s,['_halal','halal_status','halal'])],['الفوليوم',vol.join('، ')],['الوكيل',pick(s,['agent_name','agent','agent_id'])],['الوقت',timeTxt],['السعر الحالي',isFinite(num(now))?money(num(now)):now],['السوق',pick(s,['market','exchange'])],['الثقة والمخاطرة',(conf===null?'الثقة غير محددة بعد':'الثقة '+conf+'%')+' — '+(risk===null?'المخاطرة غير محددة بعد':'المخاطرة '+risk+'%')],['حالة المخاطرة',s.risk_status],['حكم Muse',s.muse_verdict],['ملاحظة النقاط',s.score_note],['التقدم',s.progress_percent!==undefined&&s.progress_percent!==null?s.progress_percent+'%':''],['العنوان',s.title],['الوصف',pick(s,['summary','description','thesis','reason'])],['المصادر',s.sources]];
var details=rows.map(function(r){return '<div class="lux-row"><dt>'+E(r[0])+'</dt><dd>'+E(txt(r[1]))+'</dd></div>';}).join('');
var id=E(pick(s,['id'])||sym||'signal');
var h='';
h+='<article class="card signal luxwrap">';
h+='<section class="lux'+(name.length>20?' long-name':'')+'" aria-label="بطاقة '+E(official)+'">';
h+='<div class="lux-head"><div class="lux-name"><h3><span dir="ltr">'+E(name)+'</span>'+(sym?' <span class="sym">('+E(sym)+')</span>':'')+'</h3><p class="lux-sub">صفقة اختبارية '+E(status)+'</p></div>';
h+='<button type="button" class="lux-copy" data-lux-copy="'+E(official)+'" aria-label="نسخ الاسم الرسمي"><span aria-hidden="true">⧉</span> <span class="txt">نسخ الاسم</span></button></div>';
h+='<div class="lux-mid"><span class="lux-coin'+(glyph.length===3?' len3':glyph.length>=4?' len4':'')+'" aria-hidden="true">'+E(glyph)+'</span><span class="lux-status">'+E(status)+'</span><div class="lux-decision"><small>القرار الآن</small><strong>'+E(decision)+'</strong></div></div>';
h+='<div class="lux-path">'+path([stopP,entryP,nowP,target])+'</div>';
h+='<div class="lux-prices"><div class="lux-price"><span>الوقف</span><b>'+E(money(stopP))+'</b></div><div class="lux-price"><span>الدخول</span><b>'+E(money(entryP))+'</b></div><div class="lux-price"><span>الهدف</span><b>'+E(money(target))+'</b></div></div>';
h+='<div class="lux-foot"><span class="lux-meter">الثقة '+(conf===null?'غير محدد بعد':'<bdi dir="ltr">'+conf+'%</bdi>')+'</span><span class="lux-meter">المخاطرة '+(risk===null?'غير محدد بعد':'<bdi dir="ltr">'+risk+'%</bdi>')+'</span><button type="button" class="lux-details-btn" data-lux-toggle aria-expanded="false" aria-controls="det-'+id+'">اضغط للتفاصيل ▾</button></div>';
h+='</section>';
h+='<section class="lux-details" id="det-'+id+'" hidden>';
h+='<div class="official"><input type="text" readonly dir="ltr" value="'+E(official)+'" aria-label="الاسم الرسمي القابل للنسخ"><button type="button" data-lux-copy="'+E(official)+'">نسخ الاسم</button></div>';
h+='<dl>'+details+'</dl>';
h+='<p class="lux-warn">اختباري فقط — بلا مال حقيقي، ولا بيع قبل موافقة عبدالله.'+(s.owner_approval?' '+E(txt(s.owner_approval)):'')+'</p>';
h+='</section></article>';
return h;
}
signalCard=function(s){try{return luxCard(s);}catch(e){return luxCard({coin:(s&&s.coin)||'',title:'غير محدد بعد'});}};
document.addEventListener('click',function(ev){
var cb=ev.target.closest?ev.target.closest('[data-lux-copy]'):null;
if(cb){var val=cb.getAttribute('data-lux-copy')||'';var old=cb.innerHTML;var done=function(){cb.textContent='تم النسخ ✓';if(typeof toast==='function')toast('تم النسخ');setTimeout(function(){cb.innerHTML=old;},1600);};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(val).then(done).catch(done);}else{done();}return;}
var tg=ev.target.closest?ev.target.closest('[data-lux-toggle]'):null;
if(!tg&&ev.target.closest){var face=ev.target.closest('.lux');if(face&&!ev.target.closest('button,input,a')){tg=face.parentElement.querySelector('[data-lux-toggle]');}}
if(tg){var panel=document.getElementById(tg.getAttribute('aria-controls'));if(panel){var open=panel.hidden;panel.hidden=!open;tg.setAttribute('aria-expanded',open?'true':'false');tg.textContent=open?'إغلاق التفاصيل ▴':'اضغط للتفاصيل ▾';}}
});
})();

;

(function(){
var NAMES={TAO:'Bittensor',FET:'Artificial Superintelligence Alliance',NEAR:'NEAR Protocol',AKT:'Akash Network',BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',XRP:'XRP',ADA:'Cardano',DOGE:'Dogecoin',LINK:'Chainlink',AVAX:'Avalanche',DOT:'Polkadot',LTC:'Litecoin'};
var GLYPH={TAO:'τ',BTC:'₿',ETH:'Ξ',ADA:'₳',DOGE:'Ð',LTC:'Ł'};
var DEC={enter_paper:'دخول اختباري',hold_paper:'احتفاظ',hold:'احتفاظ',wait:'انتظار',watch:'مراقبة',no_entry:'لا دخول',exit_paper_after_approval:'خروج بعد موافقة عبدالله'};
function E(v){return esc(v==null?'':String(v));}
function pick(s,ks){for(var i=0;i<ks.length;i++){var v=s[ks[i]];if(v!==undefined&&v!==null&&String(v).trim()!=='')return v;}return '';}
function txt(v){if(v==null||v==='')return 'غير محدد';if(Array.isArray(v))return v.map(function(x){return typeof x==='object'?(x.name||x.title||x.url||''):x;}).join('، ')||'غير محدد';if(typeof v==='object')return v.name||v.title||v.url||'غير محدد';return String(v);}
function num(v){if(typeof v==='number')return v;var m=String(v==null?'':v).replace(/,/g,'').match(/-?[0-9]+(\.[0-9]+)?/);return m?parseFloat(m[0]):NaN;}
function money(n){if(!isFinite(n))return '—';var d=n>=1?2:(n>=0.01?4:6);return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
function pct(v){var n=num(v);return isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):null;}
function path(vals){
var v=vals.filter(function(x){return isFinite(x)&&x>0;});
if(v.length<3)return '<svg viewBox="0 0 320 26" preserveAspectRatio="none" aria-hidden="true"><line x1="8" y1="18" x2="312" y2="18" stroke="#54687c" stroke-width="2" stroke-dasharray="4 6"/></svg>';
var lg=v.map(Math.log);var mn=Math.min.apply(null,lg);var mx=Math.max.apply(null,lg);
if(mx===mn)return '<svg viewBox="0 0 320 26" preserveAspectRatio="none" aria-hidden="true"><line x1="8" y1="18" x2="312" y2="18" stroke="#54687c" stroke-width="2" stroke-dasharray="4 6"/></svg>';
var pts=v.map(function(x,i){return (8+i*(304/(v.length-1))).toFixed(1)+','+(21-((Math.log(x)-mn)/(mx-mn))*16).toFixed(1);});
var cols=['#ff5f57','#f2c14e','#54c8f5','#35d07f'];
var dots=pts.map(function(p,i){var a=p.split(',');var c=cols[Math.min(i,3)];return '<circle cx="'+a[0]+'" cy="'+a[1]+'" r="4.5" fill="#081a33" stroke="'+c+'" stroke-width="2.5"/>';}).join('');
return '<svg viewBox="0 0 320 26" preserveAspectRatio="none" role="img" aria-label="مسار السعر"><defs><linearGradient id="luxg" x1="0" x2="1"><stop offset="0" stop-color="#ff5f57"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#35d07f"/></linearGradient></defs><polyline points="'+pts.join(' ')+'" fill="none" stroke="url(#luxg)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>'+dots+'</svg>';
}
function card(s){
s=s||{};
var sym=String(pick(s,['coin','symbol','ticker'])||'').toUpperCase();
var name=String(pick(s,['official_name','name_en','full_name'])||NAMES[sym]||sym||'غير محدد');
var official=sym&&name!==sym?name+' ('+sym+')':name;
var glyph=GLYPH[sym]||sym.slice(0,4)||'؟';
var action=String(pick(s,['_action','action'])||'');
var decision=DEC[action]||txt(action);
var isOpen=(action==='hold_paper'||action==='enter_paper');
var status=isOpen?'مفتوحة':(action==='wait'?'بانتظار الشرط':(action==='no_entry'?'مغلقة':'مراقبة'));
var statusCls=isOpen?'':(action==='no_entry'?' closed':' wait');
var entry=pick(s,['_entry','entry_zone','entry']);
var exit=pick(s,['_exit','exit_plan','exit']);
var stop=pick(s,['_stop','stop_loss','stop']);
var tp1=pick(s,['take_profit_1','tp1','target']);
var tp2=pick(s,['take_profit_2','tp2']);
var now=pick(s,['price_now','current_price','price']);
function priceOf(v){var t=String(v==null?'':v);var m=t.match(/\$\s*([0-9][0-9,]*(\.[0-9]+)?)/)||t.match(/([0-9]+(\.[0-9]+)?)\s*\$/);return m?parseFloat(m[1].replace(/,/g,'')):NaN;}var entryP=/^\s*(\$|[0-9]+(\.[0-9]+)?\s*\$)/.test(String(entry==null?'':entry))?priceOf(entry):NaN;var stopP=priceOf(stop);var nowP=priceOf(now);var target=isFinite(priceOf(tp2))?priceOf(tp2):priceOf(tp1);
var conf=(s.confidence_score===null||s.confidence_score===undefined)?null:pct(s.confidence_score);
var risk=(s.risk_score===null||s.risk_score===undefined)?null:pct(s.risk_score);
var modeKey=String(pick(s,['_mode','mode'])||'');
var mode=(typeof MODE!=='undefined'&&MODE[modeKey])?MODE[modeKey]:modeKey;
var vol=[];
if(s.volume_level)vol.push('مستوى الفوليوم: '+txt(s.volume_level));
if(s.volume_change_percent!==undefined&&s.volume_change_percent!==null)vol.push('تغير الفوليوم: '+txt(s.volume_change_percent)+'%');
if(s.volume)vol.push('الفوليوم: '+txt(s.volume));
var timeRaw=pick(s,['created_at','time','date']);
var timeTxt=timeRaw?String(typeof fmtDate==='function'?fmtDate(timeRaw):timeRaw):'غير محدد';
var prog=(isOpen&&isFinite(entryP)&&isFinite(target)&&isFinite(nowP)&&target>entryP&&nowP!==entryP)?Math.max(0,Math.min(100,((nowP-entryP)/(target-entryP))*100)):null;var progTxt=prog===null?'غير محدد':prog.toFixed(1)+'% (الصيغة: (الحالي - الدخول) ÷ (الهدف - الدخول) × 100)';var rows=[['التقدم نحو الهدف',progTxt],['هدف 1',tp1],['هدف 2',tp2],['الدخول',entry],['الخروج',exit],['الوقف',stop],['نوع الصفقة',mode],['الحلال',pick(s,['_halal','halal_status','halal'])],['الفوليوم',vol.join('، ')],['الوكيل',pick(s,['agent_name','agent','agent_id'])],['الوقت',timeTxt],['السعر الحالي',isFinite(num(now))?money(num(now)):now],['السوق',pick(s,['market','exchange'])],['حالة المخاطرة',s.risk_status],['حكم Muse',s.muse_verdict],['ملاحظة النقاط',s.score_note],['التقدم',s.progress_percent!==undefined&&s.progress_percent!==null?s.progress_percent+'%':''],['العنوان',s.title],['الوصف',pick(s,['summary','description','thesis','reason'])]];
var grid=rows.map(function(r){return '<div class="lux-row"><dt>'+E(r[0])+'</dt><dd>'+E(txt(r[1]))+'</dd></div>';}).join('');
grid+='<div class="lux-row wide"><dt>المصادر</dt><dd>'+E(txt(s.sources))+'</dd></div>';
var id=E(pick(s,['id'])||sym||'signal');
var h='';
h+='<article class="card signal luxwrap">';
h+='<section class="lux'+(name.length>20?' long-name':'')+'" aria-label="بطاقة '+E(official)+'">';
h+='<div class="lux-head"><div class="lux-name"><h3 dir="ltr">'+E(official)+'</h3><p class="lux-sub">صفقة اختبارية '+E(status)+'</p></div>';
h+='<button type="button" class="lux-copy" data-lux-copy="'+E(official)+'" aria-label="نسخ الاسم الرسمي"><span aria-hidden="true">⧉</span> <span class="txt">نسخ الاسم</span></button></div>';
h+='<div class="lux-mid"><span class="lux-coin'+(glyph.length===3?' len3':glyph.length>=4?' len4':'')+'" aria-hidden="true">'+E(glyph)+'</span><span class="lux-status'+statusCls+'"><span class="dot"></span>'+E(status)+'</span><div class="lux-decision"><small>القرار الآن</small><strong>'+E(decision)+'</strong></div></div>';
h+='<div class="lux-path">'+path([stopP,entryP,nowP,target])+'</div>';
h+='<div class="lux-prices"><div class="lux-price stop"><span>الوقف</span><b>'+E(money(stopP))+'</b></div><div class="lux-price entry"><span>الدخول</span><b>'+E(money(entryP))+'</b></div><div class="lux-price target"><span>الهدف</span><b>'+E(money(target))+'</b></div></div>';
function ind(label,val,color){var pctTxt=val===null?'غير محدد':'<bdi dir="ltr">'+val+'%</bdi>';var w=val===null?0:val;return '<div class="ind"><div class="ind-top"><span>'+label+'</span><b style="color:'+color+'">'+pctTxt+'</b></div><div class="ind-bar"><i style="width:'+w+'%;background:'+color+'"></i></div></div>';}var confColor=conf!==null&&conf>=70?'#27d19a':'#e5b85b';var riskColor=risk===null?'#7d93ab':(risk<=35?'#27d19a':(risk<=65?'#f0a93b':'#f06464'));var progVal=prog===null?null:Math.round(prog*10)/10;h+='<div class="lux-ind">'+ind('الثقة',conf,confColor)+ind('المخاطرة',risk,riskColor)+ind('التقدم نحو الهدف',progVal,'#56c2f6')+'</div>';h+='<div class="lux-foot"><button type="button" class="lux-details-btn" data-lux-toggle aria-expanded="false" aria-controls="det-'+id+'">⌄ اضغط للتفاصيل</button></div>';
h+='</section>';
h+='<section class="lux-details" id="det-'+id+'" hidden>';
h+='<div class="official"><input type="text" readonly dir="ltr" value="'+E(official)+'" aria-label="الاسم الرسمي القابل للنسخ"><button type="button" data-lux-copy="'+E(official)+'">نسخ الاسم</button></div>';
h+='<dl><div class="lux-cond"><dt>الشرط الحالي</dt><dd>'+E(txt(pick(s,['_cond','condition','trigger'])))+'</dd></div><div class="lux-grid">'+grid+'</div></dl>';
h+='<p class="lux-warn">اختباري فقط — بلا مال حقيقي، ولا بيع قبل موافقة عبدالله.'+(s.owner_approval?' '+E(txt(s.owner_approval)):'')+'</p>';
h+='</section></article>';
return h;
}
signalCard=function(s){try{return card(s);}catch(e){return card({coin:(s&&s.coin)||''});}};
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js?v=16').then(function(r){return r.update();}).catch(function(){});var done=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(done)return;try{if(sessionStorage.getItem('swv12'))return;sessionStorage.setItem('swv12','1');}catch(e){}done=true;location.reload();});}
if(typeof render==='function')render();
})();
