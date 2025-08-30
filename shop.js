// ReVogue Shop Page JavaScript
// Integrates with https://fakeapi.platzi.com/ API

// Global variables
let cart = [];
let allProducts = [];
let filteredProducts = [];
let categories = [];
let currentCategory = 'all';
let currentSort = 'default';
let displayedProducts = 0;
const productsPerPage = 12;

// API Configuration
const API_BASE_URL = 'https://fakeapi.platzi.com/api/v1';
const PRODUCTS_LIMIT = 50; // Fetch more products for better variety

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    initializeShopPage();
});

async function initializeShopPage() {
    initializeMobileMenu();
    initializeFilters();
    initializeSort();
    initializeCart();
    
    // Load data from API
    await Promise.all([
        loadCategories(),
        loadProducts()
    ]);
    
    // Check if there's a category in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam) {
        filterProductsByCategory(categoryParam);
        updateActiveFilter(categoryParam);
    }
}

// API Functions
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        const apiCategories = await response.json();
        
        // Map API categories to our format
        categories = apiCategories.slice(0, 5).map(cat => ({
            id: cat.id,
            name: cat.name,
            slug: cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        }));
        
        console.log('Categories loaded:', categories);
        
    } catch (error) {
        console.error('Error loading categories:', error);
        // Fallback categories
        categories = [
            { id: 1, name: "Women's Fashion", slug: "women" },
            { id: 2, name: "Men's Collection", slug: "men" },
            { id: 3, name: "Electronics", slug: "electronics" },
            { id: 4, name: "Home & Garden", slug: "home" }
        ];
    }
}

