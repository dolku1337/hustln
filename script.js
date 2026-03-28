// Product Data - ADDED BAGGY PANTS & HOODIE
const products = [  // Static data (no DB)
    {id:1,name:"Elf Bar BC5000",price:850,price_formatted:"₱850",category:"vape",image:"images/elfbar.png",stock:47},
    {id:2,name:"Silver Cuban Link",price:1250,price_formatted:"₱1,250",category:"necklace",image:"images/cuban-link.png",stock:12},
    {id:3,name:"Vintage Nike Shirt",price:450,price_formatted:"₱450",category:"shirts",image:"images/nike-shirt.png",stock:23},
    {id:4,name:"Y2K Trucker Cap",price:350,price_formatted:"₱350",category:"caps",image:"images/y2k-cap.png",stock:18},
    {id:5,name:"Adidas Samba OG",price:4500,price_formatted:"₱4,500",category:"sneakers",image:"images/samba-og.png",stock:8},
    {id:6,name:"Juul Pod 4-Pack",price:650,price_formatted:"₱650",category:"vape",image:"images/juul-pod.png",stock:34},
    {id:7,name:"Thrift Polo Ralph",price:380,price_formatted:"₱380",category:"shirts",image:"images/polo-shirt.png",stock:15},
    {id:8,name:"Adidas Samba Cloud",price:4800,price_formatted:"₱4,800",category:"sneakers",image:"images/samba-cloud.png",stock:6},
    {id:9,name:"Baggy Cargo Pants",price:1850,price_formatted:"₱1,850",category:"pants",image:"images/cargo-pants.png",stock:11},
    {id:10,name:"Oversize Hoodie",price:1450,price_formatted:"₱1,450",category:"hoodie",image:"images/oversize-hoodie.png",stock:9}
];

// Shopping Cart
let cart = [];

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartIcon = document.getElementById('cartIcon');
const cartCount = document.getElementById('cartCount');
const cartModal = document.getElementById('cartModal');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const closeCart = document.getElementById('closeCart');
const themeToggle = document.getElementById('themeToggle');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadSavedTheme();
    renderProducts();
    updateCartUI();
    setupEventListeners();
    setupIntersectionObserver();
});

// Render 10 Products
function renderProducts() {
    productsGrid.innerHTML = products.slice(0, 10).map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">${product.price_formatted}</div>
                <button class="add-to-cart-btn" data-product-id="${product.id}">
                    ADD TO CART
                </button>
            </div>
        </div>
    `).join('');
}

// Event Listeners
function setupEventListeners() {
    // Cart Icon Click
    cartIcon.addEventListener('click', toggleCartModal);
    
    // Close Cart
    closeCart.addEventListener('click', closeCartModal);
    
    // Close cart when clicking outside
    cartModal.addEventListener('click', function(e) {
        if (e.target === cartModal) {
            closeCartModal();
        }
    });

    // Theme Toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Add to Cart Buttons (delegated event listener)
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart-btn')) {
            const productId = parseInt(e.target.dataset.productId);
            if (productId) {
                addToCart(productId);
            }
        }
    });

    // Checkout Button
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('checkout-btn')) {
            handleCheckout();
        }
    });

    // Category Filters
    document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', function() {
        const category = this.dataset.category;

        // 1. Filter products
        filterProducts(category);

        // 2. Scroll to shop
        const shopSection = document.getElementById('shop');
        if (shopSection) {
            const offset = 80; // navbar height
            const top = shopSection.offsetTop - offset;

            window.scrollTo({
                top: top,
                behavior: 'smooth'
            });
        }
    });
});
    // Smooth scrolling for nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCartModal();
        }
        if ((e.key === 'c' || e.key === 'C') && e.ctrlKey) {
            e.preventDefault();
            toggleCartModal();
        }
    });
}

// Shopping Cart Functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartUI();
    showNotification(`${product.name} added to cart! 💨`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateCartQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }

    renderCartItems();
    if (cartTotal) {
        cartTotal.textContent = `₱${totalPrice.toLocaleString()}`;
    }
}

function renderCartItems() {
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Your cart is empty<br><small>Add some hustle 🔥</small></p>';
            return;
        }

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>₱${item.price.toLocaleString()} x <span style="font-weight: 600;">${item.quantity}</span></p>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})" style="background: var(--neon-gray); color: white; border: none; padding: 0.5rem 0.75rem; border-radius: 5px; cursor: pointer; font-size: 1.1rem; min-width: 35px;">−</button>
                    <span style="min-width: 25px; text-align: center; font-weight: 600;">${item.quantity}</span>
                    <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})" style="background: var(--neon-gray); color: white; border: none; padding: 0.5rem 0.75rem; border-radius: 5px; cursor: pointer; font-size: 1.1rem; min-width: 35px;">+</button>
                    <button onclick="removeFromCart(${item.id})" style="background: transparent; color: var(--text-secondary); border: none; font-size: 1.4rem; cursor: pointer; padding: 0.25rem;">×</button>
                </div>
            </div>
        `).join('');
    }
}

