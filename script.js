let productos = [
    { id: 1, nombre: "Empanada", precio: 45, stock: 20, img: "empanada.jpg" },
    { id: 2, nombre: "Cafe", precio: 30, stock: 50, img: "cafe.jpg" }
];

let carrito = [];
let pedidosEnEspera = [];
let historialPersonal = []; 
let pedidoSeleccionado = null;
let puntosAcumulados = 150;
let rolActual = "";

function autenticar() {
    const user = document.getElementById('user').value.toLowerCase();
    if (!user) return alert("Ingrese usuario");
    rolActual = user;
    document.getElementById('modulo-login').classList.add('hidden');
    document.getElementById('sistema-principal').classList.remove('hidden');
    
    // Observación: puntos de lealtad solo para cliente
    if (rolActual === "cliente") {
        document.getElementById('seccion-lealtad').classList.remove('hidden');
    } else {
        document.getElementById('seccion-lealtad').classList.add('hidden');
    }

    configurarMenu(rolActual);
    cargarMenu();
    actualizarHistorialCliente();
}

function configurarMenu(rol) {
    const nav = document.getElementById('menu-navegacion');
    nav.innerHTML = `<button onclick="verModulo('modulo-catalogo')">?? Catalogo</button>`;
    if (rol === "caja" || rol === "admin") nav.innerHTML += `<button onclick="verModulo('modulo-caja')">?? Caja</button>`;
    if (rol === "admin") nav.innerHTML += `<button onclick="verModulo('modulo-admin')">?? Gestion</button>`;
    verModulo('modulo-catalogo');
}

function cargarMenu() {
    const grid = document.getElementById('productos-grid');
    grid.innerHTML = productos.map(p => `
        <div class="card">
            <img src="imagenes/${p.img}" alt="${p.nombre}" style="width:100px; height:80px; object-fit:cover;">
            <h3>${p.nombre}</h3>
            <p>BSF ${p.precio}</p>
            <small>Stock: ${p.stock}</small><br>
            <button onclick="agregar(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}>Agregar</button>
        </div>`).join('');
}

function agregar(id) {
    const p = productos.find(i => i.id === id);
    carrito.push(p);
    actualizarCarrito();
}

function actualizarCarrito() {
    const lista = document.getElementById('carrito-lista');
    const total = carrito.reduce((a, b) => a + b.precio, 0);
    lista.innerHTML = carrito.map((p, i) => `<p>${p.nombre} <button onclick="quitar(${i})">x</button></p>`).join('');
    document.getElementById('total-precio').innerText = total.toFixed(2);
}

function enviarACaja() {
    if (carrito.length === 0) return alert("Carrito vacío");
    const totalPedido = carrito.reduce((a,b)=>a+b.precio, 0);
    const nombresPedido = carrito.map(p => p.nombre).join(", ");
    
    const pedido = { 
        id: Math.floor(Math.random()*9000), 
        items: [...carrito], 
        detalle: nombresPedido,
        total: totalPedido 
    };
    
    pedidosEnEspera.push(pedido);
    
    // Registro inmediato en historial de cliente (Módulo 2)
    historialPersonal.push({
        fecha: new Date().toLocaleDateString(),
        detalle: nombresPedido,
        total: totalPedido.toFixed(2)
    });

    carrito.forEach(item => { const p = productos.find(x => x.id === item.id); p.stock--; });
    
    carrito = [];
    actualizarCarrito();
    cargarMenu();
    actualizarHistorialCliente();
    alert("Pedido enviado a Caja. Revise su historial.");
}

function actualizarHistorialCliente() {
    const tabla = document.getElementById('historial-personal-lista');
    if (tabla) {
        tabla.innerHTML = historialPersonal.map(h => `
            <tr><td>${h.fecha}</td><td>${h.detalle}</td><td>BSF ${h.total}</td></tr>
        `).join('');
    }
}

function finalizarTransaccion() {
    // Simulación de Emisión de Recibo
    document.getElementById('controles-pago').classList.add('hidden');
    document.getElementById('mensaje-exito').classList.remove('hidden');
    document.getElementById('titulo-recibo').innerText = "Venta Finalizada";
    
    pedidosEnEspera = pedidosEnEspera.filter(i => i.id !== pedidoSeleccionado.id);
    renderCaja();
}

function agregarProductoNuevo() {
    const nom = document.getElementById('new-name').value;
    const pre = parseFloat(document.getElementById('new-price').value);
    const sto = parseInt(document.getElementById('new-stock').value);
    const img = document.getElementById('new-img').value || "default.jpg";
    
    if (!nom || !pre) return alert("Faltan datos");
    productos.push({ id: Date.now(), nombre: nom, precio: pre, stock: sto, img: img });
    renderAdmin();
    cargarMenu();
    alert("Producto agregado a imagenes/" + img);
}

// Funciones de utilidad
function verModulo(id) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    if(id === 'modulo-admin') renderAdmin();
    if(id === 'modulo-caja') renderCaja();
}
function renderCaja() {
    const div = document.getElementById('pedidos-pendientes');
    div.innerHTML = pedidosEnEspera.map(p => `
        <div class="pedido-pendiente">
            <span>Pedido #${p.id} - BSF ${p.total}</span>
            <button onclick="abrirCobro(${p.id})">Cobrar</button>
        </div>`).join('');
}
function abrirCobro(id) {
    pedidoSeleccionado = pedidosEnEspera.find(i => i.id === id);
    document.getElementById('info-pago').innerHTML = `<p>Pedido #${id} - Total: BSF ${pedidoSeleccionado.total}</p>`;
    document.getElementById('controles-pago').classList.remove('hidden');
    document.getElementById('mensaje-exito').classList.add('hidden');
    document.getElementById('modal-cobro').style.display = 'flex';
}
function renderAdmin() {
    const lista = document.getElementById('lista-gestion');
    lista.innerHTML = productos.map(p => `
        <tr><td>${p.nombre}</td><td>${p.precio}</td><td>${p.stock}</td><td><button onclick="eliminarP(${p.id})">x</button></td></tr>
    `).join('');
}
function eliminarP(id) { productos = productos.filter(p => p.id !== id); renderAdmin(); cargarMenu(); }
function cerrarModal() { document.getElementById('modal-cobro').style.display = 'none'; }
function quitar(i) { carrito.splice(i, 1); actualizarCarrito(); }