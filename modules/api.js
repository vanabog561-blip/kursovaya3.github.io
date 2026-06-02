const API_URL = 'https://fakestoreapi.com/products';

export async function fetchProducts() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка загрузки товаров');
    }
    return await response.json();
}

export async function fetchProductById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка загрузки товара');
    }
    return await response.json();
}
