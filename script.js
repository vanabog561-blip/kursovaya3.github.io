import { fetchProducts, fetchProductById } from './modules/api.js';
import { Product, Cart, CartItem } from './modules/models.js';
import { initAuth, getCurrentUser, isAuthenticated } from './modules/auth.js';
import { loadCart, saveCart, updateCartCount, addToCart, removeFromCart, updateQuantity } from './modules/cart.js';

let currentProducts = [];
let currentCart = null;

// Инициализация страницы
async function initPage() {
    initAuth();
    updateHeaderUI();
    updateCartCount();
    
    const path = window.location.pathname;
    
    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        await loadHomePage();
    } else if (path.includes('product.html')) {
        await loadProductPage();
    } else if (path.includes('cart.html')) {
        await loadCartPage();
    } else if (path.includes('auth.html')) {
        loadAuthPage();
    }
}

// Загрузка главной страницы
async function loadHomePage() {
    const productsGrid = document.getElementById('productsGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');
    
    if (!productsGrid) return;
    
    try {
        loadingIndicator.style.display = 'block';
        const productsData = await fetchProducts();
        currentProducts = productsData.map(p => new Product(p.id, p.title, p.price, p.description, p.image, p.category));
        displayProducts(currentProducts);
        
        // Настройка фильтров
        setupFilters();
    } catch (error) {
        productsGrid.innerHTML = '<div class="error">Ошибка загрузки товаров</div>';
    } finally {
        loadingIndicator.style.display = 'none';
    }
}

// Отображение товаров
function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    if (products.length === 0) {
        productsGrid.innerHTML = '<div class="empty-cart">Товары не найдены</div>';
        return;
    }
    
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title.substring(0, 50)}...</h3>
                <div class="product-price">$${product.price}</div>
                <div class="product-actions">
                    <button class="btn-primary add-to-cart" data-id="${product.id}">В корзину</button>
                    <button class="btn-secondary view-details" data-id="${product.id}">Подробнее</button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Добавляем обработчики для кнопок
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            addToCart(id);
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.view-details').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            window.location.href = `product.html?id=${id}`;
        });
    });
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart') && !e.target.classList.contains('view-details')) {
                const id = card.dataset.id;
                window.location.href = `product.html?id=${id}`;
            }
        });
    });
}

// Настройка фильтров
function setupFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const sortSelect = document.getElementById('sortSelect');
    const searchInput = document.getElementById('searchInput');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterAndSortProducts);
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', filterAndSortProducts);
    }
    if (searchInput) {
        searchInput.addEventListener('input', filterAndSortProducts);
    }
}

function filterAndSortProducts() {
    let filtered = [...currentProducts];
    
    // Фильтрация по категории
    const category = document.getElementById('categoryFilter')?.value;
    if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }
    
    // Поиск
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchTerm));
    }
    
    // Сортировка
    const sortBy = document.getElementById('sortSelect')?.value;
    if (sortBy === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'title-asc') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'title-desc') {
        filtered.sort((a, b) => b.title.localeCompare(a.title));
    }
    
    displayProducts(filtered);
}

