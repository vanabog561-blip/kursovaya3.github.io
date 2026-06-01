export class Product {
    constructor(id, title, price, description, image, category) {
        this.id = id;
        this.title = title;
        this.price = price;
        this.description = description;
        this.image = image;
        this.category = category;
    }
}

export class CartItem {
    constructor(productId, quantity = 1, product = null) {
        this.productId = productId;
        this.quantity = quantity;
        this.product = product;
    }
    
    getTotalPrice() {
        return this.product ? this.product.price * this.quantity : 0;
    }
}

export class Cart {
    constructor() {
        this.items = [];
    }
    
    addItem(productId, quantity = 1, productData = null) {
        const existingItem = this.items.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push(new CartItem(productId, quantity, productData));
        }
        this.save();
    }
    
    removeItem(productId) {
        this.items = this.items.filter(item => item.productId !== productId);
        this.save();
    }
    
    updateQuantity(productId, delta) {
        const item = this.items.find(item => item.productId === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.save();
            }
        }
    }
    
    getTotalPrice() {
        return this.items.reduce((total, item) => total + item.getTotalPrice(), 0);
    }
    
    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }
    
    save() {
        const itemsToSave = this.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
        }));
        localStorage.setItem('cart', JSON.stringify(itemsToSave));
    }
    
    static load(productsData = []) {
        const cart = new Cart();
        const saved = localStorage.getItem('cart');
        if (saved) {
            const items = JSON.parse(saved);
            cart.items = items.map(item => {
                const product = productsData.find(p => p.id === item.productId);
                return new CartItem(item.productId, item.quantity, product);
            });
        }
        return cart;
    }
}

export class Order {
    constructor(id, items, totalPrice, userEmail, userName, date = null) {
        this.id = id;
        this.items = items;
        this.totalPrice = totalPrice;
        this.userEmail = userEmail;
        this.userName = userName;
        this.date = date || new Date().toISOString();
        this.status = 'completed';
    }
    
    getFormattedDate() {
        const date = new Date(this.date);
        return date.toLocaleString('ru-RU');
    }
}