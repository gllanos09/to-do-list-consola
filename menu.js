const readline = require("readline");
const tm = require("./taskManager");

// Colores ANSI para hacer la consola más legible
const COLOR = {
  reset:    "\x1b[0m",
  bold:     "\x1b[1m",
  verde:    "\x1b[32m",
  amarillo: "\x1b[33m",
  azul:     "\x1b[34m",
  rojo:     "\x1b[31m",
  cyan:     "\x1b[36m",
  gris:     "\x1b[90m",
};

/** Imprime una línea separadora */
function separador() {
  console.log(COLOR.gris + "─".repeat(50) + COLOR.reset);
}

/** Formatea una tarea para mostrarla en consola */
function formatearTarea(tarea) {
  const estadoColor = tarea.estado === "completada" ? COLOR.verde : COLOR.amarillo;
  const estadoIcon  = tarea.estado === "completada" ? "✔" : "○";

  console.log(
    `  ${estadoColor}${estadoIcon}${COLOR.reset} ` +
    `[#${tarea.id}] ${COLOR.bold}${tarea.titulo}${COLOR.reset} ` +
    `${COLOR.cyan}[${tarea.categoria}]${COLOR.reset}`
  );
  if (tarea.descripcion) {
    console.log(`      ${COLOR.gris}${tarea.descripcion}${COLOR.reset}`);
  }
  console.log(`      ${COLOR.gris}Creada: ${tarea.fechaCreacion}${
    tarea.fechaCompletada ? " | Completada: " + tarea.fechaCompletada : ""
  }${COLOR.reset}`);
}

// ─────────────────────────────────────────────
//  INTERFAZ PRINCIPAL
// ─────────────────────────────────────────────

/**
 * Crea la interfaz readline y devuelve una función `preguntar`
 * que envuelve rl.question en una Promesa (más cómodo con async/await).
 */
function crearInterfaz() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  // Convierte rl.question a Promise para usar con await
  const preguntar = (texto) =>
    new Promise((resolve) => rl.question(texto, resolve));

  return { rl, preguntar };
}

// ─────────────────────────────────────────────
//  ACCIONES DEL MENÚ
// ─────────────────────────────────────────────

async function accionAgregarTarea(preguntar) {
  console.log(`\n${COLOR.bold}── Nueva Tarea ──${COLOR.reset}`);

  const titulo      = await preguntar("  Título: ");
  if (!titulo || titulo.trim() === "") {
  console.log(`\n${COLOR.rojo}El título es obligatorio.${COLOR.reset}`);
  return;
}
if (/^\d+$/.test(titulo.trim())) {
  console.log(`\n${COLOR.rojo}El título no puede ser solo números.${COLOR.reset}`);
  return;
}
  const descripcion = await preguntar("  Descripción (opcional): ");

  console.log("  Categorías disponibles:");
  tm.CATEGORIAS.forEach((cat, i) => console.log(`    ${i + 1}. ${cat}`));
  const catInput = await preguntar("  Elige categoría (número): ");
  const catIndex = parseInt(catInput, 10) - 1;
  if (isNaN(catIndex) || catIndex < 0 || catIndex >= tm.CATEGORIAS.length) {
    console.log(`\n${COLOR.rojo}Número de categoría inválido.${COLOR.reset}`);
    return;
  }

  console.log("  Niveles de dificultad:");
  tm.NIVELES.forEach((niv, i) => console.log(`    ${i + 1}. ${niv}`));
  const difInput = await preguntar("  Elige dificultad (número): ");
  const difIndex = parseInt(difInput, 10) - 1;
  if (isNaN(difIndex) || difIndex < 0 || difIndex >= tm.NIVELES.length) {
    console.log(`\n${COLOR.rojo}Número de dificultad inválido.${COLOR.reset}`);
    return;
  }

  const categoria  = tm.CATEGORIAS[catIndex];
  const dificultad = tm.NIVELES[difIndex];
  const resultado  = tm.agregarTarea(titulo, descripcion, categoria, dificultad);

  if (resultado.ok) {
    console.log(`\n${COLOR.verde}Tarea #${resultado.tarea.id} agregada correctamente.${COLOR.reset}`);
  } else {
    console.log(`\n${COLOR.rojo}Error: ${resultado.error}${COLOR.reset}`);
  }
}

function accionListarPendientes() {
  console.log(`\n${COLOR.bold}── Tareas Pendientes ──${COLOR.reset}`);
  const tareas = tm.listarPendientes();
  if (tareas.length === 0) {
    console.log(`  ${COLOR.gris}No hay tareas pendientes.${COLOR.reset}`);
    return;
  }
  tareas.forEach(formatearTarea);
}

function accionListarCompletadas() {
  console.log(`\n${COLOR.bold}── Tareas Completadas ──${COLOR.reset}`);
  const tareas = tm.listarCompletadas();
  if (tareas.length === 0) {
    console.log(`  ${COLOR.gris}No hay tareas completadas aún.${COLOR.reset}`);
    return;
  }
  tareas.forEach(formatearTarea);
}

