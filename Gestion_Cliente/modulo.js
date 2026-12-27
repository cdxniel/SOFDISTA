// Lógica común de Empleados y Clientes: guardar, buscar, editar y eliminar
const { clave, nombre } = document.body.dataset;
const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista");
const buscar = document.getElementById("buscar");
const aviso = document.getElementById("aviso");
const tituloFormulario = document.getElementById("titulo-formulario");
const enviar = document.getElementById("enviar");
const cancelar = document.getElementById("cancelar");
const cedula = formulario.elements.cedula;

const columnas = nombre === "empleado"
    ? ["nombres", "apellidos", "cedula", "rol", "telefono"]
    : ["nombres", "apellidos", "cedula", "telefono", "correo", "direccion", "registro"];

let registros = [];
let editando = null;
try {
    registros = JSON.parse(localStorage.getItem(clave)) || [];
} catch {
    registros = [];
}

function guardar() {
    try {
        localStorage.setItem(clave, JSON.stringify(registros));
    } catch {
        // Sin almacenamiento, los datos duran hasta cerrar la página.
    }
}

// Fecha de nacimiento: no puede ser futura
if (formulario.elements.nacimiento) {
    formulario.elements.nacimiento.max = new Date().toLocaleDateString("sv-SE");
}

function limpiar() {
    editando = null;
    formulario.reset();
    cedula.setCustomValidity("");
    tituloFormulario.textContent = `Nuevo ${nombre}`;
    enviar.textContent = "Guardar";
}

function editar(registro) {
    limpiar();
    editando = registro;
    Object.entries(registro).forEach(([campo, valor]) => {
        if (formulario.elements[campo]) formulario.elements[campo].value = valor;
    });
    tituloFormulario.textContent = `Editar ${nombre}`;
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

function mostrar() {
    const texto = buscar.value.trim().toLowerCase();
    const visibles = registros.filter((r) =>
        `${r.nombres} ${r.apellidos} ${r.cedula}`.toLowerCase().includes(texto));
    lista.replaceChildren();
    visibles.forEach((registro) => {
        const fila = lista.insertRow();
        // textContent evita que se ejecute HTML escrito en los campos
        columnas.forEach((c) => { fila.insertCell().textContent = registro[c]; });
        fila.insertCell().append(
            boton("Editar", "editar", () => editar(registro)),
            boton("Eliminar", "eliminar", () => {
                if (!confirm(`¿Eliminar a ${registro.nombres} ${registro.apellidos}?`)) return;
                registros = registros.filter((r) => r !== registro);
                if (editando === registro) limpiar();
                guardar();
                mostrar();
            })
        );
    });
    aviso.textContent = visibles.length ? `${visibles.length} registro(s).` : "No hay registros para mostrar.";
}

cedula.addEventListener("input", () => cedula.setCustomValidity(""));

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario));
    for (const campo in datos) datos[campo] = datos[campo].trim();

    if (registros.some((r) => r !== editando && r.cedula === datos.cedula)) {
        cedula.setCustomValidity("Ya existe un registro con esta cédula.");
        cedula.reportValidity();
        return;
    }
    if (editando) {
        Object.assign(editando, datos);
    } else {
        registros.push({ ...datos, registro: new Date().toLocaleDateString("es-EC") });
    }
    guardar();
    limpiar();
    buscar.value = "";
    mostrar();
});

cancelar.addEventListener("click", limpiar);
buscar.addEventListener("input", mostrar);
mostrar();
