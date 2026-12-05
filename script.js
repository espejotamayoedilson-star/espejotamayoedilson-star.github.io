// --- DATABASE & STATE MANAGEMENT ---
let db = {
    productos: [],
    ventas: [],
    mermas: [],
    pedidos: [],
    settings: {
        storeName: "PANADERIA ESPEJO",
        storeAddress: "Av. Trigo Dorado #123, Col. Centro",
        currency: "PEN",
        taxRate: 16
    }
};

// Current active cart in POS
let cart = [];

// Selected payment method in checkout modal
let selectedPaymentMethod = "Efectivo";

// Active Chart instances to destroy and recreate
let salesChartInstance = null;
let categoryChartInstance = null;

// --- DATABASE SEED DATA (DATOS SEMILLA) ---
const SEED_PRODUCTS = [
    { id: "p1", name: "Baguette Tradicional", category: "Panes", cost: 8.00, price: 18.00, stock: 25, minStock: 5 },
    { id: "p2", name: "Croissant de Mantequilla", category: "Panes", cost: 10.00, price: 24.00, stock: 30, minStock: 6 },
    { id: "p3", name: "Bolillo Rústico", category: "Panes", cost: 2.00, price: 6.00, stock: 120, minStock: 20 },
    { id: "p4", name: "Concha de Vainilla", category: "Panes", cost: 5.00, price: 14.00, stock: 45, minStock: 10 },
    { id: "p5", name: "Pastel Tres Leches (Porción)", category: "Pasteles", cost: 18.00, price: 45.00, stock: 12, minStock: 3 },
    { id: "p6", name: "Cheesecake de Frambuesa", category: "Pasteles", cost: 22.00, price: 55.00, stock: 8, minStock: 2 },
    { id: "p7", name: "Pastel de Chocolate Fudge", category: "Pasteles", cost: 180.00, price: 420.00, stock: 4, minStock: 1 },
    { id: "p8", name: "Café Americano Organico", category: "Cafetería", cost: 6.00, price: 28.00, stock: 80, minStock: 15 },
    { id: "p9", name: "Capuchino Italiano", category: "Cafetería", cost: 10.00, price: 38.00, stock: 75, minStock: 10 },
    { id: "p10", name: "Latte de Vainilla Frío", category: "Cafetería", cost: 12.00, price: 44.00, stock: 60, minStock: 10 },
    { id: "p11", name: "Galleta Chispas Chocolate", category: "Repostería", cost: 6.00, price: 16.00, stock: 50, minStock: 10 },
    { id: "p12", name: "Dona Glaseada Clásica", category: "Repostería", cost: 4.50, price: 12.00, stock: 35, minStock: 8 },
    { id: "p13", name: "Brownie de Chocolate y Nuez", category: "Repostería", cost: 9.00, price: 22.00, stock: 20, minStock: 5 }
];

function seedDatabase() {
    db.productos = JSON.parse(JSON.stringify(SEED_PRODUCTS));
    db.mermas = [
        {
            id: "m1",
            date: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
            productId: "p4", // Concha
            qty: 5,
            reason: "Exceso de producción / Vencimiento",
            notes: "Pan del día anterior no vendido",
            unitCost: 5.00,
            totalLoss: 25.00
        },
        {
            id: "m2",
            date: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
            productId: "p1", // Baguette
            qty: 2,
            reason: "Defecto de cocción / Quemado",
            notes: "Se quemaron en el horno matutino",
            unitCost: 8.00,
            totalLoss: 16.00
        }
    ];

    db.pedidos = [
        {
            id: "ped1",
            clientName: "Sofia Rodriguez",
            clientPhone: "555-4920",
            details: "Pastel personalizado de Fondant temático de 'Sirenita'. Sabor vainilla con relleno de cajeta. 30 personas.",
            deliveryDate: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), // Tomorrow
            totalPrice: 850.00,
            advancePayment: 400.00,
            status: "pending"
        },
        {
            id: "ped2",
            clientName: "Carlos Gómez",
            clientPhone: "555-8811",
            details: "100 piezas de pan dulce variado para desayuno corporativo de oficina (conchas, donas, croissants).",
            deliveryDate: new Date(Date.now() + 4 * 3600 * 1000).toISOString(), // Today later
            totalPrice: 1200.00,
            advancePayment: 600.00,
            status: "prep"
        },
        {
            id: "ped3",
            clientName: "Beatriz Mendiola",
            clientPhone: "555-2244",
            details: "Cheesecake de frambuesa completo con letrero de 'Feliz Cumpleaños Mamá'.",
            deliveryDate: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // Ready today
            totalPrice: 480.00,
            advancePayment: 480.00,
            status: "ready"
        }
    ];

    // Seed sales history for the last 7 days
    db.ventas = [];
    const now = new Date();
    const categories = ["Panes", "Pasteles", "Cafetería", "Repostería"];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        
        // Random number of sales per day
        const salesCount = 5 + Math.floor(Math.random() * 8);
        for (let j = 0; j < salesCount; j++) {
            // Set random hour between 8:00 and 19:00
            const saleDate = new Date(date);
            saleDate.setHours(8 + Math.floor(Math.random() * 11), Math.floor(Math.random() * 60), 0);
            
            // Random items
            const items = [];
            const itemCount = 1 + Math.floor(Math.random() * 4);
            let subtotal = 0;
            
            for (let k = 0; k < itemCount; k++) {
                const prod = db.productos[Math.floor(Math.random() * db.productos.length)];
                const qty = 1 + Math.floor(Math.random() * 3);
                
                items.push({
                    productId: prod.id,
                    name: prod.name,
                    price: prod.price,
                    qty: qty
                });
                subtotal += prod.price * qty;
            }
            
            const tax = Math.round(subtotal * 0.16 * 100) / 100;
            const total = Math.round((subtotal + tax) * 100) / 100;
            const pm = ["Efectivo", "Tarjeta", "Transferencia"][Math.floor(Math.random() * 3)];
            
            db.ventas.push({
                id: `v-${saleDate.getTime()}-${j}`,
                date: saleDate.toISOString(),
                subtotal: subtotal,
                tax: tax,
                total: total,
                paymentMethod: pm,
                cashReceived: pm === "Efectivo" ? Math.ceil(total / 50) * 50 : total,
                change: pm === "Efectivo" ? (Math.ceil(total / 50) * 50) - total : 0,
                items: items
            });
        }
    }
    
    saveToLocalStorage();
}

