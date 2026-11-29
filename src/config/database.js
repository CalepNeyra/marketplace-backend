const { Sequelize } = require("sequelize");
const { readFileSync } = require("node:fs");
require("dotenv").config({ quiet: true });

function connectionOptions(env) {
  let url;
  try {
    url = new URL(env.DATABASE_URL);
  } catch {
    throw new Error("Configura DATABASE_URL con el endpoint MySQL de tu servicio.");
  }
  if (url.protocol !== "mysql:" || !url.hostname || !url.username || url.pathname.length < 2) {
    throw new Error("DATABASE_URL debe identificar una base de datos MySQL.");
  }

  // Build options explicitly so URL query parameters cannot alter TLS settings.
  const ca = env.DB_SSL_CA_PEM || (env.DB_SSL_CA_FILE && readFileSync(env.DB_SSL_CA_FILE, "utf8"));
  const privateCA = env.DB_SSL_MODE === "verify-ca";
  if (privateCA && !ca) throw new Error("Se requiere la CA privada del servicio MySQL.");
  if (env.DB_SSL_MODE && !["verify-identity", "verify-ca"].includes(env.DB_SSL_MODE)) {
    throw new Error("DB_SSL_MODE debe ser verify-identity o verify-ca.");
  }

  return {
    dialect: "mysql",
    host: url.hostname,
    port: Number(url.port || 3306),
    database: decodeURIComponent(url.pathname.slice(1)),
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    logging: false,
    dialectOptions: {
      connectTimeout: 10000,
      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
        verifyIdentity: !privateCA,
        ...(ca ? { ca } : {}),
      },
    },
    pool: { max: 5, min: 0, acquire: 15000, idle: 10000 },
  };
}

module.exports = new Sequelize(connectionOptions(process.env));