async function loadProducts() {
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/products?limit=${PRODUCTS_LIMIT}`);
        const apiProducts = await response.json();
        
        // Transform API products to our format
        allProducts = apiProducts.map(product => ({
            id: product.id,
            name: product.title,
            price: convertToNaira(product.price),
            originalPrice: Math.random() > 0.7 ? convertToNaira(product.price * 1.2) : null, // 30% chance of discount
            image: product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/400x500?text=No+Image',
            category: product.category ? product.category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'other',
            categoryId: product.category ? product.category.id : 0,
            description: product.description || '',
            isNew: Math.random() > 0.8, // 20% chance of being new
            rating: Math.round((Math.random() * 2 + 3) * 10) / 10, // Rating between 3.0-5.0
            reviews: Math.floor(Math.random() * 100) + 5 // 5-104 reviews
        }));
        
        filteredProducts = [...allProducts];
        
        hideLoading();
        displayProducts();
        
        console.log(`Loaded ${allProducts.length} products from API`);
        
    } catch (error) {
        console.error('Error loading products:', error);
        hideLoading();
        showNoProducts();
    }
}

// Convert USD to Nigerian Naira (approximate rate)
function convertToNaira(usdPrice) {
    const exchangeRate = 1500; // 1 USD = 1500 NGN (approximate)
    return Math.round(usdPrice * exchangeRate);
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', openMobileMenu);
    }

    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', closeMobileMenu);
    }

    if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', closeMobileMenu);
    }

    // Close menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeMobileMenu();
        }
    });
}

function openMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    if (mobileMenu && mobileMenuOverlay) {
        mobileMenu.classList.add('mobile-menu-open');
        mobileMenuOverlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    if (mobileMenu && mobileMenuOverlay) {
        mobileMenu.classList.remove('mobile-menu-open');
        mobileMenuOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Filter functionality
function initializeFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            filterProducts(category);
            updateActiveFilter(category);
        });
    });
}

function updateActiveFilter(category) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.classList.remove('active');
        if (button.dataset.category === category) {
            button.classList.add('active');
        }
    });
}

function filterProducts(category) {
    currentCategory = category;
    displayedProducts = 0;
    
    if (category === 'all') {
        filteredProducts = [...allProducts];
    } else {
        // Map URL categories to API categories
        const categoryMap = {
            'women': ['clothes', 'clothing', 'women'],
            'men': ['clothes', 'clothing', 'men'],
            'accessories': ['accessories', 'jewelry', 'misc'],
            'bags': ['accessories', 'bags', 'misc'],
            'electronics': ['electronics', 'electronic']
        };
        
        const searchTerms = categoryMap[category] || [category];
        
        filteredProducts = allProducts.filter(product => 
            searchTerms.some(term => 
                product.category.toLowerCase().includes(term) ||
                product.name.toLowerCase().includes(term)
            )
        );
    }
    
    // Apply current sort
    sortProducts(currentSort);
    displayProducts();
}

// Handle category filtering from URL parameters or homepage links
function filterProductsByCategory(categorySlug) {
    const categoryMap = {
        'women': 'women',
        'men': 'men', 
        'accessories': 'accessories',
        'bags': 'bags'
    };
    
    const mappedCategory = categoryMap[categorySlug] || categorySlug;
    filterProducts(mappedCategory);
}

// Sort functionality
function initializeSort() {
    const sortBtn = document.getElementById('sort-btn');
    const sortDropdown = document.getElementById('sort-dropdown');
    const sortItems = document.querySelectorAll('.dropdown-item');

    if (sortBtn) {
        sortBtn.addEventListener('click', function() {
            sortDropdown.classList.toggle('show');
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (sortBtn && sortDropdown && !sortBtn.contains(e.target) && !sortDropdown.contains(e.target)) {
            sortDropdown.classList.remove('show');
        }
    });

    sortItems.forEach(item => {
        item.addEventListener('click', function() {
            const sortType = this.dataset.sort;
            sortProducts(sortType);
            sortDropdown.classList.remove('show');
            
            // Update button text
            if (sortBtn) {
                sortBtn.innerHTML = `
                    <span>${this.textContent}</span>
                    <i class="fas fa-chevron-down text-xs"></i>
                `;
            }
        });
    });
}

function sortProducts(sortType) {
    currentSort = sortType;
    
    switch(sortType) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        default:
            // Default sorting - featured/new items first, then by rating
            filteredProducts.sort((a, b) => {
                if (a.isNew && !b.isNew) return -1;
                if (!a.isNew && b.isNew) return 1;
                return b.rating - a.rating;
            });
    }
    
    displayedProducts = 0;
    displayProducts();
}

// Product display functions
function displayProducts() {
    const container = document.getElementById('products-container');
    const loadMoreBtn = document.getElementById('load-more');
    const productCount = document.getElementById('product-count');
    
    if (!container) return;
    
    // Update product count
    if (productCount) {
        productCount.textContent = filteredProducts.length;
    }
    
    if (filteredProducts.length === 0) {
        showNoProducts();
        return;
    }

    // Clear container if starting fresh
    if (displayedProducts === 0) {
        container.innerHTML = '';
    }

    const productsToShow = filteredProducts.slice(displayedProducts, displayedProducts + productsPerPage);
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });

    displayedProducts += productsToShow.length;
    
    // Show/hide load more button
    if (loadMoreBtn) {
        if (displayedProducts >= filteredProducts.length) {
            loadMoreBtn.classList.add('hidden');
        } else {
            loadMoreBtn.classList.remove('hidden');
        }
        
        // Remove existing event listeners and add new one
        loadMoreBtn.onclick = loadMoreProducts;
    }

    container.classList.remove('hidden');
    document.getElementById('no-products')?.classList.add('hidden');
}

function createProductCard(product) {
    const discount = product.originalPrice ? 
        Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
    
    const card = document.createElement('div');
    card.className = 'product-card bg-white rounded-lg overflow-hidden shadow-sm border border-gray-100';
    
    // Truncate product name if too long
    const truncatedName = product.name.length > 50 ? product.name.substring(0, 50) + '...' : product.name;
    
    card.innerHTML = `
        <div class="relative overflow-hidden aspect-[3/4] bg-gray-100">
            ${product.isNew ? '<span class="absolute top-3 left-3 bg-black text-white text-xs px-2 py-1 rounded z-10">NEW</span>' : ''}
            ${discount > 0 ? `<span class="absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded z-10">-${discount}%</span>` : ''}
            
            <img 
                src="${product.image}" 
                alt="${product.name}"
                class="product-image w-full h-full object-cover transition-transform duration-300"
                loading="lazy"
                onerror="this.src='https://via.placeholder.com/400x500?text=No+Image'"
            >
            
            <!-- Quick Actions Overlay -->
            <div class="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 flex items-end p-4 opacity-0 hover:opacity-100">
                <button 
                    onclick="addToCart(${product.id})" 
                    class="w-full bg-white text-black py-2 px-4 rounded-lg font-medium hover:bg-gray-100 transition-colors transform translate-y-4 hover:translate-y-0"
                >
                    Add to Cart
                </button>
            </div>
        </div>
        
        <div class="p-4 space-y-3">
            <h3 class="font-medium text-gray-900 text-sm leading-tight" title="${product.name}">${truncatedName}</h3>
            
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                    <span class="text-lg font-bold text-gray-900">₦${formatPrice(product.price)}</span>
                    ${product.originalPrice ? `<span class="text-sm text-gray-500 line-through">₦${formatPrice(product.originalPrice)}</span>` : ''}
                </div>
            </div>
            
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-1">
                    ${generateStars(product.rating)}
                    <span class="text-xs text-gray-500 ml-1">(${product.reviews})</span>
                </div>
                <button onclick="toggleWishlist(${product.id})" class="text-gray-400 hover:text-red-500 transition-colors">
                    <i class="far fa-heart text-sm"></i>
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function loadMoreProducts() {
    displayProducts();
}

// Cart functionality
function initializeCart() {
    updateCartCount();
    
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', toggleCart);
    }
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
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
    
    updateCartCount();
    showNotification(`${product.name} added to cart!`, 'success');
    
    // Add visual feedback to the button
    const addButtons = document.querySelectorAll(`button[onclick="addToCart(${productId})"]`);
    addButtons.forEach(button => {
        const originalText = button.textContent;
        button.textContent = 'Added!';
        button.classList.add('bg-green-500', 'text-white');
        
        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove('bg-green-500', 'text-white');
        }, 1000);
    });
}

