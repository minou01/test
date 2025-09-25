const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTL3RELxHuyVkGrrt04LjKmwpgL8XcaxC-DraNv7_FL5BEHn4qZK4lIWkeDl5VeCNtIjo8GYuvDlZQL/pub?output=csv"; 


let cartItems = {};

async function loadProducts(){
    const res = await fetch(SHEET_URL);
    const text = await res.text();
    const rows = text.split("\n").map(r=>r.split(","));
    const container = document.getElementById("products");
    container.innerHTML="";

    rows.slice(1).forEach(r=>{
        const [name, price, image, taille] = r;
        if(name && price){
            container.innerHTML += `
              <div class="product">
                <img src="${image}" alt="${name}" width="100">
                <h3>${name}</h3>
                <p>Price : ${price} دج</p>
                <p>Size : ${taille}</p>
                <button onclick="AddItem('${name}', ${price})">أطلب 🛒</button>
              </div>
            `;
        }
    });
}



function AddItem(productName, productPrice){
    
    if(cartItems[productName]){
        cartItems[productName].qty += 1;
         
    } else {
        cartItems[productName] ={qty:1,price:productPrice} ;
    }
    
    saveCart();
    renderCart();
}


function renderCart(){
    const cartDiv = document.getElementById("cart");
    cartDiv.innerHTML = "";
    
    let total = 0;
    let hasItems = false;

    for(const [name, data] of Object.entries(cartItems)){
       hasItems = true;
        const lineTotal = data.qty * data.price;
        total += lineTotal;
       
        cartDiv.innerHTML += 
        `<p>${name} × ${data.qty} = ${lineTotal} DA 
        <button onclick="removeItem('${name}')">❌</button></p>`;
    }
   
    document.getElementById("total").innerHTML= `Total is : ${total} DA`;
 
    const checkoutBtn = document.getElementById("checkoutBtn");
    checkoutBtn.style.display = hasItems? "block":"none";

}




function removeItem(productName){
    delete cartItems[productName];
    
    saveCart();
    renderCart();
}


function saveCart(){
     localStorage.setItem("cart",JSON.stringify(cartItems));    
}



function loadCart(){
    const savedCart = localStorage.getItem("cart");
    if (savedCart){
        cartItems = JSON.parse(savedCart);
        renderCart();
    }
}





function displayOrders() {
    const ordersDiv = document.getElementById("orders");
    ordersDiv.innerHTML = ""; 

    const rawOrders = localStorage.getItem("orders");
    let orders = [];
    try { orders = rawOrders ? JSON.parse(rawOrders) : []; } catch(e){ orders = []; }

    if (orders.length === 0) {
        ordersDiv.innerHTML = "<p>لا توجد طلبات</p>";
        return;
    }

    orders.forEach(order => {
        const orderDate = new Date(order.date);
        const formattedTime = orderDate.toLocaleTimeString("us-en");
        order.customer.condition="Pending";
        ordersDiv.innerHTML += `
            <div class="order-item">
                <p><strong>N°:</strong> ${order.id}</p>
                <p><strong>Name:</strong> ${order.customer.name}</p>
                <p><strong>Number:</strong> ${order.customer.phone}</p>
                <p><strong></strong> ${formattedTime}</p>
                <p><strong>Reponse:</strong> ${order.customer.condition}</p>
            </div>
        `;
    });
}



function deleteO(){
    localStorage.removeItem("orders");
    
    displayOrders();
}







loadCart();
loadProducts();
displayOrders();


