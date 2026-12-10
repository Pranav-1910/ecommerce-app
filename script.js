// ============================================
// NEXA GOODS - E-COMMERCE APPLICATION
// Pure vanilla JavaScript
// ============================================

// 1. PRODUCT DATABASE
// Add, edit, or remove products in this array.
// To use real images, replace the emoji field with an image URL
// and update the product image rendering function below.

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Audio",
        price: 2499,
        rating: 4.8,
        emoji: "🎧",
        badge: "BESTSELLER",
        description: "Premium wireless headphones with immersive sound, comfortable ear cushions and long battery life."
    },
    {
        id: 2,
        name: "Bluetooth Speaker",
        category: "Audio",
        price: 1799,
        rating: 4.6,
        emoji: "🔊",
        badge: "POPULAR",
        description: "Portable Bluetooth speaker with rich bass, clear audio and a compact modern design."
    },
    {
        id: 3,
        name: "Smart Watch",
        category: "Accessories",
        price: 3299,
        rating: 4.7,
        emoji: "⌚",
        badge: "TRENDING",
        description: "A stylish smartwatch with activity tracking, notifications and a bright digital display."
    },
    {
        id: 4,
        name: "Wireless Mouse",
        category: "Accessories",
        price: 899,
        rating: 4.5,
        emoji: "🖱️",
        badge: "",
        description: "Ergonomic wireless mouse with precise tracking and a comfortable everyday design."
    },
    {
        id: 5,
        name: "Fast Charging Adapter",
        category: "Charging",
        price: 699,
        rating: 4.4,
        emoji: "🔌",
        badge: "VALUE PICK",
        description: "Compact fast charging adapter designed for convenient everyday device charging."
    },
    {
        id: 6,
        name: "Power Bank 20000mAh",
        category: "Charging",
        price: 1499,
        rating: 4.7,
        emoji: "🔋",
        badge: "",
        description: "High-capacity portable power bank to keep your devices charged while travelling."
    },
    {
        id: 7,
        name: "Mechanical Keyboard",
        category: "Workspace",
        price: 2899,
        rating: 4.9,
        emoji: "⌨️",
        badge: "TOP RATED",
        description: "Responsive mechanical keyboard with tactile keys and a clean professional appearance."
    },
    {
        id: 8,
        name: "Laptop Stand",
        category: "Workspace",
        price: 1199,
        rating: 4.6,
        emoji: "💻",
        badge: "",
        description: "Minimal aluminium laptop stand designed for a more comfortable working position."
    }
];

// 2. APPLICATION SETTINGS

const TAX_RATE = 0.05;
const SHIPPING_FEE = 99;
const FREE_SHIPPING_LIMIT = 2000;
const STORAGE_KEY = "nexaGoodsCart";

// Currency formatter
const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
};

// 3. APPLICATION STATE

let activeCategory = "All";
let searchQuery = "";
let selectedProduct = null;
let lastFocusedElement = null;

let cart = loadCart();

// 4. HTML ELEMENT REFERENCES

const productGrid = document.getElementById("productGrid");
const productTotal = document.getElementById("productTotal");
const emptyProducts = document.getElementById("emptyProducts");

const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");

const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartSummary = document.getElementById("cartSummary");
const cartCount = document.getElementById("cartCount");

const overlay = document.getElementById("overlay");

const productModal = document.getElementById("productModal");
const confirmationModal = document.getElementById("confirmationModal");

const toast = document.getElementById("toast");

const focusableSelector = [
    "button:not([disabled])",
    "input:not([disabled])",
    "a[href]",
    '[tabindex]:not([tabindex="-1"])'
].join(",");

// 5. LOAD CART FROM LOCAL STORAGE

function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        // Validate saved items against the current product database.
        return savedCart
            .filter(item =>
                item &&
                Number.isInteger(item.id) &&
                products.some(product => product.id === item.id) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0 &&
                item.quantity <= 99
            )
            .map(item => ({
                id: item.id,
                quantity: item.quantity
            }));

    } catch (error) {
        console.warn("Unable to load saved cart:", error);
        return [];
    }
}

// 6. SAVE CART TO LOCAL STORAGE

