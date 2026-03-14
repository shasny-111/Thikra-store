// Application State
let isLoggedIn = false;
let cartItemCount = 0;

// Element References
const loginPage = document.getElementById('login-page');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const cartCountElement = document.querySelector('.cart-count');
const toastElement = document.getElementById('toast');

// Pages
const pages = {
    home: document.getElementById('home'),
    furniture: document.getElementById('furniture'),
    computers: document.getElementById('computers'),
    mobiles: document.getElementById('mobiles'),
    checkout: document.getElementById('checkout'),
    'thank-you': document.getElementById('thank-you'),
    settings: document.getElementById('settings'),
    'category-page': document.getElementById('category-page')
};

// --- Authentication & Routing ---

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simple demo logic
    isLoggedIn = true;
    showMainApp();
    navigateTo('home');
    showToast('Login successful! Welcome back.');
});

logoutBtn.addEventListener('click', () => {
    isLoggedIn = false;
    hideMainApp();
    showToast('Logged out successfully.');
});

function showMainApp() {
    loginPage.classList.add('hidden');
    mainApp.classList.remove('hidden');
}

function hideMainApp() {
    mainApp.classList.add('hidden');
    loginPage.classList.remove('hidden');
}

function navigateTo(pageId, pushToHistory = true) {
    if (!isLoggedIn) return;

    // Track history for browser back buttons
    if (pushToHistory) {
        window.history.pushState({ id: pageId }, '', `#${pageId}`);
    }

    // Remove active class from all pages
    Object.values(pages).forEach(page => {
        if(page) page.classList.add('hidden');
    });

    // Show selected page
    if (pages[pageId]) {
        pages[pageId].classList.remove('hidden');
    }

    // Set body background to page-specific nature scenery
    // Check if it's checkout or thank-you and use default 'home' background
    let bgClass = `page-${pageId}`;
    if (pageId === 'checkout' || pageId === 'thank-you') {
        bgClass = 'page-home'; // Reuse forest background for checkout/success
    }
    document.body.className = bgClass;

    // Scroll to top
    window.scrollTo(0, 0);

    // Close mobile menu if open
    mobileMenu.classList.remove('active');
}

// History API pop event to support the browser's back button
window.addEventListener('popstate', (event) => {
    if (!isLoggedIn) return;
    
    // Check if there is state and navigate WITHOUT pushing a new history state
    if (event.state && event.state.id) {
        navigateTo(event.state.id, false);
    } else {
        // Fallback if no state exists
        const hash = window.location.hash.replace('#', '');
        if (hash && pages[hash]) {
            navigateTo(hash, false);
        } else {
            navigateTo('home', false);
        }
    }
});

// Mobile Menu Toggle
mobileToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
});

// Toast Notification
function showToast(message) {
    toastElement.textContent = message;
    toastElement.classList.add('show');
    
    setTimeout(() => {
        toastElement.classList.remove('show');
    }, 3000);
}

// --- Cart Logic ---
const cartItemsArray = [];

function addToCart(id, title, price, image) {
    // Escape string logic avoids breaking on quotes
    cartItemsArray.push({ id, title, price, image });
    cartItemCount = cartItemsArray.length;
    cartCountElement.textContent = cartItemCount;
    
    // Tiny animation on cart icon
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.2)';
    setTimeout(() => cartIcon.style.transform = 'scale(1)', 200);
    
    updateCheckoutSummary();

    // Immediately navigate to payment page
    navigateTo('checkout');
}

function updateCheckoutSummary() {
    const list = document.getElementById('checkout-item-list');
    const totalItems = document.getElementById('checkout-total-items');
    const totalPrice = document.getElementById('checkout-total-price');
    
    if(!list || !totalItems || !totalPrice) return;
    
    list.innerHTML = '';
    let sum = 0;
    
    cartItemsArray.forEach(item => {
        sum += item.price;
        list.innerHTML += `
            <div style="display: flex; gap: 15px; margin-bottom: 15px; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
                <img src="${item.image}" alt="${item.title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1;">
                    <h4 style="margin: 0; font-size: 0.95rem; color: var(--text);">${item.title}</h4>
                    <span style="color: var(--primary); font-weight: bold;">$${item.price.toFixed(2)}</span>
                </div>
            </div>
        `;
    });
    
    totalItems.textContent = cartItemsArray.length;
    totalPrice.textContent = sum.toFixed(2);
}

// --- Checkout Logic ---
const paymentRadios = document.querySelectorAll('input[name="payment"]');
const cardDetailsSection = document.getElementById('card-details');
const checkoutForm = document.getElementById('checkout-form');
const checkoutTotalItems = document.getElementById('checkout-total-items');

// Toggle Card Details dynamically based on selection
paymentRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'atm') {
            cardDetailsSection.classList.remove('hidden');
            // Make card inputs required
            cardDetailsSection.querySelectorAll('input').forEach(input => input.setAttribute('required', 'true'));
        } else {
            cardDetailsSection.classList.add('hidden');
            // Remove required
            cardDetailsSection.querySelectorAll('input').forEach(input => input.removeAttribute('required'));
        }
    });
});

// Update checkout items before showing checkout
document.querySelector('.cart-icon').addEventListener('click', () => {
    if(cartItemCount === 0 && isLoggedIn) {
        showToast('Your cart is empty! Add items first.');
        return;
    }
    checkoutTotalItems.textContent = cartItemCount;
});

checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if(cartItemCount === 0) {
        showToast('Your cart is empty!');
        return;
    }

    // Usually you would send data to server here.
    // Transition to thank you page
    navigateTo('thank-you');
});

function resetAndGoHome() {
    // Reset Cart
    cartItemCount = 0;
    cartCountElement.textContent = 0;
    // Reset Form
    checkoutForm.reset();
    cardDetailsSection.classList.add('hidden');
    
    navigateTo('home');
}


