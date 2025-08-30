// Global variables
let cartItems = [];
let products = [];
let selectedShipping = 'standard';
let selectedPayment = 'card';

// Exchange rate (1 USD = 800 NGN approximately)
const USD_TO_NGN = 800;

// Fallback sample data in case API fails
const fallbackCartData = [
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

// Nigerian states data for validation
const nigerianStates = {
  'abia': 'Abia',
  'adamawa': 'Adamawa',
  'akwa-ibom': 'Akwa Ibom',
  'anambra': 'Anambra',
  'bauchi': 'Bauchi',
  'bayelsa': 'Bayelsa',
  'benue': 'Benue',
  'borno': 'Borno',
  'cross-river': 'Cross River',
  'delta': 'Delta',
  'ebonyi': 'Ebonyi',
  'edo': 'Edo',
  'ekiti': 'Ekiti',
  'enugu': 'Enugu',
  'gombe': 'Gombe',
  'imo': 'Imo',
  'jigawa': 'Jigawa',
  'kaduna': 'Kaduna',
  'kano': 'Kano',
  'katsina': 'Katsina',
  'kebbi': 'Kebbi',
  'kogi': 'Kogi',
  'kwara': 'Kwara',
  'lagos': 'Lagos',
  'nasarawa': 'Nasarawa',
  'niger': 'Niger',
  'ogun': 'Ogun',
  'ondo': 'Ondo',
  'osun': 'Osun',
  'oyo': 'Oyo',
  'plateau': 'Plateau',
  'rivers': 'Rivers',
  'sokoto': 'Sokoto',
  'taraba': 'Taraba',
  'yobe': 'Yobe',
  'zamfara': 'Zamfara',
  'fct': 'Federal Capital Territory'
};

// Initialize the checkout page
document.addEventListener('DOMContentLoaded', async function() {
  await initializeCart(); // Now async to wait for API
  setupEventListeners();
  setupFormValidation();
});

// Initialize cart data - fetch from API or use fallback
async function initializeCart() {
  try {
    // Try to fetch from the API first
    const response = await fetch('https://fakeapi.platzi.com/en/rest/products?limit=3');
    if (!response.ok) throw new Error('API request failed');
    
    const products = await response.json();
    
    // Convert API products to cart items with quantities
    cartItems = products.map((product, index) => ({
      ...product,
      quantity: [2, 1, 1][index] || 1, // Different quantities for demo
      selectedSize: ['M', '32', 'S'][index] || null,
      selectedColor: ['White', 'Blue', 'Red'][index] || null
    }));
    
    console.log('Loaded cart from API:', cartItems);
    
  } catch (error) {
    console.warn('Failed to fetch from API, using fallback data:', error);
    // Use fallback data if API fails
    cartItems = [...fallbackCartData];
  }
  
  // Update UI after cart is loaded
  displayOrderItems();
  updateOrderSummary();
  updateCartCount();
}

// Setup all event listeners
function setupEventListeners() {
  // Mobile menu functionality
  setupMobileMenu();
  
  // Form input formatting
  setupInputFormatting();
  
  // Payment method changes
  setupPaymentMethodHandlers();
  
  // Shipping method changes
  setupShippingMethodHandlers();
  
  // Form validation
  setupRealTimeValidation();
}

// Setup mobile menu
function setupMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

  if (mobileMenuBtn && mobileMenu && mobileMenuClose && mobileMenuOverlay) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.add('active');
      mobileMenuOverlay.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    });

    const closeMobileMenu = () => {
      mobileMenu.classList.remove('active');
      mobileMenuOverlay.classList.add('hidden');
      document.body.style.overflow = 'auto';
    };

    mobileMenuClose.addEventListener('click', closeMobileMenu);
    mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }
}

// Setup input formatting
function setupInputFormatting() {
  // Card number formatting
  const cardNumberInput = document.querySelector('input[placeholder="1234 5678 9012 3456"]');
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
      if (formattedValue.length > 19) {
        formattedValue = formattedValue.substring(0, 19);
      }
      e.target.value = formattedValue;
    });
  }

  // Expiry date formatting
  const expiryInput = document.querySelector('input[placeholder="MM/YY"]');
  if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0,2) + '/' + value.substring(2,4);
      }
      e.target.value = value;
    });
  }

  // CVV formatting
  const cvvInput = document.querySelector('input[placeholder="123"]');
  if (cvvInput) {
    cvvInput.addEventListener('input', function(e) {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }

  // Phone number formatting
  const phoneInput = document.querySelector('input[placeholder="+234 801 234 5678"]');
  if (phoneInput) {
    phoneInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.startsWith('234')) {
        value = '+' + value;
      } else if (value.startsWith('0')) {
        value = '+234' + value.substring(1);
      } else if (!value.startsWith('+')) {
        value = '+234' + value;
      }
      e.target.value = value;
    });
  }
}

