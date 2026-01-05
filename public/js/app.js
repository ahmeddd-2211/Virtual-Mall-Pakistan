// API Base URL
const API_BASE = '/api';

// Current page state
let currentPage = 1;
let currentFilters = {};
let currentSort = 'createdAt';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Virtual Mall...');
    console.log('🌐 Current URL:', window.location.href);
    loadFilterOptions();
    loadProducts();
    
    // Auto-search on Enter key
    const searchInput = document.getElementById('searchInput');
    const heroSearch = document.getElementById('heroSearch');
    
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }
    
    if (heroSearch) {
        heroSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchFromHero();
            }
        });
    }
    
    // Sort change handler
    const sortByEl = document.getElementById('sortBy');
    if (sortByEl) {
        sortByEl.addEventListener('change', (e) => {
            currentSort = e.target.value;
            console.log('Sort changed to:', currentSort);
            loadProducts(1);
        });
    }
    
    // Filter button handlers
    const applyFiltersBtn = document.getElementById('applyFiltersBtn');
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', (e) => {
            e.preventDefault();
            applyFilters();
        });
    }
    
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearFilters();
        });
    }
    
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            performSearch();
        });
    }
    
    const heroSearchBtn = document.getElementById('heroSearchBtn');
    if (heroSearchBtn) {
        heroSearchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            searchFromHero();
        });
    }
    
    // Check if we're on sale page
    if (window.location.pathname === '/sale' || window.location.pathname === '/sale/') {
        currentFilters = { onSale: 'true' };
        const sectionTitle = document.getElementById('sectionTitle');
        const saleCheckbox = document.getElementById('saleOnly');
        if (sectionTitle) sectionTitle.textContent = 'Sale Items';
        if (saleCheckbox) saleCheckbox.checked = true;
        loadProducts();
    }
    
    console.log('✅ Initialization complete');
});

// Load filter options
async function loadFilterOptions() {
    try {
        console.log('📋 Loading filter options...');
        const response = await fetch(`${API_BASE}/products/filters/options`);
        const result = await response.json();
        
        if (result.success) {
            const { categories, brands } = result.data;
            
            // Populate category filter
            const categoryFilter = document.getElementById('categoryFilter');
            if (categoryFilter) {
                categoryFilter.innerHTML = '<option value="">All Categories</option>';
                categories.filter(c => c).sort().forEach(category => {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    categoryFilter.appendChild(option);
                });
            }
            
            // Populate brand filter
            const brandFilter = document.getElementById('brandFilter');
            if (brandFilter) {
                brandFilter.innerHTML = '<option value="">All Brands</option>';
                brands.filter(b => b).sort().forEach(brand => {
                    const option = document.createElement('option');
                    option.value = brand;
                    option.textContent = brand;
                    brandFilter.appendChild(option);
                });
            }
            console.log('✅ Filter options loaded');
        }
    } catch (error) {
        console.error('❌ Error loading filter options:', error);
    }
}

// Load products
async function loadProducts(page = 1) {
    currentPage = page;
    console.log(`📦 Loading products - Page: ${page}, Filters:`, currentFilters);
    showLoading();
    
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 20
        });
        
        // Handle sort
        const sortValue = currentSort.replace('-', '');
        const sortOrder = currentSort.startsWith('-') ? 'desc' : 'asc';
        params.append('sortBy', sortValue);
        params.append('sortOrder', sortOrder);
        
        // Add filters
        Object.keys(currentFilters).forEach(key => {
            const value = currentFilters[key];
            if (value !== null && value !== undefined && value !== '') {
                params.append(key, value);
            }
        });
        
        const url = `${API_BASE}/products?${params.toString()}`;
        console.log('🔗 Fetching:', url);
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        
        console.log('📊 Response:', result);
        console.log('📊 Products count:', result.data?.length || 0);
        console.log('📊 Total in DB:', result.pagination?.total || 0);
        
        hideLoading();
        
        if (result.success && result.data && Array.isArray(result.data) && result.data.length > 0) {
            console.log('✅ Displaying products...', result.data.length);
            displayProducts(result.data);
            displayPagination(result.pagination);
            const noProductsEl = document.getElementById('noProducts');
            if (noProductsEl) noProductsEl.style.display = 'none';
            console.log(`✅ Loaded ${result.data.length} products`);
        } else {
            const gridEl = document.getElementById('productsGrid');
            const paginationEl = document.getElementById('pagination');
            if (gridEl) gridEl.innerHTML = '';
            if (paginationEl) paginationEl.innerHTML = '';
            const noProductsEl = document.getElementById('noProducts');
            if (noProductsEl) noProductsEl.style.display = 'block';
            
            if (result.pagination && result.pagination.total > 0) {
                console.log(`⚠️ No products on page ${page}, but ${result.pagination.total} total products exist. Try page 1.`);
            } else {
                console.log('⚠️ No products found in database');
            }
        }
    } catch (error) {
        hideLoading();
        console.error('❌ Error loading products:', error);
        const gridEl = document.getElementById('productsGrid');
        if (gridEl) {
            gridEl.innerHTML = `<div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #ef4444;">
                <i class="fas fa-exclamation-triangle"></i><br>
                Error loading products. Please try again.
            </div>`;
        }
    }
}

