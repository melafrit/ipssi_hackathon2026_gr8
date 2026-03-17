const multer = require("multer");

function errorHandler(error, _req, res, _next) {
  if (error instanceof multer.MulterError) {
    // si taille limite dépassée : erreur
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Le fichier depasse la taille maximale autorisee (10 Mo)",
      });
    }

    return res.status(400).json({
      message: "Erreur pendant l'upload du fichier",
    });
  }

  if (error?.statusCode) {
    console.error("Erreur API :", error);
    return res.status(error.statusCode).json({
      message: error.message,
      details: error.details,
    });
  }

  if (error) {
    console.error("Erreur API :", error);
    return res.status(500).json({
      message: "Erreur serveur lors de l'upload",
    });
  }

  return res.status(500).json({ message: "Erreur serveur inconnue" });
}

module.exports = {
  errorHandler,
};