const express = require("express");
const { validateBatch } = require("../controllers/validationController");

const router = express.Router();

router.post("/validate", validateBatch);

module.exports = router;
