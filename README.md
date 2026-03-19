# Backend

## Avant de commencer
Sur mongoDB, créer une base de données avec le nom que vous voulez à mettre dans DB_NAME (dans le .env)

### .env backend
```
MONGO=mongodb://localhost:27017/
DB_NAME=nom_de_la_db
PORT=portBack
OCR_SERVICE_URL=http://localhost:8000/ocr

AIRFLOW_API_URL=http://localhost:8080/api/v1
AIRFLOW_DAG_ID=document_pipeline
AIRFLOW_USERNAME=airflow
AIRFLOW_PASSWORD=airflow

JWT_SECRET=validia_sk_hackaton26
```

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
```
REACT_APP_API_URL = http://localhost:5000 <-- port de votreback
```

### .env ocr-service
```
GROQ_APY_KEY=lacleapi
```

## Simulation du dataset

### .env dataset (cf *.env.template*)
Pour l'URL et la clé API, suivre le mode d'emploi sur cette URL : https://static.insee.fr/api-sirene/Insee_API_publique_modalites_connexion.pdf
```
API URL : <url-api-insee-sirene>/siret
API KEY : <cle-api-souscrite>
```

### Structure dossiers
`/metadata` : contient les données récupérées ou générées pour le traitement de simulation

`/scripts` : contient les scripts générant les documents simulant le dataset

`/invoices`, `/quotes`, `/certificates`, `/business_cases` : contient les documents générés pour simuler le dataset réaliste en fonction des scénarios suivants :
1. Factures légitimes (crédibles)
2. Factures falsifiés :
    1. Montant modifié
    2. TVA incohérente
3. Factures format scan normal
4. Factures format scan difficiles à lire, avec effets flou, pixels, rotation
5. Devis légitimes (crédibles)
6. Devis expirés
7. Attestations légitimes (crédibles)
8. Attestations expirées
9. Cohérence + Incohérence sur le SIREN/SIRET à travers tous les documents