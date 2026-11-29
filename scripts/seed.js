const bcrypt = require("bcryptjs");
const db = require("../src/config/database");
const { Role, User, Category, Product } = require("../src/models");
const { credentials } = require("../src/validators/input");

const catalog = [
  {
    category: "Laptops",
    description: "Equipos portátiles para estudio y trabajo.",
    name: "Laptop Volt Air 14",
    price: "2499.90",
    details: "Portátil de 14 pulgadas con 16 GB de memoria y SSD de 512 GB.",
    image: "volt-air.webp",
  },
  {
    category: "Audio",
    description: "Auriculares para música, llamadas y trabajo.",
    name: "Audífonos Volt Studio",
    price: "279.90",
    details: "Audífonos inalámbricos de diadema con micrófono y carga USB-C.",
    image: "volt-studio.webp",
  },
  {
    category: "Monitores",
    description: "Pantallas para el escritorio.",
    name: "Monitor Volt View 27",
    price: "899.90",
    details: "Pantalla IPS de 27 pulgadas con resolución QHD y conexión HDMI.",
    image: "volt-view.webp",
  },
  {
    category: "Almacenamiento",
    description: "Unidades externas y almacenamiento portátil.",
    name: "SSD Volt Go 1 TB",
    price: "349.90",
    details: "Unidad de estado sólido portátil de 1 TB con conexión USB-C.",
    image: "volt-go.webp",
  },
];

async function seed() {
  const accounts = ["ADMIN", "CUSTOMER"].map(role => ({
    role,
    ...credentials({
      nombre: role === "ADMIN" ? "Administración Demo" : "Cliente Demo",
      email: process.env[`SEED_${role}_EMAIL`],
      password: process.env[`SEED_${role}_PASSWORD`],
    }, true),
  }));
  if (accounts[0].email === accounts[1].email) {
    throw new Error("Las cuentas de demostración necesitan correos distintos.");
  }

  await db.transaction(async transaction => {
    for (const account of accounts) {
      const [role] = await Role.findOrCreate({ where: { nombre: account.role }, transaction });
      await Role.findByPk(role.id, { transaction, lock: transaction.LOCK.UPDATE });
      const existing = await User.findOne({ where: { email: account.email }, transaction });
      if (existing) {
        if (existing.RoleId !== role.id) throw new Error("El correo ya está asignado a otro rol.");
        continue;
      }
      await User.create({
        nombre: account.nombre,
        email: account.email,
        RoleId: role.id,
        passwordHash: await bcrypt.hash(account.password, 12),
      }, { transaction });
    }

    for (const item of catalog) {
      const [category] = await Category.findOrCreate({
        where: { nombre: item.category },
        defaults: { descripcion: item.description },
        transaction,
      });
      await Product.findOrCreate({
        where: { nombre: item.name, CategoryId: category.id },
        defaults: {
          precio: item.price,
          descripcion: item.details,
          ImageUrl: `/images/products/${item.image}`,
        },
        transaction,
      });
    }
  });
  console.log("Seed completado: ADMIN, CUSTOMER, cuatro categorías y cuatro productos de Volt Andino.");
}

seed().catch(error => {
  console.error("Seed no completado:", error.original?.code || (error.name === "Error" ? error.message : error.name));
  process.exitCode = 1;
}).finally(() => db.close());
