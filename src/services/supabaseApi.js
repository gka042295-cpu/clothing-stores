const REST_URL = (
  import.meta.env.VITE_SUPABASE_REST_URL ||
  'https://jrykcuvaigskvbwusoin.supabase.co/rest/v1'
).replace(/\/+$/, '');

const ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpyeWtjdXZhaWdza3Zid3Vzb2luIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NTMzMDcsImV4cCI6MjExMjAyOTMwN30.gshT_IRoSH7VMbUWZnIouQfxzuuuLKT4LbnL8riWJkk';

function buildHeaders(extra = {}) {
  return {
    apikey: ANON_KEY,
    Authorization: `Bearer ${ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${REST_URL}${path}`, {
    ...options,
    headers: buildHeaders(options.headers || {}),
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.hint || data.details)) ||
      `Supabase HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = data?.code;
    throw err;
  }

  return data;
}

// ---------- Mappers (DB snake_case <-> UI camelCase) ----------

export function mapProductFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    collection: row.collection || 'Premium',
    description: row.description,
    price: Number(row.price),
    originalPrice: Number(row.original_price ?? row.price),
    discount: Number(row.discount ?? 0),
    images: Array.isArray(row.images) ? row.images : [],
    sizes: Array.isArray(row.sizes) ? row.sizes : ['S', 'M', 'L'],
    colors: Array.isArray(row.colors) ? row.colors : [],
    rating: Number(row.rating ?? 4.8),
    reviewsCount: Number(row.reviews_count ?? 0),
    reviews: Array.isArray(row.reviews) ? row.reviews : [],
    stock: Number(row.stock ?? 0),
    featured: Boolean(row.featured),
    newArrival: Boolean(row.new_arrival),
    bestSeller: Boolean(row.best_seller),
    onSale: Boolean(row.on_sale),
  };
}

export function mapProductToDb(p) {
  const price = Number(p.price) || 0;
  const originalPrice = Number(p.originalPrice) || price;
  const discount =
    p.discount !== undefined
      ? Number(p.discount)
      : originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return {
    id: p.id,
    name: p.name,
    category: p.category,
    collection: p.collection || 'Premium',
    description: p.description,
    price,
    original_price: originalPrice,
    discount,
    images: p.images || [],
    sizes: p.sizes || ['S', 'M', 'L'],
    colors: p.colors || [{ name: 'Burgundy', hex: '#800020' }],
    rating: Number(p.rating ?? 4.8),
    reviews_count: Number(p.reviewsCount ?? 0),
    reviews: p.reviews || [],
    stock: Number(p.stock ?? 15),
    featured: Boolean(p.featured),
    new_arrival: Boolean(p.newArrival),
    best_seller: Boolean(p.bestSeller),
    on_sale: Boolean(p.onSale ?? discount > 0),
  };
}

export function mapOrderFromDb(row) {
  return {
    id: row.id,
    date: row.created_at || new Date().toISOString(),
    status: row.status || 'Processing',
    paymentMethod: row.payment_method,
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone,
      address: row.shipping_address,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
    },
    items: Array.isArray(row.items) ? row.items : [],
    totals: {
      subtotal: Number(row.subtotal ?? 0),
      couponCode: row.coupon_code || null,
      couponDiscount: Number(row.coupon_discount ?? 0),
      shipping: Number(row.shipping_fee ?? 0),
      total: Number(row.total_amount ?? 0),
    },
    estimatedDelivery: row.estimated_delivery || 'Estimated 3–5 business days',
  };
}

// ---------- Health Check ----------

export async function checkBackendHealth() {
  try {
    await request('/orders?select=id&limit=1');
    return { connected: true, tablesReady: true, message: 'Connected to Supabase' };
  } catch (err) {
    if (err.status === 404 || err.code === '42P01' || String(err.message).includes('schema cache')) {
      return {
        connected: true,
        tablesReady: false,
        message: 'Supabase reachable — run supabase/schema.sql in SQL Editor to create tables.',
      };
    }
    return {
      connected: false,
      tablesReady: false,
      message: err.message || 'Unable to reach Supabase REST API.',
    };
  }
}

// ---------- Products API ----------

export async function fetchProductsFromDb() {
  const rows = await request('/products?select=*&order=created_at.asc');
  return Array.isArray(rows) ? rows.map(mapProductFromDb) : [];
}

export async function upsertProductsBatch(productsList) {
  const payload = productsList.map(mapProductToDb);
  const rows = await request('/products?on_conflict=id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify(payload),
  });
  return Array.isArray(rows) ? rows.map(mapProductFromDb) : [];
}

export async function createProductInDb(product) {
  const rows = await request('/products', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(mapProductToDb(product)),
  });
  return mapProductFromDb(rows[0]);
}

export async function updateProductInDb(id, patch) {
  const dbPatch = {};
  if (patch.name !== undefined) dbPatch.name = patch.name;
  if (patch.category !== undefined) dbPatch.category = patch.category;
  if (patch.collection !== undefined) dbPatch.collection = patch.collection;
  if (patch.price !== undefined) dbPatch.price = Number(patch.price);
  if (patch.originalPrice !== undefined) dbPatch.original_price = Number(patch.originalPrice);
  if (patch.discount !== undefined) dbPatch.discount = Number(patch.discount);
  if (patch.stock !== undefined) dbPatch.stock = Number(patch.stock);
  if (patch.featured !== undefined) dbPatch.featured = Boolean(patch.featured);
  if (patch.onSale !== undefined) dbPatch.on_sale = Boolean(patch.onSale);

  const rows = await request(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(dbPatch),
  });
  return rows?.[0] ? mapProductFromDb(rows[0]) : null;
}

export async function deleteProductInDb(id) {
  await request(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ---------- Orders API ----------

export async function fetchOrdersFromDb() {
  const rows = await request('/orders?select=*&order=created_at.desc');
  return Array.isArray(rows) ? rows.map(mapOrderFromDb) : [];
}

export async function createOrderInDb(order) {
  const payload = {
    id: order.id,
    customer_name: order.customer.name,
    customer_email: order.customer.email,
    customer_phone: order.customer.phone,
    shipping_address: order.customer.address,
    city: order.customer.city,
    state: order.customer.state,
    postal_code: order.customer.postalCode,
    payment_method: order.paymentMethod,
    items: order.items,
    subtotal: order.totals.subtotal,
    coupon_code: order.totals.couponCode || null,
    coupon_discount: order.totals.couponDiscount || 0,
    shipping_fee: order.totals.shipping || 0,
    total_amount: order.totals.total,
    status: order.status || 'Processing',
    estimated_delivery: order.estimatedDelivery,
  };
  const rows = await request('/orders', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(payload),
  });
  return rows?.[0] ? mapOrderFromDb(rows[0]) : order;
}

export async function updateOrderStatusInDb(orderId, status) {
  const rows = await request(`/orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ status }),
  });
  return rows?.[0] ? mapOrderFromDb(rows[0]) : null;
}

