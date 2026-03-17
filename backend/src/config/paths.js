const path = require("path");

const backendRootPath = path.resolve(__dirname, "..", "..");
const datalakeBronzePath = path.join(backendRootPath, "data_lake", "bronze");

module.exports = {
  backendRootPath,
  datalakeBronzePath,
};