function saveCart() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(cart)
        );
    } catch (error) {
        console.warn("Unable to save cart:", error);
        showToast("Unable to save cart in this browser.");
    }
}

// 7. DISPLAY PRODUCTS

function renderProducts() {

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        const searchText = (
            product.name + " " +
            product.category + " " +
            product.description
        ).toLowerCase();

        const matchesSearch = searchText.includes(searchQuery);

        return matchesCategory && matchesSearch;
    });

    productGrid.innerHTML = "";

    productTotal.textContent =
        `${filteredProducts.length} products`;

    emptyProducts.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach(product => {

        const card = document.createElement("article");

        card.className = "product-card";

        card.innerHTML = `
            <div class="product-image"
                 data-action="details"
                 data-id="${product.id}"
                 role="button"
                 tabindex="0"
                 aria-label="View ${product.name} details">

                ${product.badge
                    ? `<span class="product-badge">${product.badge}</span>`
                    : ""
                }

                <span class="product-emoji" aria-hidden="true">
                    ${product.emoji}
                </span>
            </div>

            <div class="product-info">

                <span class="category-tag">
                    ${product.category}
                </span>

                <h3>${product.name}</h3>

                <p class="product-description">
                    ${product.description}
                </p>

                <div class="rating" aria-label="${product.rating} out of 5 stars">
                    ★★★★★ <span>${product.rating}/5</span>
                </div>

                <div class="product-bottom">

                    <span class="product-price">
                        ${formatPrice(product.price)}
                    </span>

                    <button
                        class="add-button"
                        data-action="add"
                        data-id="${product.id}">
                        + Add
                    </button>

                </div>

            </div>
        `;

        productGrid.appendChild(card);
    });
}

// 8. SEARCH PRODUCTS

searchInput.addEventListener("input", (event) => {

    searchQuery = event.target.value.trim().toLowerCase();

    renderProducts();

});

// 9. CATEGORY FILTERS

categoryFilters.addEventListener("click", (event) => {

    const button = event.target.closest("[data-category]");

    if (!button) return;

    activeCategory = button.dataset.category;

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn === button);
    });

    renderProducts();

});

// 10. RESET FILTERS

document.getElementById("resetFilters").addEventListener("click", () => {

    activeCategory = "All";
    searchQuery = "";

    searchInput.value = "";

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );
    });

    renderProducts();

});

// 11. PRODUCT CARD INTERACTIONS

productGrid.addEventListener("click", (event) => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);

    if (button.dataset.action === "add") {
        addToCart(productId);
    }

    if (button.dataset.action === "details") {
        openProductModal(productId);
    }

});

// Support Enter and Space for keyboard-accessible product visuals.
productGrid.addEventListener("keydown", (event) => {

    const target = event.target.closest('[data-action="details"]');

    if (!target || (event.key !== "Enter" && event.key !== " ")) {
        return;
    }

    event.preventDefault();

    openProductModal(Number(target.dataset.id));

});

// 12. ADD PRODUCT TO CART

function addToCart(productId) {

    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {

        if (existingItem.quantity >= 99) {
            showToast("Maximum quantity reached.");
            return;
        }

        existingItem.quantity++;

    } else {

        cart.push({
            id: productId,
            quantity: 1
        });

    }

    saveCart();
    renderCart();

    showToast(`${product.name} added to cart!`);

}

// 13. UPDATE PRODUCT QUANTITY

function updateQuantity(productId, change) {

    const item = cart.find(item => item.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        cart = cart.filter(item => item.id !== productId);

    } else if (item.quantity > 99) {

        item.quantity = 99;
        showToast("Maximum quantity reached.");

    }

    saveCart();
    renderCart();

    showToast("Cart updated successfully.");

}

// 14. REMOVE PRODUCT

function removeFromCart(productId) {

    const product = products.find(item => item.id === productId);

    cart = cart.filter(item => item.id !== productId);

    saveCart();
    renderCart();

    showToast(`${product?.name || "Product"} removed from cart.`);

}

// 15. CALCULATE CART TOTALS

function calculateTotals() {

    const subtotal = cart.reduce((total, item) => {

        const product = products.find(p => p.id === item.id);

        return total + (product.price * item.quantity);

    }, 0);

    const tax = subtotal * TAX_RATE;

    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT
        ? 0
        : SHIPPING_FEE;

    const total = subtotal + tax + shipping;

    return {
        subtotal,
        tax,
        shipping,
        total
    };

}

