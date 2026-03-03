# EngTask Backend — Walkthrough

## What Was Built

Complete backend for EngTask using **Prisma v6** (MySQL), **NextAuth v5** (Credentials), and **Next.js API Routes** with role-based access control.

## Database Schema

5 models in [schema.prisma](file:///c:/Users/ahmad/Desktop/New%20folder/tasklist/prisma/schema.prisma):
- **User** — id, name, email, password (bcrypt), role, phone
- **Task** — full task data + `deleteRequested`/`deleteApproved` for deletion workflow
- **Checklist** — task checklist items
- **TaskLog** — completion notes/photos
- **Notification** — typed notifications with read state

## API Routes

| Route | Methods | Access |
|-------|---------|--------|
| `/api/auth/[...nextauth]` | GET, POST | Public |
| `/api/users` | GET, POST | Admin/Supervisor |
| `/api/tasks` | GET, POST | Auth (filtered by role) |
| `/api/tasks/[id]` | GET, PATCH, DELETE | Auth |
| `/api/tasks/[id]/approve-delete` | POST | Supervisor/Admin |
| `/api/tasks/[id]/complete` | POST | Auth |
| `/api/tasks/[id]/checklist` | PATCH | Auth |
| `/api/notifications` | GET, PATCH | Auth |
| `/api/stats` | GET | Auth |

## Key Features

- **Deletion workflow**: Technician requests → supervisors notified → supervisor approves/deletes
- **Role-based access**: Technician sees own tasks; supervisor/admin sees all
- **Auto-notifications**: Created on new task, status change, delete request, completion
- **No dummy data**: Only 1 admin seeded (`admin@engtask.com` / `admin123`)

## Verification

- ✅ `npx prisma generate` — Prisma client generated
- ✅ `npm run build` — **exit code 0**, all pages compiled

---

## 🔧 Langkah Instalasi & Migrasi

### 1. Pastikan MySQL sudah terinstall dan jalan

### 2. Buat database
```sql
CREATE DATABASE engtask;
```

### 3. Copy [.env.example](file:///c:/Users/ahmad/Desktop/New%20folder/tasklist/.env.example) ke `.env` dan sesuaikan
```bash
copy .env.example .env
```
Edit `.env`:
```
DATABASE_URL="mysql://root:PASSWORD_ANDA@localhost:3306/engtask"
NEXTAUTH_SECRET="buat-random-string-panjang"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Push schema ke database
```bash
npx prisma db push
```

### 5. Seed admin user
```bash
npx prisma db seed
```

### 6. Jalankan aplikasi
```bash
npm run dev
```

### 7. Login
- Buka `http://localhost:3000`
- Email: `admin@engtask.com`
- Password: `admin123`
- Kemudian buat user supervisor/teknisi dari **Panel Supervisor** → **Tambah User**
