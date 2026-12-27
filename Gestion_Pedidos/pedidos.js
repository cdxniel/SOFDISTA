const CLAVE = "softdista-pedidos";
const formulario = document.getElementById("formulario");
const campos = formulario.elements;
const lista = document.getElementById("lista");
const buscar = document.getElementById("buscar");
const aviso = document.getElementById("aviso");
const tituloFormulario = document.getElementById("titulo-formulario");
const enviar = document.getElementById("enviar");

function leer(clave) {
    try {
        return JSON.parse(localStorage.getItem(clave)) || [];
    } catch {
        return [];
    }
}

let pedidos = leer(CLAVE);
let editando = null;

function guardar() {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(pedidos));
    } catch {
        // Sin almacenamiento, los datos duran hasta cerrar la página.
    }
}

// Sugiere los clientes y empleados registrados en los otros módulos
for (const tipo of ["clientes", "empleados"]) {
    leer(`softdista-${tipo}`).forEach((p) =>
        document.getElementById(tipo).append(new Option(`${p.nombres} ${p.apellidos}`)));
}

function limpiar() {
    editando = null;
    formulario.reset();
    campos.registro.value = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD local
    campos.entrega.min = campos.registro.value;
    tituloFormulario.textContent = "Nuevo pedido";
    enviar.textContent = "Guardar";
}

function editar(pedido) {
    limpiar();
    editando = pedido;
    Object.entries(pedido).forEach(([campo, valor]) => {
        if (campos[campo]) campos[campo].value = valor;
    });
    campos.entrega.min = campos.registro.value;
    tituloFormulario.textContent = "Editar pedido";
    enviar.textContent = "Actualizar";
    formulario.scrollIntoView();
}

function boton(texto, clase, accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = texto;
    b.className = clase;
    b.addEventListener("click", accion);
    return b;
}

const fecha = (f) => (f ? f.split("-").reverse().join("/") : "");

function mostrar() {
    const texto = buscar.value.trim().toLowerCase();
    const visibles = pedidos.filter((p) => `${p.cliente} ${p.prenda}`.toLowerCase().includes(texto));
    lista.replaceChildren();
    visibles.forEach((p) => {
        const fila = lista.insertRow();
        // textContent evita que se ejecute HTML escrito en los campos
        [p.cliente, p.empleado, p.prenda, fecha(p.registro), fecha(p.entrega), p.estado,
            p.costo ? `$${Number(p.costo).toFixed(2)}` : "", p.observaciones || ""]
            .forEach((valor) => { fila.insertCell().textContent = valor; });
        fila.insertCell().append(
            boton("Editar", "editar", () => editar(p)),
            boton("Eliminar", "eliminar", () => {
                if (!confirm(`¿Eliminar el pedido de ${p.cliente}?`)) return;
                pedidos = pedidos.filter((otro) => otro !== p);
                if (editando === p) limpiar();
                guardar();
                mostrar();
            })
        );
    });
    aviso.textContent = visibles.length ? `${visibles.length} pedido(s).` : "No hay pedidos para mostrar.";
}

campos.registro.addEventListener("change", () => { campos.entrega.min = campos.registro.value; });

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario));
    for (const campo in datos) datos[campo] = datos[campo].trim();
    if (editando) {
        Object.assign(editando, datos);
    } else {
        pedidos.push(datos);
    }
    guardar();
    limpiar();
    buscar.value = "";
    mostrar();
});

document.getElementById("cancelar").addEventListener("click", limpiar);
buscar.addEventListener("input", mostrar);
limpiar();
mostrar();
