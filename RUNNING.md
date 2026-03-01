# Running GalleryArt Locally

## Prerequisites

- [Go 1.23+](https://go.dev/dl/)
- [Node.js 22+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for PostgreSQL)

---

## Option 1 — Manual (Recommended for development)

Open 3 separate terminals.

### Terminal 1 — PostgreSQL

```bash
docker compose up postgres
```

### Terminal 2 — Go backend

```bash
cd backend
go run ./cmd/api
```

Verify it's running:

```bash
curl http://localhost:8080/health
# {"status":"ok","storage":"local"}
```

### Terminal 3 — Next.js frontend

```bash
cd frontend
npm run dev
```

### Open in browser

| URL | Description |
|---|---|
| http://localhost:3000/gallery | Public gallery |
| http://localhost:3000/admin | Admin panel |

Default login: `admin` / `admin123`

---

## Option 2 — Docker Compose (all-in-one)

```bash
docker compose up --build
```

> Uploaded images are stored in `backend/static/` on the host machine (via volume mount) and will persist between restarts.

---

## Storage modes

Controlled by `STORAGE_DRIVER` in `.env`:

| Value | When to use | How it works |
|---|---|---|
| `local` (default) | Local dev | Files saved to `backend/static/`, served at `http://localhost:8080/static/` |
| `r2` | Production | Files uploaded directly to Cloudflare R2 via presigned URL |

### Switching to R2

Edit `.env`:

```env
STORAGE_DRIVER=r2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_key
R2_SECRET_ACCESS_KEY=your_secret
R2_BUCKET_NAME=your_bucket
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

---

## Image upload flow (local mode)

1. Admin drops an image in the upload area
2. Frontend calls `POST /api/v1/admin/upload/presign` → gets a PUT URL like `http://localhost:8080/_upload/artworks/uuid-file.jpg`
3. Browser PUTs the file directly to that URL
4. Backend saves the file to `backend/static/artworks/uuid-file.jpg`
5. Image is served at `http://localhost:8080/static/artworks/uuid-file.jpg`
