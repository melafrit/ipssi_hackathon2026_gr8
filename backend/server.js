const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const documentRoutes = require("./src/routes/documentRoutes");
const authRoutes = require("./src/routes/authRoutes");

const validationRoutes = require("./src/routes/validationRoutes");
const { errorHandler } = require("./src/middleware/errorHandler");
const {
  seedExtractedDocuments,
} = require("./src/services/extractedDocumentSeedService");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("API OK !");
});

app.use("/auth", authRoutes);
app.use("/documents", documentRoutes);
app.use("/validation", validationRoutes);
app.use(errorHandler);

const DB_NAME = process.env.DB_NAME;
const MONGO_BASE_URI = process.env.MONGO || "mongodb://localhost:27017/";
const MONGO_URI =
  `mongodb://localhost:27017/${process.env.DB_NAME}` ||
  `${MONGO_BASE_URI}${DB_NAME}`;

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connecté à MongoDB");

    await seedExtractedDocuments();

    app.listen(PORT, () => {
      console.log(`Serveur backend demarre sur le port ${PORT}`);
    });
  } catch (error) {
    console.error("Erreur de connexion MongoDB :", error);
  }
}

startServer();
