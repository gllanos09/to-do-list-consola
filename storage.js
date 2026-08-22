const fs = require("fs");
const path = require("path");

// Ruta absoluta al archivo de datos (junto a este script)
const ARCHIVO = path.join(__dirname, "tareas.json");

/**
 * Carga las tareas desde el archivo JSON.
 * Si el archivo no existe, devuelve un array vacío.
 * @returns {Array} Lista de tareas
 */
function cargarTareas() {
  if (!fs.existsSync(ARCHIVO)) {
    return [];
  }
  try {
    const contenido = fs.readFileSync(ARCHIVO, "utf-8");
    return JSON.parse(contenido);
  } catch (error) {
    console.error("⚠️  Error al leer tareas.json:", error.message);
    return [];
  }
}

/**
 * Guarda el array de tareas en el archivo JSON.
 * @param {Array} tareas - Lista completa de tareas
 */
function guardarTareas(tareas) {
  try {
    // JSON.stringify con indentación de 2 espacios → archivo legible
    fs.writeFileSync(ARCHIVO, JSON.stringify(tareas, null, 2), "utf-8");
  } catch (error) {
    console.error("Error al guardar tareas.json:", error.message);
  }
}

module.exports = { cargarTareas, guardarTareas };