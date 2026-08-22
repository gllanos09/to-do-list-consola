const { cargarTareas, guardarTareas } = require("./storage");

// Categorías
const CATEGORIAS = ["Estudio", "Trabajo", "Personal", "Proyectos"];

// Estados
const ESTADOS = { PENDIENTE: "pendiente", COMPLETADA: "completada" };

// Dificultad
const NIVELES = ["Facil", "Intermedio", "Dificil"];

/**
 * Agrega una nueva tarea a la lista.
 * @param {string} titulo      - Título de la tarea (requerido)
 * @param {string} descripcion - Descripción opcional
 * @param {string} categoria   - Debe ser una de CATEGORIAS
 * @param {string} dificultad  - Nivel de dificultad
 * @returns {{ ok: boolean, tarea?: object, error?: string }}
 */
function agregarTarea(titulo, descripcion, categoria, dificultad) {
  // Validaciones
  if (!titulo || titulo.trim() === "") {
    return { ok: false, error: "El título no puede estar vacío." };
  }
  if (!CATEGORIAS.includes(categoria)) {
    return { ok: false, error: `Categoría inválida. Opciones: ${CATEGORIAS.join(", ")}` };
  }
  if (!NIVELES.includes(dificultad)) {
    return { ok: false, error: `Dificultad inexistente. Opciones: ${NIVELES.join(", ")}`};
  }

  const tareas = cargarTareas();

  // Generar ID único: el mayor ID existente + 1
  const nuevoId = tareas.length > 0 ? Math.max(...tareas.map((t) => t.id)) + 1 : 1;

  const nuevaTarea = {
    id: nuevoId,
    titulo: titulo.trim(),
    descripcion: descripcion ? descripcion.trim() : "",
    categoria,
    dificultad,
    estado: ESTADOS.PENDIENTE,
    fechaCreacion: new Date().toISOString().split("T")[0], // YYYY-MM-DD
  };

  tareas.push(nuevaTarea);
  guardarTareas(tareas);

  return { ok: true, tarea: nuevaTarea };
}

/**
 * Marca una tarea como completada por su ID.
 * @param {number} id
 * @returns {{ ok: boolean, tarea?: object, error?: string }}
 */
function completarTarea(id) {
  const tareas = cargarTareas();
  const tarea = tareas.find((t) => t.id === id);

  if (!tarea) {
    return { ok: false, error: `No existe ninguna tarea con ID ${id}.` };
  }
  if (tarea.estado === ESTADOS.COMPLETADA) {
    return { ok: false, error: `La tarea #${id} ya estaba completada.` };
  }

  tarea.estado = ESTADOS.COMPLETADA;
  tarea.fechaCompletada = new Date().toISOString().split("T")[0];
  guardarTareas(tareas);

  return { ok: true, tarea };
}

/**
 * Devuelve todas las tareas pendientes.
 * @returns {Array}
 */
function listarPendientes() {
  return cargarTareas().filter((t) => t.estado === ESTADOS.PENDIENTE);
}

/**
 * Devuelve todas las tareas completadas.
 * @returns {Array}
 */
function listarCompletadas() {
  return cargarTareas().filter((t) => t.estado === ESTADOS.COMPLETADA);
}

/**
 * Devuelve las tareas de una categoría específica.
 * @param {string} categoria
 * @returns {{ ok: boolean, tareas?: Array, error?: string }}
 */
function listarPorCategoria(categoria) {
  if (!CATEGORIAS.includes(categoria)) {
    return { ok: false, error: `Categoría inválida. Opciones: ${CATEGORIAS.join(", ")}` };
  }
  const tareas = cargarTareas().filter((t) => t.categoria === categoria);
  return { ok: true, tareas };
}

/**
 * Devuelve las tareas de una categoría específica.
 * @param {string} dificultad
 * @returns {{ ok: boolean, tareas?: Array, error?: string }}
 */

function listarPorDificultad(dificultad) {
  if (!NIVELES.includes(dificultad)) {
    return { ok: true, tareas };
  }
  const tareas = cargarTareas().filter((t) => t.dificultad === dificultad);
  return { ok: true, tareas };
}

/**
 * Agrupa TODAS las tareas en un objeto { Estudio: [...], Trabajo: [...], Personal: [...] }
 * @returns {Object}
 */
function agruparPorCategoria() {
  const tareas = cargarTareas();

  // Inicializamos el diccionario con todas las categorías vacías
  const agrupadas = {};
  CATEGORIAS.forEach((cat) => {
    agrupadas[cat] = [];
  });

  // Clasificamos cada tarea en su categoría
  tareas.forEach((tarea) => {
    if (agrupadas[tarea.categoria] !== undefined) {
      agrupadas[tarea.categoria].push(tarea);
    }
  });

  return agrupadas;
}

/**
 * Agrupa TODAS las tareas en un objeto { Estudio: [...], Trabajo: [...], Personal: [...] }
 * @returns {Object}
 */
function agruparPorDificultad() {
  const tareas = cargarTareas();

  // Inicializamos el diccionario con todas las categorías vacías
  const agrupadas2 = {};
  NIVELES.forEach((cat) => {
    agrupadas2[cat] = [];
  });

  // Clasificamos cada tarea en su categoría
  tareas.forEach((tarea) => {
    if (agrupadas2[tarea.dificultad] !== undefined) {
      agrupadas2[tarea.dificultad].push(tarea);
    }
  });

  return agrupadas2;
}

// Exportamos todo lo que necesitan los demás módulos
module.exports = {
  CATEGORIAS,
  NIVELES,
  agregarTarea,
  completarTarea,
  listarPendientes,
  listarCompletadas,
  listarPorCategoria,
  listarPorDificultad,
  agruparPorCategoria,
  agruparPorDificultad,
};