// --- LOCAL STORAGE HELPERS ---
function saveToLocalStorage() {
    localStorage.setItem("panaderia_pos_db", JSON.stringify(db));
    updateStorageSizeBadge();
}

function loadFromLocalStorage() {
    const data = localStorage.getItem("panaderia_pos_db");
    if (data) {
        try {
            db = JSON.parse(data);
            // Verify structure exists
            if (!db.productos) db.productos = [];
            if (!db.ventas) db.ventas = [];
            if (!db.mermas) db.mermas = [];
            if (!db.pedidos) db.pedidos = [];
            if (!db.settings) db.settings = { storeName: "PANADERIA ESPEJO", storeAddress: "Av. Trigo Dorado #123, Col. Centro", currency: "PEN", taxRate: 16 };
        } catch (e) {
            console.error("Error cargando base de datos, resembrando...", e);
            seedDatabase();
        }
    } else {
        seedDatabase();
    }
    updateStorageSizeBadge();
}

function updateStorageSizeBadge() {
    const size = JSON.stringify(db).length;
    const kb = (size / 1024).toFixed(2);
    const sizeElement = document.getElementById("storage-used-kb");
    if (sizeElement) sizeElement.textContent = kb;
}

// --- UTILITIES ---
function formatCurrency(amount) {
    let currencySign = "$";
    if (db.settings.currency === "EUR") currencySign = "€";
    else if (db.settings.currency === "PEN") currencySign = "S/.";
    
    const formatted = parseFloat(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    
    if (db.settings.currency === "EUR") {
        return `${formatted} ${currencySign}`;
    } else if (db.settings.currency === "PEN") {
        return `${currencySign} ${formatted}`;
    }
    return `${currencySign}${formatted}`;
}

function formatDate(isoString, includeTime = false) {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "N/A";
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    if (includeTime) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
    return `${day}/${month}/${year}`;
}

// --- CLOCK WIDGET ---
function runClock() {
    const clockElement = document.getElementById("live-clock");
    setInterval(() => {
        const now = new Date();
        const time = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const date = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        clockElement.textContent = `${time} - ${date}`;
    }, 1000);
}

// --- VIEWS ROUTING ---
function initRouting() {
    const navItems = document.querySelectorAll(".sidebar .nav-item");
    const views = document.querySelectorAll(".view-panel");
    const viewTitle = document.getElementById("view-title");
    const viewSubtitle = document.getElementById("view-subtitle");

    const viewMeta = {
        "dashboard-view": { title: "Dashboard principal", subtitle: "Resumen diario del negocio" },
        "pos-view": { title: "Punto de Venta (POS)", subtitle: "Registrar venta rápida de mostrador" },
        "inventory-view": { title: "Control de Inventario y Mermas", subtitle: "Administrar existencias, costos y desperdicio" },
        "orders-view": { title: "Pedidos Especiales y Banquetes", subtitle: "Seguimiento de pasteles personalizados y encargos" },
        "settings-view": { title: "Configuración del Sistema", subtitle: "Ajustes del negocio y base de datos" }
    };

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const target = item.getAttribute("data-target");
            
            // Toggle active menu item
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");

            // Toggle views
            views.forEach(v => v.classList.remove("active"));
            const targetView = document.getElementById(target);
            targetView.classList.add("active");

            // Update titles
            viewTitle.textContent = viewMeta[target].title;
            viewSubtitle.textContent = viewMeta[target].subtitle;

            // Render view-specific content
            if (target === "dashboard-view") renderDashboard();
            else if (target === "pos-view") renderPOS();
            else if (target === "inventory-view") renderInventory();
            else if (target === "orders-view") renderOrders();
            else if (target === "settings-view") renderSettings();
            
            // Hide responsive sidebar if open on mobile
            document.getElementById("app-sidebar").classList.remove("active");
        });
    });

    // Mobile menu toggle
    document.getElementById("mobile-menu-toggle").addEventListener("click", () => {
        document.getElementById("app-sidebar").classList.toggle("active");
    });
}

// --- THEME TOGGLE (CLARO / OSCURO) ---
function initThemeToggle() {
    const themeBtn = document.getElementById("theme-toggle-btn");
    const themeIconLight = document.getElementById("theme-icon-light");
    const themeIconDark = document.getElementById("theme-icon-dark");
    const themeText = document.getElementById("theme-text");
    
    // Check saved theme
    const savedTheme = localStorage.getItem("panaderia_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeUI(savedTheme);

    themeBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("panaderia_theme", newTheme);
        updateThemeUI(newTheme);
        
        // Re-draw charts in case colors need to update
        if (document.getElementById("dashboard-view").classList.contains("active")) {
            renderDashboard();
        }
    });

    function updateThemeUI(theme) {
        if (theme === "dark") {
            themeIconLight.style.display = "none";
            themeIconDark.style.display = "inline-block";
            themeText.textContent = "Modo Oscuro";
        } else {
            themeIconLight.style.display = "inline-block";
            themeIconDark.style.display = "none";
            themeText.textContent = "Modo Claro";
        }
    }
}

