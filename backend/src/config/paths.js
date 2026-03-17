const path = require("path");

const backendRootPath = path.resolve(__dirname, "..", "..");
const datalakeBronzePath = path.join(backendRootPath, "datalake", "bronze");

module.exports = {
  backendRootPath,
  datalakeBronzePath,
};