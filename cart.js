// Global variables
let cart = [];
let selectedShipping = 'lagos-standard';
let promoCode = '';
let discount = 0;

// Exchange rate (1 USD = 800 NGN approximately)
const USD_TO_NGN = 800;

// Promo codes
const promoCodes = {
  'WELCOME10': 10,
  'SAVE20': 20,
  'FIRST15': 15,
  'NEWUSER': 25
};

// Sample product data for recommendations
const sampleProducts = [
  {
    id: 1,
    title: "Classic White T-Shirt",
    price: 10.625, // $10.625 = ₦8,500
    images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>White T-Shirt</text></svg>"],
    category: { name: "Clothing" }
  },
  {
    id: 2,
    title: "Slim Fit Jeans",
    price: 18.75, // $18.75 = ₦15,000
    images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>Slim Jeans</text></svg>"],
    category: { name: "Clothing" }
  },
  {
    id: 3,
    title: "Leather Sneakers",
    price: 27.5, // $27.5 = ₦22,000
    images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>Sneakers</text></svg>"],
    category: { name: "Shoes" }
  },
  {
    id: 4,
    title: "Summer Dress",
    price: 15.625, // $15.625 = ₦12,500
    images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>Summer Dress</text></svg>"],
    category: { name: "Dresses" }
  }
];

// Initialize cart from memory (since localStorage isn't available)
function initializeCart() {
  // Add some sample items to cart for demonstration
  if (cart.length === 0) {
    cart = [
      {
        id: 1,
        title: "Classic White T-Shirt",
        price: 10.625,
        quantity: 2,
        images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>White T-Shirt</text></svg>"],
        category: { name: "Clothing" },
        selectedSize: "M",
        selectedColor: "White"
      },
      {
        id: 2,
        title: "Slim Fit Jeans",
        price: 18.75,
        quantity: 1,
        images: ["data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect fill='%23f5f2ed' width='200' height='200'/><text x='100' y='100' text-anchor='middle' fill='%23666' font-size='14'>Slim Jeans</text></svg>"],
        category: { name: "Clothing" },
        selectedSize: "32",
        selectedColor: "Blue"
      }
    ];
  }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
  initializeCart();
  updateCartCount();
  displayCartItems();
  setupEventListeners();
  fetchRecommendedProducts();
});

// Setup event listeners
function setupEventListeners() {
  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

  if (mobileMenuBtn && mobileMenu && mobileMenuClose && mobileMenuOverlay) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.add('active');
      mobileMenuOverlay.classList.remove('hidden');
    });

    const closeMobileMenu = () => {
      mobileMenu.classList.remove('active');
      mobileMenuOverlay.classList.add('hidden');
    };

    mobileMenuClose.addEventListener('click', closeMobileMenu);
    mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }

  // Shipping options
  document.querySelectorAll('.shipping-option').forEach(option => {
    option.addEventListener('click', () => selectShipping(option));
  });

  // Promo code
  const applyPromoBtn = document.getElementById('apply-promo-btn');
  const promoCodeInput = document.getElementById('promo-code');
  
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', applyPromoCode);
  }
  
  if (promoCodeInput) {
    promoCodeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') applyPromoCode();
    });
  }

  // Clear cart
  const clearCartBtn = document.getElementById('clear-cart-btn');
  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', clearCart);
  }

  // Checkout
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', proceedToCheckout);
  }

  // Select default shipping
  const firstShippingOption = document.querySelector('.shipping-option');
  if (firstShippingOption) {
    selectShipping(firstShippingOption);
  }
}

// Display cart items
function displayCartItems() {
  const container = document.getElementById('cart-items-container');
  const emptyCart = document.getElementById('empty-cart');
  const cartContent = document.getElementById('cart-content');

  if (!container || !emptyCart || !cartContent) return;

  if (cart.length === 0) {
    emptyCart.classList.remove('hidden');
    cartContent.classList.add('hidden');
    return;
  }

  emptyCart.classList.add('hidden');
  cartContent.classList.remove('hidden');
  container.innerHTML = '';

  cart.forEach((item, index) => {
    const cartItem = createCartItemHTML(item, index);
    container.appendChild(cartItem);
  });

  updateOrderSummary();
}