// Cart Modal Functions
function toggleCartModal() {
    if (cartModal) {
        cartModal.style.display = cartModal.style.display === 'block' ? 'none' : 'block';
        if (cartModal.style.display === 'block') {
            renderCartItems();
        }
    }
}

function closeCartModal() {
    if (cartModal) {
        cartModal.style.display = 'none';
    }
}

// FIXED: Category Filter - Now uses proper category matching
function filterProducts(category) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach((card, index) => {
        const productId = parseInt(card.querySelector('.add-to-cart-btn').dataset.productId);
        const product = products.find(p => p.id === productId);
        
        const matchesCategory = category === 'all' || product.category === category;
        
        if (matchesCategory) {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

// Checkout Function
// Replace your existing handleCheckout() function with this:
function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Bagong bilihan muna! 🛒', 'warning');
        return;
    }
    
    // Create order summary
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Modern checkout modal
    showCheckoutModal(totalItems, totalPrice);
}

// NEW: Checkout Modal System
// UPGRADED: Checkout Modal with FULL ADDRESS
function showCheckoutModal(totalItems, totalPrice) {
    const checkoutHTML = `
        <div class="checkout-modal-content checkout-no-scroll">
            <div class="checkout-header">
                <h3>🛒 CONFIRM ORDER</h3>
                <button class="close-checkout" id="closeCheckout"><i class="fas fa-times"></i></button>
            </div>
            
            <!-- COMPACT SUMMARY -->
            <div class="checkout-summary compact">
                <div class="summary-row">
                    <span>${totalItems} items</span>
                    <span>₱${totalPrice.toLocaleString()}</span>
                </div>
                <div class="summary-row total">
                    <strong>TOTAL</strong>
                    <strong>₱${totalPrice.toLocaleString()}</strong>
                </div>
            </div>

            <!-- COMPACT DELIVERY INFO -->
            <div class="delivery-info compact">
                <h4>📦 Delivery</h4>
                <p>Metro Manila: 1-2d ₱99 | Provinces: 3-5d ₱199</p>
            </div>

            <!-- COMPACT FORM - NO SCROLL -->
            <div class="checkout-form">
                <!-- Customer Info -->
                <div class="form-row">
                    <input type="text" id="customerName" placeholder="Full Name *" required>
                </div>
                <div class="form-row">
                    <input type="tel" id="customerPhone" placeholder="Phone # *" required>
                </div>
                
                <!-- Address - Compact -->
                <div class="address-compact">
                    <input type="text" id="streetAddress" placeholder="House/Street/Brgy *" required>
                    <input type="text" id="cityMunicipality" placeholder="City/Municipality *" required>
                </div>
                <div class="address-compact">
                    <input type="text" id="province" placeholder="Province *" required>
                    <select id="deliveryType">
                        <option value="">Delivery Type</option>
                        <option value="metro">🏙️ Metro Manila (₱99)</option>
                        <option value="province">🌾 Provinces (₱199)</option>
                    </select>
                </div>
            </div>

            <!-- PAYMENT -->
            <div class="payment-methods">
                <button class="payment-btn active" data-method="gcash">
                    <i class="fab fa-cc-paypal"></i> GCash
                </button>
                <button class="payment-btn" data-method="maya">
                    <i class="fas fa-mobile-alt"></i> Maya
                </button>
                <button class="payment-btn" data-method="cod">
                    <i class="fas fa-cash-register"></i> COD
                </button>
            </div>

            <button class="confirm-order-btn" id="confirmOrder">
                <span>PLACE ORDER</span>
                <i class="fas fa-bolt"></i>
            </button>
        </div>
    `;

    const checkoutModal = document.createElement('div');
    checkoutModal.className = 'checkout-modal';
    checkoutModal.innerHTML = checkoutHTML;
    checkoutModal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.95); display: flex; z-index: 3000;
        align-items: center; justify-content: center; backdrop-filter: blur(15px);
        padding: 20px;
    `;
    
    document.body.appendChild(checkoutModal);
    
    // Event listeners (same as before)
    checkoutModal.querySelector('#closeCheckout').onclick = () => checkoutModal.remove();
    checkoutModal.onclick = (e) => { if (e.target === checkoutModal) checkoutModal.remove(); };
    
    checkoutModal.querySelectorAll('.payment-btn').forEach(btn => {
        btn.onclick = () => {
            checkoutModal.querySelectorAll('.payment-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        };
    });
    
    // Validation & process (same validation as before)
    checkoutModal.querySelector('#confirmOrder').onclick = () => {
        const name = checkoutModal.querySelector('#customerName').value;
        const phone = checkoutModal.querySelector('#customerPhone').value;
        const street = checkoutModal.querySelector('#streetAddress').value;
        const city = checkoutModal.querySelector('#cityMunicipality').value;
        const province = checkoutModal.querySelector('#province').value;
        const deliveryType = checkoutModal.querySelector('#deliveryType').value;
        const method = checkoutModal.querySelector('.payment-btn.active').dataset.method;
        
        const requiredFields = [name, phone, street, city, province, deliveryType];
        if (requiredFields.some(field => !field)) {
            showNotification('All fields required! 📝', 'warning');
            return;
        }
        
        processOrder(name, phone, street, city, province, deliveryType, method, totalItems, totalPrice, checkoutModal);
    };
}

// Process the final order
// UPGRADED: Process order with full address
function processOrder(name, phone, street, city, province, deliveryType, method, totalItems, totalPrice, modal) {
    const orderNumber = 'PH' + Date.now().toString().slice(-6);
    const deliveryFee = deliveryType === 'metro' ? 99 : 199;
    const grandTotal = totalPrice + deliveryFee;
    const methodIcon = { gcash: '💳', maya: '💳', cod: '💰' }[method];
    const deliveryEmoji = deliveryType === 'metro' ? '🏙️' : '🌾';
    
    // Success screen with FULL ADDRESS
    modal.innerHTML = `
        <div style="text-align: center; padding: 3rem 2rem; max-height: 85vh; overflow-y: auto;">
            <div style="font-size: 5rem; margin-bottom: 1.5rem; animation: bounce 0.6s ease;">✅</div>
            <h2 style="font-size: 1.8rem; margin-bottom: 1rem; font-family: 'Orbitron', monospace;">ORDER CONFIRMED!</h2>
            <p style="color: var(--text-secondary); margin-bottom: 2rem;">Order #${orderNumber}</p>
            
            <div style="background: var(--bg-secondary); padding: 2rem; border-radius: 16px; margin-bottom: 1.5rem; text-align: left;">
                <h4 style="margin-bottom: 1rem; color: var(--neon-gray-glow);">👤 Customer</h4>
                <p><strong>${name}</strong></p>
                <p>📞 ${phone}</p>
                
                <h4 style="margin: 1.5rem 0 1rem 0; color: var(--neon-gray-glow);">📍 Delivery Address</h4>
                <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; font-size: 0.95rem;">
                    <p>${street}</p>
                    <p>${city}, ${province}</p>
                    <p style="color: var(--accent-silver);">${deliveryEmoji} ${deliveryType === 'metro' ? 'Metro Manila' : 'Province'}</p>
                </div>
                
                <h4 style="margin: 1.5rem 0 0.75rem 0; color: var(--neon-gray-glow);">💳 Payment</h4>
                <p><strong>${methodIcon} ${method.toUpperCase()}</strong></p>
                
                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>Items (₱${totalPrice.toLocaleString()})</span>
                        <span>₱${totalPrice.toLocaleString()}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-weight: 600; color: var(--accent-silver);">
                        <span>Delivery Fee</span>
                        <span>₱${deliveryFee}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 700; margin-top: 0.5rem;">
                        <span>GRAND TOTAL</span>
                        <span>₱${grandTotal.toLocaleString()}</span>
                    </div>
                </div>
            </div>
            
            <div style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.6; padding: 1.5rem; background: rgba(255,255,255,0.03); border-radius: 12px;">
                <p>📦 ${deliveryType === 'metro' ? '1-2 days' : '3-5 days'}</p>
                <p>📲 Text ko na agad sa ${phone} for payment details</p>
                <p>🇵🇭 Salamat sa suporta, pare! 💪</p>
            </div>
            
            <button class="cta-button primary" onclick="location.reload()" style="margin-top: 2rem; padding: 1.2rem 2.5rem; font-size: 1.1rem;">
                ✅ DONE & SHOP MORE
            </button>
        </div>
    `;
    
    // Clear cart & save order
    cart = [];
    updateCartUI();
    
    // Save complete order to localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push({ 
        orderNumber, 
        name, 
        phone, 
        address: { street, city, province, deliveryType },
        method, 
        items: totalItems, 
        subtotal: totalPrice,
        deliveryFee,
        grandTotal,
        date: new Date().toLocaleString('en-PH')
    });
    localStorage.setItem('orders', JSON.stringify(orders));
    
    showNotification(`Order #${orderNumber} confirmed! 📦 Text ko na 📱`, 'success');
}