// 16. DISPLAY CART

function renderCart() {

    cartItems.innerHTML = "";

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalItems;

    cartCount.setAttribute(
        "aria-label",
        `${totalItems} items in cart`
    );

    const isEmpty = cart.length === 0;

    cartEmpty.hidden = !isEmpty;
    cartSummary.hidden = isEmpty;

    if (isEmpty) {

        cartItems.innerHTML = "";

        updateCartSummary();

        return;
    }

    cart.forEach(item => {

        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `

            <div class="cart-item-image" aria-hidden="true">
                ${product.emoji}
            </div>

            <div class="cart-item-details">

                <h4>${product.name}</h4>

                <p>${formatPrice(product.price)}</p>

                <div class="quantity-control">

                    <button
                        data-action="decrease"
                        data-id="${product.id}"
                        aria-label="Decrease ${product.name} quantity">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        data-action="increase"
                        data-id="${product.id}"
                        aria-label="Increase ${product.name} quantity">
                        +
                    </button>

                </div>

                <button
                    class="remove-item"
                    data-action="remove"
                    data-id="${product.id}">
                    Remove
                </button>

            </div>

            <strong>
                ${formatPrice(product.price * item.quantity)}
            </strong>

        `;

        cartItems.appendChild(cartItem);

    });

    updateCartSummary();

}

// 17. CART ITEM BUTTONS

cartItems.addEventListener("click", (event) => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);

    switch (button.dataset.action) {

        case "increase":
            updateQuantity(productId, 1);
            break;

        case "decrease":
            updateQuantity(productId, -1);
            break;

        case "remove":
            removeFromCart(productId);
            break;

    }

});

// 18. UPDATE SUBTOTAL, TAX, SHIPPING AND TOTAL

function updateCartSummary() {

    const totals = calculateTotals();

    document.getElementById("subtotal").textContent =
        formatPrice(totals.subtotal);

    document.getElementById("tax").textContent =
        formatPrice(totals.tax);

    document.getElementById("shipping").textContent =
        totals.shipping === 0 && totals.subtotal > 0
            ? "FREE"
            : formatPrice(totals.shipping);

    document.getElementById("total").textContent =
        formatPrice(totals.total);

    const shippingNote = document.getElementById("shippingNote");

    if (totals.subtotal >= FREE_SHIPPING_LIMIT) {

        shippingNote.textContent =
            "Congratulations! You qualify for free shipping.";

    } else if (totals.subtotal > 0) {

        const remaining = FREE_SHIPPING_LIMIT - totals.subtotal;

        shippingNote.textContent =
            `Add ${formatPrice(remaining)} more for free shipping.`;

    } else {

        shippingNote.textContent =
            "Free shipping on orders above ₹2,000.";

    }

}

// 19. OPEN CART DRAWER

function openCart() {

    lastFocusedElement = document.activeElement;

    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartDrawer.inert = false;

    overlay.classList.add("active");

    document.body.classList.add("no-scroll");

    document.getElementById("closeCart").focus();

}

document.getElementById("openCart").addEventListener("click", openCart);

// 20. CLOSE CART DRAWER

function closeCart() {

    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.inert = true;

    if (productModal.hidden && confirmationModal.hidden) {
        overlay.classList.remove("active");
        document.body.classList.remove("no-scroll");
    }

    if (!cartDrawer.classList.contains("open") && lastFocusedElement) {
        lastFocusedElement.focus();
    }

}

document.getElementById("closeCart").addEventListener("click", closeCart);

document.getElementById("continueShopping").addEventListener("click", closeCart);

// 21. CLEAR ENTIRE CART

document.getElementById("clearCart").addEventListener("click", () => {

    if (cart.length === 0) return;

    cart = [];

    saveCart();
    renderCart();

    showToast("Your cart has been cleared.");

});

// 22. PRODUCT DETAILS MODAL

