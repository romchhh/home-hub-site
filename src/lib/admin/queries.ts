import {
  mergeContactInfoStored,
  type ContactInfoStored,
} from "@/lib/contactInfo";
import {
  mergeCheckoutSettings,
  type CheckoutSettingsStored,
} from "@/lib/checkoutSettings";
import {
  getDb,
  type DbCategory,
  type DbInquiry,
  type DbOrder,
  type DbProduct,
  type DbProductReview,
  type DbSubcategory,
} from "@/lib/db";
import {
  isOrderStatus,
  type OrderItem,
  type OrderStatus,
  type StoredOrder,
} from "@/lib/orderTypes";
import {
  mergeOfferCampaignStored,
  type OfferCampaignStored,
} from "@/lib/offerCampaign";

const PRODUCT_SELECT = `SELECT p.*,
  c.slug AS category_slug,
  c.name_en AS category_name_en,
  c.priority AS category_priority,
  s.slug AS subcategory_slug,
  s.name_sv AS subcategory_name_sv,
  s.name_en AS subcategory_name_en
FROM products p
JOIN categories c ON c.id = p.category_id
LEFT JOIN subcategories s ON s.id = p.subcategory_id`;

export function listCategories(): DbCategory[] {
  return getDb()
    .prepare("SELECT * FROM categories ORDER BY priority ASC, id ASC")
    .all() as DbCategory[];
}

export function getCategory(id: number): DbCategory | undefined {
  return getDb().prepare("SELECT * FROM categories WHERE id = ?").get(id) as
    | DbCategory
    | undefined;
}

export function createCategory(data: {
  slug: string;
  name_sv: string;
  name_en: string;
  priority?: number;
}) {
  const result = getDb()
    .prepare(
      `INSERT INTO categories (slug, name_sv, name_en, priority) VALUES (?, ?, ?, ?)`,
    )
    .run(data.slug, data.name_sv, data.name_en, data.priority ?? 0);
  return Number(result.lastInsertRowid);
}

export function updateCategory(
  id: number,
  data: Partial<Pick<DbCategory, "slug" | "name_sv" | "name_en" | "priority">>,
) {
  const current = getCategory(id);
  if (!current) return false;
  getDb()
    .prepare(
      `UPDATE categories SET slug = ?, name_sv = ?, name_en = ?, priority = ? WHERE id = ?`,
    )
    .run(
      data.slug ?? current.slug,
      data.name_sv ?? current.name_sv,
      data.name_en ?? current.name_en,
      data.priority ?? current.priority,
      id,
    );
  return true;
}

export function deleteCategory(id: number) {
  const used = getDb()
    .prepare("SELECT COUNT(*) AS c FROM products WHERE category_id = ?")
    .get(id) as { c: number };
  if (used.c > 0) {
    throw new Error("Cannot delete a category that still has products");
  }
  getDb().prepare("DELETE FROM subcategories WHERE category_id = ?").run(id);
  getDb().prepare("DELETE FROM categories WHERE id = ?").run(id);
}

export function listSubcategories(categoryId?: number): DbSubcategory[] {
  if (categoryId != null) {
    return getDb()
      .prepare(
        `SELECT s.*, c.slug AS category_slug
         FROM subcategories s
         JOIN categories c ON c.id = s.category_id
         WHERE s.category_id = ?
         ORDER BY s.priority ASC, s.id ASC`,
      )
      .all(categoryId) as DbSubcategory[];
  }
  return getDb()
    .prepare(
      `SELECT s.*, c.slug AS category_slug
       FROM subcategories s
       JOIN categories c ON c.id = s.category_id
       ORDER BY c.priority ASC, s.priority ASC, s.id ASC`,
    )
    .all() as DbSubcategory[];
}

export function getSubcategory(id: number): DbSubcategory | undefined {
  return getDb()
    .prepare(
      `SELECT s.*, c.slug AS category_slug
       FROM subcategories s
       JOIN categories c ON c.id = s.category_id
       WHERE s.id = ?`,
    )
    .get(id) as DbSubcategory | undefined;
}

