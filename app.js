const KEY="ghorer-hisab-items";
let items=JSON.parse(localStorage.getItem(KEY)||"[]");
let expr="";

function money(n){return "৳"+Number(n||0).toLocaleString("bn-BD",{maximumFractionDigits:2});}
function save(){localStorage.setItem(KEY,JSON.stringify(items)); render();}
function total(){return items.reduce((s,x)=>s+(+x.qty||0)*(+x.price||0),0);}
function today(){return new Date().toISOString().slice(0,10);}

function render(){
  document.getElementById("app").innerHTML=`
  <div class="max-w-5xl mx-auto p-4 md:p-8">
    <header class="mb-6">
      <h1 class="text-3xl font-bold">🏠 ঘরের হিসাব</h1>
      <p class="text-slate-500 mt-1">ঘরের জিনিসপত্রের দাম ও খরচ সহজে হিসাব রাখুন</p>
    </header>

    <section class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      <div class="bg-white rounded-2xl p-4 shadow-sm"><div class="text-sm text-slate-500">মোট খরচ</div><div class="text-2xl font-bold">${money(total())}</div></div>
      <div class="bg-white rounded-2xl p-4 shadow-sm"><div class="text-sm text-slate-500">পণ্য</div><div class="text-2xl font-bold">${items.length}</div></div>
      <div class="bg-white rounded-2xl p-4 shadow-sm"><div class="text-sm text-slate-500">আজকের খরচ</div><div class="text-2xl font-bold">${money(items.filter(x=>x.date===today()).reduce((s,x)=>s+x.qty*x.price,0))}</div></div>
      <button onclick="clearAll()" class="bg-red-50 text-red-700 rounded-2xl p-4 font-semibold">🗑️ সব মুছুন</button>
    </section>

    <div class="grid lg:grid-cols-3 gap-6">
      <section class="lg:col-span-2 bg-white rounded-2xl shadow-sm p-5">
        <h2 class="text-xl font-bold mb-4">➕ নতুন হিসাব</h2>
        <form onsubmit="addItem(event)" class="grid md:grid-cols-2 gap-3">
          <input id="name" required placeholder="পণ্যের নাম (যেমন: চাল)" class="border rounded-xl p-3">
          <input id="date" type="date" value="${today()}" class="border rounded-xl p-3">
          <input id="qty" required type="number" min="0" step="any" placeholder="পরিমাণ" class="border rounded-xl p-3">
          <input id="unit" placeholder="একক (কেজি/টি/লিটার)" class="border rounded-xl p-3">
          <input id="price" required type="number" min="0" step="any" placeholder="প্রতি এককের দাম" class="border rounded-xl p-3">
          <button class="bg-slate-900 text-white rounded-xl p-3 font-semibold">হিসাব যোগ করুন</button>
        </form>

        <div class="mt-6 flex gap-2">
          <input id="search" oninput="renderList()" placeholder="🔎 পণ্য খুঁজুন..." class="border rounded-xl p-3 flex-1">
        </div>
        <div id="list" class="mt-4"></div>
      </section>

      <section class="bg-white rounded-2xl shadow-sm p-5 h-fit">
        <h2 class="text-xl font-bold mb-4">🧮 Calculator</h2>
        <input id="display" value="${expr}" readonly class="w-full bg-slate-100 rounded-xl p-4 text-right text-2xl mb-3">
        <div class="grid grid-cols-4 gap-2">
          ${["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","%","+","C","⌫","(",")"].map(x=>`<button onclick="calc('${x}')" class="p-4 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold">${x}</button>`).join("")}
          <button onclick="calculate()" class="col-span-4 p-4 rounded-xl bg-emerald-600 text-white font-bold">=</button>
        </div>
        <p class="text-xs text-slate-400 mt-3">উদাহরণ: 250 × 3 + 100</p>
      </section>
    </div>
  </div>`;
  renderList();
}

function addItem(e){
  e.preventDefault();
  const qty=+document.getElementById("qty").value, price=+document.getElementById("price").value;
  items.unshift({
    id:Date.now(), name:document.getElementById("name").value.trim(),
    date:document.getElementById("date").value, qty,
    unit:document.getElementById("unit").value.trim(), price
  });
  save(); e.target.reset(); document.getElementById("date").value=today();
}
function renderList(){
  const q=(document.getElementById("search")?.value||"").toLowerCase();
  const rows=items.filter(x=>x.name.toLowerCase().includes(q));
  document.getElementById("list").innerHTML=rows.length?rows.map(x=>`
    <div class="border-b py-4 flex items-center justify-between gap-3">
      <div><div class="font-semibold">${esc(x.name)}</div><div class="text-sm text-slate-500">${x.date} • ${x.qty} ${esc(x.unit||"")} × ${money(x.price)}</div></div>
      <div class="text-right"><div class="font-bold">${money(x.qty*x.price)}</div><button onclick="removeItem(${x.id})" class="text-red-500 text-sm">মুছুন</button></div>
    </div>`).join(""):"<p class='text-slate-400 py-6 text-center'>কোনো হিসাব নেই</p>";
}
function removeItem(id){items=items.filter(x=>x.id!==id);save();}
function clearAll(){if(confirm("সব হিসাব মুছে ফেলবেন?")){items=[];save();}}
function esc(s){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}

function calc(x){
  if(x==="C") expr="";
  else if(x==="⌫") expr=expr.slice(0,-1);
  else expr += x==="÷"?"/":x==="×"?"*":x==="−"?"-":x;
  document.getElementById("display").value=expr;
}
function calculate(){
  try{
    let s=expr.replace(/%/g,"/100");
    if(!/^[0-9+\-*/().\s]+$/.test(s)) throw Error();
    expr=String(Function('"use strict";return ('+s+')')());
  }catch{expr="ভুল হিসাব";}
  document.getElementById("display").value=expr;
}
render();