const { iniciar } = require("./menu");

// Arrancar la app
iniciar().catch((err) => {
  console.error("Error inesperado:", err);
  process.exit(1);
});