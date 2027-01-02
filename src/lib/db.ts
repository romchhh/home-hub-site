import type BetterSqlite3 from "better-sqlite3";
import fs from "fs";
import path from "path";
import { getStaticCatalogSeed } from "@/data/models";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import { categoryContentDefaults } from "@/lib/categoryDefaults";
import { sanitizePublicCopy } from "@/lib/publicCopy";
import {
  contains42dBClaim,
  strip42dBFromJson,
  strip42dBFromSpecsJson,
  strip42dBSoundClaim,
} from "@/lib/soundClaim";

type SqliteDb = BetterSqlite3.Database;

const dataDir = path.join(process.cwd(), "data");
const dbPath = process.env.DATABASE_PATH || path.join(dataDir, "homehub.db");

let db: SqliteDb | null = null;

export function getDb(): SqliteDb {
  if (!isAdminDbEnabled()) {
    throw new Error("Admin database is disabled");
  }
  if (db) return db;

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Dynamic load so Vercel builds do not initialize native SQLite when admin DB is off.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Database = require("better-sqlite3") as typeof import("better-sqlite3");
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  seedIfEmpty(db);
  backfillCategoryContent(db);
  sanitizeStoredPublicCopy(db);
  return db;
}

function migrate(database: SqliteDb) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_sv TEXT NOT NULL,
      name_en TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      image TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      label_sv TEXT NOT NULL DEFAULT '',
      label_en TEXT NOT NULL DEFAULT '',
      material_sv TEXT NOT NULL DEFAULT '',
      material_en TEXT NOT NULL DEFAULT '',
      finish_sv TEXT NOT NULL DEFAULT '',
      finish_en TEXT NOT NULL DEFAULT '',
      hardware_sv TEXT NOT NULL DEFAULT '',
      hardware_en TEXT NOT NULL DEFAULT '',
      colors_json TEXT NOT NULL DEFAULT '[]',
      description_sv TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      detail_intro_sv TEXT NOT NULL DEFAULT '',
      detail_intro_en TEXT NOT NULL DEFAULT '',
      detail_bullets_json TEXT NOT NULL DEFAULT '[]',
      specs_json TEXT NOT NULL DEFAULT '[]',
      price_sek INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      priority INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      model TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      title_sv TEXT NOT NULL DEFAULT '',
      title_en TEXT NOT NULL DEFAULT '',
      body_sv TEXT NOT NULL DEFAULT '',
      body_en TEXT NOT NULL DEFAULT '',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subcategories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      name_sv TEXT NOT NULL,
      name_en TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(category_id, slug)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'new',
      locale TEXT NOT NULL DEFAULT 'sv',
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      street TEXT NOT NULL DEFAULT '',
      postal_code TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      company_name TEXT NOT NULL DEFAULT '',
      org_nr TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'invoice',
      delivery_method TEXT NOT NULL DEFAULT 'pickup',
      delivery_label TEXT NOT NULL DEFAULT '',
      delivery_price_sek INTEGER,
      delivery_price_confirmed INTEGER NOT NULL DEFAULT 1,
      subtotal_sek INTEGER NOT NULL DEFAULT 0,
      vat_sek INTEGER NOT NULL DEFAULT 0,
      total_sek INTEGER NOT NULL DEFAULT 0,
      items_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_product ON product_reviews(product_id);
    CREATE INDEX IF NOT EXISTS idx_subcategories_category ON subcategories(category_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
  `);

  ensureColumn(database, "inquiries", "source", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(
    database,
    "products",
    "subcategory_id",
    "INTEGER REFERENCES subcategories(id) ON DELETE SET NULL",
  );
  ensureColumn(database, "products", "purchasable", "INTEGER NOT NULL DEFAULT 1");

  const categoryColumns: [string, string][] = [
    ["description_sv", "TEXT NOT NULL DEFAULT ''"],
    ["description_en", "TEXT NOT NULL DEFAULT ''"],
    ["extra_sv", "TEXT NOT NULL DEFAULT ''"],
    ["extra_en", "TEXT NOT NULL DEFAULT ''"],
    ["h1_sv", "TEXT NOT NULL DEFAULT ''"],
    ["h1_en", "TEXT NOT NULL DEFAULT ''"],
    ["meta_title_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_title_en", "TEXT NOT NULL DEFAULT ''"],
    ["meta_description_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_description_en", "TEXT NOT NULL DEFAULT ''"],
    ["meta_keywords_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_keywords_en", "TEXT NOT NULL DEFAULT ''"],
    ["og_image", "TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [column, definition] of categoryColumns) {
    ensureColumn(database, "categories", column, definition);
  }

  const productColumns: [string, string][] = [
    ["availability", "TEXT NOT NULL DEFAULT 'in_stock'"],
    ["meta_title_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_title_en", "TEXT NOT NULL DEFAULT ''"],
    ["meta_description_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_description_en", "TEXT NOT NULL DEFAULT ''"],
    ["meta_keywords_sv", "TEXT NOT NULL DEFAULT ''"],
    ["meta_keywords_en", "TEXT NOT NULL DEFAULT ''"],
    ["og_image", "TEXT NOT NULL DEFAULT ''"],
    ["h1_sv", "TEXT NOT NULL DEFAULT ''"],
    ["h1_en", "TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [column, definition] of productColumns) {
    ensureColumn(database, "products", column, definition);
  }

  const inquiryColumns: [string, string][] = [
    ["utm_source", "TEXT NOT NULL DEFAULT ''"],
    ["utm_medium", "TEXT NOT NULL DEFAULT ''"],
    ["utm_campaign", "TEXT NOT NULL DEFAULT ''"],
    ["utm_term", "TEXT NOT NULL DEFAULT ''"],
    ["utm_content", "TEXT NOT NULL DEFAULT ''"],
    ["gclid", "TEXT NOT NULL DEFAULT ''"],
    ["page_url", "TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [column, definition] of inquiryColumns) {
    ensureColumn(database, "inquiries", column, definition);
  }

  backfillCategoryContent(database);
  sanitizeStoredPublicCopy(database);
  migrateLegacyOpeningHours(database);
  migrateMadeToOrder(database);
  migrateRemove42dBSoundClaim(database);
}

/**
 * "in_stock" used to be the default for every product although doors are made to
 * order. Runs once, so a product later marked as in stock stays that way.
 */
function migrateMadeToOrder(database: SqliteDb) {
  const key = "migration_made_to_order";
  database.transaction(() => {
    if (database.prepare("SELECT 1 FROM site_settings WHERE key = ?").get(key)) return;
    database
      .prepare("UPDATE products SET availability = 'backorder' WHERE availability = 'in_stock'")
      .run();
    // One product carried its own, shorter lead time that contradicts the 6–10 weeks.
    database
      .prepare(
        `UPDATE products SET
           detail_intro_sv = replace(detail_intro_sv, 'Leveranstid karm ca 14 dagar, blad ca 30 dagar. ', ''),
           detail_intro_en = replace(detail_intro_en, 'Lead time frame ~14 days, leaf ~30 days. ', '')`,
      )
      .run();
    database.prepare("INSERT INTO site_settings (key, value) VALUES (?, 'done')").run(key);
  })();
}

/**
 * Hidden-door copy claimed 42 dB without a factory test protocol.
 * Runs once so later admin edits are left alone after the claim is gone.
 */
function migrateRemove42dBSoundClaim(database: SqliteDb) {
  const key = "migration_remove_42db_sound_claim";
  database.transaction(() => {
    if (database.prepare("SELECT 1 FROM site_settings WHERE key = ?").get(key)) return;

    const products = database
      .prepare(
        `SELECT id, name, label_sv, label_en, material_sv, material_en,
                finish_sv, finish_en, hardware_sv, hardware_en, colors_json,
                description_sv, description_en, detail_intro_sv, detail_intro_en,
                detail_bullets_json, specs_json, meta_title_sv, meta_title_en,
                meta_description_sv, meta_description_en, meta_keywords_sv,
                meta_keywords_en, h1_sv, h1_en
         FROM products`,
      )
      .all() as Record<string, string | number>[];

    const updateProduct = database.prepare(`
      UPDATE products SET
        name = ?, label_sv = ?, label_en = ?, material_sv = ?, material_en = ?,
        finish_sv = ?, finish_en = ?, hardware_sv = ?, hardware_en = ?,
        colors_json = ?, description_sv = ?, description_en = ?,
        detail_intro_sv = ?, detail_intro_en = ?, detail_bullets_json = ?,
        specs_json = ?, meta_title_sv = ?, meta_title_en = ?,
        meta_description_sv = ?, meta_description_en = ?,
        meta_keywords_sv = ?, meta_keywords_en = ?, h1_sv = ?, h1_en = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `);

    for (const row of products) {
      const next = {
        name: strip42dBSoundClaim(String(row.name ?? "")),
        label_sv: strip42dBSoundClaim(String(row.label_sv ?? "")),
        label_en: strip42dBSoundClaim(String(row.label_en ?? "")),
        material_sv: strip42dBSoundClaim(String(row.material_sv ?? "")),
        material_en: strip42dBSoundClaim(String(row.material_en ?? "")),
        finish_sv: strip42dBSoundClaim(String(row.finish_sv ?? "")),
        finish_en: strip42dBSoundClaim(String(row.finish_en ?? "")),
        hardware_sv: strip42dBSoundClaim(String(row.hardware_sv ?? "")),
        hardware_en: strip42dBSoundClaim(String(row.hardware_en ?? "")),
        colors_json: contains42dBClaim(String(row.colors_json ?? ""))
          ? strip42dBFromJson(String(row.colors_json ?? "[]"))
          : String(row.colors_json ?? "[]"),
        description_sv: strip42dBSoundClaim(String(row.description_sv ?? "")),
        description_en: strip42dBSoundClaim(String(row.description_en ?? "")),
        detail_intro_sv: strip42dBSoundClaim(String(row.detail_intro_sv ?? "")),
        detail_intro_en: strip42dBSoundClaim(String(row.detail_intro_en ?? "")),
        detail_bullets_json: contains42dBClaim(String(row.detail_bullets_json ?? ""))
          ? strip42dBFromJson(String(row.detail_bullets_json ?? "[]"))
          : String(row.detail_bullets_json ?? "[]"),
        specs_json: contains42dBClaim(String(row.specs_json ?? ""))
          ? strip42dBFromSpecsJson(String(row.specs_json ?? "[]"))
          : String(row.specs_json ?? "[]"),
        meta_title_sv: strip42dBSoundClaim(String(row.meta_title_sv ?? "")),
        meta_title_en: strip42dBSoundClaim(String(row.meta_title_en ?? "")),
        meta_description_sv: strip42dBSoundClaim(String(row.meta_description_sv ?? "")),
        meta_description_en: strip42dBSoundClaim(String(row.meta_description_en ?? "")),
        meta_keywords_sv: strip42dBSoundClaim(String(row.meta_keywords_sv ?? "")),
        meta_keywords_en: strip42dBSoundClaim(String(row.meta_keywords_en ?? "")),
        h1_sv: strip42dBSoundClaim(String(row.h1_sv ?? "")),
        h1_en: strip42dBSoundClaim(String(row.h1_en ?? "")),
      };
      const changed = (Object.keys(next) as (keyof typeof next)[]).some(
        (field) => next[field] !== String(row[field] ?? ""),
      );
      if (!changed) continue;
      updateProduct.run(
        next.name,
        next.label_sv,
        next.label_en,
        next.material_sv,
        next.material_en,
        next.finish_sv,
        next.finish_en,
        next.hardware_sv,
        next.hardware_en,
        next.colors_json,
        next.description_sv,
        next.description_en,
        next.detail_intro_sv,
        next.detail_intro_en,
        next.detail_bullets_json,
        next.specs_json,
        next.meta_title_sv,
        next.meta_title_en,
        next.meta_description_sv,
        next.meta_description_en,
        next.meta_keywords_sv,
        next.meta_keywords_en,
        next.h1_sv,
        next.h1_en,
        row.id,
      );
    }

    const categories = database
      .prepare(
        `SELECT id, name_sv, name_en, description_sv, description_en, extra_sv, extra_en,
                h1_sv, h1_en, meta_title_sv, meta_title_en, meta_description_sv,
                meta_description_en, meta_keywords_sv, meta_keywords_en
         FROM categories`,
      )
      .all() as Record<string, string | number>[];
    const updateCategory = database.prepare(`
      UPDATE categories SET
        name_sv = ?, name_en = ?, description_sv = ?, description_en = ?,
        extra_sv = ?, extra_en = ?, h1_sv = ?, h1_en = ?,
        meta_title_sv = ?, meta_title_en = ?,
        meta_description_sv = ?, meta_description_en = ?,
        meta_keywords_sv = ?, meta_keywords_en = ?
      WHERE id = ?
    `);
    for (const row of categories) {
      const next = {
        name_sv: strip42dBSoundClaim(String(row.name_sv ?? "")),
        name_en: strip42dBSoundClaim(String(row.name_en ?? "")),
        description_sv: strip42dBSoundClaim(String(row.description_sv ?? "")),
        description_en: strip42dBSoundClaim(String(row.description_en ?? "")),
        extra_sv: strip42dBSoundClaim(String(row.extra_sv ?? "")),
        extra_en: strip42dBSoundClaim(String(row.extra_en ?? "")),
        h1_sv: strip42dBSoundClaim(String(row.h1_sv ?? "")),
        h1_en: strip42dBSoundClaim(String(row.h1_en ?? "")),
        meta_title_sv: strip42dBSoundClaim(String(row.meta_title_sv ?? "")),
        meta_title_en: strip42dBSoundClaim(String(row.meta_title_en ?? "")),
        meta_description_sv: strip42dBSoundClaim(String(row.meta_description_sv ?? "")),
        meta_description_en: strip42dBSoundClaim(String(row.meta_description_en ?? "")),
        meta_keywords_sv: strip42dBSoundClaim(String(row.meta_keywords_sv ?? "")),
        meta_keywords_en: strip42dBSoundClaim(String(row.meta_keywords_en ?? "")),
      };
      const changed = (Object.keys(next) as (keyof typeof next)[]).some(
        (field) => next[field] !== String(row[field] ?? ""),
      );
      if (!changed) continue;
      updateCategory.run(
        next.name_sv,
        next.name_en,
        next.description_sv,
        next.description_en,
        next.extra_sv,
        next.extra_en,
        next.h1_sv,
        next.h1_en,
        next.meta_title_sv,
        next.meta_title_en,
        next.meta_description_sv,
        next.meta_description_en,
        next.meta_keywords_sv,
        next.meta_keywords_en,
        row.id,
      );
    }

    const reviews = database
      .prepare(
        `SELECT id, title_sv, title_en, body_sv, body_en FROM product_reviews`,
      )
      .all() as Record<string, string | number>[];
    const updateReview = database.prepare(`
      UPDATE product_reviews SET
        title_sv = ?, title_en = ?, body_sv = ?, body_en = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `);
    for (const row of reviews) {
      const next = {
        title_sv: strip42dBSoundClaim(String(row.title_sv ?? "")),
        title_en: strip42dBSoundClaim(String(row.title_en ?? "")),
        body_sv: strip42dBSoundClaim(String(row.body_sv ?? "")),
        body_en: strip42dBSoundClaim(String(row.body_en ?? "")),
      };
      const changed = (Object.keys(next) as (keyof typeof next)[]).some(
        (field) => next[field] !== String(row[field] ?? ""),
      );
      if (!changed) continue;
      updateReview.run(next.title_sv, next.title_en, next.body_sv, next.body_en, row.id);
    }

    const settings = database
      .prepare("SELECT key, value FROM site_settings")
      .all() as { key: string; value: string }[];
    const updateSetting = database.prepare(
      `UPDATE site_settings SET value = ?, updated_at = datetime('now') WHERE key = ?`,
    );
    for (const row of settings) {
      if (!contains42dBClaim(row.value)) continue;
      const next = strip42dBFromJson(row.value);
      if (next === row.value) continue;
      updateSetting.run(next, row.key);
    }

    database.prepare("INSERT INTO site_settings (key, value) VALUES (?, 'done')").run(key);
  })();
}

function ensureColumn(
  database: SqliteDb,
  table: string,
  column: string,
  definition: string,
) {
  const cols = database.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (cols.some((c) => c.name === column)) return;
  database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

function backfillCategoryContent(database: SqliteDb) {
  const rows = database
    .prepare(
      `SELECT id, slug, description_sv, description_en, extra_sv, extra_en,
              h1_sv, h1_en, meta_title_sv, meta_title_en,
              meta_description_sv, meta_description_en,
              meta_keywords_sv, meta_keywords_en, og_image
       FROM categories`,
    )
    .all() as {
    id: number;
    slug: string;
    description_sv: string;
    description_en: string;
    extra_sv: string;
    extra_en: string;
    h1_sv: string;
    h1_en: string;
    meta_title_sv: string;
    meta_title_en: string;
    meta_description_sv: string;
    meta_description_en: string;
    meta_keywords_sv: string;
    meta_keywords_en: string;
    og_image: string;
  }[];

  const update = database.prepare(`
    UPDATE categories SET
      description_sv = ?, description_en = ?, extra_sv = ?, extra_en = ?,
      h1_sv = ?, h1_en = ?, meta_title_sv = ?, meta_title_en = ?,
      meta_description_sv = ?, meta_description_en = ?,
      meta_keywords_sv = ?, meta_keywords_en = ?, og_image = ?
    WHERE id = ?
  `);

  for (const row of rows) {
    const defaults = categoryContentDefaults(row.slug);
    const next = {
      description_sv: row.description_sv || defaults.description_sv,
      description_en: row.description_en || defaults.description_en,
      extra_sv: row.extra_sv || defaults.extra_sv,
      extra_en: row.extra_en || defaults.extra_en,
      h1_sv: row.h1_sv || defaults.h1_sv,
      h1_en: row.h1_en || defaults.h1_en,
      meta_title_sv: row.meta_title_sv || defaults.meta_title_sv,
      meta_title_en: row.meta_title_en || defaults.meta_title_en,
      meta_description_sv: row.meta_description_sv || defaults.meta_description_sv,
      meta_description_en: row.meta_description_en || defaults.meta_description_en,
      meta_keywords_sv: row.meta_keywords_sv || defaults.meta_keywords_sv,
      meta_keywords_en: row.meta_keywords_en || defaults.meta_keywords_en,
      og_image: row.og_image || defaults.og_image,
    };
    const changed = (Object.keys(next) as (keyof typeof next)[]).some(
      (key) => next[key] !== row[key],
    );
    if (!changed) continue;
    update.run(
      next.description_sv,
      next.description_en,
      next.extra_sv,
      next.extra_en,
      next.h1_sv,
      next.h1_en,
      next.meta_title_sv,
      next.meta_title_en,
      next.meta_description_sv,
      next.meta_description_en,
      next.meta_keywords_sv,
      next.meta_keywords_en,
      next.og_image,
      row.id,
    );
  }
}

function sanitizeStoredPublicCopy(database: SqliteDb) {
  const products = database
    .prepare(
      `SELECT id, description_sv, description_en, detail_intro_sv, detail_intro_en,
              detail_bullets_json, specs_json, label_sv, label_en
       FROM products`,
    )
    .all() as {
    id: number;
    description_sv: string;
    description_en: string;
    detail_intro_sv: string;
    detail_intro_en: string;
    detail_bullets_json: string;
    specs_json: string;
    label_sv: string;
    label_en: string;
  }[];

  const update = database.prepare(`
    UPDATE products SET
      description_sv = ?, description_en = ?,
      detail_intro_sv = ?, detail_intro_en = ?,
      detail_bullets_json = ?, specs_json = ?,
      label_sv = ?, label_en = ?
    WHERE id = ?
  `);

  for (const row of products) {
    const next = {
      description_sv: sanitizePublicCopy(row.description_sv),
      description_en: sanitizePublicCopy(row.description_en),
      detail_intro_sv: sanitizePublicCopy(row.detail_intro_sv),
      detail_intro_en: sanitizePublicCopy(row.detail_intro_en),
      detail_bullets_json: sanitizePublicCopy(row.detail_bullets_json),
      specs_json: sanitizePublicCopy(row.specs_json),
      label_sv: sanitizePublicCopy(row.label_sv),
      label_en: sanitizePublicCopy(row.label_en),
    };
    if (
      next.description_sv === row.description_sv &&
      next.description_en === row.description_en &&
      next.detail_intro_sv === row.detail_intro_sv &&
      next.detail_intro_en === row.detail_intro_en &&
      next.detail_bullets_json === row.detail_bullets_json &&
      next.specs_json === row.specs_json &&
      next.label_sv === row.label_sv &&
      next.label_en === row.label_en
    ) {
      continue;
    }
    update.run(
      next.description_sv,
      next.description_en,
      next.detail_intro_sv,
      next.detail_intro_en,
      next.detail_bullets_json,
      next.specs_json,
      next.label_sv,
      next.label_en,
      row.id,
    );
  }
}

function migrateLegacyOpeningHours(database: SqliteDb) {
  const row = database
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("contact_info") as { value: string } | undefined;
  if (!row?.value?.trim()) return;
  try {
    const parsed = JSON.parse(row.value) as { hoursSv?: string; hoursEn?: string };
    const oldSv = "Mån–fre: 10:00–18:00\nLör: 11:00–15:00\nSön: stängt";
    const oldEn = "Mon–Fri: 10:00–18:00\nSat: 11:00–15:00\nSun: closed";
    let changed = false;
    if ((parsed.hoursSv || "").trim() === oldSv) {
      parsed.hoursSv = "Mån–fre: 09:00–18:00\nLör: 10:00–15:00\nSön: stängt";
      changed = true;
    }
    if ((parsed.hoursEn || "").trim() === oldEn) {
      parsed.hoursEn = "Mon–Fri: 09:00–18:00\nSat: 10:00–15:00\nSun: closed";
      changed = true;
    }
    if (!changed) return;
    database
      .prepare(
        `UPDATE site_settings SET value = ?, updated_at = datetime('now') WHERE key = ?`,
      )
      .run(JSON.stringify(parsed), "contact_info");
  } catch {
    // keep stored value if it is not JSON
  }
}

function seedIfEmpty(database: SqliteDb) {
  const count = database.prepare("SELECT COUNT(*) AS c FROM categories").get() as { c: number };
  if (count.c > 0) return;

  const insertCat = database.prepare(
    `INSERT INTO categories (slug, name_sv, name_en, priority) VALUES (?, ?, ?, ?)`,
  );
  insertCat.run("entrance", "Ytterdörrar", "Entrance doors", 5);
  insertCat.run("interior", "Innerdörrar", "Interior doors", 10);
  insertCat.run("hidden", "Dolda dörrar", "Hidden doors", 20);
  insertCat.run("flooring", "Golv", "Flooring", 30);

  const cats = database
    .prepare("SELECT id, slug FROM categories")
    .all() as { id: number; slug: string }[];
  const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  const insertProduct = database.prepare(`
    INSERT INTO products (
      slug, name, category_id, image, gallery_json,
      label_sv, label_en, material_sv, material_en,
      finish_sv, finish_en, hardware_sv, hardware_en,
      colors_json, description_sv, description_en,
      detail_intro_sv, detail_intro_en, detail_bullets_json, specs_json,
      price_sek, featured, published, priority
    ) VALUES (
      @slug, @name, @category_id, @image, @gallery_json,
      @label_sv, @label_en, @material_sv, @material_en,
      @finish_sv, @finish_en, @hardware_sv, @hardware_en,
      @colors_json, @description_sv, @description_en,
      @detail_intro_sv, @detail_intro_en, @detail_bullets_json, @specs_json,
      @price_sek, @featured, @published, @priority
    )
  `);

  const seed = getStaticCatalogSeed();
  const tx = database.transaction(() => {
    for (const p of seed) {
      insertProduct.run({
        ...p,
        category_id: catMap[p.category] ?? catMap.interior,
      });
    }
  });
  tx();
}

export type DbCategory = {
  id: number;
  slug: string;
  name_sv: string;
  name_en: string;
  priority: number;
  created_at: string;
  description_sv: string;
  description_en: string;
  extra_sv: string;
  extra_en: string;
  h1_sv: string;
  h1_en: string;
  meta_title_sv: string;
  meta_title_en: string;
  meta_description_sv: string;
  meta_description_en: string;
  meta_keywords_sv: string;
  meta_keywords_en: string;
  og_image: string;
};

export type DbSubcategory = {
  id: number;
  category_id: number;
  slug: string;
  name_sv: string;
  name_en: string;
  priority: number;
  created_at: string;
  category_slug?: string;
};

export type DbProduct = {
  id: number;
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
  availability: string;
  meta_title_sv: string;
  meta_title_en: string;
  meta_description_sv: string;
  meta_description_en: string;
  meta_keywords_sv: string;
  meta_keywords_en: string;
  og_image: string;
  h1_sv: string;
  h1_en: string;
  created_at: string;
  updated_at: string;
  category_slug?: string;
  category_name_en?: string;
  subcategory_slug?: string | null;
  subcategory_name_sv?: string | null;
  subcategory_name_en?: string | null;
};

export type DbInquiry = {
  id: number;
  name: string;
  phone: string;
  email: string;
  model: string;
  source: string;
  message: string;
  status: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  gclid: string;
  page_url: string;
  created_at: string;
  updated_at: string;
};

export type DbProductReview = {
  id: number;
  product_id: number;
  author_name: string;
  rating: number;
  title_sv: string;
  title_en: string;
  body_sv: string;
  body_en: string;
  published: number;
  created_at: string;
  updated_at: string;
};

export type DbOrder = {
  id: number;
  order_number: string;
  status: string;
  locale: string;
  customer_name: string;
  email: string;
  phone: string;
  street: string;
  postal_code: string;
  city: string;
  company_name: string;
  org_nr: string;
  note: string;
  payment_method: string;
  delivery_method: string;
  delivery_label: string;
  delivery_price_sek: number | null;
  delivery_price_confirmed: number;
  subtotal_sek: number;
  vat_sek: number;
  total_sek: number;
  items_json: string;
  created_at: string;
  updated_at: string;
};
