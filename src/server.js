require("dotenv").config({ quiet: true });
const db = require("./config/database");
require("./models");
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) { console.error("JWT_SECRET debe tener al menos 32 bytes"); process.exit(1); }
const app = require("./app");
async function start() { try { await db.authenticate(); app.listen(process.env.PORT || 3001, () => console.log("Servidor iniciado")); } catch (error) { console.error("No se pudo iniciar el servidor:", error.name, error.original?.code || ""); process.exit(1); } }
start();
