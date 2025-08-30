// Global variables
let currentProduct = {};
let selectedSize = null;
let selectedColor = null;
let currentQuantity = 1;
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let relatedProducts = [];

// Exchange rate (1 USD = 800 NGN approximately)
const USD_TO_NGN = 800;

// Sample product data (fallback)
const sampleProducts = [
  {
    id: 1,
    title: "Premium Cotton T-Shirt",
    price: 25.00,
    category: { name: "Clothing" },
    description: "Made from 100% premium cotton, this t-shirt offers exceptional comfort and durability. Perfect for everyday wear with a classic fit that flatters all body types.",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500",
      "https://images.unsplash.com/photo-1622445275576-721325763afe?w=500"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Black", "White", "Gray", "Brown"],
    rating: 4.5,
    reviews: 128,
    inStock: true
  },
  {
    id: 2,
    title: "Elegant Dress Shirt",
    price: 45.00,
    category: { name: "Formal Wear" },
    description: "Sophisticated dress shirt crafted from premium materials. Features a modern slim fit and classic collar design, perfect for professional settings.",
    images: [
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500",
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500",
      "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=500"
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Blue", "Black"],
    rating: 4.8,
    reviews: 89,
    inStock: true
  },
  {
    id: 3,
    title: "Casual Denim Jacket",
    price: 65.00,
    category: { name: "Outerwear" },
    description: "Classic denim jacket with modern styling. Features premium denim fabric and contemporary cut that works for both casual and smart-casual occasions.",
    images: [
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500",
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500",
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500"
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blue", "Black", "Gray"],
    rating: 4.3,
    reviews: 156,
    inStock: true
  }
];

// Initialize page
document.addEventListener('DOMContentLoaded', async function() {
  showLoadingOverlay(true);
  await initializeProduct();
  await loadRelatedProducts();
  setupEventListeners();
  updateCartCount();
  showLoadingOverlay(false);
});

// Get product ID from URL or use default
function getProductId() {
  const urlParams = new URLSearchParams(window.location.search);
  return parseInt(urlParams.get('id')) || 1;
}

// Initialize product data
async function initializeProduct() {
  const productId = getProductId();
  
  try {
    // Try to fetch from API first
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${productId}`);
    if (!response.ok) throw new Error('API request failed');
    
    const post = await response.json();
    
    // Convert post to product format
    currentProduct = {
      id: post.id,
      title: post.title.charAt(0).toUpperCase() + post.title.slice(1).substring(0, 30) + "...",
      price: [25.00, 45.00, 65.00][productId - 1] || 35.00,
      category: { name: ["Clothing", "Formal Wear", "Outerwear"][productId - 1] || "Clothing" },
      description: post.body.charAt(0).toUpperCase() + post.body.slice(1),
      images: [
        `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D`,
        `https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500&q=80&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D`,
        `https://images.unsplash.com/photo-1622445275576-721325763afe?w=500&q=80&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D`
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Black", "White", "Gray", "Brown"],
      rating: 4.5,
      reviews: 128,
      inStock: true
    };
    
  } catch (error) {
    console.warn('Failed to fetch from API, using sample data:', error);
    // Use sample data if API fails
    currentProduct = sampleProducts.find(p => p.id === productId) || sampleProducts[0];
  }
  
  displayProduct();
}

// Display product information
function displayProduct() {
  // Update breadcrumb
  document.getElementById('breadcrumb-category').textContent = currentProduct.category.name;
  document.getElementById('breadcrumb-product').textContent = currentProduct.title;
  
  // Update page title
  document.title = `${currentProduct.title} - ReVogue Premium Fashion Collection`;
  
  // Update product details
  document.getElementById('product-title').textContent = currentProduct.title;
  document.getElementById('product-category').textContent = currentProduct.category.name;
  document.getElementById('product-price').textContent = `₦${convertToNaira(currentProduct.price).toLocaleString()}`;
  document.getElementById('product-description').textContent = currentProduct.description;
  document.getElementById('detailed-description').textContent = currentProduct.description + " This premium product is crafted with attention to detail and quality materials, ensuring both style and durability for the modern consumer.";
  
  // Update rating
  updateRating(currentProduct.rating);
  
  // Update images
  updateProductImages();
  
  // Update size and color options
  updateSizeOptions();
  updateColorOptions();
  
  // Select first size and color by default
  if (currentProduct.sizes && currentProduct.sizes.length > 0) {
    selectSize(currentProduct.sizes[0]);
  }
  if (currentProduct.colors && currentProduct.colors.length > 0) {
    selectColor(currentProduct.colors[0]);
  }
}

// Update product images
function updateProductImages() {
  const mainImage = document.getElementById('main-product-image');
  const thumbnails = [
    document.getElementById('thumbnail-1'),
    document.getElementById('thumbnail-2'),
    document.getElementById('thumbnail-3')
  ];
  
  if (currentProduct.images && currentProduct.images.length > 0) {
    mainImage.src = currentProduct.images[0];
    mainImage.alt = currentProduct.title;
    
    thumbnails.forEach((thumbnail, index) => {
      const img = thumbnail.querySelector('img');
      if (currentProduct.images[index]) {
        img.src = currentProduct.images[index];
        img.alt = `${currentProduct.title} - Image ${index + 1}`;
        thumbnail.style.display = 'block';
      } else {
        thumbnail.style.display = 'none';
      }
    });
    
    // Set first thumbnail as active
    thumbnails[0].classList.add('active');
  }
}

// Update rating display
function updateRating(rating) {
  const ratingContainer = document.getElementById('product-rating');
  const stars = ratingContainer.querySelectorAll('i');
  
  stars.forEach((star, index) => {
    if (index < Math.floor(rating)) {
      star.className = 'fas fa-star star text-sm';
    } else if (index < rating && rating % 1 !== 0) {
      star.className = 'fas fa-star-half-alt star text-sm';
    } else {
      star.className = 'fas fa-star empty text-sm';
    }
  });
}

// Update size options
function updateSizeOptions() {
  const sizeContainer = document.getElementById('size-options');
  
  if (currentProduct.sizes && currentProduct.sizes.length > 0) {
    sizeContainer.innerHTML = currentProduct.sizes.map(size => 
      `<button class="size-option px-4 py-2 text-sm font-medium rounded" data-size="${size}">${size}</button>`
    ).join('');
  }
}

// Update color options
function updateColorOptions() {
  const colorContainer = document.getElementById('color-options');
  
  if (currentProduct.colors && currentProduct.colors.length > 0) {
    const colorMap = {
      'Black': '#000000',
      'White': '#ffffff',
      'Gray': '#6b7280',
      'Brown': '#8b4513',
      'Blue': '#3b82f6',
      'Red': '#ef4444',
      'Green': '#10b981'
    };
    
    colorContainer.innerHTML = currentProduct.colors.map(color => 
      `<button class="color-option" style="background-color: ${colorMap[color] || '#cccccc'}; ${color === 'White' ? 'border: 2px solid #e5e7eb;' : ''}" data-color="${color}" title="${color}"></button>`
    ).join('');
  }
}

// Load related products
async function loadRelatedProducts() {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=4');
    if (!response.ok) throw new Error('API request failed');
    
    const posts = await response.json();
    
    relatedProducts = posts.map((post, index) => ({
      id: post.id + 10, // Different IDs to avoid conflicts
      title: post.title.substring(0, 25) + "...",
      price: [20.00, 30.00, 40.00, 35.00][index],
      images: [`https://images.unsplash.com/photo-${1521572163474 + index}-6864f9cf17ab?w=300&q=80&auto=format&fit=crop`],
      category: { name: "Clothing" }
    }));
    
  } catch (error) {
    console.warn('Failed to load related products, using sample data');
    relatedProducts = sampleProducts.slice(0, 3).map(product => ({
      ...product,
      id: product.id + 10
    }));
  }
  
  displayRelatedProducts();
}

