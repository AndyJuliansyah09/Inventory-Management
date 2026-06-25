# Database Documentation — InvenTrack

## Schema Overview

InvenTrack uses a normalized PostgreSQL schema hosted on Supabase, with Row Level Security (RLS) enabled on all tables.

---

## Tables

### `profiles`
Extends Supabase Auth users. Auto-created via trigger on signup.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | FK → auth.users |
| `full_name` | TEXT | Required |
| `email` | TEXT | Unique |
| `role` | ENUM(owner, staff) | Default: staff |
| `avatar_url` | TEXT | Optional |
| `is_active` | BOOLEAN | Default: true |

---

### `categories`
Product categories with color coding.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | PK |
| `name` | TEXT | Unique |
| `slug` | TEXT | Unique, URL-safe |
| `color` | TEXT | Hex color for UI |
| `is_active` | BOOLEAN | Soft delete |

---

### `suppliers`
Vendor/supplier master data.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | PK |
| `name` | TEXT | Required |
| `contact_name` | TEXT | Optional |
| `email` | TEXT | Optional |
| `phone` | TEXT | Optional |
| `address` | TEXT | Optional |
| `city` | TEXT | Optional |

---

### `products`
Product catalog with stock tracking.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | PK |
| `sku` | TEXT | Unique, auto-generated |
| `name` | TEXT | Required |
| `category_id` | UUID | FK → categories |
| `supplier_id` | UUID | FK → suppliers |
| `purchase_price` | NUMERIC(12,2) | Buy price |
| `selling_price` | NUMERIC(12,2) | Sell price |
| `current_stock` | INTEGER | CHECK >= 0 |
| `minimum_stock` | INTEGER | Alert threshold |

---

### `stock_transactions`
All stock movements (IN and OUT). Read-only after insert.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | PK |
| `type` | ENUM(incoming, outgoing) | |
| `product_id` | UUID | FK → products |
| `quantity` | INTEGER | CHECK > 0 |
| `price_per_unit` | NUMERIC(12,2) | |
| `total_price` | NUMERIC(14,2) | GENERATED (qty * price) |
| `stock_before` | INTEGER | Snapshot |
| `stock_after` | INTEGER | Snapshot |
| `performed_by` | UUID | FK → profiles |

---

### `activity_logs`
Immutable audit trail. Insert-only.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | FK → profiles |
| `action` | TEXT | create/update/delete/login |
| `entity_type` | TEXT | product/supplier/etc |
| `old_values` | JSONB | Before state |
| `new_values` | JSONB | After state |

---

## Views

### `products_with_status`
Joins products + categories + suppliers + computed stock_status.

```sql
stock_status = CASE
  WHEN current_stock = 0 THEN 'out_of_stock'
  WHEN current_stock <= minimum_stock THEN 'low_stock'
  ELSE 'in_stock'
END
```

---

## Key Functions

### `process_stock_transaction()`
Atomic stock update using row-level lock (`FOR UPDATE`).
- Validates sufficient stock for outgoing transactions
- Updates `products.current_stock`
- Inserts `stock_transactions` record
- All in a single database transaction

---

## Indexes
- `idx_products_sku` — Barcode lookups
- `idx_transactions_date DESC` — Report date filtering
- `idx_*_name_trgm` — Full-text search via pg_trgm
- `idx_categories_slug` — URL routing
