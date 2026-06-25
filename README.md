# InvenTrack — Sistem Manajemen Inventaris

<div align="center">

![InvenTrack Banner](https://via.placeholder.com/900x200/6366f1/ffffff?text=InvenTrack+%E2%80%94+Inventory+Management+System)

**Platform manajemen inventaris modern berbasis SaaS dengan analitik bisnis, pelaporan terintegrasi, dan manajemen stok real-time.**

[![Next.js](https://img.shields.io/badge/Next.js-16.2.9-black?logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)](https://supabase.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-sky?logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

[🌐 Live Demo](#) · [📁 Source Code](https://github.com/AndyJuliansyah09) · [👤 Developer](/developer)

</div>

---

## 📋 Deskripsi Proyek

InvenTrack adalah aplikasi web full-stack yang dibangun sebagai **proyek portofolio** untuk mendemonstrasikan kemampuan pengembangan modern. Sistem ini mengelola seluruh siklus inventaris — dari penerimaan barang, pelacakan stok, analitik penjualan, hingga laporan manajemen yang dapat diekspor.

### ✨ Fitur Utama

| Modul | Fitur |
|---|---|
| **Dashboard BI** | 8 KPI cards, 5 chart interaktif (Area, Line, Bar, Pie), filter tanggal dinamis |
| **Manajemen Produk** | CRUD lengkap, barcode generation (SVG/PNG), scan USB, filter & paginasi |
| **Transaksi Stok** | Stok masuk/keluar, atomic transactions via PostgreSQL RPC |
| **Laporan** | 6 jenis laporan, export Excel & PDF, filter rentang tanggal |
| **Pemasok** | CRUD pemasok, tracking performa dan histori spend |
| **Analitik** | Top selling, most/least active products, low stock analysis |
| **Notifikasi** | Alert stok rendah real-time di notification center |
| **Activity Log** | Audit trail lengkap semua perubahan data |
| **Multi-bahasa** | Bahasa Indonesia & English |
| **Dark Mode** | Light/dark theme dengan persistensi |

---

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** (App Router + React Server Components)
- **React 19** with TypeScript 5
- **Tailwind CSS v4** for styling
- **Shadcn UI + Radix UI** primitives
- **Recharts** for data visualization
- **React Hook Form + Zod** for form validation

### Backend & Database
- **Supabase** (PostgreSQL + Authentication)
- **Row Level Security (RLS)** on all tables
- **PostgreSQL Functions** for atomic stock transactions
- **React Server Actions** for data mutations

### Libraries & Tools
- **jsBarcode** — Barcode generation
- **jsPDF + jspdf-autotable** — PDF export
- **XLSX** — Excel export
- **date-fns** — Date manipulation
- **next-themes** — Dark/light mode
- **Sonner** — Toast notifications

---

## 🚀 Instalasi & Setup

### Prerequisites
- Node.js 18+
- npm / yarn
- Akun Supabase (gratis)

### 1. Clone Repository

```bash
git clone https://github.com/AndyJuliansyah09/inventory-management.git
cd inventory-management
npm install
```

### 2. Konfigurasi Environment

Salin file contoh dan isi dengan kredensial Supabase Anda:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Setup Database

Di Supabase SQL Editor, jalankan secara berurutan:

```sql
-- 1. Schema utama
-- Salin dan jalankan isi file: supabase/migrations/00001_initial_schema.sql

-- 2. Fix trigger dan policies
-- Salin dan jalankan isi file: supabase/migrations/00002_fix_trigger_and_policies.sql
```

### 4. Buat Akun Demo (Opsional)

Buat dua user di Supabase Auth → Authentication → Users:

| Email | Password | Role |
|---|---|---|
| `demo.owner@inventrack.app` | `demo1234` | owner |
| `demo.staff@inventrack.app` | `demo1234` | staff |

> **Catatan:** User pertama yang signup secara otomatis mendapat role `owner` via trigger.

### 5. Seed Data (Opsional)

```sql
-- Jalankan di Supabase SQL Editor setelah membuat user pertama:
-- Salin dan jalankan isi file: supabase/seed.sql
```

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 📂 Struktur Folder

```
src/
├── app/
│   ├── (auth)/          # Login page
│   ├── (dashboard)/     # Seluruh halaman aplikasi (protected)
│   │   ├── dashboard/   # BI Dashboard
│   │   ├── products/    # Manajemen produk
│   │   ├── stock/       # Transaksi stok
│   │   ├── reports/     # 6 laporan bisnis
│   │   ├── suppliers/   # Manajemen pemasok
│   │   ├── categories/  # Manajemen kategori
│   │   ├── users/       # Manajemen pengguna (owner only)
│   │   └── activity-log/ # Audit trail (owner only)
│   └── (public)/        # Landing, About, Portfolio, Developer
├── components/
│   ├── layout/          # AppShell, Sidebar, Topbar, PublicNavbar
│   ├── common/          # EmptyState, LoadingSpinner, PageHeader
│   └── ui/              # Shadcn UI components
├── context/             # AuthContext, SidebarContext, LocaleContext
├── lib/
│   ├── actions/         # React Server Actions (10 files)
│   ├── i18n/            # Translations (ID/EN)
│   ├── supabase/        # Client & server Supabase instances
│   ├── utils/           # format, cn, export, constants
│   └── validations/     # Zod schemas
├── middleware.ts         # Route protection & auth guards
└── types/               # TypeScript database types
```

---

## 🔒 Keamanan

- **Row Level Security (RLS)** diaktifkan di seluruh tabel Supabase
- **Middleware** melindungi semua route dashboard dari akses tidak terautentikasi
- **Zod validation** di semua Server Actions sebelum database query
- **Role-based access**: Owner mendapat akses ke `/users` dan `/activity-log`; Staff hanya modul operasional
- **Atomic transactions**: Stock deduction menggunakan PostgreSQL row-level lock

---

## 📊 Database Schema

Tabel utama:
- `profiles` — Data pengguna (extend Supabase Auth)
- `categories` — Kategori produk
- `suppliers` — Pemasok
- `products` — Katalog produk dengan stok
- `stock_transactions` — Semua transaksi stok (IN/OUT)
- `activity_logs` — Audit trail semua aksi

View:
- `products_with_status` — Join products + categories + suppliers + computed stock status

---

## 🚢 Deployment ke Vercel

```bash
# Build untuk production
npm run build

# Deploy ke Vercel
vercel deploy
```

Di Vercel dashboard, tambahkan Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Lihat panduan lengkap di [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## 📄 Lisensi

MIT License — Bebas digunakan untuk portofolio dan pembelajaran.

---

## 👤 Developer

**Andy Juliansyah**

- GitHub: [@ItzAndyka](https://github.com/ItzAndyka) / [@AndyJuliansyah09](https://github.com/AndyJuliansyah09)
- Portfolio: [InvenTrack](/developer)

---

<div align="center">
  Dibangun dengan ❤️ menggunakan Next.js 16 + Supabase
</div>
