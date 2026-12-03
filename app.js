const STORAGE_KEYS = {
  PRODUCTS: "veyora_products_v1",
  CART: "veyora_cart_v1",
  USER: "veyora_user_v1"
};

const defaultProducts = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    price: 120.0,
    category: "Electronics",
    location: "Accra, Ghana",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Smart Fitness Watch Pro",
    price: 85.0,
    category: "Electronics",
    location: "London, UK",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Classic Leather Travel Bag",
    price: 95.0,
    category: "Fashion & Apparel",
    location: "Kumasi, Ghana",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "LED Projector Headlight Kit",
    price: 145.0,
    category: "Vehicles & Parts",
    location: "Tema, Ghana",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Minimalist Ceramic Table Lamp",
    price: 60.0,
    category: "Home & Living",
    location: "Manchester, UK",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Running Performance Sneakers",
    price: 110.0,
    category: "Fashion & Apparel",
    location: "Accra, Ghana",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
  }
];

let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || defaultProducts;
let cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || null;

let activeCategory = null;
let searchQuery = "";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryCards = document.querySelectorAll(".category-card");
const resetFilterBtn = document.getElementById("resetFilterBtn");

const globalOverlay = document.getElementById("globalOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const openCartNav = document.getElementById("openCartNav");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsContainer = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const checkoutBtn = document.getElementById("checkoutBtn");

const sellerModal = document.getElementById("sellerModal");
const openSellerNav = document.getElementById("openSellerNav");
const openSellerHero = document.getElementById("openSellerHero");
const sellerForm = document.getElementById("sellerForm");

const loginModal = document.getElementById("loginModal");
const openLoginNav = document.getElementById("openLoginNav");
const loginForm = document.getElementById("loginForm");
const loginModalTitle = document.getElementById("loginModalTitle");
const userNameInput = document.getElementById("userNameInput");
const userEmailInput = document.getElementById("userEmailInput");
const logoutBtn = document.getElementById("logoutBtn");

function saveState() {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  if (currentUser) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  } else {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
}

function closeAllOverlays() {
  cartDrawer.classList.remove("open");
  sellerModal.classList.remove("open");
  loginModal.classList.remove("open");
  globalOverlay.classList.remove("open");
}

function openCart() {
  closeAllOverlays();
  cartDrawer.classList.add("open");
  globalOverlay.classList.add("open");
}

function openModal(modalEl) {
  closeAllOverlays();
  modalEl.classList.add("open");
  globalOverlay.classList.add("open");
}

function renderProducts() {
  const filtered = products.filter((item) => {
    const matchesCategory = !activeCategory || item.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.location && item.location.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  resetFilterBtn.hidden = !activeCategory;

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p>No products match your search or category filter.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (item) => `
      <div class="product-card">
        <div>
          <img
            src="${item.image}"
            alt="${item.name}"
            onerror="this.src='https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=600&q=80'"
          />
          <div class="product-meta">
            <span>${item.category}</span>
            <span>${item.location || "Global"}</span>
          </div>
          <h4>${item.name}</h4>
          <p class="price">$${Number(item.price).toFixed(2)}</p>
        </div>
        <button type="button" class="add-to-cart" data-id="${item.id}">Add to Cart</button>
      </div>
    `
    )
    .join("");
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  openCartNav.textContent = `Cart (${totalCount})`;
  cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p>Your cart is currently empty.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div>$${(item.price * item.qty).toFixed(2)}</div>
        </div>
        <div class="cart-qty-controls">
          <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function updateUserUI() {
  if (currentUser) {
    openLoginNav.textContent = `Hi, ${currentUser.name.split(" ")[0]}`;
    loginModalTitle.textContent = "Your VEYORA Account";
    userNameInput.value = currentUser.name;
    userEmailInput.value = currentUser.email;
    logoutBtn.hidden = false;
  } else {
    openLoginNav.textContent = "Login";
    loginModalTitle.textContent = "Sign In to VEYORA";
    loginForm.reset();
    logoutBtn.hidden = true;
  }
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveState();
  updateCartUI();
}

// Event Listeners
productGrid.addEventListener("click", (e) => {
  if (!e.target.classList.contains("add-to-cart")) return;
  const id = Number(e.target.dataset.id);
  addToCart(id);
  e.target.textContent = "Added!";
  setTimeout(() => {
    e.target.textContent = "Add to Cart";
  }, 800);
});

cartItemsContainer.addEventListener("click", (e) => {
  if (!e.target.classList.contains("qty-btn")) return;
  const id = Number(e.target.dataset.id);
  const action = e.target.dataset.action;
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  if (action === "inc") item.qty += 1;
  if (action === "dec") item.qty -= 1;

  cart = cart.filter((entry) => entry.qty > 0);
  saveState();
  updateCartUI();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const selected = card.dataset.category;
    if (activeCategory === selected) {
      activeCategory = null;
      card.classList.remove("selected-category");
    } else {
      activeCategory = selected;
      categoryCards.forEach((c) => c.classList.remove("selected-category"));
      card.classList.add("selected-category");
    }
    renderProducts();
  });
});

resetFilterBtn.addEventListener("click", () => {
  activeCategory = null;
  categoryCards.forEach((c) => c.classList.remove("selected-category"));
  renderProducts();
});

openCartNav.addEventListener("click", (e) => {
  e.preventDefault();
  openCart();
});

closeCartBtn.addEventListener("click", closeAllOverlays);
globalOverlay.addEventListener("click", closeAllOverlays);

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", closeAllOverlays);
});

openSellerNav.addEventListener("click", (e) => {
  e.preventDefault();
  openModal(sellerModal);
});

openSellerHero.addEventListener("click", () => openModal(sellerModal));

sellerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("sellerTitle").value.trim();
  const price = parseFloat(document.getElementById("sellerPrice").value);
  const category = document.getElementById("sellerCategory").value;
  const location = document.getElementById("sellerLocation").value.trim();
  const imageInput = document.getElementById("sellerImage").value.trim();

  const newProduct = {
    id: Date.now(),
    name: title,
    price: price,
    category: category,
    location: location,
    image:
      imageInput ||
      "https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=600&q=80"
  };

  products.unshift(newProduct);
  saveState();
  renderProducts();
  sellerForm.reset();
  closeAllOverlays();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

openLoginNav.addEventListener("click", (e) => {
  e.preventDefault();
  openModal(loginModal);
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentUser = {
    name: userNameInput.value.trim(),
    email: userEmailInput.value.trim()
  };
  saveState();
  updateUserUI();
  closeAllOverlays();
});

logoutBtn.addEventListener("click", () => {
  currentUser = null;
  saveState();
  updateUserUI();
  closeAllOverlays();
});

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;
  const buyerName = currentUser ? currentUser.name : "Valued Customer";
  alert(`Order confirmed for ${buyerName}! Thank you for shopping on VEYORA.`);
  cart = [];
  saveState();
  updateCartUI();
  closeAllOverlays();
});

// Initialize App
renderProducts();
updateCartUI();
updateUserUI();