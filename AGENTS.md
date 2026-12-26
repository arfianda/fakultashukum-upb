<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Aturan Scope Dashboard & Autentikasi (FH UPB)

- **Nama Brand Dashboard**: Gunakan **Dashboard** (`FH UPB`) di sidebar dan UI terautentikasi — **jangan** gunakan nama *Lintas Hukum*.
- **Scope Pengguna Dashboard**: Disiplinkan peran pengguna dashboard pada 5 peran utama berikut:
  1. **SuperAdmin** (`SUPER_ADMIN`) — `superadmin@pelitabangsa.ac.id`
  2. **Admin** (`ADMIN`) — `admin@pelitabangsa.ac.id`
  3. **Pimpinan (Dekan, Kaprodi)** (`DEKAN` / `WADEK`) — `dekan@pelitabangsa.ac.id`
  4. **Dosen** (`DOSEN`) — `dosen@pelitabangsa.ac.id`
  5. **Mahasiswa** (`MAHASISWA`) — `mahasiswa@pelitabangsa.ac.id`
- **Jadwal Lab Peradilan Semu**: Widget dan pencarian jadwal di dashboard harus menggunakan **Jadwal Lab Peradilan Semu** (bukan *Jadwal & Kuliah Tamu*). Peran **Mahasiswa** dan **Dosen** hanya melihat jadwal (read-only, tanpa tombol tambah/kelola).
- **Uji Coba Login (`/login`)**: Pintasan peran sementara di `/login` hanya untuk 5 peran di atas dengan sandi sementara `FhUpb@2026`.
