const menu = [
 {id:1,name:"Margherita Pizza",price:249,emoji:"🍕"},
 {id:2,name:"Veg Burger",price:149,emoji:"🍔"},
 {id:3,name:"Masala Dosa",price:99,emoji:"🥞"},
 {id:4,name:"Paneer Roll",price:139,emoji:"🌯"},
 {id:5,name:"French Fries",price:89,emoji:"🍟"},
 {id:6,name:"Veg Fried Rice",price:169,emoji:"🍚"},
 {id:7,name:"Chocolate Brownie",price:109,emoji:"🍫"},
 {id:8,name:"Fresh Lime Soda",price:59,emoji:"🍹"}
];
let cart = {};
const rupees = n => "₹" + n;
function renderCart(){
 const rows = Object.values(cart);
 const count = rows.reduce((s,x)=>s+x.qty,0);
 const total = rows.reduce((s,x)=>s+x.price*x.qty,0);
 document.getElementById("cart-count").textContent=count;
 document.getElementById("cart-label").textContent=`${count} item${count===1?"":"s"}`;
 document.getElementById("cart-total").textContent=rupees(total);
 const box=document.getElementById("cart-items");
 if(!rows.length){box.innerHTML='<div class="empty-cart"><span>🧺</span><b>Your basket is waiting</b><small>Add something tasty from the menu.</small></div>';return;}
 box.innerHTML=rows.map(x=>`<div class="cart-row"><span class="mini-emoji">${x.emoji}</span><div class="item-name">${x.name}<div class="item-price">${rupees(x.price*x.qty)}</div></div><div class="qty-control"><button data-action="minus" data-id="${x.id}">−</button><b>${x.qty}</b><button data-action="plus" data-id="${x.id}">+</button></div></div>`).join("");
}
document.querySelectorAll(".add-btn").forEach(btn=>btn.addEventListener("click",()=>{
 const item=menu.find(x=>x.id===Number(btn.dataset.id));
 if(!cart[item.id])cart[item.id]={...item,qty:0};
 cart[item.id].qty++;renderCart();
 btn.textContent="✓";setTimeout(()=>btn.textContent="+",650);
}));
document.getElementById("cart-items").addEventListener("click",e=>{
 const btn=e.target.closest("button[data-action]");if(!btn)return;
 const id=Number(btn.dataset.id);if(!cart[id])return;
 cart[id].qty += btn.dataset.action==="plus"?1:-1;
 if(cart[id].qty<=0)delete cart[id];
 renderCart();
});
document.querySelectorAll(".category").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".category").forEach(b=>b.classList.remove("active"));btn.classList.add("active");
 document.querySelectorAll(".food-card").forEach(card=>card.style.display=(btn.dataset.category==="All"||card.dataset.category===btn.dataset.category)?"":"none");
}));
document.getElementById("checkout-btn").addEventListener("click",async()=>{
 const message=document.getElementById("message");message.className="message";message.textContent="";
 const name=document.getElementById("customer-name").value.trim();
 const email=document.getElementById("customer-email").value.trim();
 const address=document.getElementById("customer-address").value.trim();
 if(!Object.keys(cart).length){message.classList.add("error");message.textContent="Please add food items to your basket.";return;}
 if(!name||!email||!address){message.classList.add("error");message.textContent="Please fill in your name, email and delivery address.";return;}
 const btn=document.getElementById("checkout-btn");btn.disabled=true;btn.textContent="Placing order...";
 try{
  const response=await fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,address,cart:Object.values(cart).map(x=>({id:x.id,qty:x.qty}))})});
  const result=await response.json();
  if(!response.ok)throw new Error(result.message||"Could not place order.");
  message.textContent=`✓ ${result.message} Total: ${rupees(result.total)}. Cash on delivery.`;
  cart={};renderCart();
  document.getElementById("customer-name").value="";document.getElementById("customer-email").value="";document.getElementById("customer-address").value="";
 }catch(err){message.classList.add("error");message.textContent=err.message;}
 finally{btn.disabled=false;btn.innerHTML='Place my order <span>→</span>';}
});
renderCart();