// Display related products
function displayRelatedProducts() {
  const container = document.getElementById('related-products');
  const loading = document.getElementById('related-products-loading');
  
  if (relatedProducts.length > 0) {
    const productsHTML = relatedProducts.map(product => `
      <div class="product-card">
        <a href="product.html?id=${product.id}">
          <img src="${product.images[0]}" 
               alt="${product.title}" 
               class="w-full aspect-square object-cover"
               onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
          <div class="p-4">
            <h3 class="font-medium text-sm mb-2 truncate">${product.title}</h3>
            <p class="text-gray-600 text-xs mb-2">${product.category.name}</p>
            <p class="font-bold text-lg" style="color: var(--primary-black);">₦${convertToNaira(product.price).toLocaleString()}</p>
          </div>
        </a>
      </div>
    `).join('');
    
    container.innerHTML = productsHTML;
    container.classList.remove('hidden');
    loading.classList.add('hidden');
  }
}

// Setup all event listeners
function setupEventListeners() {
  setupMobileMenu();
  setupImageGallery();
  setupSizeSelection();
  setupColorSelection();
  setupQuantityControls();
  setupAddToCart();
  setupTabs();
  setupWishlist();
}

// Setup mobile menu
function setupMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

  if (mobileMenuBtn && mobileMenu) {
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

    if (mobileMenuClose) mobileMenuClose.addEventListener('click', closeMobileMenu);
    if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', closeMobileMenu);
  }
}

// Setup image gallery
function setupImageGallery() {
  const thumbnails = document.querySelectorAll('.thumbnail');
  const mainImage = document.getElementById('main-product-image');
  
  thumbnails.forEach((thumbnail, index) => {
    thumbnail.addEventListener('click', () => {
      if (currentProduct.images && currentProduct.images[index]) {
        mainImage.src = currentProduct.images[index];
        
        // Update active thumbnail
        thumbnails.forEach(t => t.classList.remove('active'));
        thumbnail.classList.add('active');
      }
    });
  });
}