// --- VIEW RENDERING: 1. DASHBOARD ---
function renderDashboard() {
    // Calculos rápidos
    const todayStr = new Date().toDateString();
    
    // Filtrar ventas de hoy
    const todaySales = db.ventas.filter(v => new Date(v.date).toDateString() === todayStr);
    const salesTotalToday = todaySales.reduce((sum, v) => sum + v.total, 0);
    
    // Filtrar pedidos especiales pendientes (pending, prep, ready)
    const pendingOrders = db.pedidos.filter(o => o.status !== "delivered").length;
    
    // Filtrar mermas hoy
    const todayWastes = db.mermas.filter(w => new Date(w.date).toDateString() === todayStr);
    const wasteTotalToday = todayWastes.reduce((sum, w) => sum + w.totalLoss, 0);

    // Alertas de stock bajo
    const lowStockCount = db.productos.filter(p => p.stock <= p.minStock).length;

    // Actualizar KPIs
    document.getElementById("stat-sales-today").textContent = formatCurrency(salesTotalToday);
    document.getElementById("stat-sales-count").textContent = `${todaySales.length} transacciones`;
    document.getElementById("stat-pending-orders").textContent = pendingOrders;
    document.getElementById("stat-waste-today").textContent = formatCurrency(wasteTotalToday);
    document.getElementById("stat-low-stock").textContent = lowStockCount;

    // Mostrar/ocultar banner de alerta
    const stockBanner = document.getElementById("dashboard-stock-banner");
    if (lowStockCount > 0) {
        stockBanner.style.display = "flex";
    } else {
        stockBanner.style.display = "none";
    }

    // Renderizar gráfico de ventas semanales (últimos 7 días)
    renderWeeklySalesChart();

    // Renderizar gráfico de productos más vendidos por categoría
    renderCategorySalesChart();

    // Renderizar lista de últimas ventas realizadas (máximo 5)
    renderRecentSalesTable();
    
    lucide.createIcons();
}

function renderWeeklySalesChart() {
    const ctx = document.getElementById('chart-sales').getContext('2d');
    if (salesChartInstance) salesChartInstance.destroy();

    // Get last 7 days names
    const days = [];
    const salesSums = [];
    const now = new Date();
    
    const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        days.push(dayNames[d.getDay()]);
        
        // Sum sales for this day
        const dayStr = d.toDateString();
        const sum = db.ventas
            .filter(v => new Date(v.date).toDateString() === dayStr)
            .reduce((total, v) => total + v.total, 0);
        salesSums.push(sum);
    }

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)";
    const textColor = isDark ? "#c3c3c3" : "#4a4a4a";

    salesChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Venta Diaria',
                data: salesSums,
                borderColor: '#f97316',
                backgroundColor: 'rgba(249, 115, 22, 0.15)',
                borderWidth: 3,
                fill: true,
                tension: 0.35,
                pointBackgroundColor: '#f97316',
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: textColor, font: { family: 'Outfit', size: 11 } }
                },
                y: {
                    grid: { color: gridColor },
                    ticks: { 
                        color: textColor,
                        font: { family: 'Outfit', size: 11 },
                        callback: function(value) { return formatCurrency(value); }
                    }
                }
            }
        }
    });
}

function renderCategorySalesChart() {
    const ctx = document.getElementById('chart-categories').getContext('2d');
    if (categoryChartInstance) categoryChartInstance.destroy();

    // Calculate sales counts by category
    const catTotals = { "Panes": 0, "Pasteles": 0, "Cafetería": 0, "Repostería": 0 };
    
    db.ventas.forEach(v => {
        v.items.forEach(item => {
            // Find category of product
            const prod = db.productos.find(p => p.id === item.productId) || SEED_PRODUCTS.find(p => p.id === item.productId);
            if (prod && catTotals[prod.category] !== undefined) {
                catTotals[prod.category] += item.price * item.qty;
            }
        });
    });

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textColor = isDark ? "#c3c3c3" : "#4a4a4a";

    categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(catTotals),
            datasets: [{
                data: Object.values(catTotals),
                backgroundColor: ['#f97316', '#a16207', '#ea580c', '#ca8a04'],
                borderWidth: isDark ? 2 : 1,
                borderColor: isDark ? '#1e150d' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        font: { family: 'Outfit', size: 11 },
                        padding: 15
                    }
                }
            },
            cutout: '65%'
        }
    });
}