function updateCartCount() {
    const cartCounts = document.querySelectorAll('#cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCounts.forEach(cartCount => {
        if (totalItems > 0) {
            cartCount.textContent = totalItems;
            cartCount.classList.remove('hidden');
        } else {
            cartCount.classList.add('hidden');
        }
    });
}

function toggleCart() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'info');
    } else {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        showNotification(`${totalItems} item(s) - ₦${formatPrice(totalValue)}`, 'info');
    }
}

// Wishlist functionality (placeholder)
function toggleWishlist(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (product) {
        showNotification(`${product.name} added to wishlist!`, 'success');
        
        // Toggle heart icon
        const heartIcons = document.querySelectorAll(`button[onclick="toggleWishlist(${productId})"] i`);
        heartIcons.forEach(icon => {
            icon.classList.toggle('far');
            icon.classList.toggle('fas');
            icon.classList.toggle('text-red-500');
        });
    }
}

// Utility functions
function formatPrice(price) {
    return price.toLocaleString();
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star text-yellow-400 text-xs"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt text-yellow-400 text-xs"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star text-gray-300 text-xs"></i>';
    }
    
    return stars;
}

// Loading and display states
function showLoading() {
    const loading = document.getElementById('loading');
    const container = document.getElementById('products-container');
    const noProducts = document.getElementById('no-products');
    const loadMore = document.getElementById('load-more');
    
    if (loading) loading.classList.remove('hidden');
    if (container) container.classList.add('hidden');
    if (noProducts) noProducts.classList.add('hidden');
    if (loadMore) loadMore.classList.add('hidden');
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');
}

function showNoProducts() {
    const loading = document.getElementById('loading');
    const container = document.getElementById('products-container');
    const noProducts = document.getElementById('no-products');
    const loadMore = document.getElementById('load-more');
    const productCount = document.getElementById('product-count');
    
    if (loading) loading.classList.add('hidden');
    if (container) container.classList.add('hidden');
    if (noProducts) noProducts.classList.remove('hidden');
    if (loadMore) loadMore.classList.add('hidden');
    if (productCount) productCount.textContent = '0';
}

// Notification system
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `p-4 rounded-lg shadow-lg text-white max-w-sm transform transition-all duration-300 translate-x-full ${getNotificationColor(type)}`;
    notification.innerHTML = `
        <div class="flex items-center space-x-2">
            <i class="fas ${getNotificationIcon(type)} text-sm"></i>
            <span class="text-sm">${message}</span>
        </div>
    `;
    
    container.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return 'bg-green-500';
        case 'error': return 'bg-red-500';
        case 'warning': return 'bg-yellow-500';
        default: return 'bg-blue-500';
    }
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// Search and user account placeholder functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchBtn = document.getElementById('search-btn');
    const userBtn = document.getElementById('user-btn');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            showNotification('Search functionality coming soon!', 'info');
        });
    }
    
    if (userBtn) {
        userBtn.addEventListener('click', function() {
            showNotification('User account features coming soon!', 'info');
        });
    }
});

// Export functions for global access
window.ReVogueShop = {
    addToCart,
    toggleWishlist,
    filterProducts,
    showNotification
};