export function createSubcategory(data: {
  category_id: number;
  slug: string;
  name_sv: string;
  name_en: string;
  priority?: number;
}) {
  if (!getCategory(data.category_id)) {
    throw new Error("Category not found");
  }
  const result = getDb()
    .prepare(
      `INSERT INTO subcategories (category_id, slug, name_sv, name_en, priority)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      data.category_id,
      data.slug,
      data.name_sv,
      data.name_en,
      data.priority ?? 0,
    );
  return Number(result.lastInsertRowid);
}

export function updateSubcategory(
  id: number,
  data: Partial<
    Pick<DbSubcategory, "slug" | "name_sv" | "name_en" | "priority" | "category_id">
  >,
) {
  const current = getSubcategory(id);
  if (!current) return false;
  const categoryId = data.category_id ?? current.category_id;
  if (!getCategory(categoryId)) {
    throw new Error("Category not found");
  }
  getDb()
    .prepare(
      `UPDATE subcategories
       SET category_id = ?, slug = ?, name_sv = ?, name_en = ?, priority = ?
       WHERE id = ?`,
    )
    .run(
      categoryId,
      data.slug ?? current.slug,
      data.name_sv ?? current.name_sv,
      data.name_en ?? current.name_en,
      data.priority ?? current.priority,
      id,
    );
  return true;
}

export function deleteSubcategory(id: number) {
  const used = getDb()
    .prepare("SELECT COUNT(*) AS c FROM products WHERE subcategory_id = ?")
    .get(id) as { c: number };
  if (used.c > 0) {
    throw new Error("Cannot delete a subcategory that still has products");
  }
  getDb().prepare("DELETE FROM subcategories WHERE id = ?").run(id);
}

function normalizeSubcategoryId(
  categoryId: number,
  subcategoryId: number | null | undefined,
): number | null {
  if (subcategoryId == null || subcategoryId === 0) return null;
  const sub = getSubcategory(subcategoryId);
  if (!sub || sub.category_id !== categoryId) return null;
  return sub.id;
}

export function listProducts(opts?: { includeDrafts?: boolean }): DbProduct[] {
  const sql = opts?.includeDrafts
    ? `${PRODUCT_SELECT}
       ORDER BY c.priority ASC, COALESCE(s.priority, 9999) ASC, p.priority ASC, p.id DESC`
    : `${PRODUCT_SELECT}
       WHERE p.published = 1
       ORDER BY c.priority ASC, COALESCE(s.priority, 9999) ASC, p.priority ASC, p.id DESC`;
  return getDb().prepare(sql).all() as DbProduct[];
}

export function getProduct(id: number): DbProduct | undefined {
  return getDb()
    .prepare(`${PRODUCT_SELECT} WHERE p.id = ?`)
    .get(id) as DbProduct | undefined;
}

export function getProductBySlug(slug: string): DbProduct | undefined {
  return getDb()
    .prepare(`${PRODUCT_SELECT} WHERE p.slug = ?`)
    .get(slug) as DbProduct | undefined;
}

export type ProductInput = {
  slug: string;
  name: string;
  category_id: number;
  subcategory_id: number | null;
  image: string;
  gallery_json: string;
  label_sv: string;
  label_en: string;
  material_sv: string;
  material_en: string;
  finish_sv: string;
  finish_en: string;
  hardware_sv: string;
  hardware_en: string;
  colors_json: string;
  description_sv: string;
  description_en: string;
  detail_intro_sv: string;
  detail_intro_en: string;
  detail_bullets_json: string;
  specs_json: string;
  price_sek: number;
  featured: number;
  published: number;
  purchasable: number;
  priority: number;
};

export function createProduct(data: ProductInput) {
  const payload = {
    ...data,
    subcategory_id: normalizeSubcategoryId(data.category_id, data.subcategory_id),
  };
  const result = getDb()
    .prepare(
      `INSERT INTO products (
        slug, name, category_id, subcategory_id, image, gallery_json,
        label_sv, label_en, material_sv, material_en,
        finish_sv, finish_en, hardware_sv, hardware_en,
        colors_json, description_sv, description_en,
        detail_intro_sv, detail_intro_en, detail_bullets_json, specs_json,
        price_sek, featured, published, purchasable, priority
      ) VALUES (
        @slug, @name, @category_id, @subcategory_id, @image, @gallery_json,
        @label_sv, @label_en, @material_sv, @material_en,
        @finish_sv, @finish_en, @hardware_sv, @hardware_en,
        @colors_json, @description_sv, @description_en,
        @detail_intro_sv, @detail_intro_en, @detail_bullets_json, @specs_json,
        @price_sek, @featured, @published, @purchasable, @priority
      )`,
    )
    .run(payload);
  return Number(result.lastInsertRowid);
}

export function updateProduct(id: number, data: ProductInput) {
  const payload = {
    ...data,
    id,
    subcategory_id: normalizeSubcategoryId(data.category_id, data.subcategory_id),
  };
  getDb()
    .prepare(
      `UPDATE products SET
        slug = @slug, name = @name, category_id = @category_id,
        subcategory_id = @subcategory_id, image = @image,
        gallery_json = @gallery_json, label_sv = @label_sv, label_en = @label_en,
        material_sv = @material_sv, material_en = @material_en,
        finish_sv = @finish_sv, finish_en = @finish_en,
        hardware_sv = @hardware_sv, hardware_en = @hardware_en,
        colors_json = @colors_json, description_sv = @description_sv,
        description_en = @description_en, detail_intro_sv = @detail_intro_sv,
        detail_intro_en = @detail_intro_en, detail_bullets_json = @detail_bullets_json,
        specs_json = @specs_json, price_sek = @price_sek, featured = @featured,
        published = @published, purchasable = @purchasable, priority = @priority,
        updated_at = datetime('now')
      WHERE id = @id`,
    )
    .run(payload);
}

export function patchProductFlags(
  id: number,
  patch: { published?: number; featured?: number; purchasable?: number; priority?: number },
) {
  const current = getProduct(id);
  if (!current) return false;
  getDb()
    .prepare(
      `UPDATE products SET
        published = ?, featured = ?, purchasable = ?, priority = ?,
        updated_at = datetime('now')
      WHERE id = ?`,
    )
    .run(
      patch.published ?? current.published,
      patch.featured ?? current.featured,
      patch.purchasable ?? current.purchasable ?? 1,
      patch.priority ?? current.priority,
      id,
    );
  return true;
}

export function deleteProduct(id: number) {
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
}

export function listInquiries(): DbInquiry[] {
  return getDb()
    .prepare("SELECT * FROM inquiries ORDER BY created_at DESC")
    .all() as DbInquiry[];
}

export function getInquiry(id: number): DbInquiry | undefined {
  return getDb().prepare("SELECT * FROM inquiries WHERE id = ?").get(id) as
    | DbInquiry
    | undefined;
}

export function createInquiry(data: {
  name: string;
  phone?: string;
  email?: string;
  model?: string;
  source?: string;
  message?: string;
}) {
  const result = getDb()
    .prepare(
      `INSERT INTO inquiries (name, phone, email, model, source, message) VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.name,
      data.phone ?? "",
      data.email ?? "",
      data.model ?? "",
      data.source ?? "",
      data.message ?? "",
    );
  return Number(result.lastInsertRowid);
}