async function accionCompletarTarea(preguntar) {
  console.log(`\n${COLOR.bold}── Completar Tarea ──${COLOR.reset}`);

  // Primero mostramos las pendientes para que el usuario vea los IDs
  const pendientes = tm.listarPendientes();
  if (pendientes.length === 0) {
    console.log(`  ${COLOR.gris}No hay tareas pendientes para completar.${COLOR.reset}`);
    return;
  }
  pendientes.forEach(formatearTarea);

  const idInput = await preguntar("\n  ID de la tarea a completar: ");
  const id = parseInt(idInput, 10);

  if (isNaN(id)) {
    console.log(`\n${COLOR.rojo}ID inválido.${COLOR.reset}`);
    return;
  }

  const resultado = tm.completarTarea(id);
  if (resultado.ok) {
    console.log(`\n${COLOR.verde}Tarea #${id} marcada como completada.${COLOR.reset}`);
  } else {
    console.log(`\n${COLOR.rojo}Error: ${resultado.error}${COLOR.reset}`);
  }
}

async function accionListarPorCategoria(preguntar) {
  console.log(`\n${COLOR.bold}── Tareas por Categoría ──${COLOR.reset}`);
  tm.CATEGORIAS.forEach((cat, i) => console.log(`  ${i + 1}. ${cat}`));

  const catInput = await preguntar("  Elige categoría (número): ");
  const catIndex = parseInt(catInput, 10) - 1;

  if (isNaN(catIndex) || catIndex < 0 || catIndex >= tm.CATEGORIAS.length) {
    console.log(`\n${COLOR.rojo}Número inválido.${COLOR.reset}`);
    return;
  }

  const categoria = tm.CATEGORIAS[catIndex];
  const resultado = tm.listarPorCategoria(categoria);

  console.log(`\n${COLOR.cyan}[${categoria}]${COLOR.reset} — ${resultado.tareas.length} tarea(s)`);
  if (resultado.tareas.length === 0) {
    console.log(`  ${COLOR.gris}Sin tareas en esta categoría.${COLOR.reset}`);
  } else {
    resultado.tareas.forEach(formatearTarea);
  }
}

async function accionListarPorDificultad(preguntar) {
    console.log(`\n${COLOR.bold}── Tareas por Dificultad ──${COLOR.reset}`);
    tm.NIVELES.forEach((cat, i) => console.log(`  ${i + 1}. ${cat}`));

    const difInput = await preguntar(" Elige dificultad (número) ");
    const difIndex = parseInt(difInput, 10) -1;

    if(isNaN(difIndex) || difIndex < 0 || difIndex >= tm.NIVELES.length) {
        console.log(`\n${COLOR.rojo}Número inválido.${COLOR.reset}`);
        return;
    }

    const dificultad = tm.NIVELES[difIndex];
    const resultado = tm.listarPorDificultad(dificultad);

    console.log(`\n${COLOR.cyan}[${dificultad}]${COLOR.reset} — ${resultado.tareas.length} tarea(s)`);
    if (resultado.tareas.length === 0) {
    console.log(`  ${COLOR.gris}Sin tareas en esta dificultad.${COLOR.reset}`);
    } else {
    resultado.tareas.forEach(formatearTarea);
    }
}

function accionResumenGeneral() {
  console.log(`\n${COLOR.bold}── Resumen por Categoría ──${COLOR.reset}`);
  const agrupadas = tm.agruparPorCategoria();

  Object.entries(agrupadas).forEach(([categoria, tareas]) => {
    const pendientes  = tareas.filter((t) => t.estado === "pendiente").length;
    const completadas = tareas.filter((t) => t.estado === "completada").length;

    console.log(`\n  ${COLOR.cyan}${COLOR.bold}${categoria}${COLOR.reset} (${tareas.length} total)`);
    console.log(`    ${COLOR.amarillo}Pendientes: ${pendientes}${COLOR.reset}`);
    console.log(`    ${COLOR.verde}Completadas: ${completadas}${COLOR.reset}`);

    tareas.forEach(formatearTarea);
  });
}

// ─────────────────────────────────────────────
//  MENÚ PRINCIPAL (LOOP)
// ─────────────────────────────────────────────

async function iniciar() {
  const { rl, preguntar } = crearInterfaz();

  console.log(`\n${COLOR.bold}${COLOR.amarillo}╔════════════════════╗`);
  console.log(`${COLOR.bold}${COLOR.amarillo}║     TO-DO-LIST     ║`);
  console.log(`${COLOR.bold}${COLOR.amarillo}╚════════════════════╝${COLOR.reset}`);

  let activo = true;

  while (activo) {
    separador();
    console.log(`\n${COLOR.bold}Menú Principal:${COLOR.reset}`);
    console.log("  1. Agregar tarea");
    console.log("  2. Listar tareas pendientes");
    console.log("  3. Listar tareas completadas");
    console.log("  4. Completar una tarea");
    console.log("  5. Listar tareas por categoría");
    console.log("  6. Listar tareas por dificultad");
    console.log("  7. Ver resumen general");
    console.log("  0. Salir");

    const opcion = await preguntar("\n  Elige una opción: ");

    switch (opcion.trim()) {
      case "1": await accionAgregarTarea(preguntar);      break;
      case "2": accionListarPendientes();                 break;
      case "3": accionListarCompletadas();                break;
      case "4": await accionCompletarTarea(preguntar);   break;
      case "5": await accionListarPorCategoria(preguntar); break;
      case "6": await accionListarPorDificultad(preguntar); break;
      case "7": accionResumenGeneral();                   break;
      case "0":
        console.log(`\n${COLOR.verde}Hasta pronto${COLOR.reset}\n`);
        activo = false;
        break;
      default:
        console.log(`\n${COLOR.rojo}Opción no válida. Elige entre 0 y 6.${COLOR.reset}`);
    }
  }

  rl.close();
}

module.exports = { iniciar };