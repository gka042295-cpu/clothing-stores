-- ============================================================================
-- STYLEE FASHION E-COMMERCE — SUPABASE POSTGRESQL SCHEMA & SEED
-- Run this entire script inside: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  collection TEXT NOT NULL DEFAULT 'Premium',
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10, 2) NOT NULL CHECK (original_price >= 0),
  discount INTEGER NOT NULL DEFAULT 0,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  sizes JSONB NOT NULL DEFAULT '["XS","S","M","L","XL"]'::jsonb,
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.8,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  reviews JSONB NOT NULL DEFAULT '[]'::jsonb,
  stock INTEGER NOT NULL DEFAULT 15 CHECK (stock >= 0),
  featured BOOLEAN NOT NULL DEFAULT false,
  new_arrival BOOLEAN NOT NULL DEFAULT false,
  best_seller BOOLEAN NOT NULL DEFAULT false,
  on_sale BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ORDERS TABLE (Checkout Form + Admin Order Management)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY, -- e.g. 'STY-2026-8412'
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  coupon_code TEXT,
  coupon_discount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Processing'
    CHECK (status IN ('Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
  estimated_delivery TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCT REVIEWS TABLE (Quick View Write a Review Form)
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. NEWSLETTER SUBSCRIBERS TABLE (Homepage Newsletter Form)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  promo_code TEXT NOT NULL DEFAULT 'STYLEE30',
  source TEXT NOT NULL DEFAULT 'homepage_footer',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CUSTOMER PROFILES TABLE (Navbar Account Preferences Form)
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  tier TEXT NOT NULL DEFAULT 'Stylee Privé Member',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. COUPONS TABLE (Cart & Checkout Promo Validation)
CREATE TABLE IF NOT EXISTS public.coupons (
  code TEXT PRIMARY KEY,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed', 'freeship')),
  discount_value NUMERIC(10, 2) NOT NULL DEFAULT 0,
  min_subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ADMIN USERS TABLE (Admin Portal Email & Password Login)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Stylee Admin',
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES FOR FAST FILTERING & ADMIN QUERIES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.product_reviews(product_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Note: For this showcase/admin setup using the anon key, public read/write
-- policies are enabled so all frontend forms and the Admin Panel work directly.
-- In production, restrict admin UPDATE/DELETE policies to authenticated admin roles.
-- ============================================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on products" ON public.products;
CREATE POLICY "Allow all on products" ON public.products
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on orders" ON public.orders;
CREATE POLICY "Allow all on orders" ON public.orders
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on product_reviews" ON public.product_reviews;
CREATE POLICY "Allow all on product_reviews" ON public.product_reviews
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Allow all on newsletter_subscribers" ON public.newsletter_subscribers
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on customer_profiles" ON public.customer_profiles;
CREATE POLICY "Allow all on customer_profiles" ON public.customer_profiles
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow read coupons" ON public.coupons;
CREATE POLICY "Allow read coupons" ON public.coupons
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on admin_users" ON public.admin_users;
CREATE POLICY "Allow all on admin_users" ON public.admin_users
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- SEED COUPONS & SAMPLE DATA
-- (You can also seed all 28 products in 1 click from the Admin Panel!)
-- ============================================================================
INSERT INTO public.coupons (code, discount_type, discount_value, min_subtotal, label, active)
VALUES
  ('STYLEE30', 'percent', 30, 80, 'FLAT 30% OFF First Order', true),
  ('STYLEE20', 'percent', 20, 0, '20% OFF Seasonal Edit', true),
  ('WELCOME15', 'fixed', 15, 60, '$15 OFF Orders Over $60', true),
  ('FREESHIP', 'freeship', 0, 0, 'Complimentary Express Shipping', true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.orders (
  id, customer_name, customer_email, customer_phone,
  shipping_address, city, state, postal_code,
  payment_method, items, subtotal, coupon_code, coupon_discount,
  shipping_fee, total_amount, status, estimated_delivery
)
VALUES (
  'STY-2026-8412',
  'Aanya Sharma',
  'aanya.sharma@stylee.atelier',
  '+1 (555) 234-8910',
  '420 Mercer Street, Apt 6B',
  'New York',
  'NY',
  '10013',
  'Demo Instant Checkout',
  '[{"id":"sty-w-03","name":"Mercer Double-Breasted Silk Blazer","price":168,"originalPrice":220,"size":"M","color":"Burgundy","quantity":1,"image":"/images/hero-editorial.jpg"}]'::jsonb,
  168,
  NULL,
  0,
  0,
  168,
  'Delivered',
  'Delivered Nov 22, 2026'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.customer_profiles (full_name, email, tier)
VALUES ('Aanya Sharma', 'aanya.sharma@stylee.atelier', 'Stylee Privé Member')
ON CONFLICT (email) DO NOTHING;

-- Seed default Admin Portal account (Email: admin@stylee.atelier | Password: Stylee@2026)
INSERT INTO public.admin_users (email, password_hash, full_name, role)
VALUES (
  'admin@stylee.atelier',
  'e1c12f715cf4a373694b75434d7ab0fc1a69ae0d99cb13bd8af7470d718667bf',
  'Stylee Store Administrator',
  'super_admin'
)
ON CONFLICT (email) DO NOTHING;
