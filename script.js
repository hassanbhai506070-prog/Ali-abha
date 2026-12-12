const catalog = [
  ["AeroSound Headphones","accessories","","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85",12999,"Popular"],
  ["Urban Explorer Backpack","accessories","","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",19900,"New"],
  ["ChronoMaster Watch","watches","accessories","https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",11000,"Premium"],
  ["Oxford Cotton Shirt","shirts","clothing","https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85",4990,"New"],
  ["Classic Linen Shirt","shirts","clothing","https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=85",5490,"Best seller"],
  ["Premium Polo","clothing","","https://images.unsplash.com/photo-1625910513413-5fc8eea4b5e4?auto=format&fit=crop&w=800&q=85",3990,"Sale"],
  ["Leather Court Sneaker","accessories","","https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",8990,"New"],
  ["Minimal Luxury Watch","watches","accessories","https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85",14990,"Premium"],
  ["Tailored Navy Blazer","clothing","","https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=85",17990,"New"],
  ["Leather Derby Shoes","accessories","","https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=85",11990,"Premium"],
  ["Classic Steel Watch","watches","accessories","https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85",12490,"New"],
  ["Heavyweight Crew Tee","clothing","","https://images.unsplash.com/photo-1583743814966-8936f37f4678?auto=format&fit=crop&w=800&q=85",3490,"Sale"]
];

const products = catalog.map((item,index)=>({
  id:index+1,name:item[0],category:[item[1],item[2]].filter(Boolean).join(","),image:item[3],price:item[4],tag:item[5]
}));
const grid=document.querySelector("#products");
const cart=document.querySelector("#cart");
const overlay=document.querySelector("#overlay");
const money=value=>`PKR ${value.toLocaleString("en-PK")}`;
let bag=JSON.parse(localStorage.getItem("veridian-bag")||"[]");
let wishlist=new Set(JSON.parse(localStorage.getItem("veridian-wishlist")||"[]"));
let activeCategory="all";

function render(items){
  document.querySelector("#result-count").textContent=`${items.length} ${items.length===1?"product":"products"}`;
  grid.innerHTML=items.length?items.map(product=>`
    <article class="product">
      <div class="product-image">
        <span class="tag">${product.tag}</span>
        <button class="wishlist ${wishlist.has(product.id)?"active":""}" data-wishlist="${product.id}" aria-label="Toggle wishlist">${wishlist.has(product.id)?"♥":"♡"}</button>
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <button class="quick-add" data-id="${product.id}">Quick add</button>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>VERIDIAN collection</p></div>
        <span class="price">${money(product.price)}</span>
      </div>
    </article>`).join(""):`<p>No products match this search.</p>`;
}
function persist(){
  localStorage.setItem("veridian-bag",JSON.stringify(bag));
  localStorage.setItem("veridian-wishlist",JSON.stringify([...wishlist]));
  document.querySelector("#wishlist-count").textContent=wishlist.size;
}
function openPanel(panel){
  closePanels();
  panel.classList.add("open");
  overlay.classList.add("open");
  panel.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closePanels(){
  document.querySelectorAll(".side-panel").forEach(panel=>{panel.classList.remove("open");panel.setAttribute("aria-hidden","true");});
  overlay.classList.remove("open");
  document.body.style.overflow="";
}
function updateCart(){
  document.querySelector("#bag-count").textContent=bag.length;
  const host=document.querySelector("#cart-items");
  host.innerHTML=bag.length?bag.map(product=>`
    <div class="cart-item">
      <img src="${product.image}" alt="${product.name}">
      <div><strong>${product.name}</strong><span>${money(product.price)}</span></div>
      <button data-remove="${product.id}" aria-label="Remove ${product.name}">&times;</button>
    </div>`).join(""):`<p class="panel-empty">Your bag is empty.</p>`;
  document.querySelector("#subtotal").textContent=money(bag.reduce((total,product)=>total+product.price,0));
  persist();
}
function updateWishlist(){
  const host=document.querySelector("#wishlist-items");
  const items=products.filter(product=>wishlist.has(product.id));
  host.innerHTML=items.length?items.map(product=>`
    <div class="cart-item">
      <img src="${product.image}" alt="${product.name}">
      <div><strong>${product.name}</strong><span>${money(product.price)}</span></div>
      <button data-wishlist-remove="${product.id}" aria-label="Remove ${product.name}">&times;</button>
    </div>`).join(""):`<p class="panel-empty">Your wishlist is empty.</p>`;
  persist();
}
function applyCategory(category){
  activeCategory=category;
  document.querySelectorAll(".filter").forEach(button=>button.classList.toggle("active",button.dataset.category===category));
  const items=category==="all"?products:
    category==="sale"?products.filter(product=>product.tag==="Sale"):
    products.filter(product=>product.category.includes(category));
  render(items);
}
function showToast(message){
  const toast=document.querySelector("#toast");
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.classList.remove("show"),2200);
}