// ---------- Reviews API ----------

export async function fetchReviewsFromDb(productId = null) {
  const query = productId
    ? `/product_reviews?product_id=eq.${encodeURIComponent(productId)}&order=created_at.desc`
    : '/product_reviews?select=*&order=created_at.desc';
  return (await request(query)) || [];
}

export async function createReviewInDb({ productId, productName, authorName, rating, comment }) {
  const rows = await request('/product_reviews', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      product_id: productId,
      product_name: productName,
      author_name: authorName,
      rating: Number(rating),
      comment,
    }),
  });
  return rows?.[0];
}

export async function deleteReviewInDb(id) {
  await request(`/product_reviews?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ---------- Newsletter Subscribers API ----------

export async function fetchSubscribersFromDb() {
  return (await request('/newsletter_subscribers?select=*&order=subscribed_at.desc')) || [];
}

export async function subscribeNewsletterInDb(email, source = 'homepage') {
  const rows = await request('/newsletter_subscribers?on_conflict=email', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      promo_code: 'STYLEE30',
      source,
    }),
  });
  return rows?.[0];
}

// ---------- Customer Profiles API ----------

export async function fetchProfilesFromDb() {
  return (await request('/customer_profiles?select=*&order=updated_at.desc')) || [];
}

export async function upsertProfileInDb(profile) {
  const rows = await request('/customer_profiles?on_conflict=email', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({
      full_name: profile.name.trim(),
      email: profile.email.trim().toLowerCase(),
      tier: profile.tier || 'Stylee Privé Member',
      updated_at: new Date().toISOString(),
    }),
  });
  return rows?.[0];
}

// ---------- Coupons API ----------

export async function fetchCouponsFromDb() {
  return (await request('/coupons?select=*&order=created_at.asc')) || [];
}

// ---------- Admin Portal Auth API ----------

export async function sha256Hex(input) {
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function loginAdmin({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');
  if (!normalizedEmail || !rawPassword) {
    throw new Error('Please enter both Email ID and Password.');
  }

  const passwordHash = await sha256Hex(rawPassword);

  // 1. Check Supabase admin_users table
  try {
    const rows = await request(
      `/admin_users?email=eq.${encodeURIComponent(normalizedEmail)}&select=id,email,full_name,role,password_hash`
    );
    if (Array.isArray(rows) && rows.length > 0) {
      const admin = rows[0];
      if (admin.password_hash !== passwordHash) {
        throw new Error('Invalid password for this admin account.');
      }
      return {
        email: admin.email,
        fullName: admin.full_name,
        role: admin.role,
        source: 'supabase_db',
      };
    }
    // Table exists, check if user created an account in Supabase Auth or used default
    if (
      normalizedEmail === 'admin@stylee.atelier' &&
      passwordHash === 'e1c12f715cf4a373694b75434d7ab0fc1a69ae0d99cb13bd8af7470d718667bf'
    ) {
      return {
        email: normalizedEmail,
        fullName: 'Stylee Store Administrator',
        role: 'super_admin',
        source: 'demo_fallback',
      };
    }
    throw new Error('No admin account found with that Email ID.');
  } catch (err) {
    const isMissingTable =
      err.status === 404 ||
      err.code === '42P01' ||
      String(err.message).includes('schema cache') ||
      String(err.message).includes('Failed to fetch');

    if (!isMissingTable) {
      throw err;
    }

    // 2. Fallback if admin_users table hasn't been created yet
    if (
      normalizedEmail === 'admin@stylee.atelier' &&
      passwordHash === 'e1c12f715cf4a373694b75434d7ab0fc1a69ae0d99cb13bd8af7470d718667bf'
    ) {
      return {
        email: normalizedEmail,
        fullName: 'Stylee Store Administrator',
        role: 'super_admin',
        source: 'demo_fallback',
      };
    }

    throw new Error('Invalid admin Email ID or Password.');
  }
}

export async function createAdminUserInDb({ email, password, fullName }) {
  const passwordHash = await sha256Hex(password);
  const rows = await request('/admin_users', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password_hash: passwordHash,
      full_name: fullName.trim() || 'Stylee Admin',
      role: 'admin',
    }),
  });
  return rows?.[0];
}
