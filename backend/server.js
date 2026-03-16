const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API OK !");
});

const MONGO_URI = `mongodb://localhost:27017/${process.env.DB_NAME}`;

mongoose.connect(MONGO_URI)
.then(() => {
  console.log(`Connecté à MongoDB`);
})
.catch((error) => {
  console.error("Erreur de connexion MongoDB :", error);
});