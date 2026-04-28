# QR Code Generator

A full-stack QR code generator with an Express backend (using `qr-image`) and a clean HTML/CSS/JS frontend.

---

## Project Structure

```
qr-generator/
├── backend/
│   ├── index.js         # Express server
│   ├── package.json
│   └── output/          # Auto-created: saved QR PNGs + URL.txt
└── frontend/
    └── index.html       # Standalone frontend
```

---

## Setup & Run

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Start the server

```bash
npm start
# or for auto-reload during development:
npm run dev
```

Server runs at: `http://localhost:3000`

### 3. Open the frontend

Open `frontend/index.html` directly in your browser — or the server also serves it at `http://localhost:3000`.

---

## API Endpoints

### `POST /generate`
Returns the QR code as a PNG image stream (for display in the browser).

**Request body:**
```json
{ "url": "https://example.com", "errorCorrection": "M" }
```

**Response:** `image/png` binary stream

---

### `POST /save`
Generates the QR and saves it to `backend/output/` on disk (mirrors original CLI behavior).

**Request body:**
```json
{ "url": "https://example.com", "errorCorrection": "M" }
```

**Response:**
```json
{
  "message": "QR code saved successfully.",
  "imagePath": "/path/to/backend/output/qr_1234567890.png",
  "urlFile": "/path/to/backend/output/URL.txt"
}
```

---

## Features

- URL input with Enter key support
- Error correction levels: L / M / Q / H
- Size options: 150px / 250px / 350px
- Custom dark & light module colors
- Download QR as PNG (client-side)
- Save QR to server disk (via `/save` endpoint)
- Spinner + error handling for network issues