// Setup size selection
function setupSizeSelection() {
  document.getElementById('size-options').addEventListener('click', (e) => {
    if (e.target.classList.contains('size-option')) {
      selectSize(e.target.dataset.size);
    }
  });
}

// Select size
function selectSize(size) {
  selectedSize = size;
  
  // Update UI
  document.querySelectorAll('.size-option').forEach(btn => {
    btn.classList.remove('selected');
  });
  
  const selectedBtn = document.querySelector(`[data-size="${size}"]`);
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
  }
}

// Setup color selection
function setupColorSelection() {
  document.getElementById('color-options').addEventListener('click', (e) => {
    if (e.target.classList.contains('color-option')) {
      selectColor(e.target.dataset.color);
    }
  });
}

// Select color
function selectColor(color) {
  selectedColor = color;
  
  // Update UI
  document.querySelectorAll('.color-option').forEach(btn => {
    btn.classList.remove('selected');
  });
  
  const selectedBtn = document.querySelector(`[data-color="${color}"]`);
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
  }
}

// Setup quantity controls
function setupQuantityControls() {
  const decreaseBtn = document.getElementById('decrease-qty');
  const increaseBtn = document.getElementById('increase-qty');
  const quantityDisplay = document.getElementById('quantity-display');
  
  decreaseBtn.addEventListener('click', () => {
    if (currentQuantity > 1) {
      currentQuantity--;
      quantityDisplay.textContent = currentQuantity;
    }
  });
  
  increaseBtn.addEventListener('click', () => {
    if (currentQuantity < 10) {
      currentQuantity++;
      quantityDisplay.textContent = currentQuantity;
    }
  });
}

// Setup add to cart functionality
function setupAddToCart() {
  document.getElementById('add-to-cart-btn').addEventListener('click', addToCart);
}

// Add product to cart
function addToCart() {
  if (!selectedSize || !selectedColor) {
    showNotification('Please select size and color', 'error');
    return;
  }
  
  const cartItem = {
    id: currentProduct.id,
    title: currentProduct.title,
    price: currentProduct.price,
    quantity: currentQuantity,
    selectedSize: selectedSize,
    selectedColor: selectedColor,
    image: currentProduct.images[0],
    category: currentProduct.category.name
  };
  
  // Check if item already exists in cart
  const existingItemIndex = cart.findIndex(item => 
    item.id === cartItem.id && 
    item.selectedSize === cartItem.selectedSize && 
    item.selectedColor === cartItem.selectedColor
  );
  
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += cartItem.quantity;
  } else {
    cart.push(cartItem);
  }
  
  // Save to localStorage
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Update UI
  updateCartCount();
  showNotification('Product added to cart!', 'success');
  
  // Animate button
  const btn = document.getElementById('add-to-cart-btn');
  const originalText = btn.textContent;
  btn.textContent = 'Added!';
  btn.style.backgroundColor = '#10b981';
  
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.backgroundColor = '';
  }, 2000);
}

// Setup tabs functionality
function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      
      // Update active tab button
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Show/hide tab content
      tabContents.forEach(content => {
        if (content.id === `${tabId}-tab`) {
          content.classList.remove('hidden');
        } else {
          content.classList.add('hidden');
        }
      });
    });
  });
}

// Setup wishlist functionality
function setupWishlist() {
  document.getElementById('wishlist-btn').addEventListener('click', () => {
    showNotification('Added to wishlist!', 'success');
    
    const btn = document.getElementById('wishlist-btn');
    const icon = btn.querySelector('i');
    icon.classList.toggle('fas');
    icon.classList.toggle('far');
  });
}

// Update cart count display
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountElements = document.querySelectorAll('#cart-count, #mobile-cart-count');
  
  cartCountElements.forEach(element => {
    if (count > 0) {
      element.textContent = count;
      element.classList.remove('hidden');
    } else {
      element.classList.add('hidden');
    }
  });
}

// Convert USD to Naira
function convertToNaira(usdPrice) {
  return Math.round(usdPrice * USD_TO_NGN);
}

// Show/hide loading overlay
function showLoadingOverlay(show) {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    overlay.style.display = show ? 'flex' : 'none';
  }
}

// Show notification
function showNotification(message, type = 'success') {
  const container = document.getElementById('notification-container');
  
  const notification = document.createElement('div');
  notification.className = `notification px-6 py-3 rounded-lg text-white max-w-sm ${
    type === 'success' ? 'bg-green-600' : 'bg-red-600'
  }`;
  notification.textContent = message;
  
  container.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentNode) {
      container.removeChild(notification);
    }
  }, 3000);
}

// Cart button functionality
document.addEventListener('DOMContentLoaded', () => {
  const cartBtns = document.querySelectorAll('#cart-btn, .fa-shopping-bag');
  cartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Redirect to cart page or show cart modal
      window.location.href = 'cart.html';
    });
  });
});