render(products); updateCart(); updateWishlist();
document.querySelector("#year").textContent=new Date().getFullYear();
grid.addEventListener("click",event=>{
  const add=event.target.closest(".quick-add");
  const wish=event.target.closest(".wishlist");
  if(add){
    const product=products.find(item=>item.id===Number(add.dataset.id));
    bag=bag.filter(item=>item.id!==product.id); bag.push(product);
    updateCart(); openPanel(cart);
  }
  if(wish){
    const id=Number(wish.dataset.wishlist);
    wishlist.has(id)?wishlist.delete(id):wishlist.add(id);
    persist(); updateWishlist();
    applyCategory(activeCategory);
  }
});
document.querySelector("#cart-items").addEventListener("click",event=>{
  if(event.target.dataset.remove){bag=bag.filter(product=>product.id!==Number(event.target.dataset.remove));updateCart();}
});
document.querySelector("#wishlist-items").addEventListener("click",event=>{
  if(event.target.dataset.wishlistRemove){wishlist.delete(Number(event.target.dataset.wishlistRemove));updateWishlist();applyCategory(activeCategory);}
});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>applyCategory(button.dataset.category)));
document.querySelectorAll("[data-category-link]").forEach(link=>link.addEventListener("click",()=>applyCategory(link.dataset.categoryLink)));
document.querySelector("#cart-open").addEventListener("click",()=>openPanel(cart));
document.querySelector("#cart-close").addEventListener("click",closePanels);
document.querySelector("#account-open").addEventListener("click",()=>openPanel(document.querySelector("#account-panel")));
document.querySelector("#account-close").addEventListener("click",closePanels);
document.querySelector("#wishlist-open").addEventListener("click",()=>openPanel(document.querySelector("#wishlist-panel")));
document.querySelector("#wishlist-close").addEventListener("click",closePanels);
overlay.addEventListener("click",closePanels);
document.querySelector("#checkout").addEventListener("click",()=>showToast(bag.length?"Checkout is ready to connect to a secure payment provider.":"Your bag is empty."));
document.querySelector("#account-form").addEventListener("submit",event=>{event.preventDefault();showToast("Account sign-in is ready for authentication.");});
document.querySelector("#view-toggle").addEventListener("click",()=>{
  const compact=grid.classList.toggle("compact");
  document.querySelector("#view-toggle").textContent=compact?"Comfort view":"Grid view";
});

const menuToggle=document.querySelector("#menu-toggle");
const nav=document.querySelector("#main-nav");
menuToggle.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
});
nav.addEventListener("click",()=>{nav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");});

const searchPanel=document.querySelector("#search-panel");
const searchInput=document.querySelector("#search-input");
function closeSearch(){searchPanel.classList.remove("open");document.querySelector("#search-toggle").setAttribute("aria-expanded","false");}
document.querySelector("#search-toggle").addEventListener("click",()=>{
  const open=searchPanel.classList.toggle("open");
  document.querySelector("#search-toggle").setAttribute("aria-expanded",String(open));
  if(open)searchInput.focus();
});
document.querySelector("#search-close").addEventListener("click",closeSearch);
document.querySelector("#search-form").addEventListener("submit",event=>event.preventDefault());
searchInput.addEventListener("input",event=>{
  const term=event.target.value.trim().toLowerCase();
  activeCategory="all";
  document.querySelectorAll(".filter").forEach(button=>button.classList.remove("active"));
  render(term?products.filter(product=>`${product.name} ${product.category}`.toLowerCase().includes(term)):products);
});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){closePanels();closeSearch();}});
