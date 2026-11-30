const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const cartDialog = document.querySelector("#cart-dialog");
const bagButton = document.querySelector(".bag-button");
const cartClose = document.querySelector(".cart-close");
const cartLines = document.querySelector("#cart-lines");
const cartCount = document.querySelector("#bag-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartStatus = document.querySelector("#cart-status");
const items = new Map();
const products = new Map(
  [...document.querySelectorAll(".product-card")].map((card) => [
    card.dataset.productId,
    {
      name: card.querySelector(".product-title").textContent,
      price: Number(card.dataset.price),
    },
  ]),
);

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function announce(message) {
  cartStatus.textContent = message;
  cartStatus.classList.add("is-visible");
  window.clearTimeout(announce.timeout);
  announce.timeout = window.setTimeout(() => {
    cartStatus.classList.remove("is-visible");
  }, 2600);
}

function renderCart() {
  const count = [...items.values()].reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = [...items].reduce((sum, [id, quantity]) => sum + products.get(id).price * quantity, 0);
  cartCount.textContent = String(count);
  cartSubtotal.textContent = money.format(subtotal);
  cartLines.replaceChildren();

  if (items.size === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.append("Your demo bag is empty. Find something cheerful in the ");
    const shopLink = document.createElement("a");
    shopLink.href = "#shop";
    shopLink.textContent = "sample edit";
    shopLink.addEventListener("click", () => cartDialog.close());
    empty.append(shopLink, ".");
    cartLines.append(empty);
    return;
  }

  for (const [id, quantity] of items) {
    const product = products.get(id);
    const line = document.createElement("article");
    line.className = "cart-item";
    line.dataset.productId = id;
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = product.name;
    const unitPrice = document.createElement("p");
    unitPrice.textContent = `${money.format(product.price)} · demo price`;
    const control = document.createElement("div");
    control.className = "quantity-control";

    for (const [action, label, text] of [
      ["decrease", `Remove one ${product.name} from demo bag`, "−"],
      ["increase", `Add one ${product.name} to demo bag`, "+"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.cartAction = action;
      button.setAttribute("aria-label", label);
      button.textContent = text;
      control.append(button);
      if (action === "decrease") {
        const quantityText = document.createElement("span");
        quantityText.textContent = String(quantity);
        control.append(quantityText);
      }
    }

    const lineTotal = document.createElement("span");
    lineTotal.className = "cart-item-total";
    lineTotal.textContent = money.format(product.price * quantity);
    details.append(title, unitPrice, control);
    line.append(details, lineTotal);
    cartLines.append(line);
  }
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menuToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
    }
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    let visibleCount = 0;
    document.querySelectorAll(".product-card").forEach((card) => {
      const isVisible = category === "all" || card.dataset.category === category;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });
    document.querySelectorAll(".filter-button").forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle("is-active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelector("#results-count").textContent = `${visibleCount} sample ${visibleCount === 1 ? "item" : "items"}`;
  });
});

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const productId = button.closest(".product-card").dataset.productId;
    items.set(productId, (items.get(productId) || 0) + 1);
    renderCart();
    announce(`${products.get(productId).name} added to your demo bag. No purchase will be made.`);
  });
});

cartLines.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-cart-action]");
  if (!button) return;
  const productId = button.closest(".cart-item").dataset.productId;
  const quantity = items.get(productId) || 0;
  if (button.dataset.cartAction === "increase") {
    items.set(productId, quantity + 1);
  } else if (quantity <= 1) {
    items.delete(productId);
  } else {
    items.set(productId, quantity - 1);
  }
  renderCart();
});

bagButton.addEventListener("click", () => cartDialog.showModal());
cartClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
renderCart();
