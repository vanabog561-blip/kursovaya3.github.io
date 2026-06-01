export function saveOrder(order) {
    const orders = getAllOrders();
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

export function getAllOrders() {
    const orders = localStorage.getItem('orders');
    if (!orders) return [];
    return JSON.parse(orders);
}

export function getUserOrders(userEmail) {
    const orders = getAllOrders();
    return orders.filter(order => order.userEmail === userEmail);
}

export function createOrder(cart, user, productsData) {
    const orderItems = cart.items.map(item => {
        const product = productsData.find(p => p.id === item.productId);
        return {
            productId: item.productId,
            title: product.title,
            price: product.price,
            quantity: item.quantity,
            image: product.image,
            totalPrice: product.price * item.quantity
        };
    });
    
    const orderId = Date.now().toString();
    const totalPrice = cart.getTotalPrice();
    
    const order = {
        id: orderId,
        items: orderItems,
        totalPrice: totalPrice,
        userEmail: user.email,
        userName: user.name,
        date: new Date().toISOString(),
        status: 'completed'
    };
    
    saveOrder(order);
    return order;
}

export function clearUserCart() {
    localStorage.removeItem('cart');
}

export function displayOrders(orders) {
    const ordersContainer = document.getElementById('ordersContent');
    if (!ordersContainer) return;
    
    if (!orders || orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <h2>📦 У вас пока нет заказов</h2>
                <p>Перейдите в <a href="index.html">каталог</a>, чтобы сделать первый заказ</p>
            </div>
        `;
        return;
    }
    
    ordersContainer.innerHTML = `
        <div class="orders-container">
            ${orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-number">Заказ #${order.id}</div>
                        <div class="order-date">${new Date(order.date).toLocaleString('ru-RU')}</div>
                        <div class="order-total">${order.totalPrice.toFixed(2)} ₽</div>
                        <div class="order-status">✅ Выполнен</div>
                    </div>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <div class="order-item-title">
                                    <strong>${item.title.substring(0, 50)}</strong>
                                </div>
                                <div class="order-item-quantity">
                                    Кол-во: ${item.quantity}
                                </div>
                                <div class="order-item-price">
                                    ${item.totalPrice.toFixed(2)} ₽
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}