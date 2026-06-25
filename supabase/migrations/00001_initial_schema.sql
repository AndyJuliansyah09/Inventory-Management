-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create enums
CREATE TYPE user_role AS ENUM ('owner', 'staff');
CREATE TYPE transaction_type AS ENUM ('incoming', 'outgoing');

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name    TEXT NOT NULL,
  email        TEXT NOT NULL UNIQUE,
  role         user_role NOT NULL DEFAULT 'staff',
  avatar_url   TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Unknown'),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'staff')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  color       TEXT DEFAULT '#6366f1',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_name_trgm ON categories USING GIN (name gin_trgm_ops);

-- ============================================
-- SUPPLIERS TABLE
-- ============================================
CREATE TABLE suppliers (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  contact_name TEXT,
  email        TEXT,
  phone        TEXT,
  address      TEXT,
  city         TEXT,
  notes        TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_by   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_suppliers_name_trgm ON suppliers USING GIN (name gin_trgm_ops);

-- ============================================
-- PRODUCTS TABLE
-- ============================================
CREATE TABLE products (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku             TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  description     TEXT,
  category_id     UUID REFERENCES categories(id) ON DELETE SET NULL,
  supplier_id     UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  unit            TEXT NOT NULL DEFAULT 'pcs',
  purchase_price  NUMERIC(12,2) NOT NULL DEFAULT 0,
  selling_price   NUMERIC(12,2) NOT NULL DEFAULT 0,
  current_stock   INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  minimum_stock   INTEGER NOT NULL DEFAULT 5,
  maximum_stock   INTEGER,
  image_url       TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_by      UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_stock ON products(current_stock);
CREATE INDEX idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);

-- Products with status view
CREATE VIEW products_with_status AS
SELECT
  p.*,
  c.name  AS category_name,
  c.color AS category_color,
  s.name  AS supplier_name,
  CASE
    WHEN p.current_stock = 0               THEN 'out_of_stock'
    WHEN p.current_stock <= p.minimum_stock THEN 'low_stock'
    ELSE 'in_stock'
  END AS stock_status
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN suppliers  s ON p.supplier_id  = s.id;

-- ============================================
-- STOCK TRANSACTIONS TABLE
-- ============================================
CREATE TABLE stock_transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type            transaction_type NOT NULL,
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  price_per_unit  NUMERIC(12,2),
  total_price     NUMERIC(14,2) GENERATED ALWAYS AS (quantity * price_per_unit) STORED,
  stock_before    INTEGER NOT NULL,
  stock_after     INTEGER NOT NULL,
  reference_no    TEXT,
  notes           TEXT,
  supplier_id     UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  performed_by    UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_product    ON stock_transactions(product_id);
CREATE INDEX idx_transactions_type       ON stock_transactions(type);
CREATE INDEX idx_transactions_date       ON stock_transactions(transaction_date DESC);
CREATE INDEX idx_transactions_performer  ON stock_transactions(performed_by);

-- Atomic stock update function
CREATE OR REPLACE FUNCTION process_stock_transaction(
  p_type          transaction_type,
  p_product_id    UUID,
  p_quantity      INTEGER,
  p_price         NUMERIC,
  p_reference_no  TEXT,
  p_notes         TEXT,
  p_supplier_id   UUID,
  p_performed_by  UUID
) RETURNS stock_transactions LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_current_stock  INTEGER;
  v_stock_after    INTEGER;
  v_result         stock_transactions;
BEGIN
  SELECT current_stock INTO v_current_stock
  FROM products WHERE id = p_product_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF p_type = 'outgoing' AND v_current_stock < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock: available %, requested %',
      v_current_stock, p_quantity;
  END IF;

  v_stock_after := CASE
    WHEN p_type = 'incoming' THEN v_current_stock + p_quantity
    ELSE v_current_stock - p_quantity
  END;

  UPDATE products
  SET current_stock = v_stock_after, updated_at = NOW()
  WHERE id = p_product_id;

  INSERT INTO stock_transactions (
    type, product_id, quantity, price_per_unit,
    stock_before, stock_after, reference_no, notes,
    supplier_id, performed_by
  ) VALUES (
    p_type, p_product_id, p_quantity, p_price,
    v_current_stock, v_stock_after, p_reference_no, p_notes,
    p_supplier_id, p_performed_by
  ) RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

-- ============================================
-- ACTIVITY LOGS TABLE
-- ============================================
CREATE TABLE activity_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action       TEXT NOT NULL,
  entity_type  TEXT NOT NULL,
  entity_id    UUID,
  entity_name  TEXT,
  old_values   JSONB,
  new_values   JSONB,
  ip_address   INET,
  user_agent   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_user       ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity     ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_action     ON activity_logs(action);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories         ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE products           ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs      ENABLE ROW LEVEL SECURITY;

-- Helper function
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid() OR get_user_role() = 'owner');

CREATE POLICY "Owner can manage all profiles"
  ON profiles FOR ALL
  USING (get_user_role() = 'owner')
  WITH CHECK (get_user_role() = 'owner');

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Categories policies
CREATE POLICY "Authenticated can read categories"
  ON categories FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can manage categories"
  ON categories FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Suppliers policies
CREATE POLICY "Authenticated can read suppliers"
  ON suppliers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can manage suppliers"
  ON suppliers FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Products policies
CREATE POLICY "Authenticated can read products"
  ON products FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can manage products"
  ON products FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- Stock transactions policies
CREATE POLICY "Authenticated can read transactions"
  ON stock_transactions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can insert transactions"
  ON stock_transactions FOR INSERT TO authenticated
  WITH CHECK (performed_by = auth.uid());

-- Activity logs policies
CREATE POLICY "Owner can read all logs"
  ON activity_logs FOR SELECT
  USING (get_user_role() = 'owner');

CREATE POLICY "Staff can read own logs"
  ON activity_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "System can insert logs"
  ON activity_logs FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at
  BEFORE UPDATE ON suppliers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
