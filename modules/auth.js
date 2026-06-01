export function initAuth() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

export function register(email, password, name) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Пользователь уже существует' };
    }
    
    if (password.length < 6) {
        return { success: false, message: 'Пароль должен быть не менее 6 символов' };
    }
    
    const newUser = { email, password, name };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true, message: 'Регистрация успешна' };
}

export function login(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
        return { success: true, message: 'Вход выполнен успешно', user };
    }
    
    return { success: false, message: 'Неверный email или пароль' };
}

export function logout() {
    localStorage.removeItem('currentUser');
}

export function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function isAuthenticated() {
    return getCurrentUser() !== null;
}