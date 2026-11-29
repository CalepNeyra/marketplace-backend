const Product = require("./Product");
const Category = require("./Category");
const User = require("./User");
const Role = require("./Role");
Category.hasMany(Product, { foreignKey: { name: "CategoryId", allowNull: true }, onDelete: "RESTRICT" });
Product.belongsTo(Category, { foreignKey: "CategoryId", onDelete: "RESTRICT", onUpdate: "CASCADE" });
Role.hasMany(User, { foreignKey: { name: "RoleId", allowNull: false }, onDelete: "RESTRICT" });
User.belongsTo(Role, { foreignKey: "RoleId", onDelete: "RESTRICT", onUpdate: "CASCADE" });
module.exports = { Product, Category, User, Role };
