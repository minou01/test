
let cart = {};
function loadCartFromStorage(){
  const raw = localStorage.getItem("cart");
  if(raw){
    try{ cart = JSON.parse(raw); }catch(e){ cart = {}; }
  } else cart = {};
  renderSummary();
}

function renderSummary(){
  const summaryDiv = document.getElementById("orderSummary");
  summaryDiv.innerHTML = "";
  let total = 0;
  if(Object.keys(cart).length === 0){
    summaryDiv.innerHTML = "<p>السلة فارغة.</p>";
    document.getElementById("orderTotal").innerText = "";
    return;
  }

  for(const [name, data] of Object.entries(cart)){
    const line = data.qty * data.price;
    total += line;
    summaryDiv.innerHTML += `<div style="margin-bottom:10px">
      <strong>${escapeHtml(name)}</strong><br>
      <small>المقاس: ${escapeHtml(data.size||'-')} — ${data.qty} × ${data.price} دج = ${line} دج</small>
    </div>`;
  }
  document.getElementById("orderTotal").innerText = `المجموع: ${total} دج`;
}

/* اظهار الحقل تاع العنوان اذا اختيار التوصيل */
document.getElementById("delYes").addEventListener("change", ()=> {
  document.getElementById("addressBlock").style.display = 'flex';
});
document.getElementById("delNo").addEventListener("change", ()=> {
  document.getElementById("addressBlock").style.display = 'none';
});

/* تأكيد الطلب */
document.getElementById("confirmBtn").addEventListener("click", ()=>{
  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const delivery = document.getElementById("delYes").checked;
  const address = document.getElementById("custAddress").value.trim();
  const note = document.getElementById("custNote").value.trim();
  
  if(!name || !phone){
    document.getElementById("notif").innerHTML=`<p class="notif-text">Add Number And Name</p>`;
    return;
  }
  if(delivery && !address){
    document.getElementById("notif").innerHTML=`<p class="notif-text">Add Address Please</p>`;
    return;
  }
  if(Object.keys(cart).length === 0){
    alert("السلة فارغة.");
    return;
  }

  // حساب المجموع وإعداد كائن الطلب
  let total = 0;
  const items = [];
  for(const [productName, data] of Object.entries(cart)){
    const line = data.qty * data.price;
    total += line;
    items.push({ name: productName, qty: data.qty, price: data.price, size: data.size||'' });
  }

  const order = {
    id: 'DN-' + Date.now(),
    customer: { name, phone, address: delivery ? address : null, delivery },
    note,
    items,
    total,
    date: new Date().toISOString()
  };

  // تخزين الطلب في localStorage
  const rawOrders = localStorage.getItem("orders");
  let orders = [];
  try{ orders = rawOrders ? JSON.parse(rawOrders) : []; }catch(e){ orders = []; }
  orders.push(order);
  localStorage.setItem("orders", JSON.stringify(orders));

  // ➤ إرسال الطلب مباشرة للـ Google Sheet
  sendOrderToSheet(order);

  // تفريغ السلة
  localStorage.removeItem("cart");

  // رسالة نجاح
  document.getElementById("notif").innerHTML=`<p class="notif-done">Order done Thanks</p>`;
});

/* Helpers */
function escapeHtml(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* إرسال الطلب للـ Google Sheet */
function sendOrderToSheet(order) {
  fetch("https://script.google.com/macros/s/AKfycbzFTO3HqCBmVUrRD6n4Ir3m259JJrwqmF297Z-wvTiAXcNcNH6bjHMzLxhHddckL_nZ/exec", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
          id: order.id,
          name: order.customer.name,
          phone: order.customer.phone,
          time: order.date,
          total: order.total,
          note: order.note
      })
  })
  .then(res => res.text())
  .then(res => console.log(res))
  .catch(err => console.error(err));
}

/* init */
loadCartFromStorage();
