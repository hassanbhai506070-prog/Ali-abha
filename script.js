const products = [
  {id:"audio-01",name:"AeroSound Headphones",category:"audio",image:"assets/headphones.svg",price:12999,oldPrice:16999,badge:"Popular",new:true,description:"Rich, balanced sound and all-day comfort in a clean, considered design."},
  {id:"bag-01",name:"Urban Explorer Backpack",category:"bags",image:"assets/backpack.svg",price:19900,oldPrice:null,badge:"New",new:true,description:"A versatile everyday companion with thoughtful storage and a refined finish."},
  {id:"watch-01",name:"ChronoMaster Watch",category:"watches",image:"assets/watch.svg",price:11000,oldPrice:13900,badge:"Bestseller",new:false,description:"A timeless everyday watch with a polished profile and dependable movement."},
  {id:"shoe-01",name:"City Runner Sneakers",category:"shoes",image:"assets/sneaker.svg",price:14900,oldPrice:null,badge:"New",new:true,description:"Lightweight comfort and a versatile silhouette for days on the move."},
  {id:"audio-02",name:"Studio Wireless Buds",category:"audio",image:"assets/earbuds.svg",price:8990,oldPrice:10900,badge:"Sale",new:false,description:"Compact wireless listening with a secure fit and an easy everyday case."},
  {id:"bag-02",name:"Weekender Travel Bag",category:"bags",image:"assets/backpack.svg",price:22900,oldPrice:null,badge:"New",new:true,description:"A roomy overnight bag designed for quick escapes and daily carry."},
  {id:"watch-02",name:"Heritage Steel Watch",category:"watches",image:"assets/watch.svg",price:17900,oldPrice:21900,badge:"Sale",new:false,description:"A classic steel finish and understated dial for workdays and weekends."},
  {id:"clothing-01",name:"Veridian Oxford Shirt",category:"clothing",image:"assets/shirt.svg",price:7990,oldPrice:null,badge:"New",new:true,description:"A versatile wardrobe staple made for easy layering and lasting wear."},
  {id:"shoe-02",name:"Leather Court Trainers",category:"shoes",image:"assets/sneaker.svg",price:16900,oldPrice:null,badge:"Popular",new:false,description:"A clean leather court shoe with a comfortable everyday fit."},
  {id:"audio-03",name:"AeroSound Studio Max",category:"audio",image:"assets/headphones.svg",price:18900,oldPrice:22900,badge:"Sale",new:false,description:"Immersive over-ear audio with cushioned comfort for long listening."}
];

const byId=id=>products.find(product=>product.id===id);
const money=value=>`PKR ${Number(value).toLocaleString("en-PK")}`;
const grid=document.querySelector("#product-grid");
const searchInput=document.querySelector("#search-input");
const storage={
  read(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}},
  write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{showToast("Your browser could not save this change.");}}
};
let cart=storage.read("veridian-store-cart",[]);
let wishlist=new Set(storage.read("veridian-store-wishlist",[]));
let category="all";
let query="";
let sort="featured";
let showAll=false;
let selectedProduct=null;
let selectedSize="";

