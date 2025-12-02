window.addEventListener("load", () => {
    const saved = localStorage.getItem('lilium_cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
});

// Desplazamiento suave al hacer clic en enlaces de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute("href")).scrollIntoView({
            behavior: "smooth"
        });
    });
});

// Carrusel simple para la galería 
let indexGallery = 0;
function mostrarGaleria() {
    let fotos = document.querySelectorAll(".gallery img");
    if (!fotos || fotos.length === 0) return;
    fotos.forEach((foto, i) => {
        foto.style.display = (i === indexGallery) ? "block" : "none";
    });
    indexGallery = (indexGallery + 1) % fotos.length;
}
setInterval(mostrarGaleria, 3000); // cambia cada 3 segundos


const form = document.querySelector("form");
if (form) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nombre = form.querySelector('input[type="text"]').value.trim();
        const email = form.querySelector('input[type="email"]').value.trim();
        const mensaje = form.querySelector('textarea').value.trim();

        if (!nombre || !email || !mensaje) {
            alert("Por favor, completa todos los campos.");
            return;
        }

        alert("Gracias por contactarnos, " + nombre + ". ¡Te responderemos pronto!");
        form.reset();
    });
    }

    /* =========================
       E-COMMERCE: Productos, Búsqueda y Carrito
       ========================= */

    // Lista de productos 
    const products = [
        { id: 'cafe-americano', name: 'Café Americano', category: 'cafes', price: 8.00, image: 'latte.jpg' },
        { id: 'cafe-cappuccino', name: 'Cappuccino', category: 'cafes', price: 10.00, image: 'latte.jpg' },
        { id: 'cafe-latte', name: 'Latte', category: 'cafes', price: 12.00, image: 'latte.jpg' },
        { id: 'cafe-mocha', name: 'Mocha', category: 'cafes', price: 14.00, image: 'latte.jpg' },
        { id: 'ramo-rosas', name: 'Ramo de Rosas', category: 'flores', price: 25.00, image: 'rosas.jpg' },
        { id: 'ramo-mixto', name: 'Ramo Mixto', category: 'flores', price: 30.00, image: 'ramo mixto.jpg' },
        { id: 'suculenta', name: 'Suculenta', category: 'flores', price: 15.00, image: 'suculenta.jpg' },
        { id: 'lavanda', name: 'Lavanda', category: 'flores', price: 20.00, image: 'lavanda.jpg' }
    ];

    let cart = { items: [] };

    function renderProducts(list) {
        const grid = document.getElementById('product-grid');
        const noResults = document.getElementById('no-results');
        if (!grid) return;
        grid.innerHTML = '';
        if (!list || list.length === 0) {
            noResults.style.display = 'block';
            return;
        }
        noResults.style.display = 'none';
        list.forEach(p => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img class="card-image" src="${p.image}" alt="${p.name}">
                <div class="card-body">
                    <div class="card-title">${p.name}</div>
                    <div class="card-price">S/. ${p.price.toFixed(2)}</div>
                    <div class="card-actions">
                        <button class="btn-add" data-id="${p.id}">Añadir al Carrito</button>
                        <button class="btn-ghost" data-id="${p.id}">Ver</button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        // Attach add-to-cart listeners
        grid.querySelectorAll('.btn-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                addToCart(id);
            });
        });
    }

    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        const existing = cart.items.find(i => i.id === productId);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.items.push({ id: productId, name: product.name, price: product.price, quantity: 1 });
        }
        localStorage.setItem('lilium_cart', JSON.stringify(cart));
        updateCartUI();
    }

    function updateCartUI() {
        const count = cart.items.reduce((s, it) => s + it.quantity, 0);
        const cartCount = document.getElementById('cart-count');
        if (cartCount) cartCount.textContent = count;
    }

    function filterProducts({ search = '', category = 'all' } = {}) {
        
        if (!category || category === 'all') {
            const activeBtn = document.querySelector('.filter-btn.active');
            if (activeBtn) category = activeBtn.getAttribute('data-filter');
        }
        let result = products.slice();
        if (category && category !== 'all') {
            result = result.filter(p => p.category === category);
        }
        if (search && search.trim() !== '') {
            const q = search.trim().toLowerCase();
            result = result.filter(p => p.name.toLowerCase().includes(q));
        }
        renderProducts(result);
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderProducts(products);

        document.querySelectorAll('.product-item .btn-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                addToCart(id);
            });
        });

        const topSearchInput = document.getElementById('top-search-input');
        const topSearchBtn = document.getElementById('top-search-btn');
        const headerSearchInput = document.getElementById('header-search-input');
        const headerSearchBtn = document.getElementById('header-search-btn');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const cartIcon = document.getElementById('cart-icon');

        topSearchBtn && topSearchBtn.addEventListener('click', () => {
            filterProducts({ search: topSearchInput.value });
        });

        if (topSearchInput) {
            topSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') filterProducts({ search: topSearchInput.value });
            });
        }

        headerSearchBtn && headerSearchBtn.addEventListener('click', () => {
            filterProducts({ search: headerSearchInput.value });
        });

        if (headerSearchInput) {
            headerSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') filterProducts({ search: headerSearchInput.value });
            });
        }

        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterButtons.forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const filter = e.currentTarget.getAttribute('data-filter');
                filterProducts({ category: filter, search: (topSearchInput && topSearchInput.value) || '' });
            });
        });

        
        const infoSeeFlores = document.getElementById('info-bar-see-flores');
        if (infoSeeFlores) {
            infoSeeFlores.addEventListener('click', (e) => {
                filterButtons.forEach(b => b.classList.remove('active'));
                const btnFlores = document.querySelector('.filter-btn[data-filter="flores"]');
                if (btnFlores) btnFlores.classList.add('active');
                filterProducts({ category: 'flores' });
            });
        }

        const cartDrawer = document.getElementById('cart-drawer');
        const cartOverlay = cartDrawer && cartDrawer.querySelector('.cart-overlay');
        const cartCloseBtn = document.getElementById('cart-close-btn');
        const cartItemsList = document.getElementById('cart-items');
        const cartTotalSpan = document.getElementById('cart-total');
        const cartEmptyBtn = document.getElementById('cart-empty-btn');
        const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

        function openCartDrawer() {
            if (!cartDrawer) return;
            cartDrawer.classList.add('open');
            cartDrawer.setAttribute('aria-hidden', 'false');
            renderCartItemsDrawer();
        }

        function closeCartDrawer() {
            if (!cartDrawer) return;
            cartDrawer.classList.remove('open');
            cartDrawer.setAttribute('aria-hidden', 'true');
        }

        function renderCartItemsDrawer() {
            if (!cartItemsList) return;
            cartItemsList.innerHTML = '';
            if (!cart.items || cart.items.length === 0) {
                cartItemsList.innerHTML = '<li style="padding:1rem;color:var(--text-light)">Tu carrito está vacío.</li>';
                cartTotalSpan && (cartTotalSpan.textContent = '0.00');
                return;
            }
            cart.items.forEach(it => {
                const li = document.createElement('li');
                li.className = 'cart-item';
                li.innerHTML = `
                    <div class="ci-title">${it.name}</div>
                    <div class="ci-price">S/. ${(it.price * it.quantity).toFixed(2)}</div>
                    <div class="ci-qty">
                        <input type="number" min="1" value="${it.quantity}" data-id="${it.id}" class="qty-input">
                    </div>
                    <button class="ci-remove" data-id="${it.id}" title="Remover">✕</button>
                `;
                cartItemsList.appendChild(li);
            });
            updateCartTotal();

            // Attach qty change listeners
            cartItemsList.querySelectorAll('.qty-input').forEach(input => {
                input.addEventListener('change', (e) => {
                    const id = e.target.getAttribute('data-id');
                    const newQty = parseInt(e.target.value || '1', 10);
                    changeCartItemQty(id, newQty);
                });
            });

            cartItemsList.querySelectorAll('.ci-remove').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.getAttribute('data-id');
                    removeFromCart(id);
                });
            });
        }

        function updateCartTotal() {
            const total = cart.items.reduce((s, it) => s + it.quantity * it.price, 0);
            cartTotalSpan && (cartTotalSpan.textContent = total.toFixed(2));
            updateCartUI();
        }

        function changeCartItemQty(id, newQty) {
            if (!id) return;
            const item = cart.items.find(it => it.id === id);
            if (!item) return;
            item.quantity = Math.max(1, newQty);
            localStorage.setItem('lilium_cart', JSON.stringify(cart));
            renderCartItemsDrawer();
        }

        function removeFromCart(id) {
            if (!id) return;
            cart.items = cart.items.filter(it => it.id !== id);
            localStorage.setItem('lilium_cart', JSON.stringify(cart));
            renderCartItemsDrawer();
        }

        if (cartIcon) {
            cartIcon.addEventListener('click', () => {
                openCartDrawer();
            });
        }
        if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
        if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);
        if (cartEmptyBtn) cartEmptyBtn.addEventListener('click', () => {
            cart.items = [];
            localStorage.setItem('lilium_cart', JSON.stringify(cart));
            renderCartItemsDrawer();
        });
        if (cartCheckoutBtn) cartCheckoutBtn.addEventListener('click', () => {
            alert('Gracias por tu pedido — funcionalidad de pago no implementada en esta demo.');
        });

            const dropdowns = document.querySelectorAll('.dropdown');
            dropdowns.forEach(dropdown => {
                const link = dropdown.querySelector('a');
                const submenu = dropdown.querySelector('.submenu');
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    submenu.classList.toggle('active');
                });
            });

            document.addEventListener('click', function(e) {
                dropdowns.forEach(dropdown => {
                    if (!dropdown.contains(e.target)) {
                        const submenu = dropdown.querySelector('.submenu');
                        submenu && submenu.classList.remove('active');
                    }
                });
            });

            // Hover overlay for gallery items
            const galleryItems = document.querySelectorAll('.gallery-item');
            galleryItems.forEach(item => {
                item.addEventListener('mouseenter', function() {
                    const overlay = this.querySelector('.gallery-overlay');
                    if (overlay) overlay.style.opacity = '1';
                });
                item.addEventListener('mouseleave', function() {
                    const overlay = this.querySelector('.gallery-overlay');
                    if (overlay) overlay.style.opacity = '0';
                });
            });
    });