function openProductModal(productId) {

    const product = products.find(p => p.id === productId);

    if (!product) return;

    selectedProduct = product;

    lastFocusedElement = document.activeElement;

    document.getElementById("modalImage").textContent = product.emoji;

    document.getElementById("modalCategory").textContent =
        product.category;

    document.getElementById("modalTitle").textContent =
        product.name;

    document.getElementById("modalRating").textContent =
        `★★★★★ ${product.rating}/5`;

    document.getElementById("modalDescription").textContent =
        product.description;

    document.getElementById("modalPrice").textContent =
        formatPrice(product.price);

    productModal.hidden = false;

    overlay.classList.add("active");

    document.body.classList.add("no-scroll");

    document.getElementById("closeModal").focus();

}

// ADD FROM PRODUCT MODAL

document.getElementById("modalAddToCart").addEventListener("click", () => {

    if (!selectedProduct) return;

    addToCart(selectedProduct.id);

    closeProductModal();

});

// CLOSE PRODUCT MODAL

function closeProductModal() {

    productModal.hidden = true;

    selectedProduct = null;

    if (!cartDrawer.classList.contains("open") &&
        confirmationModal.hidden) {

        overlay.classList.remove("active");

        document.body.classList.remove("no-scroll");

    }

    if (lastFocusedElement) {
        lastFocusedElement.focus();
    }

}

document.getElementById("closeModal").addEventListener(
    "click",
    closeProductModal
);

// 23. DEMO CHECKOUT

document.getElementById("checkoutButton").addEventListener("click", () => {

    if (cart.length === 0) {

        showToast("Your cart is empty.");

        return;
    }

    const totals = calculateTotals();

    const orderNumber =
        "NX" + Date.now().toString().slice(-8);

    const message = document.getElementById("confirmationMessage");

    message.textContent =
        `Order ${orderNumber} has been placed successfully. ` +
        `Your demo order total is ${formatPrice(totals.total)}.`;

    // Clear the cart after successful simulated checkout.
    cart = [];

    saveCart();
    renderCart();

    // Close drawer without restoring focus.
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.inert = true;

    confirmationModal.hidden = false;

    overlay.classList.add("active");

    document.body.classList.add("no-scroll");

    document.getElementById("finishOrder").focus();

});

// 24. FINISH ORDER

document.getElementById("finishOrder").addEventListener("click", () => {

    confirmationModal.hidden = true;

    overlay.classList.remove("active");

    document.body.classList.remove("no-scroll");

    document.getElementById("openCart").focus();

    showToast("Thank you for shopping with Nexa Goods!");

});

// 25. TOAST NOTIFICATIONS

let toastTimer;

function showToast(message) {

    clearTimeout(toastTimer);

    toast.textContent = message;

    toast.classList.add("show");

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}

// 26. CLOSE ACTIVE PANEL BY CLICKING OVERLAY

overlay.addEventListener("click", () => {

    if (!confirmationModal.hidden) return;

    if (!productModal.hidden) {
        closeProductModal();
    } else if (cartDrawer.classList.contains("open")) {
        closeCart();
    }

});

// 27. KEYBOARD SUPPORT: ESCAPE AND FOCUS TRAP

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        if (!confirmationModal.hidden) {

            document.getElementById("finishOrder").click();

        } else if (!productModal.hidden) {

            closeProductModal();

        } else if (cartDrawer.classList.contains("open")) {

            closeCart();

        }

        return;
    }

    if (event.key !== "Tab") return;

    let activeDialog = null;

    if (!confirmationModal.hidden) {
        activeDialog = confirmationModal;
    } else if (!productModal.hidden) {
        activeDialog = productModal;
    } else if (cartDrawer.classList.contains("open")) {
        activeDialog = cartDrawer;
    }

    if (!activeDialog) return;

    const focusableElements = [
        ...activeDialog.querySelectorAll(focusableSelector)
    ].filter(element => element.getClientRects().length > 0);

    if (focusableElements.length === 0) {
        event.preventDefault();
        return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey &&
        document.activeElement === firstElement) {

        event.preventDefault();
        lastElement.focus();

    } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
    ) {

        event.preventDefault();
        firstElement.focus();

    }

});

// 28. INITIALIZE APPLICATION

function initializeApp() {

    renderProducts();

    renderCart();

    console.log("Nexa Goods e-commerce application initialized.");

}

// Start the application.
initializeApp();