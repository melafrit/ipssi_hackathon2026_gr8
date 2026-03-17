# Backend

## Avant de commencer
Sur mongoDB, créer une base de données avec le nom que vous voulez à mettre dans DB_NAME (dans le .env)

### .env backend
MONGO=mongodb://localhost:27017/
DB_NAME=nom_de_la_db
PORT=portBack
OCR_SERVICE_URL=http://localhost:8000/ocr

## Démarrer le backend : 
- cd backend
- npm install
- node server.js


# Frontend
Démarrer le frontend :
- cd frontend
- npm install
- npm start

### .env frontend
REACT_APP_API_URL = http://localhost:5000 <-- port de votreback