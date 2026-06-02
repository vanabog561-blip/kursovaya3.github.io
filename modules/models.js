export class Product {
    constructor(id, title, price, description, image, category) {
        this.id = Number(id);
        this.title = title;
        this.price = Number(price);
        this.description = description;
        this.image = image;
        this.category = category;
    }
}

export class CartItem {
    constructor(productId, quantity = 1) {
        this.productId = Number(productId);
        this.quantity = Number(quantity);
    }
}

export class Cart {
    constructor(items = []) {
        this.items = items.map(item => new CartItem(item.productId, item.quantity));
    }

    getTotalItems() {
        return this.items.reduce((sum, item) => sum + Number(item.quantity), 0);
    }

    getTotalPrice(products = []) {
        return this.items.reduce((sum, item) => {
            const product = products.find(p => Number(p.id) === Number(item.productId));
            return product ? sum + Number(product.price) * Number(item.quantity) : sum;
        }, 0);
    }
}
