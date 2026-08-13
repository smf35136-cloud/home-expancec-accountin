const KEY="ghorer-hisab-items";let items=JSON.parse(localStorage.getItem(KEY)||"[]"),expr="";
const bn=n=>Number(n||0).toLocaleString("bn-BD",{maximumFractionDigits:2});
const money=n=>"৳"+bn(n); const today=()=>new Date().toISOString().slice(0,10);
function save(){localStorage.setItem(KEY,JSON.stringify(items));render()}
function render(){document.getElementById("date").value=today();document.getElementById("total").textContent=money(items.reduce((s,x)=>s+x.qty*x.price,0));document.getElementById("count").textContent=bn(items.length);document.getElementById("todayTotal").textContent=money(items.filter(x=>x.date===today()).reduce((s,x)=>s+x.qty*x.price,0));renderList()}
function renderList(){let q=(document.getElementById("search").value||"").toLowerCase(),rows=items.filter(x=>x.name.toLowerCase().includes(q));document.getElementById("list").innerHTML=rows.length?rows.map(x=>`<div class="row"><div><div class="name">${esc(x.name)}</div><div class="small">${x.date} • ${x.qty} ${esc(x.unit||"")} × ${money(x.price)}</div></div><div><div class="amount">${money(x.qty*x.price)}</div><button class="delete" onclick="removeItem(${x.id})">মুছুন</button></div></div>`).join(""):"<div class='muted' style='padding:22px 0;text-align:center'>কোনো হিসাব নেই</div>"}
document.getElementById("form").addEventListener("submit",e=>{e.preventDefault();let qty=+qtyEl.value,price=+priceEl.value;items.unshift({id:Date.now(),name:nameEl.value.trim(),date:dateEl.value||today(),qty,unit:unitEl.value.trim(),price});e.target.reset();save()});
const nameEl=document.getElementById("name"),dateEl=document.getElementById("date"),qtyEl=document.getElementById("qty"),unitEl=document.getElementById("unit"),priceEl=document.getElementById("price");
function removeItem(id){items=items.filter(x=>x.id!==id);save()} function clearAll(){if(confirm("সব হিসাব মুছে ফেলবেন?")){items=[];save()}}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function calc(x){if(x==="C")expr="";else if(x==="⌫")expr=expr.slice(0,-1);else expr+=x==="÷"?"/":x==="×"?"*":x==="−"?"-":x;document.getElementById("display").value=expr}
function calculate(){try{let s=expr.replace(/%/g,"/100");if(!/^[0-9+\-*/().\s]+$/.test(s))throw Error();expr=String(Function('"use strict";return ('+s+')')())}catch{expr="ভুল হিসাব"}document.getElementById("display").value=expr}
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js"));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window._install=e;document.getElementById("install").style.display="block"});
render();