// Create cart item HTML
function createCartItemHTML(item, index) {
  const itemDiv = document.createElement('div');
  itemDiv.className = 'cart-item p-4 rounded-lg bg-white';
  
  const priceInNaira = Math.round(item.price * USD_TO_NGN);
  const totalPrice = priceInNaira * item.quantity;

  itemDiv.innerHTML = `
    <div class="flex flex-col sm:flex-row gap-4">
      <!-- Product Image -->
      <div class="flex-shrink-0">
        <img src="${item.images[0]}" 
             alt="${item.title}" 
             class="w-24 h-24 object-cover rounded"
             onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect fill=\"%23f5f2ed\" width=\"100\" height=\"100\"/><text x=\"50\" y=\"55\" text-anchor=\"middle\" fill=\"%23666\">No Image</text></svg>'">
      </div>

      <!-- Product Details -->
      <div class="flex-1 min-w-0">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between mb-2">
          <div>
            <h3 class="font-medium text-gray-900 text-sm sm:text-base mb-1">${item.title}</h3>
            <p class="text-xs text-gray-500">${item.category.name}</p>
            ${item.selectedSize ? `<p class="text-xs text-gray-500">Size: ${item.selectedSize}</p>` : ''}
            ${item.selectedColor ? `<p class="text-xs text-gray-500">Color: ${item.selectedColor}</p>` : ''}
          </div>
          <button onclick="removeFromCart(${index})" 
                  class="text-gray-400 hover:text-red-600 transition-colors self-start sm:self-center mt-2 sm:mt-0">
            <i class="fas fa-times text-sm"></i>
          </button>
        </div>

        <!-- Quantity and Price -->
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <button onclick="decreaseQuantity(${index})" 
                    class="quantity-btn rounded ${item.quantity <= 1 ? 'opacity-50' : ''}" 
                    ${item.quantity <= 1 ? 'disabled' : ''}>
              <i class="fas fa-minus text-xs"></i>
            </button>
            <span class="text-sm font-medium px-3">${item.quantity}</span>
            <button onclick="increaseQuantity(${index})" class="quantity-btn rounded">
              <i class="fas fa-plus text-xs"></i>
            </button>
          </div>
          
          <div class="text-right">
            <div class="text-sm text-gray-500">₦${priceInNaira.toLocaleString()} each</div>
            <div class="font-bold text-black">₦${totalPrice.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  `;

  return itemDiv;
}

// Remove item from cart
function removeFromCart(index) {
  if (index < 0 || index >= cart.length) return;
  
  const item = cart[index];
  cart.splice(index, 1);
  displayCartItems();
  updateCartCount();
  showNotification(`${item.title} removed from cart`, 'success');
}

// Increase quantity
function increaseQuantity(index) {
  if (index < 0 || index >= cart.length) return;
  
  cart[index].quantity++;
  displayCartItems();
  updateCartCount();
}

// Decrease quantity
function decreaseQuantity(index) {
  if (index < 0 || index >= cart.length) return;
  
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
    displayCartItems();
    updateCartCount();
  }
}

// Clear entire cart
function clearCart() {
  if (confirm('Are you sure you want to clear your cart?')) {
    cart = [];
    displayCartItems();
    updateCartCount();
    showNotification('Cart cleared', 'success');
  }
}

// Update cart count in header
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartCount = document.getElementById('cart-count');
  const mobileCartCount = document.getElementById('mobile-cart-count');
  
  if (cartCount) {
    if (count > 0) {
      cartCount.textContent = count;
      cartCount.classList.remove('hidden');
    } else {
      cartCount.classList.add('hidden');
    }
  }
  
  if (mobileCartCount) {
    if (count > 0) {
      mobileCartCount.textContent = count;
      mobileCartCount.classList.remove('hidden');
    } else {
      mobileCartCount.classList.add('hidden');
    }
  }
}

// Select shipping option
function selectShipping(option) {
  if (!option) return;
  
  document.querySelectorAll('.shipping-option').forEach(opt => opt.classList.remove('selected'));
  option.classList.add('selected');
  selectedShipping = option.getAttribute('data-shipping');
  updateOrderSummary();
}

// Apply promo code
function applyPromoCode() {
  const promoCodeInput = document.getElementById('promo-code');
  const message = document.getElementById('promo-message');
  
  if (!promoCodeInput || !message) return;
  
  const code = promoCodeInput.value.trim().toUpperCase();
  
  if (promoCodes[code]) {
    promoCode = code;
    discount = promoCodes[code];
    message.textContent = `Promo code applied: -${discount}%`;
    message.className = 'text-green-600 text-sm mt-2';
    message.classList.remove('hidden');
    
    const discountRow = document.getElementById('discount-row');
    if (discountRow) {
      discountRow.classList.remove('hidden');
    }
  } else {
    promoCode = '';
    discount = 0;
    message.textContent = 'Invalid promo code.';
    message.className = 'text-red-600 text-sm mt-2';
    message.classList.remove('hidden');
    
    const discountRow = document.getElementById('discount-row');
    if (discountRow) {
      discountRow.classList.add('hidden');
    }
  }
  updateOrderSummary();
}