// Setup payment method handlers
function setupPaymentMethodHandlers() {
  const paymentRadios = document.querySelectorAll('input[name="payment"]');
  const cardDetails = document.getElementById('card-details');
  
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', function(e) {
      selectedPayment = e.target.value;
      
      if (cardDetails) {
        if (e.target.value === 'card') {
          cardDetails.style.display = 'block';
        } else {
          cardDetails.style.display = 'none';
        }
      }
    });
  });
}

// Setup shipping method handlers
function setupShippingMethodHandlers() {
  const shippingRadios = document.querySelectorAll('input[name="shipping"]');
  
  shippingRadios.forEach(radio => {
    radio.addEventListener('change', function(e) {
      selectedShipping = e.target.value;
      updateOrderSummary();
    });
  });
}

// Setup real-time validation
function setupRealTimeValidation() {
  const form = document.getElementById('checkout-form');
  const inputs = form.querySelectorAll('input, select');
  
  inputs.forEach(input => {
    input.addEventListener('blur', function() {
      validateField(input);
    });
    
    input.addEventListener('input', function() {
      clearFieldError(input);
    });
  });
}

// Setup form validation
function setupFormValidation() {
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      processOrder();
    });
  }
}

// Validate individual field
function validateField(field) {
  let isValid = true;
  const value = field.value.trim();
  
  // Clear existing errors
  clearFieldError(field);
  
  // Required field validation
  if (field.hasAttribute('required') && !value) {
    showFieldError(field, 'This field is required');
    isValid = false;
  }
  
  // Email validation
  if (field.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      showFieldError(field, 'Please enter a valid email address');
      isValid = false;
    }
  }
  
  // Phone validation
  if (field.type === 'tel' && value) {
    const phoneRegex = /^\+234\s?\d{10}$/;
    if (!phoneRegex.test(value.replace(/\s/g, ''))) {
      showFieldError(field, 'Please enter a valid Nigerian phone number');
      isValid = false;
    }
  }
  
  // Card number validation
  if (field.placeholder === '1234 5678 9012 3456' && value && selectedPayment === 'card') {
    const cardNumber = value.replace(/\s/g, '');
    if (cardNumber.length < 16) {
      showFieldError(field, 'Card number must be 16 digits');
      isValid = false;
    }
  }
  
  // CVV validation
  if (field.placeholder === '123' && value && selectedPayment === 'card') {
    if (value.length < 3) {
      showFieldError(field, 'CVV must be 3 digits');
      isValid = false;
    }
  }
  
  // Expiry validation
  if (field.placeholder === 'MM/YY' && value && selectedPayment === 'card') {
    const [month, year] = value.split('/');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    if (!month || !year || month < 1 || month > 12) {
      showFieldError(field, 'Please enter a valid expiry date');
      isValid = false;
    } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
      showFieldError(field, 'Card has expired');
      isValid = false;
    }
  }
  
  return isValid;
}

// Show field error
function showFieldError(field, message) {
  field.classList.add('border-red-500');
  
  // Remove existing error message
  const existingError = field.parentNode.querySelector('.field-error');
  if (existingError) {
    existingError.remove();
  }
  
  // Add new error message
  const errorDiv = document.createElement('div');
  errorDiv.className = 'field-error text-red-600 text-sm mt-1';
  errorDiv.textContent = message;
  field.parentNode.appendChild(errorDiv);
}

// Clear field error
function clearFieldError(field) {
  field.classList.remove('border-red-500');
  const errorDiv = field.parentNode.querySelector('.field-error');
  if (errorDiv) {
    errorDiv.remove();
  }
}

// Validate entire form
function validateForm() {
  const form = document.getElementById('checkout-form');
  const inputs = form.querySelectorAll('input, select');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!validateField(input)) {
      isValid = false;
    }
  });
  
  return isValid;
}