// Enhanced notification with types
function showNotification(message, type = 'success') {
    const colors = {
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444'
    };
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 120px; right: 20px;
        background: ${colors[type]}; color: white;
        padding: 1rem 1.5rem; border-radius: 12px;
        box-shadow: 0 15px 40px ${colors[type]}20;
        z-index: 4000; font-weight: 500; font-size: 0.95rem;
        transform: translateX(400px); transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        border-left: 4px solid ${colors[type]}ee;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    requestAnimationFrame(() => notification.style.transform = 'translateX(0)');
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => document.body.removeChild(notification), 400);
    }, 3500);
}

// Theme Toggle
function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    body.setAttribute('data-theme', newTheme);
    if (themeToggle && themeToggle.querySelector('i')) {
        themeToggle.querySelector('i').className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
    
    localStorage.setItem('theme', newTheme);
}

// Load saved theme
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    if (themeToggle && themeToggle.querySelector('i')) {
        themeToggle.querySelector('i').className = savedTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// Notification System
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 120px;
        right: 20px;
        background: var(--neon-gray);
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 15px 40px rgba(74, 74, 74, 0.6);
        z-index: 3000;
        font-weight: 500;
        font-size: 0.95rem;
        transform: translateX(400px);
        transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        border: 1px solid var(--neon-gray-light);
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    requestAnimationFrame(() => {
        notification.style.transform = 'translateX(0)';
    });
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 400);
    }, 2500);
}

// Intersection Observer for animations
function setupIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.category-card, .product-card, .drop-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        observer.observe(el);
    });
}

// Removed unused functions:
// - loadProductsFromSQL() - was called but never defined
function scrollToShop() {
    const shopSection = document.getElementById('shop');

    if (shopSection) {
        const offset = 80; // adjust if navbar height changes
        const top = shopSection.offsetTop - offset;

        window.scrollTo({
            top: top,
            behavior: 'smooth'
        });
    }
}