function visibleProducts(){
  let items=products.filter(product=>(category==="all"||(category==="sale"?product.oldPrice!==null:category==="new"?product.new:product.category===category))&&
    (!query||`${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)));
  if(sort==="price-low")items=[...items].sort((a,b)=>a.price-b.price);
  if(sort==="price-high")items=[...items].sort((a,b)=>b.price-a.price);
  if(sort==="name")items=[...items].sort((a,b)=>a.name.localeCompare(b.name));
  return items;
}

function cardMarkup(product){
  return `<article class="product-card">
    <div class="product-art">
      <span class="product-badge">${product.badge}</span>
      <button class="wish-button ${wishlist.has(product.id)?"active":""}" data-wish="${product.id}" aria-label="${wishlist.has(product.id)?"Remove from":"Add to"} wishlist">${wishlist.has(product.id)?"♥":"♡"}</button>
      <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.display='none'">
      <span class="art-mark">VERIDIAN</span>
    </div>
    <button class="product-name product-open" data-product="${product.id}">${product.name}</button>
    <p class="product-category">${product.category[0].toUpperCase()+product.category.slice(1)} · VERIDIAN</p>
    <div class="product-price-row"><span class="product-price">${money(product.price)}</span>${product.oldPrice?`<span class="old-price">${money(product.oldPrice)}</span>`:""}</div>
    <button class="add-button" data-add="${product.id}"><span class="add-plus">+</span>Add to cart</button>
  </article>`;
}

function renderProducts(){
  const items=visibleProducts();
  const shown=showAll?items:items.slice(0,6);
  grid.innerHTML=shown.map(cardMarkup).join("");
  document.querySelector("#result-count").textContent=`Showing ${shown.length} of ${items.length} ${items.length===1?"product":"products"}`;
  document.querySelector("#empty-state").hidden=items.length>0;
  document.querySelector("#load-more").hidden=items.length<=6||showAll;
  document.querySelector("#clear-filters").hidden=category==="all"&&!query;
}

function persist(){
  storage.write("veridian-store-cart",cart);
  storage.write("veridian-store-wishlist",[...wishlist]);
}

function renderCart(){
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  document.querySelector("#cart-count").textContent=count;
  document.querySelector("#drawer-cart-count").textContent=count?`(${count})`:"";
  const list=document.querySelector("#cart-items");
  const bottom=document.querySelector("#cart-bottom");
  if(!cart.length){
    list.innerHTML=`<div class="drawer-empty"><p>Your cart is waiting for something good.</p><a href="#products" data-close-drawer>Explore the collection</a></div>`;
    bottom.innerHTML="";
  }else{
    list.innerHTML=cart.map(item=>{const product=byId(item.id);if(!product)return"";return `<article class="line-item">
      <div class="line-art"><img src="${product.image}" alt="" onerror="this.style.display='none'"></div>
      <div><p class="line-name">${product.name}</p><span class="line-price">${money(product.price*item.quantity)}</span>
        <div class="quantity"><button data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div>
      </div><button class="line-remove" data-remove="${product.id}" aria-label="Remove ${product.name}">×</button>
    </article>`;}).join("");
    const remaining=Math.max(0,5000-subtotal);
    bottom.innerHTML=`<p class="shipping-message">${remaining?`Add ${money(remaining)} more for complimentary delivery.`:"Your order qualifies for complimentary delivery."}</p>
      <div class="shipping-track"><span style="width:${Math.min(100,subtotal/5000*100)}%"></span></div>
      <div class="subtotal-row"><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
      <button class="gradient-button" data-checkout>Continue to checkout</button>
      <button class="text-button" data-close-drawer>Continue shopping</button>`;
  }
  persist();
}

function renderWishlist(){
  const items=[...wishlist].map(byId).filter(Boolean);
  document.querySelector("#wishlist-count").textContent=items.length;
  const list=document.querySelector("#wishlist-items");
  list.innerHTML=items.length?items.map(product=>`<article class="line-item">
    <div class="line-art"><img src="${product.image}" alt="" onerror="this.style.display='none'"></div>
    <div><p class="line-name">${product.name}</p><span class="line-price">${money(product.price)}</span><div class="quantity"><button data-wishlist-add="${product.id}">Add to cart</button></div></div>
    <button class="line-remove" data-unwish="${product.id}" aria-label="Remove ${product.name} from wishlist">×</button>
  </article>`).join(""):`<div class="drawer-empty"><p>Your wishlist is empty.</p><a href="#products" data-close-drawer>Find something you love</a></div>`;
  persist();
}

function setCategory(next){
  category=next;
  document.querySelectorAll(".category").forEach(button=>button.classList.toggle("active",button.dataset.category===next));
  document.querySelectorAll(".tab").forEach(button=>button.classList.toggle("active",button.dataset.tab==="categories"&&next!=="all"));
  showAll=false;
  renderProducts();
}

function toast(message){
  const element=document.querySelector("#toast");
  element.textContent=message;
  element.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>element.classList.remove("show"),2400);
}

function openDrawer(id){
  closeOverlayContent();
  const drawer=document.getElementById(id);
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden","false");
  document.querySelector("#scrim").classList.add("open");
  document.body.style.overflow="hidden";
}

function closeOverlayContent(){
  document.querySelectorAll(".drawer").forEach(drawer=>{drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");});
  document.querySelector("#scrim").classList.remove("open");
  document.querySelectorAll(".modal").forEach(modal=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true");});
  document.body.style.overflow="";
}

function addToCart(id){
  const product=byId(id);
  if(!product)return;
  const found=cart.find(item=>item.id===id);
  if(found)found.quantity+=1;
  else cart.push({id,quantity:1,price:product.price});
  renderCart();
  toast(`${product.name} added to your cart`);
}

function openProduct(id){
  selectedProduct=byId(id);
  if(!selectedProduct)return;
  selectedSize="";
  const product=selectedProduct;
  document.querySelector("#product-details").innerHTML=`<div class="product-detail">
    <div class="detail-art"><img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'"></div>
    <div class="detail-copy"><p class="eyebrow">VERIDIAN · ${product.category}</p><h2 id="modal-name">${product.name}</h2><p class="detail-price">${money(product.price)} ${product.oldPrice?`<span class="old-price">${money(product.oldPrice)}</span>`:""}</p>
      <p class="detail-description">${product.description}</p>
      ${product.category==="clothing"||product.category==="shoes"?`<span class="option-label">Select size</span><div class="size-options">${["S","M","L","XL"].map(size=>`<button class="size-option" data-size="${size}">${size}</button>`).join("")}</div>`:""}
      <button class="gradient-button" data-modal-add="${product.id}">Add to cart · ${money(product.price)}</button>
      <button class="text-button" data-modal-wish="${product.id}">${wishlist.has(product.id)?"♥ Saved to wishlist":"♡ Add to wishlist"}</button>
    </div></div>`;
  const modal=document.querySelector("#product-modal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.querySelector("#scrim").classList.add("open");
  document.body.style.overflow="hidden";
}

function openCheckout(){
  if(!cart.length){toast("Your cart is empty.");return;}
  const total=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  document.querySelector("#checkout-total").textContent=money(total);
  document.querySelector("#product-modal").classList.remove("open");
  const modal=document.querySelector("#checkout-modal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.querySelector("#scrim").classList.add("open");
  document.body.style.overflow="hidden";
}

document.querySelector("#year").textContent=new Date().getFullYear();
renderProducts();renderCart();renderWishlist();

document.querySelector(".categories").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");
  if(button)setCategory(button.dataset.category);
});
document.querySelector("#product-grid").addEventListener("click",event=>{
  const add=event.target.closest("[data-add]");
  const wish=event.target.closest("[data-wish]");
  const detail=event.target.closest("[data-product]");
  if(add)addToCart(add.dataset.add);
  if(wish){wishlist.has(wish.dataset.wish)?wishlist.delete(wish.dataset.wish):wishlist.add(wish.dataset.wish);renderWishlist();renderProducts();}
  if(detail)openProduct(detail.dataset.product);
});
document.querySelector("#cart-items").addEventListener("click",event=>{
  const change=event.target.closest("[data-quantity]");
  const remove=event.target.closest("[data-remove]");
  if(change){const item=cart.find(entry=>entry.id===change.dataset.quantity);if(item){item.quantity+=Number(change.dataset.change);if(item.quantity<1)cart=cart.filter(entry=>entry!==item);renderCart();}}
  if(remove){cart=cart.filter(item=>item.id!==remove.dataset.remove);renderCart();}
});
document.querySelector("#wishlist-items").addEventListener("click",event=>{
  const remove=event.target.closest("[data-unwish]");
  const add=event.target.closest("[data-wishlist-add]");
  if(remove){wishlist.delete(remove.dataset.unwish);renderWishlist();renderProducts();}
  if(add){addToCart(add.dataset.wishlistAdd);openDrawer("cart-panel");}
});
document.addEventListener("click",event=>{
  const opener=event.target.closest("[data-open-panel]");
  const closer=event.target.closest("[data-close-drawer]");
  const checkout=event.target.closest("[data-checkout]");
  const campaign=event.target.closest("[data-collection]");
  if(opener){event.preventDefault();openDrawer(opener.dataset.openPanel);}
  if(closer){event.preventDefault();closeOverlayContent();}
  if(checkout)openCheckout();
  if(campaign){setCategory(campaign.dataset.collection);document.querySelector("#products").scrollIntoView({behavior:"smooth"});}
  if(event.target.closest(".drawer-close")||event.target.closest(".modal-close"))closeOverlayContent();
});
document.querySelector("#scrim").addEventListener("click",closeOverlayContent);
document.querySelector("#search-form").addEventListener("submit",event=>event.preventDefault());
document.querySelector("#search-input").addEventListener("input",event=>{query=event.target.value.trim().toLowerCase();renderProducts();});
document.querySelector("#sort-products").addEventListener("change",event=>{sort=event.target.value;renderProducts();});
document.querySelector("#clear-filters").addEventListener("click",()=>{query="";searchInput.value="";setCategory("all");});
document.querySelector("#reset-search").addEventListener("click",()=>{query="";searchInput.value="";setCategory("all");});
document.querySelector("#load-more").addEventListener("click",()=>{showAll=true;renderProducts();});
document.querySelector("#categories-tab").addEventListener("click",()=>{document.querySelector(".categories").scrollIntoView({behavior:"smooth",block:"center"});document.querySelector(".categories").classList.add("categories-highlight");setTimeout(()=>document.querySelector(".categories").classList.remove("categories-highlight"),1100);});
document.querySelector("#product-modal").addEventListener("click",event=>{
  const size=event.target.closest("[data-size]");
  const add=event.target.closest("[data-modal-add]");
  const wish=event.target.closest("[data-modal-wish]");
  if(size){selectedSize=size.dataset.size;document.querySelectorAll(".size-option").forEach(option=>option.classList.toggle("selected",option===size));}
  if(add){
    if((selectedProduct.category==="clothing"||selectedProduct.category==="shoes")&&!selectedSize){toast("Please select a size first.");return;}
    addToCart(add.dataset.modalAdd);
    closeOverlayContent();
    openDrawer("cart-panel");
  }
  if(wish){wishlist.has(wish.dataset.modalWish)?wishlist.delete(wish.dataset.modalWish):wishlist.add(wish.dataset.modalWish);renderWishlist();renderProducts();wish.textContent=wishlist.has(wish.dataset.modalWish)?"♥ Saved to wishlist":"♡ Add to wishlist";}
});
document.querySelector("#checkout-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(!event.currentTarget.reportValidity())return;
  const order=`VR-${Date.now().toString().slice(-7)}`;
  cart=[];
  renderCart();
  closeOverlayContent();
  event.currentTarget.reset();
  toast(`Demo order ${order} placed. Connect a backend to accept real orders.`);
});
document.querySelector("#account-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(event.currentTarget.reportValidity())toast("Sign-in preview only. Connect authentication to enable accounts.");
});
document.querySelector("#newsletter-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(event.currentTarget.reportValidity()){event.currentTarget.reset();toast("Thanks for subscribing! Connect an email service to save sign-ups.");}
});
document.querySelectorAll("[data-footer-category]").forEach(link=>link.addEventListener("click",()=>setCategory(link.dataset.footerCategory)));
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeOverlayContent();});