// Display order items
function displayOrderItems() {
  const container = document.getElementById('order-items');
  
  if (!container) return;
  
  if (cartItems.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8">
        <p class="text-gray-600">Your cart is empty</p>
        <button onclick="goBack()" class="btn-secondary mt-4">
          Go to Shop
        </button>
      </div>
    `;
    return;
  }

  const itemsHTML = cartItems.map(item => {
    const priceInNaira = convertToNaira(item.price);
    const totalPrice = priceInNaira * item.quantity;
    
    return `
      <div class="product-item">
        <img src="${item.images[0]}" 
             alt="${item.title}" 
             class="product-image"
             onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect fill=\"%23f5f2ed\" width=\"100\" height=\"100\"/><text x=\"50\" y=\"55\" text-anchor=\"middle\" fill=\"%23666\">No Image</text></svg>'">
        <div class="flex-1 min-w-0">
          <h4 class="font-medium text-sm truncate">${item.title}</h4>
          <p class="text-gray-600 text-sm">Qty: ${item.quantity}</p>
          ${item.selectedSize ? `<p class="text-xs text-gray-500">Size: ${item.selectedSize}</p>` : ''}
          ${item.selectedColor ? `<p class="text-xs text-gray-500">Color: ${item.selectedColor}</p>` : ''}
        </div>
        <div class="text-right">
          <p class="font-medium text-sm">₦${totalPrice.toLocaleString()}</p>
          <p class="text-xs text-gray-500">₦${priceInNaira.toLocaleString()} each</p>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = itemsHTML;
}

// Convert USD to Naira
function convertToNaira(usdPrice) {
  return Math.round(usdPrice * USD_TO_NGN);
}

// Format currency in Nigerian Naira
function formatCurrency(amount) {
  return `₦${amount.toLocaleString()}`;
}

// Get shipping cost based on selected method
function getShippingCost() {
  const selectedShippingEl = document.querySelector('input[name="shipping"]:checked');
  const shippingValue = selectedShippingEl ? selectedShippingEl.value : selectedShipping;

  switch (shippingValue) {
    case 'standard': return 2500;
    case 'express': return 5000;
    case 'overnight': return 8500;
    default: return 2500;
  }
}

// Update order summary
function updateOrderSummary() {
  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (convertToNaira(item.price) * item.quantity);
  }, 0);

  const shippingCost = getShippingCost();
  const total = subtotal + shippingCost;

  const subtotalEl = document.getElementById('subtotal');
  const shippingCostEl = document.getElementById('shipping-cost');
  const totalEl = document.getElementById('total');

  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (shippingCostEl) shippingCostEl.textContent = formatCurrency(shippingCost);
  if (totalEl) totalEl.textContent = formatCurrency(total);
}

// Process order
function processOrder() {
  // Validate form first
  if (!validateForm()) {
    showNotification('Please correct the errors in the form', 'error');
    return;
  }

  const btn = document.querySelector('.btn-primary');
  if (!btn) return;
  
  const originalText = btn.textContent;
  
  // Show loading state
  btn.innerHTML = '<div class="loading mr-2"></div>Processing...';
  btn.disabled = true;

  // Simulate order processing
  setTimeout(() => {
    // Collect form data
    const orderData = collectOrderData();
    
    // In a real app, you would send this data to your backend
    console.log('Order Data:', orderData);
    
    // Show success message
    showOrderSuccess();
    
    // Reset button
    btn.textContent = originalText;
    btn.disabled = false;
    
  }, 3000);
}

// Collect order data from form
function collectOrderData() {
  const form = document.getElementById('checkout-form');
  const formData = new FormData(form);
  const inputs = form.querySelectorAll('input, select');
  
  const orderData = {
    contact: {},
    shipping: {},
    payment: {},
    items: cartItems,
    summary: {
      subtotal: cartItems.reduce((sum, item) => sum + (convertToNaira(item.price) * item.quantity), 0),
      shippingCost: getShippingCost(),
      total: 0
    }
  };
  
  orderData.summary.total = orderData.summary.subtotal + orderData.summary.shippingCost;
  
  inputs.forEach(input => {
    const name = input.name || input.placeholder?.toLowerCase().replace(/\s+/g, '_');
    if (name && input.value) {
      if (input.type === 'email' || input.type === 'tel') {
        orderData.contact[name] = input.value;
      } else if (input.type === 'radio' && input.checked) {
        orderData[name] = input.value;
      } else if (input.type !== 'radio') {
        if (input.closest('.card h2')?.textContent.includes('Shipping')) {
          orderData.shipping[name] = input.value;
        } else if (input.closest('.card h2')?.textContent.includes('Payment')) {
          orderData.payment[name] = input.value;
        }
      }
    }
  });
  
  return orderData;
}

// Show order success
function showOrderSuccess() {
  const successModal = document.createElement('div');
  successModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  successModal.innerHTML = `
    <div class="bg-white p-8 rounded-lg max-w-md mx-4">
      <div class="text-center">
        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 class="text-2xl font-bold mb-2">Order Placed Successfully!</h2>
        <p class="text-gray-600 mb-6">Thank you for your order. You will receive a confirmation email shortly.</p>
        <button onclick="closeSuccessModal()" class="btn-primary">Continue Shopping</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(successModal);
  window.closeSuccessModal = () => {
    document.body.removeChild(successModal);
    // In a real app, redirect to order confirmation page
  };
}

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg text-white ${
    type === 'success' ? 'bg-green-600' : 'bg-red-600'
  }`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentNode) {
      document.body.removeChild(notification);
    }
  }, 3000);
}

// Go back to cart/previous page
function goBack() {
  // In a real app, this would navigate back to cart
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = 'cart.html';
  }
}

// Update cart count in header (if cart count element exists)
function updateCartCount() {
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartCount = document.getElementById('cart-count');
  
  if (cartCount) {
    if (count > 0) {
      cartCount.textContent = count;
      cartCount.classList.remove('hidden');
    } else {
      cartCount.classList.add('hidden');
    }
  }
}

// Initialize cart count on load
document.addEventListener('DOMContentLoaded', function() {
  updateCartCount();
});

// Expose functions to global scope for inline handlers
window.processOrder = processOrder;
window.goBack = goBack;