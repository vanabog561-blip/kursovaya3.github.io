import { Cart } from './models.js';

let currentCart = null;
let currentProductsData = [];

export function initCart(productsData) {
    currentProductsData = productsData;
    currentCart = Cart.load(productsData);
    return currentCart;
}

export function loadCart() {
    if (!currentCart) {
        currentCart = Cart.load(currentProductsData);
    }
    return currentCart;
}

export function saveCart(cart) {
    currentCart = cart;
    currentCart.save();
}

export function addToCart(productId, quantity = 1) {
    if (!currentCart) {
        currentCart = Cart.load(currentProductsData);
    }
    const product = currentProductsData.find(p => p.id === productId);
    if (product) {
        currentCart.addItem(productId, quantity, product);
    } else {
        currentCart.addItem(productId, quantity, null);
    }
    updateCartCount();
}

export function removeFromCart(productId) {
    if (currentCart) {
        currentCart.removeItem(productId);
        updateCartCount();
    }
}

export function updateQuantity(productId, delta) {
    if (currentCart) {
        currentCart.updateQuantity(productId, delta);
        updateCartCount();
    }
}

export function getCartCount() {
    if (!currentCart) {
        currentCart = Cart.load(currentProductsData);
    }
    return currentCart.getItemCount();
}

export function getCartTotal() {
    if (!currentCart) {
        currentCart = Cart.load(currentProductsData);
    }
    return currentCart.getTotalPrice();
}

export function updateCartCount() {
    const cartCountSpan = document.getElementById('cartCount');
    if (cartCountSpan) {
        const count = getCartCount();
        cartCountSpan.textContent = count;
    }
}

export function clearCart() {
    if (currentCart) {
        currentCart.items = [];
        currentCart.save();
        updateCartCount();
    }
}

export function setProductsData(productsData) {
    currentProductsData = productsData;
    if (currentCart) {
        // Обновляем данные товаров в корзине
        currentCart.items.forEach(item => {
            const product = currentProductsData.find(p => p.id === item.productId);
            if (product) {
                item.product = product;
            }
        });
    }
}