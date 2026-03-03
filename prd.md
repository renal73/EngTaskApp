# 📄 PRODUCT REQUIREMENTS DOCUMENT (PRD)

## ⚡ Electric Technician Productivity Task System

**Product Name:** EngTask (Working Title)
**Platform:** Web App (Next.js Fullstack)
**Target Users:** Teknisi listrik, supervisor maintenance, admin operasional
**Version:** v1.0 (MVP)

---

# 1. 🎯 Product Overview

VoltTask adalah aplikasi **task management & reminder system** yang dirancang khusus untuk meningkatkan produktivitas teknisi listrik dalam menangani pekerjaan maintenance, repair, dan inspection.

Berbeda dengan task manager umum, sistem ini fokus pada:

* Deadline awareness
* Preventive maintenance tracking
* Overdue monitoring
* Reminder otomatis berbasis waktu kritis (5 hari sebelum deadline)
* Workflow pekerjaan teknisi lapangan

---

# 2. 🚨 Problem Statement

Saat ini teknisi listrik sering mengalami:

* ❌ Lupa deadline pekerjaan maintenance
* ❌ Tidak ada prioritas kerja yang jelas
* ❌ Job overdue tanpa notifikasi
* ❌ Tracking pekerjaan masih manual (WhatsApp / Excel)
* ❌ Supervisor sulit memonitor progress teknisi
* ❌ Preventive maintenance terlambat → menyebabkan breakdown mesin

---

# 3. 🎯 Goals & Objectives

### Business Goals

* Mengurangi task overdue ≥ 40%
* Meningkatkan completion rate pekerjaan
* Memberikan visibility pekerjaan real-time

### User Goals

* Teknisi tahu pekerjaan mana yang urgent
* Mendapat reminder otomatis
* Melihat pekerjaan harian secara jelas

---

# 4. 👥 User Persona

## 👷 Teknisi Listrik

* Fokus pada eksekusi pekerjaan
* Membutuhkan reminder sederhana
* Mengakses via HP di lapangan

## 🧑‍🔧 Supervisor

* Assign task
* Monitor progress
* Melihat overdue pekerjaan

## 🧑‍💼 Admin

* Manage user & kategori pekerjaan

---

# 5. 🧩 Core Features (MVP)

---

## ✅ 5.1 Task Management

**Create Task**

* Judul pekerjaan
* Deskripsi
* Lokasi mesin / area
* Kategori pekerjaan:

  * Preventive Maintenance
  * Corrective Maintenance
  * Inspection
  * Emergency Repair
* Assigned technician
* Start date
* Deadline date
* Priority level

---

## ⏰ 5.2 Smart Deadline Reminder (CORE FEATURE)

Sistem otomatis mengklasifikasikan:

| Status     | Kondisi           |
| ---------- | ----------------- |
| 🟢 Normal  | Deadline > 5 hari |
| 🟡 Warning | Deadline ≤ 5 hari |
| 🔴 Overdue | Lewat deadline    |

### Automation Rules

* Reminder muncul otomatis saat:

  * H-5 deadline
  * H-3 deadline
  * H-1 deadline
* Task overdue masuk dashboard khusus

---

## 📊 5.3 Technician Dashboard

Menampilkan:

* Today's Tasks
* Upcoming Deadlines
* Overdue Tasks
* Task Progress (% completion)
* Quick Action Button

---

## 🔔 5.4 Notification System

Jenis notifikasi:

* Deadline mendekat (5 hari)
* Task baru di-assign
* Task overdue
* Status berubah

Channel:

* In-app notification
* WhatsApp redirect API (click to notify)

---

## 📅 5.5 Task Timeline View

Visual timeline pekerjaan:

```
[Inspection] ---- [Maintenance] ---- [Deadline]
```

Tujuan:

* Memudahkan teknisi melihat workload

---

## 📷 5.6 Work Completion Proof (Improvement Feature)

Teknisi dapat upload:

