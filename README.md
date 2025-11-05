# EduCMS Backend (Supabase + Express)

This repo contains a small Express backend that connects to Supabase and provides generic CRUD endpoints plus a file upload endpoint for CMS usage.

Key endpoints
- GET /api/:table  list all rows from a table
- GET /api/:table/:id  single row by id
- POST /api/:table  insert row (JSON body)
- PUT /api/:table/:id  update row by id (JSON body)
- DELETE /api/:table/:id  delete row by id
- POST /api/:table/upload  multipart upload; fields:
  - `file`  file to upload (image/video)
  - optional `metadata`  JSON string with other columns (e.g. `{"title":"My file"}`)
  - optional `bucket`  storage bucket name (default: `cms` or `SUPABASE_BUCKET` env)

Quick start (local)

1. Install deps

```powershell
npm install
```

2. (Recommended) Create a `.env` file or set environment variables:

- SUPABASE_URL  your Supabase project URL
- SUPABASE_KEY  your Supabase anon or service role key (keep secret in production)
- SUPABASE_BUCKET  optional default bucket name (e.g. `cms`)

3. Run the server

```powershell
# start server
npm start
```

4. Test endpoints

Health:

```powershell
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3000/health
```

List table (example `materi`):

```powershell
Invoke-RestMethod -Method Get -Uri http://127.0.0.1:3000/api/materi
```

Upload file (curl example):

```powershell
# Using curl.exe on Windows
curl.exe -X POST "http://127.0.0.1:3000/api/materi/upload" -F "metadata={\"title\":\"My file\",\"content\":\"desc\"}" -F "file=@C:/path/to/image.jpg" -F "bucket=cms"
```

Notes
- The server will attempt to use `SUPABASE_URL` and `SUPABASE_KEY` environment variables first. If not set, the source has a fallback (for convenience during development). For production, set the environment variables and do not keep keys in source control.
- The upload endpoint expects the storage bucket to exist. Create the bucket in your Supabase project's Storage dashboard (or pass an existing bucket name in the `bucket` field).
- If your bucket is private, consider using signed URLs (`createSignedUrl`) instead of public URLs. The project includes a helper `createSignedUrl` exported from `src/lib/supabase.js`.

Security
- For production, use a Supabase service role key only in trusted server-side code. Do not expose it in the browser.

If you want, I can:
- Add `.env` parsing with `dotenv` (easy)
- Add an example Postman collection
- Add signed URL route for private buckets

Front-end usage (browser)
-------------------------
If you want front-end pages (like `kuis.html`) to talk directly to Supabase using the public/anon key, you can set these globals before any module that imports `src/lib/supabase.js`:

```html
<script>
  // unsafe to commit real keys to source - use only in local dev or inject at build time
  window.__SUPABASE_URL = 'https://your-project.supabase.co';
  window.__SUPABASE_ANON_KEY = 'your_anon_public_key_here';
</script>
<!-- then import your module that uses src/lib/supabase.js -->
```

For production, prefer calling server-side endpoints (this repo exposes `/api/:table` generic CRUD routes) so the service role key remains on the server.

Running both servers (dev)
-------------------------
This project contains a Vite front-end and a small Express server. To run both locally:

1. Install deps

```powershell
npm install
```

2. Start the Express server (reads `.env`)

```powershell
npm start
```

3. Start the front-end dev server (Vite)

```powershell
npm run dev
```

Open your browser to the Vite URL (usually http://localhost:5173) to use the admin UI with ES module imports working correctly.
## Migrasi Uploads ke Supabase Storage

Jika sebelumnya file disimpan di folder lokal `uploads/`, sekarang upload dari CMS langsung masuk ke Supabase Storage. Untuk memindahkan file lama ke Storage:

1. Pastikan `.env` berisi kredensial:
   - `SUPABASE_URL=...`
   - `SUPABASE_KEY=...` (service role)
   - `SUPABASE_BUCKET=educms-storage` (atau nama bucket lain)
2. Jalankan perintah migrasi:
   - `node scripts/migrate_uploads_to_supabase.js`
3. Setelah selesai, cek file `migration-result.json` untuk daftar file yang terunggah dan URL publiknya.

### Perilaku `/uploads/*`

- Server kini mem-proxy permintaan ke Supabase Storage terlebih dahulu. Jika file ada di Storage dan bucket publik, akan di-redirect ke public URL. Jika bucket privat, server membuat signed URL (masa berlaku 5 menit) dan me-redirect ke sana.
- Jika file tidak ditemukan di Storage, server fallback ke file lokal di `uploads/` (supaya tautan lama tetap berfungsi).

### Upload terbaru

- Endpoint `POST /upload/:folder` menyimpan file langsung ke bucket yang ditentukan (`bucket` di form-data, default dari `SUPABASE_BUCKET`).
- Respons berisi `url` (public URL bila bucket publik) dan `fileName` (path objek). Untuk bucket privat, gunakan signed URL saat menayangkan.