// Update order summary
function updateOrderSummary() {
  const subtotalInUSD = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  const subtotal = Math.round(subtotalInUSD * USD_TO_NGN);
  const itemsCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  
  // Calculate shipping
  let shipping = 0;
  if (selectedShipping === 'lagos-express') shipping = 2000;
  else if (selectedShipping === 'nigeria-standard') shipping = 3000;
  else if (selectedShipping === 'nigeria-express') shipping = 5000;
  
  // Calculate discount
  const discountAmount = discount ? Math.round((subtotal * discount) / 100) : 0;
  
  // Calculate VAT (7.5% on subtotal after discount)
  const vat = Math.round(0.075 * (subtotal - discountAmount));
  
  // Calculate total
  const total = subtotal - discountAmount + shipping + vat;
  
  // Update DOM elements
  const subtotalEl = document.getElementById('subtotal');
  const totalItemsEl = document.getElementById('total-items');
  const shippingCostEl = document.getElementById('shipping-cost');
  const discountAmountEl = document.getElementById('discount-amount');
  const vatAmountEl = document.getElementById('vat-amount');
  const totalCostEl = document.getElementById('total-cost');
  const discountRow = document.getElementById('discount-row');
  
  if (subtotalEl) subtotalEl.textContent = `₦${subtotal.toLocaleString()}`;
  if (totalItemsEl) totalItemsEl.textContent = itemsCount;
  if (shippingCostEl) shippingCostEl.textContent = `₦${shipping.toLocaleString()}`;
  if (discountAmountEl) discountAmountEl.textContent = `-₦${discountAmount.toLocaleString()}`;
  if (vatAmountEl) vatAmountEl.textContent = `₦${vat.toLocaleString()}`;
  if (totalCostEl) totalCostEl.textContent = `₦${total.toLocaleString()}`;
  
  if (discountRow) {
    if (discountAmount > 0) {
      discountRow.classList.remove('hidden');
    } else {
      discountRow.classList.add('hidden');
    }
  }
}

// Show notification
function showNotification(message, type = 'success') {
  const container = document.getElementById('notification-container');
  if (!container) return;
  
  const notification = document.createElement('div');
  notification.className = `notification bg-${type === 'success' ? 'green' : 'red'}-500 text-white px-4 py-2 rounded shadow-lg`;
  notification.textContent = message;
  
  container.appendChild(notification);
  
  // Auto-remove notification after 3 seconds
  setTimeout(() => {
    if (notification && notification.parentNode) {
      notification.remove();
    }
  }, 3000);
}

// Proceed to checkout
function proceedToCheckout() {
  if (cart.length === 0) {
    showNotification('Your cart is empty.', 'error');
    return;
  }
  
  // Validate shipping selection
  if (!selectedShipping) {
    showNotification('Please select a shipping option.', 'error');
    return;
  }
  
  showNotification('Proceeding to checkout...', 'success');
  
  // Simulate checkout process
  setTimeout(() => {
    // In a real app, this would redirect to checkout page
    // window.location.href = 'checkout.html';
    showNotification('Checkout functionality would be implemented here.', 'success');
  }, 1000);
}

// Fetch recommended products (placeholder)
function fetchRecommendedProducts() {
  const loadingEl = document.getElementById('recommended-products-loading');
  const productsEl = document.getElementById('recommended-products');
  
  if (!loadingEl || !productsEl) return;
  
  // Simulate loading
  setTimeout(() => {
    loadingEl.style.display = 'none';
    productsEl.classList.remove('hidden');
    
    productsEl.innerHTML = sampleProducts.map(product => {
      const priceInNaira = Math.round(product.price * USD_TO_NGN);
      return `
        <div class="product-card p-4 bg-white rounded-lg hover:shadow-md transition-shadow cursor-pointer" onclick="addToCartFromRecommended(${product.id})">
          <img src="${product.images[0]}" 
               class="w-full h-40 object-cover rounded mb-2" 
               alt="${product.title}"
               onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><rect fill=\"%23f5f2ed\" width=\"200\" height=\"200\"/><text x=\"100\" y=\"100\" text-anchor=\"middle\" fill=\"%23666\" font-size=\"14\">${product.title}</text></svg>'">
          <div class="font-medium text-sm">${product.title}</div>
          <div class="text-gray-600 text-sm">₦${priceInNaira.toLocaleString()}</div>
          <button class="mt-2 text-xs bg-black text-white px-3 py-1 rounded hover:bg-gray-800 transition-colors">
            Add to Cart
          </button>
        </div>
      `;
    }).join('');
  }, 1000);
}

// Add product to cart from recommendations
function addToCartFromRecommended(productId) {
  const product = sampleProducts.find(p => p.id === productId);
  if (!product) return;
  
  // Check if product already exists in cart
  const existingItemIndex = cart.findIndex(item => item.id === product.id);
  
  if (existingItemIndex !== -1) {
    // Increase quantity if already in cart
    cart[existingItemIndex].quantity++;
  } else {
    // Add new item to cart
    cart.push({
      ...product,
      quantity: 1,
      selectedSize: null,
      selectedColor: null
    });
  }
  
  updateCartCount();
  displayCartItems();
  showNotification(`${product.title} added to cart`, 'success');
}

// Expose functions to global scope for inline onclick handlers
window.removeFromCart = removeFromCart;
window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.addToCartFromRecommended = addToCartFromRecommended;