function renderRecentSalesTable() {
    const tbody = document.querySelector("#table-recent-sales tbody");
    tbody.innerHTML = "";

    // Order sales descending by date
    const sortedSales = [...db.ventas].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recSales = sortedSales.slice(0, 5);

    if (recSales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No hay ventas registradas aún.</td></tr>`;
        return;
    }

    recSales.forEach(v => {
        const tr = document.createElement("tr");
        
        // Products text short format
        const itemsText = v.items.map(i => `${i.qty}x ${i.name.split(' (')[0]}`).join(", ");
        
        tr.innerHTML = `
            <td>${formatDate(v.date, true)}</td>
            <td><strong>${formatCurrency(v.total)}</strong></td>
            <td>
                <span class="badge info">${v.paymentMethod}</span>
            </td>
            <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${itemsText}">
                ${itemsText}
            </td>
            <td>
                <span class="badge success">Pagado</span>
            </td>
            <td>
                <button class="action-icon-btn btn-view-ticket" data-sale-id="${v.id}" title="Ver Ticket">
                    <i data-lucide="receipt"></i>
                </button>
            </td>
        `;
        
        // Ticket print event
        tr.querySelector(".btn-view-ticket").addEventListener("click", () => {
            showSaleTicket(v.id);
        });

        tbody.appendChild(tr);
    });
}

// --- VIEW RENDERING: 2. POS ---
let currentPOSCategory = "all";
let posSearchQuery = "";

function renderPOS() {
    const productsGrid = document.getElementById("pos-products-grid");
    productsGrid.innerHTML = "";

    // Filter products
    const filtered = db.productos.filter(p => {
        const matchesCat = currentPOSCategory === "all" || p.category === currentPOSCategory;
        const matchesSearch = p.name.toLowerCase().includes(posSearchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
                <i data-lucide="package-x" style="width: 48px; height: 48px; stroke-width: 1.5; margin-bottom: 12px; display: inline-block;"></i>
                <p>No se encontraron productos en esta categoría o búsqueda.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    filtered.forEach(p => {
        const card = document.createElement("div");
        card.className = "product-card";
        
        // Stock badge color class
        let stockClass = "success";
        if (p.stock === 0) stockClass = "danger";
        else if (p.stock <= p.minStock) stockClass = "warning";
        
        const stockText = p.stock === 0 ? "Agotado" : `${p.stock} pza`;
        
        // Category emoji mockup
        let categoryIcon = "🥐";
        if (p.category === "Pasteles") categoryIcon = "🎂";
        else if (p.category === "Cafetería") categoryIcon = "☕";
        else if (p.category === "Repostería") categoryIcon = "🍪";

        card.innerHTML = `
            <div class="product-stock-tag badge ${stockClass}">${stockText}</div>
            <div class="product-img-placeholder">
                <span>${categoryIcon}</span>
            </div>
            <div class="product-info">
                <span class="product-cat">${p.category}</span>
                <h4 class="product-name">${p.name}</h4>
                <div class="product-footer">
                    <span class="product-price">${formatCurrency(p.price)}</span>
                    <button class="product-card-btn" ${p.stock === 0 ? "disabled style='opacity: 0.5; cursor: not-allowed;'" : ""}>
                        <i data-lucide="plus" style="width: 16px; height: 16px;"></i>
                    </button>
                </div>
            </div>
        `;

        // Click to add to cart
        card.addEventListener("click", (e) => {
            if (p.stock > 0 && !e.target.closest(".product-card-btn[disabled]")) {
                addToCart(p.id);
            }
        });

        productsGrid.appendChild(card);
    });

    renderCartUI();
    lucide.createIcons();
}

function addToCart(productId) {
    const product = db.productos.find(p => p.id === productId);
    if (!product || product.stock <= 0) return;

    const cartItem = cart.find(item => item.productId === productId);
    if (cartItem) {
        if (cartItem.qty < product.stock) {
            cartItem.qty++;
        } else {
            alert(`Stock máximo alcanzado para ${product.name}`);
        }
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            qty: 1
        });
    }
    
    renderCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    renderCartUI();
}

function updateCartQty(productId, change) {
    const item = cart.find(i => i.productId === productId);
    const prod = db.productos.find(p => p.id === productId);
    if (!item || !prod) return;

    const newQty = item.qty + change;
    if (newQty <= 0) {
        removeFromCart(productId);
    } else if (newQty <= prod.stock) {
        item.qty = newQty;
        renderCartUI();
    } else {
        alert(`Existencias insuficientes. Stock máximo disponible: ${prod.stock}`);
    }
}

function renderCartUI() {
    const container = document.getElementById("cart-items-container");
    container.innerHTML = "";

    const btnCheckout = document.getElementById("btn-cart-checkout");

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <i data-lucide="shopping-basket"></i>
                <p>El carrito está vacío.<br>Haz clic en los productos para agregarlos.</p>
            </div>
        `;
        document.getElementById("cart-subtotal").textContent = formatCurrency(0);
        document.getElementById("cart-tax").textContent = formatCurrency(0);
        document.getElementById("cart-total").textContent = formatCurrency(0);
        btnCheckout.disabled = true;
        lucide.createIcons();
        return;
    }

    btnCheckout.disabled = false;

    let subtotal = 0;
    cart.forEach(item => {
        const totalItemPrice = item.price * item.qty;
        subtotal += totalItemPrice;

        const cartItemEl = document.createElement("div");
        cartItemEl.className = "cart-item";
        cartItemEl.innerHTML = `
            <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-price">${formatCurrency(item.price)} c/u</span>
            </div>
            <div class="cart-item-actions">
                <button class="qty-btn btn-qty-minus">-</button>
                <span class="cart-item-qty">${item.qty}</span>
                <button class="qty-btn btn-qty-plus">+</button>
                <span class="cart-item-total">${formatCurrency(totalItemPrice)}</span>
            </div>
        `;

        // Event listeners
        cartItemEl.querySelector(".btn-qty-minus").addEventListener("click", () => updateCartQty(item.productId, -1));
        cartItemEl.querySelector(".btn-qty-plus").addEventListener("click", () => updateCartQty(item.productId, 1));

        container.appendChild(cartItemEl);
    });

    const taxRate = db.settings.taxRate / 100;
    const tax = Math.round(subtotal * taxRate * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    document.getElementById("cart-subtotal").textContent = formatCurrency(subtotal);
    document.getElementById("cart-tax").textContent = formatCurrency(tax);
    document.getElementById("cart-total").textContent = formatCurrency(total);
    
    lucide.createIcons();
}

function initPOSListeners() {
    // POS Category tabs
    const tabs = document.querySelectorAll("#pos-categories-tabs .category-tab");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentPOSCategory = tab.getAttribute("data-category");
            renderPOS();
        });
    });

    // POS Search Input
    document.getElementById("pos-search-input").addEventListener("input", (e) => {
        posSearchQuery = e.target.value;
        renderPOS();
    });

    // Clear Cart button
    document.getElementById("btn-clear-cart").addEventListener("click", () => {
        cart = [];
        renderCartUI();
    });

    // POS Checkout button opens modal
    document.getElementById("btn-cart-checkout").addEventListener("click", () => {
        openCheckoutModal();
    });
}

// --- CHECKOUT & RECEIPT TICKET LOGIC ---
function openCheckoutModal() {
    const total = parseFloat(document.getElementById("cart-total").textContent.replace(/[^0-9.-]+/g,""));
    document.getElementById("checkout-total-price").textContent = formatCurrency(total);
    
    // Default Cash values
    selectedPaymentMethod = "Efectivo";
    const paymentMethods = document.querySelectorAll("#checkout-payment-methods .payment-method");
    paymentMethods.forEach(pm => {
        pm.classList.remove("active");
        if (pm.getAttribute("data-method") === "Efectivo") pm.classList.add("active");
    });

    const cashInputContainer = document.getElementById("cash-received-container");
    const changeRow = document.getElementById("checkout-change-row");
    const cashInput = document.getElementById("checkout-cash-received");
    
    cashInputContainer.style.display = "flex";
    changeRow.style.display = "flex";
    
    cashInput.value = Math.ceil(total / 50) * 50; // suggest rounded amount
    calculateChange(total);

    // Event for payment method select
    paymentMethods.forEach(pm => {
        pm.onclick = () => {
            paymentMethods.forEach(p => p.classList.remove("active"));
            pm.classList.add("active");
            selectedPaymentMethod = pm.getAttribute("data-method");
            
            if (selectedPaymentMethod === "Efectivo") {
                cashInputContainer.style.display = "flex";
                changeRow.style.display = "flex";
                cashInput.value = Math.ceil(total / 50) * 50;
                calculateChange(total);
            } else {
                cashInputContainer.style.display = "none";
                changeRow.style.display = "none";
                cashInput.value = total;
                document.getElementById("checkout-change-value").textContent = formatCurrency(0);
            }
        };
    });

    cashInput.oninput = () => calculateChange(total);

    openModal("modal-checkout");
}

