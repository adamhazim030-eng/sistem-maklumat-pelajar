const API_BASE = 'https://jsonplaceholder.typicode.com/users';
const LOCAL_USERS_KEY = 'smp-local-users';
const MAX_LOCAL_USERS = 50;

function loadLocalUsers() {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveLocalUsers(users) {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function getNextLocalUserId(users) {
    if (!users.length) {
        return 11;
    }
    return Math.min(Math.max(...users.map((user) => Number(user.id))) + 1, MAX_LOCAL_USERS);
}

function getUserNameFromEmail(email) {
    return email.split('@')[0].replace(/[^a-zA-Z0-9 ]+/g, ' ').trim() || 'Pelajar Baru';
}

function showMessage(element, message, visible = true) {
    if (!element) return;
    element.textContent = message;
    element.style.display = visible ? 'block' : 'none';
}

function clearMessage(element) {
    if (!element) return;
    element.textContent = '';
    element.style.display = 'none';
}

function createErrorText(element, message) {
    if (!element) return;
    element.textContent = message;
}

function clearErrors(form) {
    if (!form) return;
    const errors = form.querySelectorAll('.error-text');
    errors.forEach(el => el.textContent = '');
}

function handleRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors(form);

        const emailInput = document.getElementById('regEmail');
        const passwordInput = document.getElementById('regPassword');
        const status = document.getElementById('status-register');

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        let valid = true;

        if (!email) {
            createErrorText(document.getElementById('error-regEmail'), 'Sila masukkan e-mel.');
            valid = false;
        }

        if (!password) {
            createErrorText(document.getElementById('error-regPassword'), 'Sila masukkan kata laluan.');
            valid = false;
        }

        if (!valid) return;

        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json();
            const localUsers = loadLocalUsers();

            if (localUsers.length >= MAX_LOCAL_USERS) {
                showMessage(status, 'Maaf, sudah mencecah had 50 pendaftar.', true);
                return;
            }

            const nextId = getNextLocalUserId(localUsers);
            const newUser = {
                id: nextId,
                email,
                password,
                name: getUserNameFromEmail(email),
            };
            saveLocalUsers([...localUsers.filter((user) => user.id !== newUser.id), newUser]);
            showMessage(status, `Pendaftaran berjaya! ID pengguna anda ialah ${newUser.id}.`);
            emailInput.value = '';
            passwordInput.value = '';
        } catch (error) {
            showMessage(status, 'Ralat sambungan. Sila cuba lagi.', true);
        }
    });
}

function handleLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors(form);

        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        const status = document.getElementById('status-login');

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        let valid = true;

        if (!email) {
            createErrorText(document.getElementById('error-loginEmail'), 'Sila masukkan e-mel.');
            valid = false;
        }

        if (!password) {
            createErrorText(document.getElementById('error-loginPassword'), 'Sila masukkan kata laluan.');
            valid = false;
        }

        if (!valid) return;

        try {
            const localUsers = loadLocalUsers();
            const localUser = localUsers.find((item) => item.email.toLowerCase() === email.toLowerCase());

            if (localUser) {
                if (localUser.password !== password) {
                    showMessage(status, 'Kata laluan tidak betul. Sila cuba semula.', true);
                    return;
                }
                showMessage(status, `Log masuk berjaya! Selamat datang, ${localUser.name}.`);
                emailInput.value = '';
                passwordInput.value = '';
                return;
            }

            const response = await fetch(API_BASE);
            const apiUsers = await response.json();
            const apiUser = apiUsers.find((item) => item.email.toLowerCase() === email.toLowerCase());

            if (apiUser) {
                showMessage(status, `Log masuk berjaya! Selamat datang, ${apiUser.name}.`);
                emailInput.value = '';
                passwordInput.value = '';
            } else {
                showMessage(status, 'E-mel tidak ditemui. Sila cuba semula.', true);
            }
        } catch (error) {
            showMessage(status, 'Ralat sambungan. Sila cuba lagi.', true);
        }
    });
}

function handleSearch() {
    const searchButton = document.getElementById('btnSearch');
    const searchInput = document.getElementById('searchId');
    const status = document.getElementById('status-search');
    const errorText = document.getElementById('error-search');
    const profileCard = document.getElementById('profile-card');
    const nameField = document.getElementById('student-name');
    const idField = document.getElementById('student-id');
    const emailField = document.getElementById('student-email');

    if (!searchButton || !searchInput) return;

    searchButton.addEventListener('click', async () => {
        const id = searchInput.value.trim();
        clearMessage(status);
        errorText.textContent = '';

        if (!id || Number(id) < 1 || Number(id) > MAX_LOCAL_USERS) {
            errorText.textContent = 'Sila masukkan ID antara 1 dan 50.';
            profileCard.style.display = 'none';
            return;
        }

        const localUsers = loadLocalUsers();
        let user = localUsers.find((item) => String(item.id) === id);

        if (!user && Number(id) <= 10) {
            try {
                const response = await fetch(`${API_BASE}/${id}`);
                if (response.ok) {
                    user = await response.json();
                }
            } catch (ignore) {
                user = null;
            }
        }

        if (!user) {
            profileCard.style.display = 'none';
            showMessage(status, 'Tiada pengguna ditemui dengan ID tersebut.', true);
            return;
        }

        nameField.textContent = user.name;
        idField.textContent = user.id;
        emailField.textContent = user.email;
        profileCard.style.display = 'block';
        showMessage(status, 'Profil pengguna berjaya ditemui.');
    });
}

window.addEventListener('DOMContentLoaded', () => {
    handleRegister();
    handleLogin();
    handleSearch();
});