export function updateInquiryStatus(id: number, status: string) {
  getDb()
    .prepare(
      `UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?`,
    )
    .run(status, id);
}

export function deleteInquiry(id: number) {
  getDb().prepare("DELETE FROM inquiries WHERE id = ?").run(id);
}

export const SETTING_INQUIRY_TO_EMAILS = "inquiry_to_emails";
export const SETTING_CONTACT_INFO = "contact_info";
export const SETTING_OFFER_CAMPAIGN = "offer_campaign";
export const SETTING_CHECKOUT = "checkout_settings";

function getSetting(key: string): string {
  const row = getDb()
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get(key) as { value: string } | undefined;
  return row?.value ?? "";
}

function setSetting(key: string, value: string) {
  getDb()
    .prepare(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = datetime('now')`,
    )
    .run(key, value);
}

export function getInquiryToEmailsSetting(): string {
  return getSetting(SETTING_INQUIRY_TO_EMAILS);
}

export function setInquiryToEmailsSetting(value: string) {
  setSetting(SETTING_INQUIRY_TO_EMAILS, value);
}

export function getContactInfoSettingRaw(): string {
  return getSetting(SETTING_CONTACT_INFO);
}

export function setContactInfoSettingRaw(value: string) {
  setSetting(SETTING_CONTACT_INFO, value);
}

export function getContactInfoStored(): ContactInfoStored {
  const raw = getContactInfoSettingRaw();
  if (!raw.trim()) return mergeContactInfoStored();
  try {
    const parsed = JSON.parse(raw) as Partial<ContactInfoStored>;
    return mergeContactInfoStored(parsed);
  } catch {
    return mergeContactInfoStored();
  }
}

export function setContactInfoStored(stored: ContactInfoStored) {
  const normalized = mergeContactInfoStored(stored);
  setContactInfoSettingRaw(JSON.stringify(normalized));
}

export function getOfferCampaignStored(): OfferCampaignStored {
  const raw = getSetting(SETTING_OFFER_CAMPAIGN);
  if (!raw.trim()) return mergeOfferCampaignStored();
  try {
    const parsed = JSON.parse(raw) as Partial<OfferCampaignStored>;
    return mergeOfferCampaignStored(parsed);
  } catch {
    return mergeOfferCampaignStored();
  }
}

export function setOfferCampaignStored(stored: OfferCampaignStored) {
  const normalized = mergeOfferCampaignStored(stored);
  setSetting(SETTING_OFFER_CAMPAIGN, JSON.stringify(normalized));
}

export function getCheckoutSettingsStored(): CheckoutSettingsStored {
  const raw = getSetting(SETTING_CHECKOUT);
  if (!raw.trim()) return mergeCheckoutSettings();
  try {
    const parsed = JSON.parse(raw) as Partial<CheckoutSettingsStored>;
    return mergeCheckoutSettings(parsed);
  } catch {
    return mergeCheckoutSettings();
  }
}

export function setCheckoutSettingsStored(stored: CheckoutSettingsStored) {
  const normalized = mergeCheckoutSettings(stored);
  setSetting(SETTING_CHECKOUT, JSON.stringify(normalized));
}

function parseOrderItems(raw: string): OrderItem[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OrderItem[]) : [];
  } catch {
    return [];
  }
}

export function mapDbOrder(row: DbOrder): StoredOrder {
  return {
    id: row.id,
    orderNumber: row.order_number,
    status: isOrderStatus(row.status) ? row.status : "new",
    locale: row.locale,
    customer: {
      name: row.customer_name,
      email: row.email,
      phone: row.phone,
      street: row.street,
      postalCode: row.postal_code,
      city: row.city,
      companyName: row.company_name,
      orgNr: row.org_nr,
      note: row.note,
    },
    paymentMethod: "invoice",
    deliveryMethod: row.delivery_method === "delivery" ? "delivery" : "pickup",
    deliveryLabel: row.delivery_label,
    deliveryPriceSek: row.delivery_price_sek,
    deliveryPriceConfirmed: row.delivery_price_confirmed !== 0,
    subtotalSek: row.subtotal_sek,
    vatSek: row.vat_sek,
    totalSek: row.total_sek,
    items: parseOrderItems(row.items_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listOrders(): StoredOrder[] {
  const rows = getDb()
    .prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC")
    .all() as DbOrder[];
  return rows.map(mapDbOrder);
}

export function getOrder(id: number): StoredOrder | undefined {
  const row = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id) as
    | DbOrder
    | undefined;
  return row ? mapDbOrder(row) : undefined;
}

export function getOrderByNumber(orderNumber: string): StoredOrder | undefined {
  const row = getDb()
    .prepare("SELECT * FROM orders WHERE order_number = ?")
    .get(orderNumber) as DbOrder | undefined;
  return row ? mapDbOrder(row) : undefined;
}

export function createOrderRecord(
  order: Omit<StoredOrder, "id" | "createdAt" | "updatedAt">,
): StoredOrder {
  const result = getDb()
    .prepare(
      `INSERT INTO orders (
        order_number, status, locale, customer_name, email, phone,
        street, postal_code, city, company_name, org_nr, note,
        payment_method, delivery_method, delivery_label,
        delivery_price_sek, delivery_price_confirmed,
        subtotal_sek, vat_sek, total_sek, items_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      order.orderNumber,
      order.status,
      order.locale,
      order.customer.name,
      order.customer.email,
      order.customer.phone,
      order.customer.street,
      order.customer.postalCode,
      order.customer.city,
      order.customer.companyName,
      order.customer.orgNr,
      order.customer.note,
      order.paymentMethod,
      order.deliveryMethod,
      order.deliveryLabel,
      order.deliveryPriceSek,
      order.deliveryPriceConfirmed ? 1 : 0,
      order.subtotalSek,
      order.vatSek,
      order.totalSek,
      JSON.stringify(order.items),
    );
  const created = getOrder(Number(result.lastInsertRowid));
  if (!created) throw new Error("Failed to load created order");
  return created;
}

export function updateOrderStatus(
  id: number,
  status: OrderStatus,
): StoredOrder | undefined {
  getDb()
    .prepare(
      `UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`,
    )
    .run(status, id);
  return getOrder(id);
}

export type ProductReviewInput = {
  author_name: string;
  rating: number;
  title_sv: string;
  title_en: string;
  body_sv: string;
  body_en: string;
  published: number;
};

export function listProductReviews(
  productId: number,
  opts?: { includeDrafts?: boolean },
): DbProductReview[] {
  const includeDrafts = opts?.includeDrafts ?? true;
  const sql = includeDrafts
    ? `SELECT * FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC`
    : `SELECT * FROM product_reviews WHERE product_id = ? AND published = 1 ORDER BY created_at DESC, id DESC`;
  return getDb().prepare(sql).all(productId) as DbProductReview[];
}

export function listPublishedReviewsByProductSlug(
  slug: string,
): DbProductReview[] {
  return getDb()
    .prepare(
      `SELECT r.*
       FROM product_reviews r
       INNER JOIN products p ON p.id = r.product_id
       WHERE p.slug = ? AND r.published = 1 AND p.published = 1
       ORDER BY r.created_at DESC, r.id DESC`,
    )
    .all(slug) as DbProductReview[];
}

export function getProductReview(id: number): DbProductReview | undefined {
  return getDb()
    .prepare("SELECT * FROM product_reviews WHERE id = ?")
    .get(id) as DbProductReview | undefined;
}

export function createProductReview(
  productId: number,
  data: ProductReviewInput,
): number {
  const result = getDb()
    .prepare(
      `INSERT INTO product_reviews (
        product_id, author_name, rating,
        title_sv, title_en, body_sv, body_en, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      productId,
      data.author_name,
      data.rating,
      data.title_sv,
      data.title_en,
      data.body_sv,
      data.body_en,
      data.published,
    );
  return Number(result.lastInsertRowid);
}

export function updateProductReview(id: number, data: ProductReviewInput) {
  getDb()
    .prepare(
      `UPDATE product_reviews SET
        author_name = ?, rating = ?,
        title_sv = ?, title_en = ?, body_sv = ?, body_en = ?,
        published = ?, updated_at = datetime('now')
      WHERE id = ?`,
    )
    .run(
      data.author_name,
      data.rating,
      data.title_sv,
      data.title_en,
      data.body_sv,
      data.body_en,
      data.published,
      id,
    );
}

export function deleteProductReview(id: number) {
  getDb().prepare("DELETE FROM product_reviews WHERE id = ?").run(id);
}

export function getDashboardStats() {
  const database = getDb();
  const products = (
    database.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }
  ).c;
  const published = (
    database
      .prepare("SELECT COUNT(*) AS c FROM products WHERE published = 1")
      .get() as { c: number }
  ).c;
  const categories = (
    database.prepare("SELECT COUNT(*) AS c FROM categories").get() as {
      c: number;
    }
  ).c;
  const inquiries = (
    database.prepare("SELECT COUNT(*) AS c FROM inquiries").get() as {
      c: number;
    }
  ).c;
  const newInquiries = (
    database
      .prepare("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'new'")
      .get() as { c: number }
  ).c;
  const recentInquiries = database
    .prepare("SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 8")
    .all() as DbInquiry[];
  const monthly = database
    .prepare(
      `SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count
       FROM inquiries
       WHERE created_at >= datetime('now', '-11 months')
       GROUP BY month
       ORDER BY month ASC`,
    )
    .all() as { month: string; count: number }[];

  return {
    products,
    published,
    categories,
    inquiries,
    newInquiries,
    recentInquiries,
    monthly,
  };
}