function calculateChange(total) {
    const received = parseFloat(document.getElementById("checkout-cash-received").value) || 0;
    const change = received - total;
    const changeVal = document.getElementById("checkout-change-value");
    
    if (change < 0) {
        changeVal.textContent = "Faltante: " + formatCurrency(Math.abs(change));
        changeVal.style.color = "var(--danger)";
        document.getElementById("btn-complete-payment").disabled = true;
    } else {
        changeVal.textContent = formatCurrency(change);
        changeVal.style.color = "var(--success)";
        document.getElementById("btn-complete-payment").disabled = false;
    }
}

function finalizeSale() {
    const subtotalText = document.getElementById("cart-subtotal").textContent.replace(/[^0-9.-]+/g,"");
    const taxText = document.getElementById("cart-tax").textContent.replace(/[^0-9.-]+/g,"");
    const totalText = document.getElementById("cart-total").textContent.replace(/[^0-9.-]+/g,"");
    
    const subtotal = parseFloat(subtotalText);
    const tax = parseFloat(taxText);
    const total = parseFloat(totalText);
    const received = parseFloat(document.getElementById("checkout-cash-received").value) || total;
    const change = Math.max(0, received - total);
    
    const newSale = {
        id: `v-${Date.now()}`,
        date: new Date().toISOString(),
        subtotal: subtotal,
        tax: tax,
        total: total,
        paymentMethod: selectedPaymentMethod,
        cashReceived: received,
        change: change,
        items: JSON.parse(JSON.stringify(cart))
    };

    // Deduct stock
    cart.forEach(item => {
        const prod = db.productos.find(p => p.id === item.productId);
        if (prod) {
            prod.stock = Math.max(0, prod.stock - item.qty);
        }
    });

    // Save sale
    db.ventas.push(newSale);
    saveToLocalStorage();

    // Reset cart
    cart = [];
    renderCartUI();

    // Close checkout and open ticket receipt
    closeModal("modal-checkout");
    showSaleTicket(newSale.id);
}

function showSaleTicket(saleId) {
    const sale = db.ventas.find(v => v.id === saleId);
    if (!sale) return;

    // Populate ticket text fields
    document.getElementById("ticket-store-name").textContent = db.settings.storeName.toUpperCase();
    document.getElementById("ticket-store-address").textContent = db.settings.storeAddress;
    document.getElementById("ticket-date").textContent = `Fecha: ${formatDate(sale.date, true)}`;
    document.getElementById("ticket-number").textContent = `Ticket: #${sale.id.split('-')[1] || sale.id}`;
    document.getElementById("ticket-payment-type").textContent = `Pago: ${sale.paymentMethod}`;

    const itemsTbody = document.querySelector("#ticket-items-table tbody");
    itemsTbody.innerHTML = "";

    sale.items.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.name}</td>
            <td style="text-align: center;">${item.qty}</td>
            <td style="text-align: right;">${formatCurrency(item.price * item.qty)}</td>
        `;
        itemsTbody.appendChild(tr);
    });

    document.getElementById("ticket-subtotal-val").textContent = formatCurrency(sale.subtotal);
    document.getElementById("ticket-tax-val").textContent = formatCurrency(sale.tax);
    document.getElementById("ticket-total-val").textContent = formatCurrency(sale.total);

    const recRow = document.getElementById("ticket-rec-row");
    const chgRow = document.getElementById("ticket-change-row");

    if (sale.paymentMethod === "Efectivo") {
        recRow.style.display = "block";
        chgRow.style.display = "block";
        document.getElementById("ticket-received-val").textContent = formatCurrency(sale.cashReceived);
        document.getElementById("ticket-change-val").textContent = formatCurrency(sale.change);
    } else {
        recRow.style.display = "none";
        chgRow.style.display = "none";
    }

    openModal("modal-ticket");
}

// --- VIEW RENDERING: 3. INVENTORY & WASTES ---
let inventorySearchQuery = "";
let inventoryFilterCategory = "all";

function renderInventory() {
    // 1. Catalog Products Table
    const tbody = document.getElementById("inventory-table-body");
    tbody.innerHTML = "";

    // Filter
    const filtered = db.productos.filter(p => {
        const matchesCat = inventoryFilterCategory === "all" || p.category === inventoryFilterCategory;
        const matchesSearch = p.name.toLowerCase().includes(inventorySearchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No se encontraron productos.</td></tr>`;
    } else {
        filtered.forEach(p => {
            const tr = document.createElement("tr");
            
            // Stock level analysis
            let percent = Math.min(100, (p.stock / (p.minStock * 4)) * 100);
            let fillClass = "normal";
            let stateBadge = `<span class="badge success">Disponible</span>`;
            
            if (p.stock === 0) {
                percent = 0;
                fillClass = "critical";
                stateBadge = `<span class="badge danger">Agotado</span>`;
            } else if (p.stock <= p.minStock) {
                fillClass = "warning";
                stateBadge = `<span class="badge warning">Stock Crítico</span>`;
            }

            const margin = p.price - p.cost;
            const marginPercent = ((margin / p.price) * 100).toFixed(0);

            tr.innerHTML = `
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>${formatCurrency(p.cost)}</td>
                <td>${formatCurrency(p.price)}</td>
                <td style="color: var(--success); font-weight: 500;">${formatCurrency(margin)} (${marginPercent}%)</td>
                <td>
                    <div class="inventory-stock-bar-wrapper">
                        <span style="font-weight: 600; min-width: 38px;">${p.stock} pza</span>
                        <div class="inventory-stock-bar-bg">
                            <div class="inventory-stock-bar-fill ${fillClass}" style="width: ${percent}%;"></div>
                        </div>
                    </div>
                </td>
                <td>${stateBadge}</td>
                <td>
                    <div class="inventory-actions">
                        <button class="action-icon-btn btn-edit-product" data-product-id="${p.id}" title="Editar Producto">
                            <i data-lucide="edit"></i>
                        </button>
                        <button class="action-icon-btn delete btn-delete-product" data-product-id="${p.id}" title="Eliminar Producto">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </td>
            `;

            // Action triggers
            tr.querySelector(".btn-edit-product").onclick = () => openProductForm(p.id);
            tr.querySelector(".btn-delete-product").onclick = () => deleteProduct(p.id);

            tbody.appendChild(tr);
        });
    }

    // 2. Mermas / Wastes rendering
    renderWastesTab();

    lucide.createIcons();
}

