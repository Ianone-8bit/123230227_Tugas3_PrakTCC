# Notes App — Panduan Deployment GCP

## Struktur Project
```
notes-app/
├── backend/          ← Express.js API
│   ├── index.js
│   ├── package.json
│   ├── app.yaml      ← untuk App Engine
│   └── Dockerfile    ← untuk Cloud Run
└── frontend/         ← React App
    ├── src/
    ├── public/
    ├── package.json
    ├── app.yaml      ← untuk App Engine
    └── Dockerfile    ← untuk Cloud Run
```

## Skenario Deployment (Skenario 2)
- **Backend** → Cloud Run
- **Frontend** → App Engine

---

## LANGKAH 1 — Persiapan Database

1. Buka https://phpmyadmin.co/
2. Login: username `admin`, password `mypassword`
3. Klik **"New"** di sidebar kiri
4. Buat database bernama `notes_NIM` (ganti NIM dengan NIM Anda)
5. Database akan otomatis terbuat saat backend pertama kali dijalankan

---

## LANGKAH 2 — Deploy Backend ke Cloud Run

### 2a. Edit konfigurasi database di `backend/index.js` atau `backend/.env`
Pastikan `DB_NAME` sudah sesuai NIM Anda.

### 2b. Build & push Docker image
```bash
cd backend

# Ganti PROJECT_ID dengan Google Cloud Project ID Anda
export PROJECT_ID=your-project-id

gcloud auth login
gcloud config set project $PROJECT_ID

# Build image
gcloud builds submit --tag gcr.io/$PROJECT_ID/notes-backend .

# Deploy ke Cloud Run
gcloud run deploy notes-backend \
  --image gcr.io/$PROJECT_ID/notes-backend \
  --platform managed \
  --region asia-southeast2 \
  --allow-unauthenticated \
  --set-env-vars DB_HOST=34.172.113.167,DB_USER=admin,DB_PASSWORD=mypassword,DB_NAME=notes_NIM \
  --port 8080
```

### 2c. Catat URL backend
Setelah deploy selesai, catat URL Cloud Run seperti:
`https://notes-backend-xxxx-et.a.run.app`

---

## LANGKAH 3 — Deploy Frontend ke App Engine

### 3a. Update URL backend
Edit file `frontend/.env.production`:
```
REACT_APP_API_URL=https://notes-backend-xxxx-et.a.run.app
```

### 3b. Build React app
```bash
cd frontend
npm install
npm run build
```

### 3c. Deploy ke App Engine
```bash
# Deploy frontend (pastikan ada file app.yaml)
gcloud app deploy app.yaml --project $PROJECT_ID
```

### 3d. Akses frontend
```bash
gcloud app browse
```
URL App Engine: `https://your-project-id.appspot.com`

---

## Endpoint Backend API

| Method | URL | Deskripsi |
|--------|-----|-----------|
| GET | /api/notes | Ambil semua catatan |
| GET | /api/notes/:id | Ambil satu catatan |
| POST | /api/notes | Buat catatan baru |
| PUT | /api/notes/:id | Update catatan |
| DELETE | /api/notes/:id | Hapus catatan |

## Contoh Request Postman

**POST /api/notes**
```json
{
  "title": "Catatan Pertama",
  "content": "Ini adalah isi catatan saya."
}
```