// Загрузка страницы товара
async function loadProductPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'index.html';
        return;
    }
    
    const productDetails = document.getElementById('productDetails');
    const loadingIndicator = document.getElementById('loadingIndicator');
    
    try {
        loadingIndicator.style.display = 'block';
        const productData = await fetchProductById(productId);
        const product = new Product(productData.id, productData.title, productData.price, productData.description, productData.image, productData.category);
        
        productDetails.innerHTML = `
            <div class="product-details">
                <img src="${product.image}" alt="${product.title}" class="product-details-image">
                <div class="product-details-info">
                    <h1>${product.title}</h1>
                    <div class="product-details-price">$${product.price}</div>
                    <div class="product-details-description">${product.description}</div>
                    <div class="product-details-actions">
                        <button class="btn-primary" id="addToCartBtn">Добавить в корзину</button>
                        <button class="btn-secondary" onclick="window.location.href='index.html'">В каталог</button>
                        <button class="btn-secondary" onclick="window.location.href='cart.html'">В корзину</button>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('addToCartBtn')?.addEventListener('click', () => {
            addToCart(product.id);
            updateCartCount();
            alert('Товар добавлен в корзину!');
        });
    } catch (error) {
        productDetails.innerHTML = '<div class="error">Ошибка загрузки товара</div>';
    } finally {
        loadingIndicator.style.display = 'none';
    }
}

// Загрузка страницы корзины
async function loadCartPage() {
    const cartContent = document.getElementById('cartContent');
    if (!cartContent) return;
    
    const cart = loadCart();
    
    if (!cart.items || cart.items.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <h2>Ваша корзина пуста</h2>
                <button class="btn-primary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        `;
        return;
    }
    
    // Загружаем актуальные данные о товарах
    const products = await fetchProducts();
    const cartItems = cart.items.map(item => {
        const product = products.find(p => p.id === item.productId);
        return { ...item, product };
    });
    
    cartContent.innerHTML = `
        <div class="cart-container">
            ${cartItems.map(item => `
                <div class="cart-item" data-id="${item.productId}">
                    <img src="${item.product.image}" alt="${item.product.title}" class="cart-item-image">
                    <div class="cart-item-title">${item.product.title.substring(0, 50)}</div>
                    <div class="cart-item-price">$${item.product.price}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-minus" data-id="${item.productId}">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-plus" data-id="${item.productId}">+</button>
                    </div>
                    <div class="cart-item-total">$${(item.product.price * item.quantity).toFixed(2)}</div>
                    <button class="delete-btn" data-id="${item.productId}">Удалить</button>
                </div>
            `).join('')}
            <div class="cart-summary">
                <div class="cart-total">Итого: $${cart.getTotalPrice().toFixed(2)}</div>
                <button class="btn-primary" id="checkoutBtn">Оформить заказ</button>
                <button class="btn-secondary" onclick="window.location.href='index.html'">В каталог</button>
            </div>
        </div>
    `;
    
    // Добавляем обработчики
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            updateQuantity(id, -1);
            loadCartPage();
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            updateQuantity(id, 1);
            loadCartPage();
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            removeFromCart(id);
            loadCartPage();
            updateCartCount();
        });
    });
    
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (isAuthenticated()) {
            alert('Заказ оформлен! Спасибо за покупку!');
            localStorage.removeItem('cart');
            loadCartPage();
            updateCartCount();
        } else {
            alert('Пожалуйста, войдите в систему для оформления заказа');
            window.location.href = 'auth.html';
        }
    });
}

// Загрузка страницы авторизации
function loadAuthPage() {
    const loginTab = document.querySelector('[data-tab="login"]');
    const registerTab = document.querySelector('[data-tab="register"]');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginTab && registerTab) {
        loginTab.addEventListener('click', () => {
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            loginForm.classList.add('active');
            registerForm.classList.remove('active');
        });
        
        registerTab.addEventListener('click', () => {
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            registerForm.classList.add('active');
            loginForm.classList.remove('active');
        });
    }
    
    // Обработка регистрации
    const registerFormElement = document.getElementById('registerFormElement');
    if (registerFormElement) {
        registerFormElement.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            
            if (password.length < 6) {
                showMessage('registerMessage', 'Пароль должен быть не менее 6 символов', 'error');
                return;
            }
            
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            if (users.find(u => u.email === email)) {
                showMessage('registerMessage', 'Пользователь с таким email уже существует', 'error');
                return;
            }
            
            users.push({ name, email, password });
            localStorage.setItem('users', JSON.stringify(users));
            showMessage('registerMessage', 'Регистрация успешна! Теперь войдите', 'success');
            setTimeout(() => {
                loginTab.click();
            }, 1500);
        });
    }
    
    // Обработка входа
    const loginFormElement = document.getElementById('loginFormElement');
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
                showMessage('loginMessage', 'Вход выполнен успешно!', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showMessage('loginMessage', 'Неверный email или пароль', 'error');
            }
        });
    }
}

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = `message ${type}`;
        setTimeout(() => {
            element.textContent = '';
            element.className = 'message';
        }, 3000);
    }
}

// Обновление UI шапки
function updateHeaderUI() {
    const user = getCurrentUser();
    const authLink = document.getElementById('authLink');
    const userGreeting = document.getElementById('userGreeting');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (user && authLink) {
        authLink.style.display = 'none';
        if (userGreeting) userGreeting.textContent = `Привет, ${user.name}`;
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    } else if (authLink) {
        authLink.style.display = 'inline-block';
        if (userGreeting) userGreeting.textContent = '';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.reload();
        });
    }
}

// Запуск приложения
initPage();