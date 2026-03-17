const path = require("path");

const backendRootPath = path.resolve(__dirname, "..", "..");
const datalakeBronzePath = path.join(backendRootPath, "data_lake", "bronze");
const datalakeAirflowPath = path.join(backendRootPath, "data_lake", "_airflow");

module.exports = {
  backendRootPath,
  datalakeAirflowPath,
  datalakeBronzePath,
};