// Generate a simple placeholder image using data URI (no external dependencies)
function getPlaceholderImage(text = 'No Image') {
    // Create a simple SVG placeholder as data URI
    const svg = `
        <svg width="300" height="250" xmlns="http://www.w3.org/2000/svg">
            <rect width="300" height="250" fill="#e5e7eb"/>
            <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#6b7280" text-anchor="middle" dominant-baseline="middle">${text}</text>
        </svg>
    `.trim().replace(/\s+/g, ' ');
    return 'data:image/svg+xml;base64,' + btoa(svg);
}

// Display products
function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    grid.innerHTML = products.map(product => {
        // Get first valid image
        let imageUrl = getPlaceholderImage('No Image');
        if (product.images && product.images.length > 0) {
            const validImage = product.images.find(img => img && img.url);
            if (validImage && validImage.url) {
                let url = validImage.url;
                // Fix incomplete URLs (missing protocol/domain)
                if (!url.startsWith('http') && !url.startsWith('//') && !url.startsWith('data:')) {
                    // Skip placeholder.com URLs - they're not resolving
                    if (url.includes('placeholder.com') || url.includes('via.placeholder')) {
                        url = getPlaceholderImage(product.name || 'No Image');
                    } else if (url.startsWith('/')) {
                        // Relative URL - construct full URL from brand website
                        if (product.brandWebsite) {
                            url = new URL(url, product.brandWebsite).href;
                        } else {
                            url = getPlaceholderImage(product.name || 'No Image');
                        }
                    } else {
                        // Try to construct a valid URL or use placeholder
                        url = getPlaceholderImage(product.name || 'No Image');
                    }
                } else if (url.startsWith('//')) {
                    url = 'https:' + url;
                } else if (url.includes('placeholder.com') || url.includes('via.placeholder')) {
                    // Replace placeholder.com URLs with data URI
                    url = getPlaceholderImage(product.name || 'No Image');
                }
                imageUrl = url;
            }
        }
        
        const safeName = (product.name || 'Untitled Product').replace(/'/g, "&#39;").replace(/"/g, "&quot;");
        const safeBrand = (product.brandName || 'Unknown Brand').replace(/'/g, "&#39;");
        const productId = product._id || product.id;
        
        // Create unique image ID for error handling
        const imageId = `product-img-${productId}`;
        
        return `
        <div class="product-card" data-product-id="${productId}">
            ${product.isOnSale ? `<div class="sale-badge">${product.discount?.percentage || 0}% OFF</div>` : ''}
            <div class="product-image-container">
                <img id="${imageId}"
                     src="${imageUrl}" 
                     alt="${safeName}" 
                     class="product-image"
                     loading="lazy"
                     onerror="this.onerror=null; this.src='${getPlaceholderImage(safeName)}'"
                     onload="this.style.opacity=1">
            </div>
            <div class="product-info">
                <div class="product-brand">${safeBrand}</div>
                <div class="product-name">${safeName}</div>
                ${product.gender ? `<div class="product-gender">${product.gender}</div>` : ''}
                ${product.material ? `<div class="product-material">${product.material}</div>` : ''}
                <div class="product-price">
                    <span class="current-price">PKR ${(product.price || 0).toLocaleString()}</span>
                    ${product.originalPrice && product.originalPrice > product.price 
                        ? `<span class="original-price">PKR ${product.originalPrice.toLocaleString()}</span>` 
                        : ''}
                </div>
                ${product.isOnSale ? `<div class="discount-badge">Save PKR ${(product.discount?.amount || 0).toLocaleString()}</div>` : ''}
                <div class="product-actions">
                    <a href="${product.productUrl || '#'}" target="_blank" class="btn-view" onclick="event.stopPropagation(); trackClick(event, '${productId}')">
                        View Product
                    </a>
                </div>
            </div>
        </div>
        `;
    }).join('');
    
    // Add click handlers to product cards
    grid.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-view')) {
                const productId = this.getAttribute('data-product-id');
                if (productId) {
                    viewProduct(productId);
                }
            }
        });
    });
}