function renderWastesTab() {
    const tbody = document.getElementById("waste-table-body");
    tbody.innerHTML = "";

    // Month sums
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthWastes = db.mermas.filter(w => {
        const d = new Date(w.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const monthLoss = monthWastes.reduce((sum, w) => sum + w.totalLoss, 0);
    const monthQty = monthWastes.reduce((sum, w) => sum + w.qty, 0);

    document.getElementById("waste-total-month").textContent = formatCurrency(monthLoss);
    document.getElementById("waste-total-qty").textContent = `${monthQty} piezas`;

    // Sort wastes desc
    const sortedWastes = [...db.mermas].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedWastes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No hay registros de mermas en la base de datos.</td></tr>`;
        return;
    }

    sortedWastes.forEach(w => {
        const prod = db.productos.find(p => p.id === w.productId) || SEED_PRODUCTS.find(p => p.id === w.productId);
        const prodName = prod ? prod.name : "Producto Eliminado";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatDate(w.date)}</td>
            <td><strong>${prodName}</strong></td>
            <td>${w.qty} pzas</td>
            <td>${formatCurrency(w.unitCost)}</td>
            <td style="color: var(--danger); font-weight: 600;">${formatCurrency(w.totalLoss)}</td>
            <td>
                <span class="badge danger">${w.reason}</span>
                <span style="display:block; font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">${w.notes || ''}</span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Product add/edit form modals
function openProductForm(productId = null) {
    const form = document.getElementById("form-product");
    form.reset();
    
    const title = document.getElementById("product-modal-title");
    const idInput = document.getElementById("product-id");

    if (productId) {
        title.textContent = "Editar Producto";
        const prod = db.productos.find(p => p.id === productId);
        if (prod) {
            idInput.value = prod.id;
            document.getElementById("product-name-input").value = prod.name;
            document.getElementById("product-category-input").value = prod.category;
            document.getElementById("product-cost-input").value = prod.cost;
            document.getElementById("product-price-input").value = prod.price;
            document.getElementById("product-stock-input").value = prod.stock;
            document.getElementById("product-min-stock-input").value = prod.minStock;
        }
    } else {
        title.textContent = "Agregar Nuevo Producto";
        idInput.value = "";
    }

    openModal("modal-product");
}

function saveProduct(e) {
    e.preventDefault();
    const id = document.getElementById("product-id").value;
    const name = document.getElementById("product-name-input").value;
    const category = document.getElementById("product-category-input").value;
    const cost = parseFloat(document.getElementById("product-cost-input").value) || 0;
    const price = parseFloat(document.getElementById("product-price-input").value) || 0;
    const stock = parseInt(document.getElementById("product-stock-input").value) || 0;
    const minStock = parseInt(document.getElementById("product-min-stock-input").value) || 5;

    if (id) {
        // Edit existing
        const index = db.productos.findIndex(p => p.id === id);
        if (index !== -1) {
            db.productos[index] = { id, name, category, cost, price, stock, minStock };
        }
    } else {
        // Create new
        const newProduct = {
            id: `p-${Date.now()}`,
            name, category, cost, price, stock, minStock
        };
        db.productos.push(newProduct);
    }

    saveToLocalStorage();
    closeModal("modal-product");
    renderInventory();
}

function deleteProduct(productId) {
    if (confirm("¿Estás seguro de que deseas eliminar este producto del catálogo?")) {
        db.productos = db.productos.filter(p => p.id !== productId);
        saveToLocalStorage();
        renderInventory();
    }
}

// Waste registry triggers
function openWasteForm() {
    const select = document.getElementById("merma-product-id");
    select.innerHTML = "";
    
    // Sort products alphabetically
    const sorted = [...db.productos].sort((a,b) => a.name.localeCompare(b.name));
    
    sorted.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = `${p.name} (Stock: ${p.stock})`;
        select.appendChild(opt);
    });

    document.getElementById("form-merma").reset();
    openModal("modal-merma");
}

function saveWaste(e) {
    e.preventDefault();
    const productId = document.getElementById("merma-product-id").value;
    const qty = parseInt(document.getElementById("merma-qty").value) || 0;
    const reason = document.getElementById("merma-reason").value;
    const notes = document.getElementById("merma-notes").value;

    const prod = db.productos.find(p => p.id === productId);
    if (!prod) return;

    if (qty > prod.stock) {
        alert(`No puedes desechar más piezas de las que existen en stock (${prod.stock} disponibles).`);
        return;
    }

    // Deduct stock
    prod.stock = Math.max(0, prod.stock - qty);

    const lossCost = prod.cost;
    const totalLoss = qty * lossCost;

    const newWaste = {
        id: `w-${Date.now()}`,
        date: new Date().toISOString(),
        productId,
        qty,
        reason,
        notes,
        unitCost: lossCost,
        totalLoss: totalLoss
    };

    db.mermas.push(newWaste);
    saveToLocalStorage();
    closeModal("modal-merma");
    renderInventory();
}

function initInventoryListeners() {
    // Search filter
    document.getElementById("inventory-search-input").addEventListener("input", (e) => {
        inventorySearchQuery = e.target.value;
        renderInventory();
    });

    // Category filter tabs
    const tabs = document.querySelectorAll("#inventory-category-filters .category-tab");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            inventoryFilterCategory = tab.getAttribute("data-category");
            renderInventory();
        });
    });

    // Form product submit
    document.getElementById("form-product").addEventListener("submit", saveProduct);

    // Form waste submit
    document.getElementById("form-merma").addEventListener("submit", saveWaste);

    // Add Product button
    document.getElementById("btn-add-product").onclick = () => openProductForm();

    // Register waste button
    document.getElementById("btn-register-waste").onclick = () => openWasteForm();

    // Inner navigation: Inventory / Waste
    const subTabBtns = document.querySelectorAll(".tabs-sub .tab-sub-btn");
    const subPanels = document.querySelectorAll("#inventory-view .sub-panel");
    
    subTabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            subTabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const subTarget = btn.getAttribute("data-sub");
            subPanels.forEach(p => p.classList.remove("active"));
            document.getElementById(subTarget).classList.add("active");
        });
    });
}

// --- VIEW RENDERING: 4. SPECIAL ORDERS ---
function renderOrders() {
    const cols = {
        pending: document.getElementById("col-pending"),
        prep: document.getElementById("col-prep"),
        ready: document.getElementById("col-ready"),
        delivered: document.getElementById("col-delivered")
    };

    // Clean columns
    Object.values(cols).forEach(col => col.innerHTML = "");

    // Count states
    const counts = { pending: 0, prep: 0, ready: 0, delivered: 0 };

    db.pedidos.forEach(order => {
        if (cols[order.status]) {
            counts[order.status]++;
            
            const card = document.createElement("div");
            card.className = `order-card status-${order.status}`;
            
            // Pending balance
            const balance = order.totalPrice - order.advancePayment;
            
            // Build action buttons for workflow progression
            let actionBtn = "";
            if (order.status === "pending") {
                actionBtn = `<button class="order-card-btn-action btn-move" data-id="${order.id}" data-next="prep">Empezar Prep <i data-lucide="arrow-right" style="width:10px; height:10px;"></i></button>`;
            } else if (order.status === "prep") {
                actionBtn = `<button class="order-card-btn-action btn-move" data-id="${order.id}" data-next="ready">Está Listo <i data-lucide="check" style="width:10px; height:10px;"></i></button>`;
            } else if (order.status === "ready") {
                actionBtn = `<button class="order-card-btn-action btn-move" data-id="${order.id}" data-next="delivered">Entregar <i data-lucide="handshake" style="width:10px; height:10px;"></i></button>`;
            }

            card.innerHTML = `
                <div class="order-card-header">
                    <span class="date">Entrega: ${formatDate(order.deliveryDate, true)}</span>
                </div>
                <h5 class="order-card-client">${order.clientName}</h5>
                <p class="order-card-details">${order.details}</p>
                <div class="order-card-footer">
                    <span class="total">${formatCurrency(order.totalPrice)}</span>
                    <div style="display:flex; gap: 4px; align-items:center;">
                        ${actionBtn}
                        <button class="action-icon-btn btn-edit-order" data-id="${order.id}" style="width:20px; height:20px; padding:0;" title="Editar"><i data-lucide="edit-3" style="width:10px; height:10px;"></i></button>
                    </div>
                </div>
            `;

            // State move trigger
            const moveBtn = card.querySelector(".btn-move");
            if (moveBtn) {
                moveBtn.onclick = (e) => {
                    e.stopPropagation();
                    const nextState = moveBtn.getAttribute("data-next");
                    progressOrder(order.id, nextState);
                };
            }

            // Edit trigger
            card.querySelector(".btn-edit-order").onclick = (e) => {
                e.stopPropagation();
                openOrderForm(order.id);
            };

            cols[order.status].appendChild(card);
        }
    });

    // Update Kanban headers counts
    Object.keys(counts).forEach(status => {
        document.getElementById(`count-${status}`).textContent = counts[status];
    });

    lucide.createIcons();
}

function progressOrder(orderId, nextStatus) {
    const order = db.pedidos.find(o => o.id === orderId);
    if (!order) return;

    order.status = nextStatus;
    
    // If delivering, simulate full collection of pending balance
    if (nextStatus === "delivered" && order.advancePayment < order.totalPrice) {
        const balance = order.totalPrice - order.advancePayment;
        if (confirm(`El cliente tiene un saldo pendiente de ${formatCurrency(balance)}. ¿Deseas marcar como totalmente cobrado y registrar la venta en caja?`)) {
            
            // Record payment as custom sales transaction
            const newSale = {
                id: `v-order-${Date.now()}`,
                date: new Date().toISOString(),
                subtotal: Math.round((order.totalPrice / 1.16) * 100) / 100,
                tax: Math.round((order.totalPrice - (order.totalPrice / 1.16)) * 100) / 100,
                total: order.totalPrice,
                paymentMethod: "Efectivo",
                cashReceived: order.totalPrice,
                change: 0,
                items: [{
                    productId: "p-custom-cake",
                    name: `Pastel Especial: ${order.clientName}`,
                    price: order.totalPrice,
                    qty: 1
                }]
            };
            db.ventas.push(newSale);
            order.advancePayment = order.totalPrice; // fully paid
        }
    }

    saveToLocalStorage();
    renderOrders();
}

function openOrderForm(orderId = null) {
    const form = document.getElementById("form-order");
    form.reset();
    
    const title = document.getElementById("order-modal-title");
    const idInput = document.getElementById("order-id");

    const totalInp = document.getElementById("order-total-price");
    const advInp = document.getElementById("order-advance-payment");
    const balanceInp = document.getElementById("order-balance-due");

    function calcDue() {
        const tot = parseFloat(totalInp.value) || 0;
        const adv = parseFloat(advInp.value) || 0;
        balanceInp.value = formatCurrency(Math.max(0, tot - adv));
    }

    totalInp.oninput = calcDue;
    advInp.oninput = calcDue;

    if (orderId) {
        title.textContent = "Editar Pedido Especial";
        const order = db.pedidos.find(o => o.id === orderId);
        if (order) {
            idInput.value = order.id;
            document.getElementById("order-client-name").value = order.clientName;
            document.getElementById("order-client-phone").value = order.clientPhone;
            document.getElementById("order-details-input").value = order.details;
            
            // Datetime datetime-local expects format YYYY-MM-DDTHH:MM
            const dateObj = new Date(order.deliveryDate);
            const yyyy = dateObj.getFullYear();
            const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
            const dd = String(dateObj.getDate()).padStart(2, '0');
            const hh = String(dateObj.getHours()).padStart(2, '0');
            const min = String(dateObj.getMinutes()).padStart(2, '0');
            document.getElementById("order-delivery-date").value = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
            
            document.getElementById("order-status").value = order.status;
            totalInp.value = order.totalPrice;
            advInp.value = order.advancePayment;
            calcDue();
        }
    } else {
        title.textContent = "Registrar Pedido de Repostería";
        idInput.value = "";
        balanceInp.value = formatCurrency(0);
        
        // set delivery date by default to tomorrow at 12:00
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(12, 0, 0, 0);
        const y = tomorrow.getFullYear();
        const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const d = String(tomorrow.getDate()).padStart(2, '0');
        document.getElementById("order-delivery-date").value = `${y}-${m}-${d}T12:00`;
    }

    openModal("modal-order");
}

function saveOrder(e) {
    e.preventDefault();
    const id = document.getElementById("order-id").value;
    const clientName = document.getElementById("order-client-name").value;
    const clientPhone = document.getElementById("order-client-phone").value;
    const details = document.getElementById("order-details-input").value;
    const deliveryDate = new Date(document.getElementById("order-delivery-date").value).toISOString();
    const status = document.getElementById("order-status").value;
    const totalPrice = parseFloat(document.getElementById("order-total-price").value) || 0;
    const advancePayment = parseFloat(document.getElementById("order-advance-payment").value) || 0;

    if (id) {
        const index = db.pedidos.findIndex(o => o.id === id);
        if (index !== -1) {
            db.pedidos[index] = { id, clientName, clientPhone, details, deliveryDate, status, totalPrice, advancePayment };
        }
    } else {
        const newOrder = {
            id: `ped-${Date.now()}`,
            clientName, clientPhone, details, deliveryDate, status, totalPrice, advancePayment
        };
        db.pedidos.push(newOrder);
    }

    saveToLocalStorage();
    closeModal("modal-order");
    renderOrders();
}

function initOrdersListeners() {
    document.getElementById("btn-new-order").onclick = () => openOrderForm();
    document.getElementById("form-order").addEventListener("submit", saveOrder);
}

// --- VIEW RENDERING: 5. SETTINGS ---
function renderSettings() {
    document.getElementById("settings-store-name").value = db.settings.storeName;
    document.getElementById("settings-store-address").value = db.settings.storeAddress;
    document.getElementById("settings-currency").value = db.settings.currency;
    document.getElementById("settings-tax-rate").value = db.settings.taxRate;
    updateStorageSizeBadge();
}

function initSettingsListeners() {
    const form = document.getElementById("form-settings-bakery");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        db.settings.storeName = document.getElementById("settings-store-name").value;
        db.settings.storeAddress = document.getElementById("settings-store-address").value;
        db.settings.currency = document.getElementById("settings-currency").value;
        db.settings.taxRate = parseFloat(document.getElementById("settings-tax-rate").value) || 0;
        
        saveToLocalStorage();
        alert("Ajustes del negocio guardados correctamente.");
        renderSettings();
    });

    // Seed data button
    document.getElementById("btn-seed-data").addEventListener("click", () => {
        if (confirm("¿Estás seguro de que deseas resembrar la base de datos? Esto reemplazará los productos, ventas y pedidos actuales con datos de prueba atractivos.")) {
            seedDatabase();
            alert("Base de datos de prueba cargada exitosamente.");
            renderSettings();
        }
    });

    // Clear data button
    document.getElementById("btn-clear-data").addEventListener("click", () => {
        if (confirm("¡ATENCIÓN! Esto borrará permanentemente todos los datos de inventario, historial de ventas, mermas y configuraciones. ¿Deseas continuar?")) {
            db.productos = [];
            db.ventas = [];
            db.mermas = [];
            db.pedidos = [];
            db.settings = {
                storeName: "PANADERIA ESPEJO",
                storeAddress: "Av. Trigo Dorado #123, Col. Centro",
                currency: "PEN",
                taxRate: 16
            };
            saveToLocalStorage();
            alert("Todos los datos han sido borrados de LocalStorage.");
            renderSettings();
        }
    });
}

// --- MODALS TOGGLES ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add("active");
        lucide.createIcons();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("active");
    }
}

function initModalToggles() {
    // Close on click of X or Cancel button
    const overlays = document.querySelectorAll(".modal-overlay");
    overlays.forEach(overlay => {
        const closeBtn = overlay.querySelector(".modal-close");
        const cancelBtn = overlay.querySelector(".modal-cancel-btn");
        
        const closeAction = () => overlay.classList.remove("active");

        if (closeBtn) closeBtn.onclick = closeAction;
        if (cancelBtn) cancelBtn.onclick = closeAction;
        
        // Close if click outside card
        overlay.onclick = (e) => {
            if (e.target === overlay) closeAction();
        };
    });

    // Complete checkout cash drawer print
    document.getElementById("btn-complete-payment").onclick = finalizeSale;
    
    // Ticket print print action simulation
    document.getElementById("btn-print-action").onclick = () => {
        const printContent = document.getElementById("ticket-print-area").innerHTML;
        // Make standard clean simulated layout alert or call print
        const w = window.open('', '', 'width=400,height=600');
        w.document.write(`
            <html>
            <head>
                <title>Imprimir Ticket</title>
                <style>
                    body { font-family: 'Courier New', monospace; padding: 20px; }
                    .ticket-container { max-width: 300px; margin: 0 auto; }
                    .ticket-header { text-align: center; }
                    .ticket-divider { border-top: 1px dashed #000; margin: 8px 0; }
                    .ticket-items-table { width: 100%; border-collapse: collapse; }
                    .ticket-items-table th { text-align: left; border-bottom: 1px dashed #000; }
                    .ticket-totals { text-align: right; margin-top: 10px; font-weight: bold; }
                    .ticket-footer { text-align: center; margin-top: 15px; font-size: 0.8em; }
                </style>
            </head>
            <body onload="window.print(); window.close();">
                <div class="ticket-container">${printContent}</div>
            </body>
            </html>
        `);
        w.document.close();
    };
}

// --- INITIALIZE APPLICATION ---
window.addEventListener("DOMContentLoaded", () => {
    loadFromLocalStorage();
    runClock();
    initRouting();
    initThemeToggle();
    initModalToggles();
    
    // Feature view listeners
    initPOSListeners();
    initInventoryListeners();
    initOrdersListeners();
    initSettingsListeners();

    // Default dashboard render
    renderDashboard();
});