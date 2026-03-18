document.addEventListener('DOMContentLoaded', () => {

    // --- Bottom Nav Active State ---
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // --- Cart Logic ---
    const cartIcon = document.getElementById('cart-icon');
    const cartDropdown = document.getElementById('cart-dropdown');
    const cartCountEl = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total-price');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');

    let cart = [];

    cartIcon.addEventListener('click', () => {
        cartDropdown.classList.toggle('active');
    });

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseInt(btn.getAttribute('data-price'));
            addToCart(id, name, price);
            btn.innerText = "✓";
            btn.style.backgroundColor = "var(--clr-olive)";
            setTimeout(() => {
                btn.innerText = "Add";
                btn.style.backgroundColor = "";
            }, 1000);
        });
    });

    function addToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }
        updateCartUI();
    }

    function updateCartUI() {
        const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
        cartCountEl.innerText = totalCount;
        const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        cartTotalEl.innerText = totalPrice.toLocaleString('en-IN');
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item-row');
                itemEl.innerHTML = `<span>${item.name} (x${item.quantity})</span><span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>`;
                cartItemsContainer.appendChild(itemEl);
            });
        }
    }

    // --- User & Address Management ---
    const userBtn = document.getElementById('user-profile-btn');
    const userModal = document.getElementById('user-modal');
    const userList = document.getElementById('user-list');
    const addUserForm = document.getElementById('add-user-form');
    const closeModal = document.querySelector('.close-modal');
    const formTitle = document.getElementById('form-title');
    const editIndexInput = document.getElementById('edit-index');

    let users = JSON.parse(localStorage.getItem('zen_users')) || [
        { name: "Rahul Sharma", label: "Home", address: "4th Block, Koramangala, Bangalore" }
    ];
    let selectedUser = users[0];

    function saveUsers() {
        localStorage.setItem('zen_users', JSON.stringify(users));
    }

    function renderUsers() {
        userList.innerHTML = '';
        users.forEach((user, index) => {
            const userEl = document.createElement('div');
            userEl.classList.add('user-item');
            if (user === selectedUser) userEl.classList.add('selected');
            userEl.innerHTML = `
                <div class="user-info">
                    <h5>${user.name} <span style="font-size:0.7rem; background:#eee; padding:2px 6px; border-radius:4px;">${user.label}</span></h5>
                    <p style="font-size:0.8rem; color:#666;">${user.address}</p>
                </div>
                <div class="user-actions" style="display:flex; gap:10px;">
                    <button class="btn-edit" data-index="${index}" style="background:transparent; color:var(--clr-olive);"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-delete" data-index="${index}" style="background:transparent; color:#ff4444;"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            userEl.onclick = (e) => {
                if (e.target.closest('button')) return;
                selectedUser = user;
                renderUsers();
                userModal.style.display = "none";
            };
            userList.appendChild(userEl);
        });

        // Delete Logic
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const idx = btn.getAttribute('data-index');
                users.splice(idx, 1);
                if (users.length === 0) selectedUser = null;
                else if (selectedUser === users[idx] || selectedUser === null) selectedUser = users[0];
                saveUsers();
                renderUsers();
            };
        });

        // Edit Logic
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const idx = btn.getAttribute('data-index');
                const user = users[idx];
                document.getElementById('new-user-name').value = user.name;
                document.getElementById('new-user-label').value = user.label;
                document.getElementById('new-user-address').value = user.address;
                editIndexInput.value = idx;
                formTitle.innerText = "Edit Shipping Profile";
                document.getElementById('save-user-btn').innerText = "Update Profile";
            };
        });
    }

    userBtn.onclick = () => {
        userModal.style.display = "block";
        renderUsers();
    };

    closeModal.onclick = () => {
        userModal.style.display = "none";
        resetForm();
    };

    function resetForm() {
        addUserForm.reset();
        editIndexInput.value = "-1";
        formTitle.innerText = "Add New Profile";
        document.getElementById('save-user-btn').innerText = "Save Shipping Profile";
    }

    addUserForm.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('new-user-name').value;
        const label = document.getElementById('new-user-label').value;
        const address = document.getElementById('new-user-address').value;
        const editIdx = parseInt(editIndexInput.value);

        if (editIdx > -1) {
            users[editIdx] = { name, label, address };
        } else {
            const newUser = { name, label, address };
            users.push(newUser);
            if (!selectedUser) selectedUser = newUser;
        }

        saveUsers();
        renderUsers();
        resetForm();
    };

    // --- Checkout Logic ---
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckout = document.querySelector('.close-modal-checkout');
    const shippingDisplay = document.getElementById('shipping-address-display');
    const orderSummary = document.getElementById('order-summary');
    const confirmOrderBtn = document.getElementById('confirm-order-btn');

    checkoutBtn.onclick = () => {
        if (cart.length === 0) { alert("Cart is empty!"); return; }
        if (!selectedUser) { alert("Add a profile first!"); userModal.style.display = "block"; return; }

        shippingDisplay.innerText = `${selectedUser.name} (${selectedUser.label}) - ${selectedUser.address}`;
        orderSummary.innerHTML = '';
        cart.forEach(item => {
            const row = document.createElement('div');
            row.style.display = "flex"; row.style.justifyContent = "space-between"; row.style.fontSize = "0.9rem"; row.style.marginBottom = "0.5rem";
            row.innerHTML = `<span>${item.name} x ${item.quantity}</span><span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>`;
            orderSummary.appendChild(row);
        });

        const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const totalRow = document.createElement('div');
        totalRow.style.fontWeight = "bold"; totalRow.style.borderTop = "1px solid #ddd"; totalRow.style.paddingTop = "0.5rem"; totalRow.style.marginTop = "0.5rem"; totalRow.style.display = "flex"; totalRow.style.justifyContent = "space-between";
        totalRow.innerHTML = `<span>Total</span><span>₹${total.toLocaleString('en-IN')}</span>`;
        orderSummary.appendChild(totalRow);

        checkoutModal.style.display = "block";
    };

    closeCheckout.onclick = () => checkoutModal.style.display = "none";
    confirmOrderBtn.onclick = () => {
        alert("Zen Order Confirmed for " + selectedUser.name);
        cart = []; updateCartUI(); checkoutModal.style.display = "none"; cartDropdown.classList.remove('active');
    };

    window.onclick = (event) => {
        if (event.target == userModal) { userModal.style.display = "none"; resetForm(); }
        if (event.target == checkoutModal) checkoutModal.style.display = "none";
    };
});