// Display pagination with event delegation (no inline handlers)
function displayPagination(pagination) {
    const paginationDiv = document.getElementById('pagination');
    if (!paginationDiv || !pagination) {
        console.log('⚠️ Pagination div or data not found');
        return;
    }
    
    if (!pagination.pages || pagination.pages <= 1) {
        paginationDiv.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    if (pagination.page > 1) {
        html += `<button type="button" class="pagination-btn" data-page="${pagination.page - 1}">
            <i class="fas fa-chevron-left"></i> Previous
        </button>`;
    }
    
    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, pagination.page - Math.floor(maxVisible / 2));
    let endPage = Math.min(pagination.pages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    if (startPage > 1) {
        html += `<button type="button" class="pagination-btn" data-page="1">1</button>`;
        if (startPage > 2) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const activeClass = i === pagination.page ? 'active' : '';
        html += `<button type="button" class="pagination-btn ${activeClass}" data-page="${i}">${i}</button>`;
    }
    
    if (endPage < pagination.pages) {
        if (endPage < pagination.pages - 1) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
        html += `<button type="button" class="pagination-btn" data-page="${pagination.pages}">${pagination.pages}</button>`;
    }
    
    // Next button
    if (pagination.page < pagination.pages) {
        html += `<button type="button" class="pagination-btn" data-page="${pagination.page + 1}">
            Next <i class="fas fa-chevron-right"></i>
        </button>`;
    }
    
    paginationDiv.innerHTML = html;
    
    // Remove old event listener if exists
    if (paginationDiv._paginationHandler) {
        paginationDiv.removeEventListener('click', paginationDiv._paginationHandler);
    }
    
    // Add event delegation handler
    paginationDiv._paginationHandler = function(e) {
        const btn = e.target.closest('.pagination-btn');
        if (btn && btn.dataset.page) {
            e.preventDefault();
            e.stopPropagation();
            const page = parseInt(btn.dataset.page, 10);
            console.log('🖱️ Pagination clicked - Page:', page);
            loadProducts(page);
        }
    };
    
    paginationDiv.addEventListener('click', paginationDiv._paginationHandler);
    console.log('✅ Pagination rendered for page', pagination.page, 'of', pagination.pages);
}

// Apply filters
function applyFilters() {
    console.log('🔍 Applying filters...');
    currentFilters = {};
    currentPage = 1;
    
    const gender = document.getElementById('genderFilter')?.value;
    const category = document.getElementById('categoryFilter')?.value;
    const brand = document.getElementById('brandFilter')?.value;
    const minPrice = document.getElementById('minPrice')?.value;
    const maxPrice = document.getElementById('maxPrice')?.value;
    const material = document.getElementById('materialFilter')?.value;
    const saleOnly = document.getElementById('saleOnly')?.checked;
    
    if (gender) currentFilters.gender = gender;
    if (category) currentFilters.category = category;
    if (brand) currentFilters.brand = brand; // Will be converted to brandName on backend
    if (minPrice) currentFilters.minPrice = minPrice;
    if (maxPrice) currentFilters.maxPrice = maxPrice;
    if (material) currentFilters.material = material;
    if (saleOnly) currentFilters.onSale = 'true';
    
    console.log('📝 Filters applied:', currentFilters);
    
    const sectionTitle = document.getElementById('sectionTitle');
    if (sectionTitle) sectionTitle.textContent = 'Filtered Products';
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadProducts(1);
    return false; // Prevent form submission
}

// Clear filters
function clearFilters() {
    console.log('🧹 Clearing filters...');
    const genderFilter = document.getElementById('genderFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const brandFilter = document.getElementById('brandFilter');
    const minPrice = document.getElementById('minPrice');
    const maxPrice = document.getElementById('maxPrice');
    const materialFilter = document.getElementById('materialFilter');
    const saleOnly = document.getElementById('saleOnly');
    
    if (genderFilter) genderFilter.value = '';
    if (categoryFilter) categoryFilter.value = '';
    if (brandFilter) brandFilter.value = '';
    if (minPrice) minPrice.value = '';
    if (maxPrice) maxPrice.value = '';
    if (materialFilter) materialFilter.value = '';
    if (saleOnly) saleOnly.checked = false;
    
    currentFilters = {};
    currentPage = 1;
    const sectionTitle = document.getElementById('sectionTitle');
    if (sectionTitle) sectionTitle.textContent = 'Featured Products';
    loadProducts(1);
    return false;
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return false;
    
    const query = searchInput.value.trim();
    if (query) {
        currentFilters = { search: query };
        currentPage = 1;
        const sectionTitle = document.getElementById('sectionTitle');
        if (sectionTitle) sectionTitle.textContent = `Search Results: "${query}"`;
        console.log('🔎 Searching for:', query);
        loadProducts(1);
    }
    return false;
}

// Search from hero
function searchFromHero() {
    const heroSearch = document.getElementById('heroSearch');
    const searchInput = document.getElementById('searchInput');
    
    if (!heroSearch) return false;
    
    const query = heroSearch.value.trim();
    if (query) {
        if (searchInput) searchInput.value = query;
        performSearch();
        setTimeout(() => {
            const productsSection = document.querySelector('.products-section');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);
    }
    return false;
}

// View product details in modal
async function viewProduct(productId) {
    if (!productId) return;
    
    try {
        // Show loading in modal
        const modal = document.getElementById('productModal');
        const modalContent = document.getElementById('modalContent');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        modalContent.innerHTML = `
            <div class="modal-loading">
                <i class="fas fa-spinner fa-spin"></i> Loading product details...
            </div>
        `;
        
        // Fetch product details
        const response = await fetch(`${API_BASE}/products/${productId}`);
        const result = await response.json();
        
        if (!result.success || !result.data) {
            throw new Error('Product not found');
        }
        
        const product = result.data;
        
        // Get all images
        const allImages = product.images && product.images.length > 0 
            ? product.images.filter(img => img && img.url && !img.url.includes('placeholder'))
            : [];
        
        const primaryImage = allImages.find(img => img.isPrimary) || allImages[0] || { url: getPlaceholderImage(product.name), alt: product.name };
        
        // Build image gallery HTML
        let imageGalleryHTML = '';
        if (allImages.length > 0) {
            imageGalleryHTML = `
                <div class="product-image-gallery">
                    <div class="main-image">
                        <img id="mainProductImage" src="${primaryImage.url}" alt="${product.name}" onerror="this.src='${getPlaceholderImage(product.name)}'">
                    </div>
                    ${allImages.length > 1 ? `
                    <div class="thumbnail-images">
                        ${allImages.map((img, idx) => `
                            <img src="${img.url}" alt="${product.name}" 
                                 class="thumbnail ${idx === 0 ? 'active' : ''}"
                                 onclick="changeMainImage('${img.url}', this)"
                                 onerror="this.src='${getPlaceholderImage(product.name)}'">
                        `).join('')}
                    </div>
                    ` : ''}
                </div>
            `;
        } else {
            imageGalleryHTML = `
                <div class="product-image-gallery">
                    <div class="main-image">
                        <img id="mainProductImage" src="${getPlaceholderImage(product.name)}" alt="${product.name}">
                    </div>
                </div>
            `;
        }
        
        // Build product details HTML
        modalContent.innerHTML = `
            ${imageGalleryHTML}
            <div class="product-details-content">
                <div class="product-brand-modal">${product.brandName || 'Unknown Brand'}</div>
                <h2 class="product-title-modal">${product.name || 'Untitled Product'}</h2>
                ${product.gender ? `<div class="product-gender-modal">${product.gender}</div>` : ''}
                
                <div class="product-price-modal">
                    <span class="current-price-modal">PKR ${(product.price || 0).toLocaleString()}</span>
                    ${product.originalPrice && product.originalPrice > product.price 
                        ? `<span class="original-price-modal">PKR ${product.originalPrice.toLocaleString()}</span>` 
                        : ''}
                </div>
                
                ${product.isOnSale ? `<div class="discount-badge-modal">Save PKR ${(product.discount?.amount || 0).toLocaleString()} (${product.discount?.percentage || 0}% OFF)</div>` : ''}
                
                ${product.description ? `
                    <div class="product-description-modal">
                        <h3>Description</h3>
                        <p>${product.description}</p>
                    </div>
                ` : ''}
                
                ${product.material ? `
                    <div class="product-material-modal">
                        <strong>Material:</strong> ${product.material}
                    </div>
                ` : ''}
                
                ${product.sizes && product.sizes.length > 0 ? `
                    <div class="product-sizes-modal">
                        <strong>Available Sizes:</strong>
                        <div class="size-list">
                            ${product.sizes.map(size => `
                                <span class="size-tag ${size.inStock ? '' : 'out-of-stock'}">${size.size}</span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${product.colors && product.colors.length > 0 ? `
                    <div class="product-colors-modal">
                        <strong>Available Colors:</strong>
                        <div class="color-list">
                            ${product.colors.map(color => `
                                <span class="color-tag" style="background-color: ${color.hex || '#000'}"></span>
                                <span>${color.name}</span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div class="product-actions-modal">
                    <a href="${product.productUrl || '#'}" target="_blank" class="btn-view-modal" onclick="trackClick(event, '${productId}')">
                        <i class="fas fa-external-link-alt"></i> View on ${product.brandName || 'Brand'} Website
                    </a>
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading product:', error);
        document.getElementById('modalContent').innerHTML = `
            <div class="modal-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error loading product details. Please try again.</p>
                <button onclick="closeProductModal()">Close</button>
            </div>
        `;
    }
}

// Change main image when thumbnail is clicked
function changeMainImage(imageUrl, thumbnailElement) {
    const mainImage = document.getElementById('mainProductImage');
    if (mainImage) {
        mainImage.src = imageUrl;
    }
    
    // Update active thumbnail
    document.querySelectorAll('.thumbnail').forEach(thumb => thumb.classList.remove('active'));
    if (thumbnailElement) {
        thumbnailElement.classList.add('active');
    }
}

// Close product modal
function closeProductModal() {
    const modal = document.getElementById('productModal');
    modal.style.display = 'none';
    document.body.style.overflow = ''; // Restore scrolling
}

// Track product click
async function trackClick(event, productId) {
    if (event) event.stopPropagation();
    try {
        await fetch(`${API_BASE}/products/${productId}/click`, { method: 'POST' });
    } catch (error) {
        console.error('Error tracking click:', error);
    }
}

// Show/hide loading
function showLoading() {
    const loadingEl = document.getElementById('loading');
    const gridEl = document.getElementById('productsGrid');
    if (loadingEl) loadingEl.style.display = 'block';
    if (gridEl) {
        gridEl.style.display = 'none';
        gridEl.innerHTML = '';
    }
}

function hideLoading() {
    const loadingEl = document.getElementById('loading');
    const gridEl = document.getElementById('productsGrid');
    if (loadingEl) loadingEl.style.display = 'none';
    if (gridEl) gridEl.style.display = 'grid';
}

// Make functions globally accessible for onclick handlers
// This must be at the end after all functions are defined
window.loadProducts = loadProducts;
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
window.performSearch = performSearch;
window.searchFromHero = searchFromHero;
window.viewProduct = viewProduct;
window.trackClick = trackClick;
window.closeProductModal = closeProductModal;
window.changeMainImage = changeMainImage;