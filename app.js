document.addEventListener('DOMContentLoaded', () => {
    // --- Definición del Objeto Principal de la App ---
    const app = {
        // --- Estado de la Aplicación ---
        products: [],
        sales: [],
        currentOrder: [],
        IGV_RATE: 0.18, // 18% IGV para Perú
        
        // --- Claves para Local Storage ---
        PRODUCTS_KEY: 'caravana_products',
        SALES_KEY: 'caravana_sales',

        // --- Inicialización ---
        init() {
            this.loadData();
            this.bindEvents(); // Asignar eventos de forma programática
            this.render();
        },
        
        // --- Manejo de Eventos ---
        bindEvents() {
            // Navegación
            document.getElementById('nav-inventory').addEventListener('click', () => this.showSection('inventory'));
            document.getElementById('nav-orders').addEventListener('click', () => this.showSection('orders'));
            document.getElementById('nav-reports').addEventListener('click', () => this.showSection('reports'));

            // Inventario
            document.getElementById('btn-add-product').addEventListener('click', () => this.addProduct());

            // Pedidos
            document.getElementById('btn-add-to-order').addEventListener('click', () => this.addToOrder());
            document.getElementById('btn-finalize-order').addEventListener('click', () => this.finalizeOrder());
            document.getElementById('btn-decrease-qty').addEventListener('click', () => this.adjustQty(-1));
            document.getElementById('btn-increase-qty').addEventListener('click', () => this.adjustQty(1));
        },

        // --- Persistencia de Datos ---
        loadData() {
            const storedProducts = localStorage.getItem(this.PRODUCTS_KEY);
            if (storedProducts && storedProducts.length > 2) {
                this.products = JSON.parse(storedProducts);
            } else {
                this.products = [
                    { id: 1, name: "Ceviche Mixto", price: 28.00, stock: 15, category: "Platos Principales" },
                    { id: 2, name: "Lomo Saltado", price: 25.00, stock: 20, category: "Platos Principales" },
                    { id: 3, name: "Ají de Gallina", price: 18.00, stock: 25, category: "Platos Principales" },
                    { id: 4, name: "Pollo a la Brasa (1/4)", price: 16.00, stock: 30, category: "Platos Principales" },
                    { id: 5, name: "Arroz con Pollo", price: 17.00, stock: 25, category: "Platos Principales" },
                    { id: 6, name: "Rocoto Relleno", price: 16.00, stock: 20, category: "Platos Principales" },
                    { id: 7, name: "Causa Rellena", price: 14.00, stock: 30, category: "Platos Principales" },
                    { id: 8, name: "Chicharrón de Cerdo", price: 20.00, stock: 18, category: "Platos Principales" },
                    { id: 9, name: "Jalea Mixta", price: 27.00, stock: 12, category: "Platos Principales" },
                    { id: 10, name: "Inca Kola 500ml", price: 6.00, stock: 100, category: "Bebidas" },
                    { id: 11, name: "Chicha Morada 500ml", price: 5.00, stock: 80, category: "Bebidas" },
                    { id: 12, name: "Alfajor", price: 4.00, stock: 50, category: "Postres" },
                    { id: 13, name: "Mazamorra Morada", price: 6.00, stock: 40, category: "Postres" },
                    { id: 14, name: "Suspiro Limeño", price: 7.00, stock: 35, category: "Postres" }
                ];
                this.saveProducts();
            }
            const storedSales = localStorage.getItem(this.SALES_KEY);
            this.sales = storedSales ? JSON.parse(storedSales) : [];
        },

        saveProducts() {
            localStorage.setItem(this.PRODUCTS_KEY, JSON.stringify(this.products));
        },

        saveSales() {
            localStorage.setItem(this.SALES_KEY, JSON.stringify(this.sales));
        },

        // --- Renderizado y UI ---
        render() {
            this.renderInventory();
            this.updateOrderProductSelect();
            this.updateReports();
        },

        showToast(message, type = 'success') {
            const toast = document.createElement('div');
            toast.classList.add('toast', type);
            toast.textContent = message;
            document.body.appendChild(toast);

            setTimeout(() => {
                toast.classList.add('show');
            }, 10);

            setTimeout(() => {
                toast.classList.remove('show');
                toast.addEventListener('transitionend', () => toast.remove());
            }, 3000);
        },

        showSection(sectionId) {
            document.querySelectorAll('main > section').forEach(sec => {
                sec.classList.remove('active-section');
                sec.classList.add('hidden-section');
            });
            document.getElementById(sectionId).classList.add('active-section');
            
            if(sectionId === 'orders') this.updateOrderProductSelect();
            if(sectionId === 'reports') this.updateReports();
        },

        renderInventory() {
            const tbody = document.getElementById('inventoryTable');
            tbody.innerHTML = '';
            this.products.forEach(prod => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${prod.id}</td>
                    <td>${prod.name}</td>
                    <td>${prod.category || 'Sin Categoría'}</td>
                    <td>S/ ${prod.price.toFixed(2)}</td>
                    <td>${prod.stock}</td>
                    <td></td>`; // Celda vacía para el botón

                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'X';
                deleteBtn.style.cssText = "background:#c0392b; padding: 4px 8px;";
                deleteBtn.addEventListener('click', () => this.deleteProduct(prod.id));
                row.cells[5].appendChild(deleteBtn);
            });
        },
        
        updateOrderProductSelect() {
            const select = document.getElementById('orderProductSelect');
            select.innerHTML = '<option value="">Seleccione un producto</option>';
            this.products.forEach(prod => {
                if(prod.stock > 0) {
                    select.innerHTML += `<option value="${prod.id}">${prod.name} (${prod.category}) - S/ ${prod.price.toFixed(2)} (Stock: ${prod.stock})</option>`;
                }
            });
        },

        renderOrder() {
            const list = document.getElementById('orderList');
            list.innerHTML = '';
            
            const subtotal = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const igv = subtotal * this.IGV_RATE;
            const total = subtotal + igv;

            this.currentOrder.forEach((item, index) => {
                const itemTotal = item.price * item.quantity;
                const li = document.createElement('li');
                li.innerHTML = `${item.name} x ${item.quantity} - S/ ${itemTotal.toFixed(2)} `;
                
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Quitar';
                removeBtn.style.cssText = "background:#e74c3c; padding:2px 5px; font-size:0.8rem; margin-left:5px;";
                removeBtn.addEventListener('click', () => this.removeFromOrder(index));
                
                li.appendChild(removeBtn);
                list.appendChild(li);
            });

            document.getElementById('orderSubtotal').innerText = subtotal.toFixed(2);
            document.getElementById('orderIgv').innerText = igv.toFixed(2);
            document.getElementById('orderTotal').innerText = total.toFixed(2);
        },

        updateReports() {
            const totalSales = this.sales.reduce((sum, sale) => sum + sale.total, 0);
            document.getElementById('reportTotalSales').innerText = totalSales.toFixed(2);
            document.getElementById('reportTotalOrders').innerText = this.sales.length;

            const tbody = document.getElementById('salesTable');
            tbody.innerHTML = '';
            this.sales.forEach(sale => {
                const itemsSummary = sale.items.map(i => `${i.quantity}x ${i.name}`).join(', ');
                tbody.innerHTML += `<tr>
                    <td>${sale.date}</td>
                    <td>S/ ${sale.total.toFixed(2)}</td>
                    <td>${itemsSummary}</td>
                </tr>`;
            });
        },

        // --- Lógica de Negocio ---
        addProduct() {
            const name = document.getElementById('prodName').value;
            const category = document.getElementById('prodCategory').value;
            const price = parseFloat(document.getElementById('prodPrice').value);
            const stock = parseInt(document.getElementById('prodStock').value);

            if (name && category && price > 0 && stock >= 0) {
                const newProduct = { id: Date.now(), name, price, stock, category };
                this.products.push(newProduct);
                this.saveProducts();
                this.render();

                document.getElementById('prodName').value = '';
                document.getElementById('prodCategory').value = '';
                document.getElementById('prodPrice').value = '';
                document.getElementById('prodStock').value = '';
                this.showToast('Producto agregado', 'success');
            } else {
                this.showToast('Por favor complete todos los campos con valores válidos.', 'error');
            }
        },

        deleteProduct(id) {
            this.products = this.products.filter(p => p.id !== id);
            this.saveProducts();
            this.render();
            this.showToast('Producto eliminado', 'error');
        },
        
        addToOrder() {
            const prodId = parseInt(document.getElementById('orderProductSelect').value);
            const qty = parseInt(document.getElementById('orderQtyDisplay').textContent);

            if (!prodId || qty <= 0) return this.showToast("Seleccione producto y cantidad válida", 'error');

            const product = this.products.find(p => p.id === prodId);
            if (product.stock < qty) return this.showToast("No hay suficiente stock", 'error');

            const existingItem = this.currentOrder.find(item => item.productId === prodId);
            if (existingItem) {
                if (product.stock < (existingItem.quantity + qty)) return this.showToast("Stock insuficiente para agregar más", 'error');
                existingItem.quantity += qty;
            } else {
                this.currentOrder.push({ productId: prodId, name: product.name, price: product.price, quantity: qty });
            }

            this.renderOrder();
            document.getElementById('orderQtyDisplay').textContent = 1;
        },

        removeFromOrder(index) {
            this.currentOrder.splice(index, 1);
            this.renderOrder();
        },

        adjustQty(delta) {
            let qty = parseInt(document.getElementById('orderQtyDisplay').textContent) + delta;
            if (qty < 1) qty = 1;
            document.getElementById('orderQtyDisplay').textContent = qty;
        },

        finalizeOrder() {
            if (this.currentOrder.length === 0) return this.showToast("La orden está vacía", 'error');

            this.currentOrder.forEach(item => {
                const product = this.products.find(p => p.id === item.productId);
                if (product) product.stock -= item.quantity;
            });

            const subtotal = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const igv = subtotal * this.IGV_RATE;
            const total = subtotal + igv;
            
            const sale = { id: Date.now(), date: new Date().toLocaleTimeString(), items: [...this.currentOrder], subtotal, igv, total };
            this.sales.push(sale);

            this.saveProducts();
            this.saveSales();

            this.currentOrder = [];
            this.render();
            this.renderOrder();
            this.showToast("Pedido finalizado con éxito!", 'success');
        }
    };

    app.init();
});