* Foto pekerjaan selesai
* Catatan teknis
* Checklist hasil kerja

👉 Sangat realistis untuk dunia maintenance.

---

## 📈 5.7 Supervisor Monitoring Panel

Supervisor dapat:

* Melihat semua task
* Filter overdue
* Filter technician performance
* Completion statistics

---

# 6. 🧠 Smart Productivity Improvements (Added)

### ⭐ Auto Priority Engine

Jika:

* Deadline < 3 hari → auto priority HIGH

---

### ⭐ Daily Focus Mode

Dashboard hanya menampilkan:

* 3 task paling urgent

(Mengurangi overwhelm teknisi)

---

### ⭐ Preventive Maintenance Recurring

Task bisa otomatis dibuat ulang:

* Mingguan
* Bulanan
* Tahunan

---

### ⭐ Overdue Escalation

Jika overdue > 2 hari:

* Supervisor mendapat alert

---

# 7. 🏗️ System Architecture

## Stack (Next.js Fullstack)

### Frontend

* Next.js 14 (App Router)
* Tailwind CSS
* shadcn/ui
* React Server Components
* Framer Motion (animation)

### Backend (Built-in Next.js)

* Next.js Server Actions
* API Routes

### Database

* PostgreSQL

### ORM

* Prisma ORM

### Authentication

* NextAuth.js

### Notification

* Cron Job Scheduler
* WhatsApp Redirect API

### Deployment

* Vercel

---

# 8. 🧱 High Level Architecture

```
Client (Browser)
      ↓
Next.js Frontend
      ↓
Server Actions / API Routes
      ↓
Business Logic Layer
      ↓
Prisma ORM
      ↓
PostgreSQL
```

---

# 9. 🗄️ Database Design (Simplified)

## Users

* id
* name
* role (technician/supervisor/admin)

## Tasks

* id
* title
* description
* category
* priority
* status
* deadline
* assigned_user_id

## TaskLogs

* task_id
* note
* photo_url
* completed_at

## Notifications

* user_id
* type
* message
* read_status

---

# 10. 🎨 UX Principles

Design harus:

* Simple (teknisi bukan admin kantor)
* Large buttons
* Mobile-first
* Color-coded urgency
* Minimal typing

Color Logic:

* Green → Normal
* Yellow → Warning
* Red → Overdue

---

# 11. 📱 Key Screens

1. Login
2. Dashboard Teknisi
3. Task List
4. Task Detail
5. Create Task
6. Supervisor Panel
7. Notification Center

---

# 12. ⚙️ Automation Flow

```
CRON JOB (Daily 08:00)

FOR EACH TASK:
 IF deadline <= 5 days → Warning
 IF deadline passed → Overdue
 SEND notification
```

---

# 13. 🔐 Security

* Role Based Access Control (RBAC)
* Secure API routes
* Session authentication
* File upload validation

---

# 14. 📊 Success Metrics

* Task completion rate
* Overdue reduction
* Daily active technicians
* Average completion time

---

# 15. 🚀 Future Roadmap (Post-MVP)

* Mobile App (React Native)
* Offline Mode (PWA)
* QR Scan Machine → Auto task
* IoT integration (machine alert)
* AI workload prediction

---

# 16. ⏱️ Estimated Development Timeline

| Phase     | Duration |
| --------- | -------- |
| Planning  | 3 hari   |
| UI Design | 5 hari   |
| Backend   | 10 hari  |
| Frontend  | 10 hari  |
| Testing   | 5 hari   |

**Total:** ± 1 bulan (solo dev)

---

# ✅ FINAL IMPROVEMENT SUMMARY

Yang saya tambahkan dari ide awal kamu:

✅ Smart deadline engine
✅ Escalation system
✅ Preventive recurring task
✅ Field technician workflow
✅ Proof of work upload
✅ Supervisor analytics
✅ Focus mode productivity
✅ Industrial-ready structure

