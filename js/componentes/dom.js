


export function plantilla(id) {
    return document.getElementById(id).content.cloneNode(true);
}
export function elemento(etiqueta, texto = '', clase = '') {
    const nodo = document.createElement(etiqueta);
    if (texto !== '') nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
}
export function boton(texto, accion, primario = false) {
    const nodo = elemento('button', texto, primario ? 'boton-primario' : 'boton-secundario');
    nodo.type = 'button';
    if (accion) nodo.addEventListener('click', accion);
    return nodo;
}

export function botonVista(texto, vista, contexto = {}, primario = false) {
    const nodo = boton(texto, null, primario);
    if (vista) Object.assign(nodo.dataset, { vista, ...contexto });
    return nodo;
}
export function agregarOpciones(select, valores, etiqueta = valor => valor) {
    for (const valor of valores) select.add(new Option(etiqueta(valor), valor));
}
export function opcionesUnicas(registros, campo) {
    return [...new Set(registros.map(r => r[campo]).filter(Boolean))];
}

export function restaurarFiltros(form, filtros) {
    for (const [campo, valor] of Object.entries(filtros)) {
        const control = form.elements[campo];
        control.value = valor;
        if (control.tagName === 'SELECT' && control.selectedIndex < 0) control.selectedIndex = 0;
        filtros[campo] = control.value;
    }
}

export function conectarFiltros(vista, form, restablecer, inicial, actualizar) {
    function leer() {
        vista.filtros = Object.fromEntries(new FormData(form));
        actualizar();
    }
    function limpiar() {
        form.reset();
        vista.filtros = inicial();
        actualizar();
        form.elements.busqueda.focus();
    }
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', e => { if (e.target.tagName !== 'SELECT') leer(); });
    form.addEventListener('change', e => { if (e.target.tagName === 'SELECT') leer(); });
    form.querySelector('[data-limpiar]').addEventListener('click', limpiar);
    restablecer.addEventListener('click', limpiar);
    if (!vista.estado.datosListos) for (const control of form.elements) control.disabled = true;
    actualizar();
}
export function mostrarPares(dl, pares) {
    dl.replaceChildren();
    for (const [nombre, valor] of pares) dl.append(elemento('dt', nombre), elemento('dd', valor));
}

export function conectarGaleria(nodo, imagenes, nombre, selector, etiqueta = 'imagen') {
    let indice = 0;
    const imagen = nodo.querySelector(selector);
    const contador = nodo.querySelector('[data-contador]');
    const anterior = nodo.querySelector('[data-anterior]');
    const siguiente = nodo.querySelector('[data-siguiente]');
    function actualizar(cambio = 0) {
        indice = Math.max(0, Math.min(imagenes.length - 1, indice + cambio));
        imagen.src = imagenes[indice];
        imagen.alt = `${nombre}, ${etiqueta} ${indice + 1}`;
        contador.textContent = `${indice + 1} / ${imagenes.length}`;
        anterior.disabled = indice === 0;
        siguiente.disabled = indice === imagenes.length - 1;
    }
    anterior.addEventListener('click', () => actualizar(-1));
    siguiente.addEventListener('click', () => actualizar(1));
    actualizar();
}

export function avisoCarga(estado, textoCargando) {
    return estado.cargando ? textoCargando : estado.estadoGuardado;
}