const products = {
    furniture: [
        // Total: 30 Furniture Items
        { id: 1, title: 'Modern Velvet Sofa', price: 499.99, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 2, title: 'Minimalist Dining Table', price: 299.00, image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=400&q=80', cat: 'Dining' },
        { id: 3, title: 'Ergonomic Office Chair', price: 159.99, image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=400&q=80', cat: 'Office' },
        { id: 4, title: 'Wooden Bed Frame', price: 349.50, image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80', cat: 'Bedroom' },
        { id: 15, title: 'Classic Leather Armchair', price: 249.99, image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 16, title: 'Glass Coffee Table', price: 129.99, image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 17, title: 'Outdoor Patio Set', price: 599.00, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80', cat: 'Outdoor' },
        { id: 24, title: 'Vintage Bookshelf', price: 189.00, image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=400&q=80', cat: 'Study' },
        { id: 40, title: 'Velvet Ottoman', price: 89.99, image: 'https://images.unsplash.com/photo-1581539250439-c96689b516dd?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 41, title: 'Industrial Bar Stool', price: 65.00, image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=400&q=80', cat: 'Dining' },
        { id: 42, title: 'Mid-Century TV Stand', price: 210.00, image: 'https://images.unsplash.com/photo-1595514535415-eead32ccb40a?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 43, title: 'Rattan Accent Chair', price: 175.00, image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 44, title: 'King Size Memory Mattress', price: 499.00, image: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=400&q=80', cat: 'Bedroom' },
        { id: 45, title: 'Floating Wall Shelves', price: 45.00, image: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 46, title: 'Oak Nightstand', price: 115.00, image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=400&q=80', cat: 'Bedroom' },
        { id: 47, title: 'L-Shaped Sectional', price: 850.00, image: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 48, title: 'Round Marble Dining Table', price: 450.00, image: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=400&q=80', cat: 'Dining' },
        { id: 49, title: 'Upholstered Bench', price: 130.00, image: 'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=400&q=80', cat: 'Bedroom' },
        { id: 50, title: 'Gaming Desk', price: 199.00, image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=400&q=80', cat: 'Office' },
        { id: 51, title: 'Console Table', price: 145.00, image: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 52, title: 'Outdoor Hammock', price: 75.00, image: 'https://images.unsplash.com/photo-1627389955805-4b0d0c356f91?auto=format&fit=crop&w=400&q=80', cat: 'Outdoor' },
        { id: 53, title: 'Wooden Rocking Chair', price: 220.00, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 54, title: 'Shoe Rack Organizer', price: 40.00, image: 'https://images.unsplash.com/photo-1595526114101-1b0d2dcae2e5?auto=format&fit=crop&w=400&q=80', cat: 'Entryway' },
        { id: 55, title: 'Geometric Rug 8x10', price: 150.00, image: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 56, title: 'Floor Lamp', price: 85.00, image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e9d15?auto=format&fit=crop&w=400&q=80', cat: 'Lighting' },
        { id: 57, title: 'Bamboo Room Divider', price: 110.00, image: 'https://images.unsplash.com/photo-1592928302636-c83cf1e1c887?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 58, title: 'Leather Pouf', price: 60.00, image: 'https://images.unsplash.com/photo-1550226891-ef816aed4a98?auto=format&fit=crop&w=400&q=80', cat: 'Living Room' },
        { id: 59, title: 'Nursery Glider', price: 299.00, image: 'https://images.unsplash.com/photo-1621535738875-c05e1df1e6fe?auto=format&fit=crop&w=400&q=80', cat: 'Nursery' },
        { id: 60, title: 'Makeup Vanity Set', price: 260.00, image: 'https://images.unsplash.com/photo-1596079890744-e5d0e2f9d659?auto=format&fit=crop&w=400&q=80', cat: 'Bedroom' }
    ],
    computers: [
        // Total: 36 Unique Computer Items
        { id: 5, title: 'Apple MacBook Pro M3 Max 16"', price: 3499.00, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 6, title: 'Dell XPS 17 (2025) OLED', price: 2150.00, image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 7, title: 'Custom Liquid-Cooled Gaming PC RTX 4090', price: 3499.00, image: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 8, title: 'Keychron Q1 Pro Mechanical Keyboard', price: 199.00, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 9, title: 'Samsung Odyssey G9 49" QLED', price: 1450.00, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 10, title: 'Logitech G Pro X Superlight Mouse', price: 149.00, image: 'https://images.unsplash.com/photo-1527814050087-37938154799f?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 18, title: 'HP Spectre x360 2-in-1', price: 1350.00, image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 19, title: 'Lenovo ThinkPad X1 Carbon Gen 11', price: 1600.00, image: 'https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 20, title: 'Sony WH-1000XM5 Headphones', price: 398.00, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 25, title: 'Apple iPad Pro 12.9" (M2)', price: 1099.00, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 26, title: 'Samsung Galaxy Tab S9 Ultra', price: 1199.00, image: 'https://images.unsplash.com/photo-1589739900266-43b2843f4c12?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 27, title: 'Nvidia GeForce RTX 4080 Super', price: 999.00, image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 28, title: 'Samsung 990 PRO 2TB NVMe SSD', price: 165.00, image: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 61, title: 'Asus ROG Zephyrus G14 (2024)', price: 1550.00, image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 62, title: 'Apple Mac Studio M2 Ultra', price: 3999.00, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 63, title: 'Microsoft Surface Pro 95G', price: 1299.00, image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 64, title: 'Logitech MX Master 3S Wireless', price: 99.00, image: 'https://images.unsplash.com/photo-1527814050087-37938154799f?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 65, title: 'Razer BlackWidow V4 Pro', price: 229.00, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 66, title: 'Intel Core i9-14900K Processor', price: 589.00, image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 67, title: 'Corsair Dominator 64GB DDR5', price: 235.00, image: 'https://images.unsplash.com/photo-1562976540-1502f75d23bb?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 68, title: 'Lenovo Legion Tower 7i Gen 8', price: 2300.00, image: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 69, title: 'LG UltraGear 27" 4K Nano IPS', price: 699.00, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 70, title: 'Apple iPad Air (M1 Chip)', price: 599.00, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 71, title: 'Elgato Stream Deck +', price: 199.00, image: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 72, title: 'AMD Ryzen 9 7950X3D', price: 649.00, image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 73, title: 'WD Black SN850X 2TB', price: 159.00, image: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 74, title: 'Acer Predator Helios Neo 16', price: 1199.00, image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 75, title: 'Alienware Aurora R16 Desktop', price: 2100.00, image: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=400&q=80', subcategory: 'desktops' },
        { id: 76, title: 'NZXT Kraken Elite 360 RGB AIO', price: 279.00, image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 77, title: 'Bose QuietComfort Ultra', price: 429.00, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 78, title: 'Wacom Cintiq Pro 16', price: 1499.00, image: 'https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 79, title: 'Razer Blade 16 Mini-LED', price: 2699.00, image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80', subcategory: 'laptops' },
        { id: 80, title: 'ASUS ROG Crosshair X670E Hero', price: 699.00, image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 81, title: 'Lenovo Tab Extreme 14.5"', price: 999.00, image: 'https://images.unsplash.com/photo-1589739900266-43b2843f4c12?auto=format&fit=crop&w=400&q=80', subcategory: 'tablets' },
        { id: 82, title: 'Corsair RM1000x Shift PSU', price: 209.00, image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=400&q=80', subcategory: 'components' },
        { id: 83, title: 'Shure SM7B Dynamic Microphone', price: 399.00, image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' }
    ],
    mobiles: [
        // Total: 32 Unique Mobile Items
        { id: 11, title: 'Apple iPhone 15 Pro Max', price: 1199.00, image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=400&q=80', subcategory: 'ios' },
        { id: 12, title: 'Samsung Galaxy S24 Ultra Titanium', price: 1299.00, image: 'https://images.unsplash.com/photo-1610940986911-396f498fd534?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 13, title: 'Google Pixel 8 Pro Obsidian', price: 999.00, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 14, title: 'Apple iPhone 14 Midnight', price: 699.00, image: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=400&q=80', subcategory: 'ios' },
        { id: 21, title: 'OnePlus 12 Flowy Emerald', price: 799.00, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 22, title: 'Sony Xperia 1 V 5G', price: 1199.00, image: 'https://images.unsplash.com/photo-1598327105856-4dc5c48b0a96?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 23, title: 'Apple iPhone SE 3rd Gen (2022)', price: 429.00, image: 'https://images.unsplash.com/photo-1591337676887-a21bfc42e15e?auto=format&fit=crop&w=400&q=80', subcategory: 'ios' },
        { id: 29, title: 'Apple MagSafe Wireless Charger', price: 39.00, image: 'https://images.unsplash.com/photo-1615526640106-1e6466f212f0?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 30, title: 'Apple AirPods Pro 2nd Gen USB-C', price: 249.00, image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 31, title: 'Renewed Samsung Galaxy S22 Ultra', price: 549.00, image: 'https://images.unsplash.com/photo-1644331575898-7c858b111666?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 32, title: 'Renewed Apple iPhone 13 Pro', price: 649.00, image: 'https://images.unsplash.com/photo-1605236453806-6ff3685287f3?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 88, title: 'Google Pixel 7a Sea Blue', price: 499.00, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 89, title: 'Samsung Galaxy Z Fold 5 Phantom Black', price: 1799.00, image: 'https://images.unsplash.com/photo-1610940986911-396f498fd534?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 90, title: 'Motorola Razr+ Flip Phone', price: 999.00, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 91, title: 'Apple iPhone 15 Plus Pink', price: 899.00, image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=400&q=80', subcategory: 'ios' },
        { id: 92, title: 'Asus ROG Phone 8 Pro Gaming Edition', price: 1199.00, image: 'https://images.unsplash.com/photo-1598327105856-4dc5c48b0a96?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 93, title: 'Samsung Galaxy Buds 2 Pro Graphite', price: 229.00, image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 94, title: 'Anker PowerCore 10k Portable Bank', price: 29.00, image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 95, title: 'Spigen Tough Armor Core Case', price: 25.00, image: 'https://images.unsplash.com/photo-1603566195745-f0e74fec9bd2?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 96, title: 'Renewed Google Pixel 6 Pro 128GB', price: 299.00, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 97, title: 'Renewed Apple iPhone 11 64GB', price: 249.00, image: 'https://images.unsplash.com/photo-1605236453806-6ff3685287f3?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 98, title: 'Apple Watch Series 9 GPS 41mm', price: 399.00, image: 'https://images.unsplash.com/photo-1434493789847-2f02b3aff7bd?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 99, title: 'Samsung Galaxy Watch 6 Classic 47mm', price: 429.00, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 100, title: 'Nothing Phone (2) Transparent UI', price: 599.00, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80', subcategory: 'android' },
        { id: 101, title: 'Spigen Glas.tR EZ Fit Screen Protector', price: 16.00, image: 'https://images.unsplash.com/photo-1603566195745-f0e74fec9bd2?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 102, title: 'PopSockets PopGrip Standard', price: 12.00, image: 'https://images.unsplash.com/photo-1588691896740-9e66383db311?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 103, title: 'Renewed OnePlus 9 5G', price: 220.00, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 104, title: 'Renewed Apple iPhone X 256GB', price: 179.00, image: 'https://images.unsplash.com/photo-1605236453806-6ff3685287f3?auto=format&fit=crop&w=400&q=80', subcategory: 'renewed' },
        { id: 105, title: 'Apple USB-C to Lightning Braided Cable', price: 19.00, image: 'https://images.unsplash.com/photo-1615526640106-1e6466f212f0?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' },
        { id: 106, title: 'Car Mount Holder', price: 22.00, image: 'https://images.unsplash.com/photo-1603566195745-f0e74fec9bd2?auto=format&fit=crop&w=400&q=80', subcategory: 'accessories' }
    ]
};

// --- Render Functions ---

function createProductCard(product, categoryString) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Fallback info format depending on category
    const infoLine = product.subcategory ? product.subcategory : (product.cat ? product.cat : categoryString);
    
    // Create a dynamic placeholder description if not explicitly provided
    const description = product.desc || `High-quality ${infoLine} product. Experience premium build quality and excellent features perfect for your everyday needs.`;

    // 10% Discount calculation
    const originalPrice = product.price;
    const discountedPrice = originalPrice * 0.9;

    card.innerHTML = `
        <div style="position: relative;">
            <div style="position: absolute; top: 10px; right: 10px; background: #ff4757; color: white; padding: 5px 10px; border-radius: 20px; font-weight: bold; font-size: 0.85rem; z-index: 2; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">10% OFF</div>
            <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
        </div>
        <div class="product-info">
            <span class="product-category">${infoLine}</span>
            <h4 class="product-title">${product.title}</h4>
            <div class="product-desc">${description}</div>
            <div class="product-price">
                <span class="discounted" style="color: #ff4757; font-size: 1.25rem;">$${discountedPrice.toFixed(2)}</span>
                <span class="original" style="text-decoration: line-through; color: #888; font-size: 0.95rem; margin-left: 8px;">$${originalPrice.toFixed(2)}</span>
            </div>
            <button class="btn-add-cart" onclick="addToCart('${product.id}', \`${product.title.replace(/`/g, '')}\`, ${discountedPrice}, '${product.image}')">Add to Cart</button>
        </div>
    `;
    return card;
}

function renderProducts(containerId, productList) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    productList.forEach(prod => {
        container.appendChild(createProductCard(prod, containerId.split('-')[0]));
    });
}

function filterProducts(section, subcategory, btnElement) {
    // UI Tab toggle
    const tabs = btnElement.parentElement.querySelectorAll('.tab-btn');
    tabs.forEach(tab => tab.classList.remove('active'));
    btnElement.classList.add('active');

    // Filter logic
    const allProducts = products[section];
    let filtered;
    
    if (subcategory === 'all') {
        filtered = allProducts;
    } else {
        filtered = allProducts.filter(p => p.subcategory === subcategory);
    }

    renderProducts(`${section}-grid`, filtered);
}

// --- Search Logic ---
const searchInput = document.querySelector('.nav-search input');
const searchBtn = document.querySelector('.search-btn');

function performSearch() {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) return;

    // Collect all products into one array
    const allProducts = [
        ...products.furniture,
        ...products.computers,
        ...products.mobiles
    ];

    const results = allProducts.filter(p => 
        p.title.toLowerCase().includes(query) || 
        (p.subcategory && p.subcategory.toLowerCase().includes(query)) ||
        (p.cat && p.cat.toLowerCase().includes(query))
    );

    // To display search results, we will dynamically inject them into an existing page or create a temporary container.
    // For simplicity, let's inject them into the currently active page grid, or navigate to a special section.
    // Wait, the easiest way in a SPA without creating a new page specifically for search is to hijack the active page, 
    // or better, if the user starts typing, let's switch to the 'computers' page (or first grid) and show results there,
    // actually, let's just clear the grid on the current page if it has one.
    
    // Better yet: we create a hidden search results grid in the HTML, or just overlay them.
    // Let's create a generic search rendering function.
    renderSearchResults(results, query);
}

function renderSearchResults(results, query) {
    // Hide all pages
    Object.values(pages).forEach(page => {
        if(page) page.classList.add('hidden');
    });

    // Create or find search results container
    let searchPage = document.getElementById('search-results-page');
    if (!searchPage) {
        searchPage = document.createElement('section');
        searchPage.id = 'search-results-page';
        searchPage.className = 'page';
        
        const wrapper = document.querySelector('.content-wrapper');
        // Insert before footer/end
        wrapper.appendChild(searchPage);
    }

    searchPage.classList.remove('hidden');
    document.body.className = 'page-home'; // Default background

    // Build the HTML for results
    searchPage.innerHTML = `
        <h2 class="section-title">Search Results for "${query}"</h2>
        <p class="section-subtitle">Found ${results.length} items</p>
        <div class="product-grid" id="search-grid"></div>
    `;

    renderProducts('search-grid', results);
}

// Live typing search
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (query.length > 1) {
        performSearch();
    } else if (query.length === 0) {
        // Reset to home if cleared
        navigateTo('home');
    }
});

searchBtn.addEventListener('click', performSearch);


// Initialize Initial Renders
document.addEventListener('DOMContentLoaded', () => {
    renderProducts('furniture-grid', products.furniture);
    renderProducts('computers-grid', products.computers);
    renderProducts('mobiles-grid', products.mobiles);

    // Render Trending Categories on Home Page
    const additionalCategories = [
        { title: "Men's Fashion", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=500&q=80" },
        { title: "Women's Fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80" },
        { title: "Watches", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80" },
        { title: "Jewelry", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=500&q=80" },
        { title: "Shoes & Sneakers", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80" },
        { title: "Beauty & Makeup", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54c28?auto=format&fit=crop&w=500&q=80" },
        { title: "Skincare", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=500&q=80" },
        { title: "Fragrances", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=500&q=80" },
        { title: "Hair Care", image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=500&q=80" },
        { title: "Personal Care", image: "https://images.unsplash.com/photo-1556228720-1c2a01696bc0?auto=format&fit=crop&w=500&q=80" },
        { title: "Toys & Games", image: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=500&q=80" },
        { title: "Action Figures", image: "https://images.unsplash.com/photo-1606166325143-34e857410c5c?auto=format&fit=crop&w=500&q=80" },
        { title: "Board Games", image: "https://images.unsplash.com/photo-1610890716175-3aca3d2be3bc?auto=format&fit=crop&w=500&q=80" },
        { title: "Outdoor Play", image: "https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=500&q=80" },
        { title: "Sports Equipment", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=500&q=80" },
        { title: "Fitness Gear", image: "https://images.unsplash.com/photo-1515940175183-ee05e53137b4?auto=format&fit=crop&w=500&q=80" },
        { title: "Camping & Hiking", image: "https://images.unsplash.com/photo-1504280390237-77cfed5d804b?auto=format&fit=crop&w=500&q=80" },
        { title: "Cycling Gear", image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=500&q=80" },
        { title: "Fishing Equipment", image: "https://images.unsplash.com/photo-1544551763-92ab472cad5d?auto=format&fit=crop&w=500&q=80" },
        { title: "Automotive Parts", image: "https://images.unsplash.com/photo-1530906358829-e84b2769270f?auto=format&fit=crop&w=500&q=80" },
        { title: "Car Electronics", image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=500&q=80" },
        { title: "Motorcycle Gear", image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=500&q=80" },
        { title: "Power Tools", image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=500&q=80" },
        { title: "Hand Tools", image: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=500&q=80" },
        { title: "Electrical Supplies", image: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=500&q=80" },
        { title: "Plumbing", image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=500&q=80" },
        { title: "Pet Food", image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=500&q=80" },
        { title: "Pet Toys", image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=500&q=80" },
        { title: "Dog Beds", image: "https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=500&q=80" },
        { title: "Cat Trees", image: "https://images.unsplash.com/photo-1548802673-38020fb2370b?auto=format&fit=crop&w=500&q=80" },
        { title: "Baby Clothing", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=500&q=80" },
        { title: "Strollers", image: "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=500&q=80" },
        { title: "Baby Toys", image: "https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=500&q=80" },
        { title: "Maternity", image: "https://images.unsplash.com/photo-1530513028302-36e6327eab42?auto=format&fit=crop&w=500&q=80" },
        { title: "Books & Literature", image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=500&q=80" },
        { title: "Musical Instruments", image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=500&q=80" },
        { title: "Art Supplies", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=500&q=80" },
        { title: "Crafting", image: "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=500&q=80" },
        { title: "Office Supplies", image: "https://images.unsplash.com/photo-1505080857763-eecce7ca84f3?auto=format&fit=crop&w=500&q=80" },
        { title: "Stationery", image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=500&q=80" },
        { title: "Luggage & Travel", image: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?auto=format&fit=crop&w=500&q=80" },
        { title: "Backpacks", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80" },
        { title: "Cameras & Optics", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80" },
        { title: "Drones", image: "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=500&q=80" },
        { title: "Smart Home", image: "https://images.unsplash.com/photo-1558002038-16ef7efec435?auto=format&fit=crop&w=500&q=80" },
        { title: "Security Cameras", image: "https://images.unsplash.com/photo-1557008133-c8282362b53f?auto=format&fit=crop&w=500&q=80" },
        { title: "Headphones & Audio", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80" },
        { title: "Speakers", image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=500&q=80" },
        { title: "Groceries", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80" },
        { title: "Health Supplements", image: "https://images.unsplash.com/photo-1584308666744-24d5e4a838be?auto=format&fit=crop&w=500&q=80" }
    ];

    const categoryGrid = document.querySelector('.category-grid');
    if(categoryGrid) {
        additionalCategories.forEach(cat => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.onclick = () => exploreCategory(cat.title, cat.image);
            card.innerHTML = `
                <img src="${cat.image}" alt="${cat.title}" loading="lazy">
                <h3>${cat.title}</h3>
            `;
            categoryGrid.appendChild(card);
        });
    }
});

// Dynamic Category Generator for Trending Items
function exploreCategory(title, bannerImage) {
    let categoryPage = document.getElementById('dynamic-category-page');
    if (!categoryPage) {
        categoryPage = document.createElement('section');
        categoryPage.id = 'dynamic-category-page';
        categoryPage.className = 'page hidden';
        document.querySelector('.content-wrapper').appendChild(categoryPage);
        pages['dynamic-category-page'] = categoryPage; // Register for history API (Back button)
    }

    // Generate 50 thematic products using LoremFlickr mapped to the title
    const adjectives = ['Premium', 'Deluxe', 'Authentic', 'Certified', 'Professional', 'Elite', 'Signature', 'Ultra', 'Essential', 'Classic'];
    const formattedKeyword = encodeURIComponent(title.split(' ')[0].toLowerCase());
    
    const dynamicProducts = Array.from({length: 50}, (_, i) => {
        const randomAdj = adjectives[Math.floor(Math.random() * adjectives.length)];
        return {
            id: `dyn_${formattedKeyword}_${i}`,
            title: `${randomAdj} ${title} Item ${i+1}`,
            price: (Math.random() * 190 + 9.99).toFixed(2),
            image: `https://loremflickr.com/400/400/${formattedKeyword}?lock=${i+10}`,
            cat: title
        };
    });

    categoryPage.innerHTML = `
        <div class="category-header" style="height: 250px; background: url('${bannerImage}') center/cover; position: relative; border-radius: 12px; margin-bottom: 2rem; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.6);"></div>
            <div style="position: relative; z-index: 10; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;">
                <h2 style="font-size: 3rem; color: #fff; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.5); font-weight: 800;">${title}</h2>
                <p style="color: #eee; margin-top: 10px; font-size: 1.2rem;">Explore our curated selection</p>
            </div>
        </div>
        <div class="product-grid" id="dynamic-grid"></div>
    `;

    renderProducts('dynamic-grid', dynamicProducts);
    navigateTo('dynamic-category-page');
}


// ══════════════════════════════════════════════════════════════════
//  CATEGORY NAVIGATION SYSTEM — 10 Main Categories
// ══════════════════════════════════════════════════════════════════

const categoryData = {

    electronics: {
        label: 'Electronics', icon: 'fa-bolt',
        gradient: 'linear-gradient(135deg,#6C63FF,#3f3d99)',
        bannerImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        desc: 'Cutting-edge gadgets and tech for every lifestyle',
        subcategories: [
            { key:'all', label:'All Electronics', icon:'fa-star' },
            { key:'computers-laptops', label:'Computers & Laptops', icon:'fa-laptop' },
            { key:'mobile-tablets', label:'Mobile & Tablets', icon:'fa-mobile-screen' },
            { key:'cameras', label:'Cameras', icon:'fa-camera' },
            { key:'audio-video', label:'Audio & Video', icon:'fa-headphones' },
            { key:'gaming', label:'Gaming', icon:'fa-gamepad' }
        ],
        products: [
            { id:'e1', title:'Apple MacBook Pro M3 14"', price:1999, image:'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80', subcategory:'computers-laptops' },
            { id:'e2', title:'Dell XPS 15 OLED 2025', price:1649, image:'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80', subcategory:'computers-laptops' },
            { id:'e3', title:'Apple iPhone 15 Pro Max', price:1199, image:'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=400&q=80', subcategory:'mobile-tablets' },
            { id:'e4', title:'Samsung Galaxy S24 Ultra', price:1299, image:'https://images.unsplash.com/photo-1610940986911-396f498fd534?auto=format&fit=crop&w=400&q=80', subcategory:'mobile-tablets' },
            { id:'e5', title:'iPad Pro 12.9" M2', price:1099, image:'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80', subcategory:'mobile-tablets' },
            { id:'e6', title:'Sony Alpha A7 IV Camera', price:2499, image:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80', subcategory:'cameras' },
            { id:'e7', title:'Canon EOS R6 Mark II', price:2199, image:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80', subcategory:'cameras' },
            { id:'e8', title:'Sony WH-1000XM5 Headphones', price:349, image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80', subcategory:'audio-video' },
            { id:'e9', title:'JBL Charge 5 Bluetooth Speaker', price:179, image:'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=400&q=80', subcategory:'audio-video' },
            { id:'e10', title:'Samsung 65" QLED 4K TV', price:1299, image:'https://images.unsplash.com/photo-1593784991095-a205069533cd?auto=format&fit=crop&w=400&q=80', subcategory:'audio-video' },
            { id:'e11', title:'PlayStation 5 Console', price:499, image:'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=400&q=80', subcategory:'gaming' },
            { id:'e12', title:'Xbox Series X 1TB', price:499, image:'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?auto=format&fit=crop&w=400&q=80', subcategory:'gaming' },
            { id:'e13', title:'Nvidia RTX 4090 GPU', price:1599, image:'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=400&q=80', subcategory:'gaming' },
            { id:'e14', title:'ASUS ROG 27" Gaming Monitor', price:499, image:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80', subcategory:'computers-laptops' },
            { id:'e15', title:'Google Pixel 8 Pro', price:999, image:'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=400&q=80', subcategory:'mobile-tablets' },
            { id:'e16', title:'DJI Mini 4 Pro Drone', price:759, image:'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=400&q=80', subcategory:'cameras' },
            { id:'e17', title:'Apple AirPods Pro 2nd Gen', price:249, image:'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=400&q=80', subcategory:'audio-video' },
            { id:'e18', title:'Nintendo Switch OLED', price:349, image:'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=400&q=80', subcategory:'gaming' }
        ]
    },

    fashion: {
        label: 'Fashion', icon: 'fa-shirt',
        gradient: 'linear-gradient(135deg,#FF6B9D,#c2185b)',
        bannerImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
        desc: 'Discover the latest trends in clothing and accessories',
        subcategories: [
            { key:'all', label:'All Fashion', icon:'fa-star' },
            { key:'mens', label:"Men's Fashion", icon:'fa-person' },
            { key:'womens', label:"Women's Fashion", icon:'fa-person-dress' },
            { key:'kids', label:'Kids Fashion', icon:'fa-child-reaching' },
            { key:'footwear', label:'Footwear', icon:'fa-shoe-prints' },
            { key:'accessories', label:'Accessories', icon:'fa-glasses' }
        ],
        products: [
            { id:'f1', title:'Premium Mens Slim-Fit Suit', price:299, image:'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=400&q=80', subcategory:'mens' },
            { id:'f2', title:'Classic Denim Jacket', price:89, image:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=400&q=80', subcategory:'mens' },
            { id:'f3', title:'Women Floral Maxi Dress', price:79, image:'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=400&q=80', subcategory:'womens' },
            { id:'f4', title:'Women Blazer Jacket', price:119, image:'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=400&q=80', subcategory:'womens' },
            { id:'f5', title:'Kids Cartoon Hoodie Set', price:45, image:'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=80', subcategory:'kids' },
            { id:'f6', title:'Nike Air Max 2024 Sneakers', price:179, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', subcategory:'footwear' },
            { id:'f7', title:'Adidas Ultraboost Running Shoes', price:189, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', subcategory:'footwear' },
            { id:'f8', title:'Luxury Leather Handbag', price:249, image:'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80', subcategory:'accessories' },
            { id:'f9', title:'Polarized Sunglasses', price:59, image:'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80', subcategory:'accessories' },
            { id:'f10', title:'Stainless Steel Watch', price:199, image:'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=400&q=80', subcategory:'accessories' },
            { id:'f11', title:'Women High-Heel Boots', price:139, image:'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80', subcategory:'footwear' },
            { id:'f12', title:'Gold Chain Necklace Set', price:129, image:'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80', subcategory:'accessories' }
        ]
    },

    home_kitchen: {
        label: 'Home & Kitchen', icon: 'fa-house-chimney',
        gradient: 'linear-gradient(135deg,#FF8C42,#e64a19)',
        bannerImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80',
        desc: 'Everything you need to make your home shine',
        subcategories: [
            { key:'all', label:'All Home & Kitchen', icon:'fa-star' },
            { key:'furniture', label:'Furniture', icon:'fa-couch' },
            { key:'decor', label:'Home Decor', icon:'fa-paintbrush' },
            { key:'appliances', label:'Kitchen Appliances', icon:'fa-blender' },
            { key:'bedding', label:'Bedding', icon:'fa-bed' },
            { key:'storage', label:'Storage', icon:'fa-box' }
        ],
        products: [
            { id:'h1', title:'Modern Velvet Sofa', price:599, image:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80', subcategory:'furniture' },
            { id:'h2', title:'Minimalist Dining Table', price:349, image:'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=400&q=80', subcategory:'furniture' },
            { id:'h3', title:'Boho Macrame Wall Art', price:49, image:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80', subcategory:'decor' },
            { id:'h4', title:'Scented Luxury Candle Set', price:39, image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80', subcategory:'decor' },
            { id:'h5', title:'KitchenAid Stand Mixer', price:449, image:'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=400&q=80', subcategory:'appliances' },
            { id:'h6', title:'Instant Pot Duo 7-in-1', price:99, image:'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=400&q=80', subcategory:'appliances' },
            { id:'h7', title:'Egyptian Cotton Sheet Set Queen', price:89, image:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80', subcategory:'bedding' },
            { id:'h8', title:'Memory Foam Pillow Pair', price:59, image:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80', subcategory:'bedding' },
            { id:'h9', title:'Bamboo Closet Organizer Set', price:55, image:'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=400&q=80', subcategory:'storage' },
            { id:'h10', title:'Under-Bed Storage Boxes 3-Pack', price:35, image:'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=400&q=80', subcategory:'storage' },
            { id:'h11', title:'Air Fryer 5.8 QT Digital', price:79, image:'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=400&q=80', subcategory:'appliances' },
            { id:'h12', title:'Ergonomic Office Chair', price:299, image:'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=400&q=80', subcategory:'furniture' }
        ]
    },

    beauty: {
        label: 'Beauty & Personal Care', icon: 'fa-spa',
        gradient: 'linear-gradient(135deg,#E91E8C,#9C27B0)',
        bannerImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54c28?auto=format&fit=crop&w=1200&q=80',
        desc: 'Glow up with premium skincare, makeup and more',
        subcategories: [
            { key:'all', label:'All Beauty', icon:'fa-star' },
            { key:'skincare', label:'Skincare', icon:'fa-droplet' },
            { key:'makeup', label:'Makeup', icon:'fa-wand-sparkles' },
            { key:'haircare', label:'Haircare', icon:'fa-scissors' },
            { key:'fragrance', label:'Fragrances', icon:'fa-wind' },
            { key:'personal-care', label:'Personal Care', icon:'fa-hand-sparkles' }
        ],
        products: [
            { id:'b1', title:'CeraVe Moisturizing Cream 19oz', price:19, image:'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80', subcategory:'skincare' },
            { id:'b2', title:'La Roche-Posay Sunscreen SPF50', price:25, image:'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80', subcategory:'skincare' },
            { id:'b3', title:'NARS Radiant Creamy Concealer', price:32, image:'https://images.unsplash.com/photo-1522335789203-aabd1fc54c28?auto=format&fit=crop&w=400&q=80', subcategory:'makeup' },
            { id:'b4', title:'Charlotte Tilbury Pillow Talk Lipstick', price:34, image:'https://images.unsplash.com/photo-1522335789203-aabd1fc54c28?auto=format&fit=crop&w=400&q=80', subcategory:'makeup' },
            { id:'b5', title:'Dyson Airwrap Multi-Styler', price:599, image:'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=400&q=80', subcategory:'haircare' },
            { id:'b6', title:'OGX Argan Oil Hair Serum', price:12, image:'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=400&q=80', subcategory:'haircare' },
            { id:'b7', title:'Chanel No5 Eau de Parfum 100ml', price:149, image:'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80', subcategory:'fragrance' },
            { id:'b8', title:'Dior Sauvage EDT 200ml', price:129, image:'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80', subcategory:'fragrance' },
            { id:'b9', title:'Oral-B Pro 1000 Electric Toothbrush', price:49, image:'https://images.unsplash.com/photo-1556228720-1c2a01696bc0?auto=format&fit=crop&w=400&q=80', subcategory:'personal-care' },
            { id:'b10', title:'Philips Norelco Shaver 9000', price:249, image:'https://images.unsplash.com/photo-1556228720-1c2a01696bc0?auto=format&fit=crop&w=400&q=80', subcategory:'personal-care' }
        ]
    },

    sports: {
        label: 'Sports & Fitness', icon: 'fa-dumbbell',
        gradient: 'linear-gradient(135deg,#00BCD4,#006064)',
        bannerImage: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80',
        desc: 'Gear up and reach your fitness goals',
        subcategories: [
            { key:'all', label:'All Sports', icon:'fa-star' },
            { key:'equipment', label:'Exercise Equipment', icon:'fa-dumbbell' },
            { key:'shoes', label:'Sports Shoes', icon:'fa-shoe-prints' },
            { key:'yoga', label:'Yoga & Fitness', icon:'fa-person-walking' },
            { key:'outdoor', label:'Outdoor Sports', icon:'fa-mountain-sun' }
        ],
        products: [
            { id:'s1', title:'Adjustable Dumbbell Set 5-50 lbs', price:349, image:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', subcategory:'equipment' },
            { id:'s2', title:'NordicTrack Treadmill T 6.5 Si', price:999, image:'https://images.unsplash.com/photo-1515940175183-ee05e53137b4?auto=format&fit=crop&w=400&q=80', subcategory:'equipment' },
            { id:'s3', title:'Bowflex SelectTech 552', price:429, image:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80', subcategory:'equipment' },
            { id:'s4', title:'Nike React Infinity Run Sneakers', price:159, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', subcategory:'shoes' },
            { id:'s5', title:'Brooks Ghost 15 Running Shoes', price:139, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', subcategory:'shoes' },
            { id:'s6', title:'Liforme Premium Yoga Mat', price:149, image:'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=400&q=80', subcategory:'yoga' },
            { id:'s7', title:'Gaiam Yoga Block and Strap Set', price:29, image:'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=400&q=80', subcategory:'yoga' },
            { id:'s8', title:'Osprey Atmos 65 Hiking Backpack', price:279, image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80', subcategory:'outdoor' },
            { id:'s9', title:'Coleman 4-Person Camping Tent', price:149, image:'https://images.unsplash.com/photo-1504280390237-77cfed5d804b?auto=format&fit=crop&w=400&q=80', subcategory:'outdoor' }
        ]
    },

    books: {
        label: 'Books & Stationery', icon: 'fa-book-open',
        gradient: 'linear-gradient(135deg,#4CAF50,#1B5E20)',
        bannerImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=80',
        desc: 'Feed your mind with books, art and office supplies',
        subcategories: [
            { key:'all', label:'All Books & Stationery', icon:'fa-star' },
            { key:'books', label:'Books', icon:'fa-book' },
            { key:'office', label:'Office Supplies', icon:'fa-briefcase' },
            { key:'art', label:'Art Supplies', icon:'fa-paintbrush' },
            { key:'notebooks', label:'Notebooks', icon:'fa-note-sticky' }
        ],
        products: [
            { id:'bk1', title:'Atomic Habits by James Clear', price:18, image:'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80', subcategory:'books' },
            { id:'bk2', title:'The Psychology of Money', price:16, image:'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80', subcategory:'books' },
            { id:'bk3', title:'Deep Work by Cal Newport', price:17, image:'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=80', subcategory:'books' },
            { id:'bk4', title:'Staedtler Premium Pen Set 36pcs', price:24, image:'https://images.unsplash.com/photo-1505080857763-eecce7ca84f3?auto=format&fit=crop&w=400&q=80', subcategory:'office' },
            { id:'bk5', title:'HP LaserJet Pro Printer', price:249, image:'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=400&q=80', subcategory:'office' },
            { id:'bk6', title:'Winsor and Newton Watercolor Set', price:45, image:'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80', subcategory:'art' },
            { id:'bk7', title:'Moleskine Classic Hardcover A5', price:22, image:'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80', subcategory:'notebooks' },
            { id:'bk8', title:'Leuchtturm1917 Bullet Journal', price:26, image:'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80', subcategory:'notebooks' }
        ]
    },

    toys: {
        label: 'Toys & Games', icon: 'fa-puzzle-piece',
        gradient: 'linear-gradient(135deg,#FFC107,#E65100)',
        bannerImage: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1200&q=80',
        desc: 'Fun and learning for kids and kids at heart',
        subcategories: [
            { key:'all', label:'All Toys & Games', icon:'fa-star' },
            { key:'kids-toys', label:'Kids Toys', icon:'fa-child-reaching' },
            { key:'educational', label:'Educational Toys', icon:'fa-graduation-cap' },
            { key:'board-games', label:'Board Games', icon:'fa-chess' },
            { key:'action-figures', label:'Action Figures', icon:'fa-robot' }
        ],
        products: [
            { id:'t1', title:'LEGO Technic Bugatti Chiron', price:349, image:'https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=400&q=80', subcategory:'educational' },
            { id:'t2', title:'Barbie Dreamhouse 2024 Edition', price:199, image:'https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=400&q=80', subcategory:'kids-toys' },
            { id:'t3', title:'Nerf Elite 2.0 Commander Blaster', price:29, image:'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=400&q=80', subcategory:'kids-toys' },
            { id:'t4', title:'Catan Base Board Game', price:45, image:'https://images.unsplash.com/photo-1610890716175-3aca3d2be3bc?auto=format&fit=crop&w=400&q=80', subcategory:'board-games' },
            { id:'t5', title:'Monopoly Classic Edition', price:25, image:'https://images.unsplash.com/photo-1610890716175-3aca3d2be3bc?auto=format&fit=crop&w=400&q=80', subcategory:'board-games' },
            { id:'t6', title:'Marvel Spider-Man Action Figure 12"', price:29, image:'https://images.unsplash.com/photo-1606166325143-34e857410c5c?auto=format&fit=crop&w=400&q=80', subcategory:'action-figures' },
            { id:'t7', title:'Hot Wheels Ultimate Garage Playset', price:99, image:'https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=400&q=80', subcategory:'kids-toys' },
            { id:'t8', title:'VTech Learning Laptop Toddler Toy', price:39, image:'https://images.unsplash.com/photo-1596461404969-9ce20c71c7e0?auto=format&fit=crop&w=400&q=80', subcategory:'educational' }
        ]
    },

    automotive: {
        label: 'Automotive', icon: 'fa-car',
        gradient: 'linear-gradient(135deg,#607D8B,#263238)',
        bannerImage: 'https://images.unsplash.com/photo-1530906358829-e84b2769270f?auto=format&fit=crop&w=1200&q=80',
        desc: 'Keep your ride looking and performing its best',
        subcategories: [
            { key:'all', label:'All Automotive', icon:'fa-star' },
            { key:'car-accessories', label:'Car Accessories', icon:'fa-car-side' },
            { key:'bike', label:'Bike Accessories', icon:'fa-bicycle' },
            { key:'car-care', label:'Car Care', icon:'fa-spray-can-sparkles' },
            { key:'tools', label:'Tools', icon:'fa-wrench' }
        ],
        products: [
            { id:'a1', title:'Garmin DriveSmart 76 GPS Navigator', price:249, image:'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=400&q=80', subcategory:'car-accessories' },
            { id:'a2', title:'70mai Dash Cam Pro 4K', price:99, image:'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=400&q=80', subcategory:'car-accessories' },
            { id:'a3', title:'All-Season Tire 225/45 R17', price:149, image:'https://images.unsplash.com/photo-1530906358829-e84b2769270f?auto=format&fit=crop&w=400&q=80', subcategory:'car-accessories' },
            { id:'a4', title:'Gold Class Car Wash Complete Kit', price:29, image:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80', subcategory:'car-care' },
            { id:'a5', title:'Professional Scratch Remover Kit', price:19, image:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80', subcategory:'car-care' },
            { id:'a6', title:'DeWalt 20V MAX Cordless Drill Set', price:199, image:'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&q=80', subcategory:'tools' },
            { id:'a7', title:'Stanley Socket Wrench Set 40pcs', price:65, image:'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=400&q=80', subcategory:'tools' },
            { id:'a8', title:'Shimano Road Bike Pedals Pair', price:89, image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80', subcategory:'bike' },
            { id:'a9', title:'Abus U-Lock Bike Security 15mm', price:45, image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80', subcategory:'bike' }
        ]
    },

    health: {
        label: 'Health & Wellness', icon: 'fa-heart-pulse',
        gradient: 'linear-gradient(135deg,#4DB6AC,#004D40)',
        bannerImage: 'https://images.unsplash.com/photo-1584308666744-24d5e4a838be?auto=format&fit=crop&w=1200&q=80',
        desc: 'Invest in your health with proven wellness products',
        subcategories: [
            { key:'all', label:'All Health', icon:'fa-star' },
            { key:'supplements', label:'Vitamins & Supplements', icon:'fa-capsules' },
            { key:'medical', label:'Medical Devices', icon:'fa-stethoscope' },
            { key:'monitors', label:'Health Monitors', icon:'fa-heart-pulse' },
            { key:'trackers', label:'Fitness Trackers', icon:'fa-watch' }
        ],
        products: [
            { id:'hw1', title:'Garden of Life Multi for Men 90ct', price:35, image:'https://images.unsplash.com/photo-1584308666744-24d5e4a838be?auto=format&fit=crop&w=400&q=80', subcategory:'supplements' },
            { id:'hw2', title:'Optimum Nutrition Whey Protein 5lb', price:69, image:'https://images.unsplash.com/photo-1584308666744-24d5e4a838be?auto=format&fit=crop&w=400&q=80', subcategory:'supplements' },
            { id:'hw3', title:'Omron Platinum Blood Pressure Monitor', price:79, image:'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=400&q=80', subcategory:'medical' },
            { id:'hw4', title:'Pulse Oximeter SpO2 Fingertip Clip', price:19, image:'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=400&q=80', subcategory:'medical' },
            { id:'hw5', title:'Withings Body+ Smart Scale WiFi', price:99, image:'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=400&q=80', subcategory:'monitors' },
            { id:'hw6', title:'Apple Watch Series 9 GPS 45mm', price:429, image:'https://images.unsplash.com/photo-1434493789847-2f02b3aff7bd?auto=format&fit=crop&w=400&q=80', subcategory:'trackers' },
            { id:'hw7', title:'Fitbit Charge 6 Activity Tracker', price:159, image:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=400&q=80', subcategory:'trackers' },
            { id:'hw8', title:'Garmin Forerunner 265 Running Watch', price:449, image:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=400&q=80', subcategory:'trackers' }
        ]
    },

    grocery: {
        label: 'Grocery & Food', icon: 'fa-basket-shopping',
        gradient: 'linear-gradient(135deg,#8BC34A,#33691E)',
        bannerImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
        desc: 'Fresh, organic and packaged groceries delivered fast',
        subcategories: [
            { key:'all', label:'All Grocery', icon:'fa-star' },
            { key:'fruits', label:'Fresh Fruits', icon:'fa-apple-whole' },
            { key:'vegetables', label:'Vegetables', icon:'fa-leaf' },
            { key:'packaged', label:'Packaged Foods', icon:'fa-box-open' },
            { key:'beverages', label:'Beverages', icon:'fa-mug-saucer' },
            { key:'snacks', label:'Snacks', icon:'fa-cookie-bite' }
        ],
        products: [
            { id:'g1', title:'Organic Mixed Berry Box 2 kg', price:14, image:'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=400&q=80', subcategory:'fruits' },
            { id:'g2', title:'Premium Avocado Pack of 6', price:9, image:'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=400&q=80', subcategory:'fruits' },
            { id:'g3', title:'Organic Baby Spinach 500 g', price:6, image:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&q=80', subcategory:'vegetables' },
            { id:'g4', title:'Italian Pasta Variety Pack 5 kg', price:22, image:'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80', subcategory:'packaged' },
            { id:'g5', title:'Lavazza Qualita Rossa Coffee 1 kg', price:18, image:'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=400&q=80', subcategory:'beverages' },
            { id:'g6', title:'Evian Natural Spring Water 24 Pack', price:25, image:'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=400&q=80', subcategory:'beverages' },
            { id:'g7', title:'Classic Potato Chips Party Size', price:8, image:'https://images.unsplash.com/photo-1578910088776-c78c03c84a74?auto=format&fit=crop&w=400&q=80', subcategory:'snacks' },
            { id:'g8', title:'Dark Chocolate Nuts Bar 12-Pack', price:15, image:'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=400&q=80', subcategory:'snacks' }
        ]
    }
};

// ── State ────────────────────────────────────────────────────────────────────
let currentCategoryKey = null;
let currentCategoryProducts = [];

// ── Core Functions ────────────────────────────────────────────────────────────

/** Open a top-level category page */
function openCategory(catKey) {
    const cat = categoryData[catKey];
    if (!cat) return;

    currentCategoryKey = catKey;
    currentCategoryProducts = [...cat.products];

    // Hero
    const hero = document.getElementById('cat-hero');
    if (hero) hero.style.backgroundImage = `url('${cat.bannerImage}')`;
    const heroIcon = document.getElementById('cat-hero-icon');
    if (heroIcon) {
        heroIcon.innerHTML = `<i class="fa-solid ${cat.icon}"></i>`;
        heroIcon.style.background = cat.gradient;
    }
    const heroTitle = document.getElementById('cat-hero-title');
    if (heroTitle) heroTitle.textContent = cat.label;
    const heroDesc = document.getElementById('cat-hero-desc');
    if (heroDesc) heroDesc.textContent = cat.desc;

    // Breadcrumb
    const crumbCat = document.getElementById('crumb-cat');
    if (crumbCat) crumbCat.textContent = cat.label;
    const crumbWrap = document.getElementById('crumb-subcat-wrap');
    if (crumbWrap) crumbWrap.classList.add('hidden');

    // Subcategory chips
    const chipsEl = document.getElementById('cat-subcat-chips');
    if (chipsEl) {
        chipsEl.innerHTML = '';
        cat.subcategories.forEach(sub => {
            const chip = document.createElement('button');
            chip.className = 'cat-chip' + (sub.key === 'all' ? ' active' : '');
            chip.dataset.subkey = sub.key;
            chip.innerHTML = `<i class="fa-solid ${sub.icon}"></i> ${sub.label}`;
            chip.onclick = () => filterCategoryProducts(catKey, sub.key, chip, sub.label);
            chipsEl.appendChild(chip);
        });
    }

    // Render products
    renderCategoryProducts(currentCategoryProducts);

    // Reset sort
    const sortEl = document.getElementById('cat-sort-select');
    if (sortEl) sortEl.value = 'default';

    // SPA navigation
    window.history.pushState({ id: 'category-page', cat: catKey }, '', `#category/${catKey}`);
    Object.values(pages).forEach(p => { if (p) p.classList.add('hidden'); });
    if (pages['category-page']) pages['category-page'].classList.remove('hidden');
    document.body.className = 'page-home';
    window.scrollTo(0, 0);
    if (mobileMenu) mobileMenu.classList.remove('active');
}

/** Filter by subcategory chip */
function filterCategoryProducts(catKey, subKey, chipEl, subLabel) {
    const cat = categoryData[catKey];
    if (!cat) return;

    document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
    if (chipEl) chipEl.classList.add('active');

    const subcatWrap = document.getElementById('crumb-subcat-wrap');
    if (subKey === 'all') {
        if (subcatWrap) subcatWrap.classList.add('hidden');
        currentCategoryProducts = [...cat.products];
    } else {
        if (document.getElementById('crumb-subcat')) document.getElementById('crumb-subcat').textContent = subLabel;
        if (subcatWrap) subcatWrap.classList.remove('hidden');
        currentCategoryProducts = cat.products.filter(p => p.subcategory === subKey);
    }

    const sortVal = (document.getElementById('cat-sort-select') || {}).value || 'default';
    const sorted = applySortLogic(currentCategoryProducts, sortVal);
    renderCategoryProducts(sorted);
}

/** Sort current products */
function sortCategoryProducts(sortVal) {
    const sorted = applySortLogic(currentCategoryProducts, sortVal);
    renderCategoryProducts(sorted);
}

function applySortLogic(arr, sortVal) {
    const sorted = [...arr];
    if (sortVal === 'price-low')  sorted.sort((a, b) => a.price - b.price);
    if (sortVal === 'price-high') sorted.sort((a, b) => b.price - a.price);
    if (sortVal === 'name-az')    sorted.sort((a, b) => a.title.localeCompare(b.title));
    return sorted;
}

/** Render products into #category-product-grid */
function renderCategoryProducts(productList) {
    const grid = document.getElementById('category-product-grid');
    const countEl = document.getElementById('cat-results-count');
    if (!grid) return;

    grid.innerHTML = '';
    if (countEl) countEl.textContent = `${productList.length} product${productList.length !== 1 ? 's' : ''} found`;

    if (productList.length === 0) {
        grid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-muted,#888)">
                <i class="fa-solid fa-box-open" style="font-size:3.5rem;margin-bottom:16px;opacity:.4;display:block"></i>
                <h3 style="margin:0 0 8px">No products found</h3>
                <p style="margin:0">Try a different subcategory filter.</p>
            </div>`;
        return;
    }

    productList.forEach(prod => {
        grid.appendChild(createProductCard(prod, prod.subcategory || 'general'));
    });
}

// ── Wire existing home category cards → openCategory ─────────────────────────
const _originalExplore = typeof exploreCategory !== 'undefined' ? exploreCategory : null;
const categoryKeyMap = {
    "Men's Fashion":'fashion', "Women's Fashion":'fashion',
    'Watches':'fashion', 'Jewelry':'fashion', 'Shoes & Sneakers':'fashion',
    'Beauty & Makeup':'beauty', 'Skincare':'beauty', 'Fragrances':'beauty',
    'Hair Care':'beauty', 'Personal Care':'beauty',
    'Toys & Games':'toys', 'Action Figures':'toys', 'Board Games':'toys',
    'Outdoor Play':'sports', 'Sports Equipment':'sports', 'Fitness Gear':'sports',
    'Camping & Hiking':'sports', 'Cycling Gear':'sports', 'Fishing Equipment':'sports',
    'Automotive Parts':'automotive', 'Car Electronics':'automotive',
    'Motorcycle Gear':'automotive', 'Power Tools':'automotive',
    'Hand Tools':'automotive', 'Electrical Supplies':'automotive', 'Plumbing':'automotive',
    'Pet Food':'grocery', 'Pet Toys':'grocery',
    'Baby Clothing':'fashion', 'Baby Toys':'toys',
    'Books & Literature':'books', 'Office Supplies':'books',
    'Art Supplies':'books', 'Stationery':'books',
    'Groceries':'grocery', 'Health Supplements':'health',
    'Cameras & Optics':'electronics', 'Drones':'electronics',
    'Smart Home':'electronics', 'Security Cameras':'electronics',
    'Headphones & Audio':'electronics', 'Speakers':'electronics',
    'Musical Instruments':'books', 'Crafting':'books', 'Luggage & Travel':'fashion',
    'Backpacks':'fashion', 'Strollers':'home_kitchen', 'Maternity':'fashion',
    'Dog Beds':'home_kitchen', 'Cat Trees':'home_kitchen',
};

// Override exploreCategory globally
window.exploreCategory = function(title, bannerImage) {
    const catKey = categoryKeyMap[title];
    if (catKey && categoryData[catKey]) {
        openCategory(catKey);
    } else if (_originalExplore) {
        _originalExplore(title, bannerImage);
    }
};

// Handle popstate for category page
window.addEventListener('popstate', function(evt) {
    if (evt.state && evt.state.cat && categoryData[evt.state.cat]) {
        openCategory(evt.state.cat);
    }
}, { capture: true });
