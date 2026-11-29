const { DataTypes } = require("sequelize");
const db = require("../src/config/database");
const { Role, User, Category, Product } = require("../src/models");

async function migrate() {
  await db.authenticate();
  await Role.sync();
  await Category.sync();
  await User.sync();

  const query = db.getQueryInterface();
  if (!(await query.tableExists("products"))) {
    await Product.sync();
  } else {
    const columns = await query.describeTable("products");
    if (!columns.CategoryId) {
      await query.addColumn("products", "CategoryId", {
        type: DataTypes.INTEGER,
        allowNull: true,
      });
    }
    if (!columns.ImageUrl) {
      await query.addColumn("products", "ImageUrl", {
        type: DataTypes.STRING(2048),
        allowNull: true,
      });
    }
    const keys = await query.getForeignKeyReferencesForTable("products");
    const categoryKeys = keys.filter(key => key.columnName === "CategoryId");
    if (categoryKeys.some(key =>
      String(key.referencedTableName).toLowerCase() !== "categories" ||
      key.referencedColumnName !== "id"
    )) {
      throw new Error("CategoryId tiene una referencia incompatible.");
    }
    if (!categoryKeys.length) {
      await query.addConstraint("products", {
        fields: ["CategoryId"],
        type: "foreign key",
        name: "products_category_fk",
        references: { table: "categories", field: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });
    }
  }
  console.log("Migración completada: roles, users, categories, products.");
}

migrate().catch(error => {
  console.error("Migración no completada:", error.name, error.original?.code || "");
  process.exitCode = 1;
}).finally(() => db.close());
