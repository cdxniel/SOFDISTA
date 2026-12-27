// Consume la API pública JSONPlaceholder y muestra los datos en tarjetas
const cargar = document.getElementById("cargar");
const estadoApi = document.getElementById("estado-api");
const tarjetas = document.getElementById("tarjetas");

function crear(etiqueta, texto) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    return elemento;
}

async function cargarContactos() {
    cargar.disabled = true;
    estadoApi.textContent = "Cargando…";
    tarjetas.replaceChildren();
    try {
        const respuesta = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const usuarios = await respuesta.json();
        usuarios.forEach(({ name, email, phone, address }) => {
            const tarjeta = document.createElement("li");
            tarjeta.append(crear("h3", name), crear("p", email), crear("p", phone), crear("p", address.city));
            tarjetas.append(tarjeta);
        });
        estadoApi.textContent = `${usuarios.length} contactos cargados.`;
    } catch (error) {
        estadoApi.textContent = "No se pudieron cargar los contactos. Revisa tu conexión e inténtalo otra vez.";
        console.error(error);
    } finally {
        cargar.disabled = false;
    }
}

cargar.addEventListener("click", cargarContactos);
