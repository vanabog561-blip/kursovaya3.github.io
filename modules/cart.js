import { Cart } from './models.js';

export function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
        return new Cart(Array.isArray(savedCart.items) ? savedCart.items : []);
    } catch (error) {
        return new Cart([]);
    }
}

export function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify({ items: cart.items }));
}

export function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (!cartCount) return;

    const cart = loadCart();
    cartCount.textContent = cart.getTotalItems();
}

export function addToCart(productId) {
    const cart = loadCart();
    const id = Number(productId);
    const item = cart.items.find(item => Number(item.productId) === id);

    if (item) {
        item.quantity = Number(item.quantity) + 1;
    } else {
        cart.items.push({ productId: id, quantity: 1 });
    }

    saveCart(cart);
}

export function removeFromCart(productId) {
    const id = Number(productId);
    const cart = loadCart();
    cart.items = cart.items.filter(item => Number(item.productId) !== id);
    saveCart(cart);
}

export function updateQuantity(productId, change) {
    const id = Number(productId);
    const cart = loadCart();
    const item = cart.items.find(item => Number(item.productId) === id);

    if (!item) return;

    item.quantity = Number(item.quantity) + Number(change);

    if (item.quantity <= 0) {
        cart.items = cart.items.filter(item => Number(item.productId) !== id);
    }

    saveCart(cart);
}
