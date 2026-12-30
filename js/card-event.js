/* card-event.js — Sự kiện có hạn (vd Tất niên): thẻ ở đầu tab Hôm nay, bấm mở trang riêng; qua ngày kết thúc thì tự ẩn. Nội dung nằm trong DATA.events (dữ liệu), mã này không chứa tên người. */
function eventDay(s){var p=String(s).split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function eventToday(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function activeEvents(){var t=eventToday();return((DATA&&DATA.events)||[]).filter(function(e){return e&&e.from&&e.to&&t>=eventDay(e.show_from||e.from)&&t<=eventDay(e.to)})}
function eventCountdown(e){var a=Math.round((eventDay(e.from)-eventToday())/864e5);return a>1?"Còn "+a+" ngày":(a===1?"Ngày mai":"Đang diễn ra")}
function eventRange(e){var a=eventDay(e.from),b=eventDay(e.to);return a.getDate()+"/"+(a.getMonth()+1)+" – "+b.getDate()+"/"+(b.getMonth()+1)}
function eventBannerHtml(e){
  return'<button type="button" class="evb" data-ev="'+escapeHtml(e.id)+'"><span class="evb-l" aria-hidden="true">🏮</span><span class="evb-m"><b>'+escapeHtml(e.title)+'</b><em class="mono">'+escapeHtml(eventRange(e))+(e.place?" · "+escapeHtml(e.place):"")+'</em></span><span class="evb-r mono">'+escapeHtml(eventCountdown(e))+' ›</span></button>'}
function eventPageHtml(e){
  var t=eventToday(),L=function(a){return(a||[]).map(function(x){return"<li>"+escapeHtml(x)+"</li>"}).join("")};
  var days=(e.days||[]).map(function(d){var dt=eventDay(d.date),now=+dt===+t;
    return'<div class="evd'+(now?' now':'')+'"><div class="evd-n"><b>'+dt.getDate()+'</b><span class="mono">THÁNG '+(dt.getMonth()+1)+(now?' · HÔM NAY':'')+'</span></div><h3>'+escapeHtml(d.t)+'</h3><ul>'+L(d.items)+'</ul></div>'}).join("");
  var boxes=(e.boxes||[]).map(function(b){return'<div class="evx"><h3>'+escapeHtml(b.t)+'</h3><ul>'+L(b.lines)+'</ul>'+(b.note?'<p>'+escapeHtml(b.note)+'</p>':'')+'</div>'}).join("");
  var w=e.warm,warm=w?'<div class="evx evw"><h3>'+escapeHtml(w.t)+'</h3>'+(w["for"]?'<strong>'+escapeHtml(w["for"])+'</strong>':'')+(w.text?'<p>'+escapeHtml(w.text)+'</p>':'')+(w.status?'<em>'+escapeHtml(w.status)+'</em>':'')+(w.p!=null?'<div class="evp" role="progressbar" aria-valuenow="'+(+w.p||0)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.max(0,Math.min(100,+w.p||0))+'%"></i><span class="mono">'+(w.pl?escapeHtml(w.pl):(+w.p||0)+'%')+'</span></div>':'')+'</div>':"";
  return'<div class="ev-in"><button type="button" class="ev-x" id="evx" aria-label="Đóng">✕</button>'
    +'<header class="evh"><span class="evh-d" aria-hidden="true"><i>🏮</i><i>🌸</i><i>🏮</i></span>'+(e.kicker?'<div class="evh-k mono">'+escapeHtml(e.kicker)+' · '+escapeHtml(eventCountdown(e))+'</div>':'')
    +'<h1>'+escapeHtml(e.title)+'</h1><div class="evh-s">'+escapeHtml(eventRange(e))+(e.place?" · "+escapeHtml(e.place):"")+(e.tagline?" · "+escapeHtml(e.tagline):"")+'</div></header>'
    +'<div class="evg">'+days+'</div><div class="evg evg2">'+boxes+warm+'</div>'+(e.foot?'<footer class="evf">'+escapeHtml(e.foot)+'</footer>':'')+'</div>'}
function closeEventPage(){if(document.body.classList.contains("guest1"))return;var o=document.getElementById("ev");if(o)o.remove();document.body.style.overflow="";try{if(location.hash==="#ev")history.replaceState(null,"",location.pathname+location.search)}catch(x){}}
function openEventPage(id){
  var e=activeEvents().filter(function(x){return x.id===id})[0];if(!e)return;closeEventPage();
  var o=document.createElement("div");o.id="ev";o.className="ev";o.innerHTML=eventPageHtml(e);document.body.appendChild(o);document.body.style.overflow="hidden";
  document.getElementById("evx").onclick=closeEventPage;o.scrollTop=0;
  try{history.replaceState(null,"",location.pathname+location.search+"#ev")}catch(x){}}
function drawEventBanner(){
  var old=document.getElementById("evbw");if(old)old.remove();
  var L=activeEvents(),h=document.getElementById("home");if(!L.length||!h)return;
  var w=document.createElement("div");w.id="evbw";w.innerHTML=L.map(eventBannerHtml).join("");h.insertBefore(w,h.firstChild)}
document.addEventListener("click",function(x){var b=x.target.closest&&x.target.closest(".evb");if(b)openEventPage(b.dataset.ev)});
document.addEventListener("keydown",function(x){if(x.key==="Escape")closeEventPage()});
(function(){var rt=renderTodayTab;renderTodayTab=function(){rt.apply(this,arguments);drawEventBanner()}})();   // vẽ lại thẻ mỗi khi tab Hôm nay dựng lại
function openEventFromHash(){if(location.hash==="#ev"){var L=activeEvents();if(L.length)openEventPage(L[0].id)}}
/* Mã khách (bạn bè): web chỉ hiện sự kiện. 1 sự kiện → mở thẳng; nhiều → danh sách thẻ; không có → báo chưa có. */
function renderGuestPage(){
  document.body.classList.add("guest");var L=activeEvents(),b=document.body;
  if(!L.length){b.insertAdjacentHTML("beforeend",'<div class="evg0"><i aria-hidden="true">🏮</i><b>Chưa có sự kiện nào</b><span>Khi có sự kiện mới, trang này sẽ tự hiện.</span></div>');return}
  if(L.length===1){b.classList.add("guest1");openEventPage(L[0].id);return}
  b.insertAdjacentHTML("beforeend",'<div id="evbw" class="evl">'+L.map(eventBannerHtml).join("")+'</div>')}
