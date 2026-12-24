"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/dictionaries";
import type { DoorModel } from "@/data/models";
import { formatPublishedPrice } from "@/lib/formatPrice";
import { useDoorGalleryScroll } from "@/hooks/useDoorGalleryScroll";
import { localePath, type Locale } from "@/lib/i18n";
import { pickGalleryAlt } from "@/lib/imageAlt";
import { mediaUrl } from "@/lib/mediaUrl";
import type { ProductReview } from "@/lib/productReviewTypes";
import { categoryPublicPath } from "@/lib/categoryDefaults";
import { BackToCatalogButton } from "./BackToCatalogButton";
import { BoverketGrantBlock } from "./BoverketGrantBlock";
import { WhatsAppIcon } from "./ContactMessengers";
import { DoorRequestPill } from "./DoorRequestPill";
import { PhotoGalleryModal } from "./PhotoGalleryModal";
import { ProductCard } from "./ProductCard";
import { ProductPurchaseActions } from "./ProductPurchaseActions";
import { SaveModelToggle } from "./SaveModelToggle";
import { SavedItemsSection } from "./SavedItemsSection";

type TabId = "description" | "specs" | "warranty" | "reviews";

export function DoorDetailView({
  locale,
  dict,
  model,
  related,
  catalogModels,
  reviews = [],
  cartEnabled = true,
  availabilityNote,
  whatsappHref,
}: {
  locale: Locale;
  dict: Dictionary;
  model: DoorModel;
  related: DoorModel[];
  catalogModels: DoorModel[];
  reviews?: ProductReview[];
  cartEnabled?: boolean;
  /** Built on the server, because it contains an estimated date. */
  availabilityNote: string;
  whatsappHref: string;
}) {
  const c = dict.catalog;
  const d = dict.doorPage;
  const savedLabels = d.savedItems;
  const [activeImage, setActiveImage] = useState(0);
  const [gallerySlug, setGallerySlug] = useState(model.slug);
  const [tab, setTab] = useState<TabId>("description");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const heroGalleryRef = useRef<HTMLDivElement>(null);
  const thumbTrackRef = useRef<HTMLDivElement>(null);
  const programmaticScrollRef = useRef(false);

  if (model.slug !== gallerySlug) {
    setGallerySlug(model.slug);
    setActiveImage(0);
  }

  const priceLabel = formatPublishedPrice(locale, model.priceSek, {
    perSqm: model.category === "flooring",
    withFromPrefix: true,
    fromLabel: c.priceFrom,
  });
  const showPaintNote = model.category === "interior" || model.category === "hidden";
  const contactCta = dict.nav.contactCta;
  const gallery = model.gallery;

  useDoorGalleryScroll(heroGalleryRef, thumbTrackRef, activeImage, gallery.length, model.slug);

  function slideWidth(el: HTMLDivElement) {
    const slide = el.querySelector<HTMLElement>(".door-hero-slide");
    return slide?.offsetWidth || el.clientWidth || 1;
  }

  function goToImage(index: number) {
    const next = Math.max(0, Math.min(gallery.length - 1, index));
    programmaticScrollRef.current = true;
    setActiveImage(next);
    const el = heroGalleryRef.current;
    if (el) {
      el.scrollTo({ left: next * slideWidth(el), behavior: "auto" });
    }
    window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 80);
  }

  function handleHeroScroll() {
    if (programmaticScrollRef.current) return;
    const el = heroGalleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / slideWidth(el));
    if (index !== activeImage && index >= 0 && index < gallery.length) {
      setActiveImage(index);
    }
  }

  function openGalleryModal() {
    setGalleryOpen(true);
  }
  const specRows = useMemo(() => {
    const rows: [string, string][] = [
      [c.material, model.material],
      [c.finish, model.finish],
      [c.hardware, model.hardware],
    ];
    const specPrice = formatPublishedPrice(locale, model.priceSek, {
      perSqm: model.category === "flooring",
    });
    if (specPrice) rows.push([c.priceLabel, specPrice]);
    rows.push(...model.specs.map((s) => [s.label, s.value] as [string, string]));
    return rows;
  }, [c, model, locale]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: d.tabs.description },
    { id: "specs", label: d.tabs.specs },
    { id: "warranty", label: d.tabs.warranty },
    { id: "reviews", label: d.tabs.reviews },
  ];

  const categoryHref = localePath(locale, categoryPublicPath(model.category));
  const categoryLabel = model.subcategory?.name
    ? `${model.label}`
    : model.label;

  return (
    <div className="door-page">
      <BackToCatalogButton
        locale={locale}
        label={d.backToCatalog}
        fallbackHref={categoryHref}
      />
      <nav className="door-breadcrumb text-label text-muted" aria-label="Breadcrumb">
        <Link href={localePath(locale, "/")}>{dict.nav.home}</Link>
        <span aria-hidden> / </span>
        <Link href={localePath(locale, "/catalog")}>{c.breadcrumb}</Link>
        <span aria-hidden> / </span>
        <Link href={categoryHref}>{categoryLabel}</Link>
        <span aria-hidden> / </span>
        <span>{model.h1 || model.name}</span>
      </nav>

      <div className="door-hero">
        <div className="door-hero-media">
          <div className="door-hero-main">
            <div
              ref={heroGalleryRef}
              className="door-hero-gallery"
              onScroll={handleHeroScroll}
            >
              {gallery.map((key, index) => (
                <div key={`${key}-${index}`} className="door-hero-slide">
                  <Image
                    src={mediaUrl(key)}
                    alt={pickGalleryAlt(locale, model.name, index, gallery.length)}
                    fill
                    priority={index === 0}
                    className="door-hero-image object-contain"
                    sizes="(max-width: 768px) 100vw, 55vw"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
            {gallery.length > 1 ? (
              <>
                <div className="door-hero-gallery-nav">
                  <button
                    type="button"
                    className="door-hero-gallery-nav-btn"
                    aria-label={locale === "sv" ? "Föregående bild" : "Previous image"}
                    disabled={activeImage <= 0}
                    onClick={() => goToImage(activeImage - 1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="door-hero-gallery-nav-btn"
                    aria-label={locale === "sv" ? "Nästa bild" : "Next image"}
                    disabled={activeImage >= gallery.length - 1}
                    onClick={() => goToImage(activeImage + 1)}
                  >
                    ›
                  </button>
                </div>
                <span className="product-gallery-scroll-hint door-hero-scroll-hint" aria-hidden>
                  ← →
                </span>
              </>
            ) : null}
            <button
              type="button"
              className="door-hero-gallery-open"
              aria-label={d.openGallery}
              onClick={openGalleryModal}
            >
              ⤢
            </button>
          </div>
          <div
            ref={thumbTrackRef}
            className="door-gallery-track"
            role="list"
            aria-label="Product images"
          >
            {gallery.map((key, index) => (
              <button
                key={`${key}-${index}`}
                type="button"
                className={`door-gallery-thumb ${index === activeImage ? "door-gallery-thumb--active" : ""}`}
                aria-label={`Image ${index + 1}`}
                aria-pressed={index === activeImage}
                onClick={() => goToImage(index)}
              >
                <Image
                  src={mediaUrl(key)}
                  alt={pickGalleryAlt(locale, model.name, index, gallery.length)}
                  width={120}
                  height={120}
                  className="door-gallery-thumb-img object-cover object-center"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="door-hero-info">
          <span className="product-tag door-hero-tag">
            {model.subcategory?.name || model.label}
          </span>
          <h1 className="door-hero-title">{model.h1 || model.name}</h1>
          <p className="door-hero-price">{priceLabel || d.priceOnRequest}</p>
          <p className="door-hero-availability text-body-sm text-muted">
            {availabilityNote}
          </p>
          <p className="door-hero-lead text-body-sm text-muted">{model.description}</p>
          {showPaintNote ? (
            <p className="door-paint-note text-body-sm text-muted">{d.paintColorNote}</p>
          ) : null}
          {model.category === "entrance" ? (
            <BoverketGrantBlock locale={locale} variant="short" />
          ) : null}

          <SaveModelToggle
            slug={model.slug}
            addLabel={savedLabels.add}
            removeLabel={savedLabels.remove}
            inListLabel={savedLabels.inList}
            className="door-save-model-toggle"
          />

          <div className="door-hero-actions">
            <ProductPurchaseActions
              locale={locale}
              dict={dict}
              model={model}
              cartEnabled={cartEnabled}
            />
            {model.priceSek > 0 && cartEnabled && model.purchasable !== false ? (
              <DoorRequestPill
                label={contactCta}
                modelName={model.name}
                className="door-cta door-cta--secondary"
              />
            ) : null}
            <DoorRequestPill
              label={d.bookVisit}
              modelName={model.name}
              intent="visit"
              className="door-cta door-cta--secondary"
            />
            <a
              href={whatsappHref}
              className="door-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              data-model={model.slug}
            >
              <WhatsAppIcon />
              {d.whatsapp}
            </a>
          </div>
        </div>
      </div>

      <section className="door-tabs-section" aria-label={d.tabs.description}>
        <div className="door-tabs" role="tablist">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`door-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`door-panel-${item.id}`}
              className={`door-tab ${tab === item.id ? "door-tab--active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="door-tab-panels">
          {tab === "description" ? (
            <div
              role="tabpanel"
              id="door-panel-description"
              aria-labelledby="door-tab-description"
              className="door-tab-panel"
            >
              <p className="door-detail-intro">{model.detailIntro}</p>
              <h2 className="door-detail-subtitle">{d.advantagesTitle}</h2>
              <ul className="door-detail-list">
                {model.detailBullets.map((bullet) => (
                  <li key={bullet.title}>
                    <strong>{bullet.title}</strong>
                    <span> — {bullet.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "specs" ? (
            <div
              role="tabpanel"
              id="door-panel-specs"
              aria-labelledby="door-tab-specs"
              className="door-tab-panel"
            >
              <dl className="door-spec-table">
                {specRows.map(([label, value]) => (
                  <div key={label} className="door-spec-row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {tab === "warranty" ? (
            <div
              role="tabpanel"
              id="door-panel-warranty"
              aria-labelledby="door-tab-warranty"
              className="door-tab-panel"
            >
              <h2 className="door-detail-subtitle">{d.warrantyTitle}</h2>
              <p className="text-body-sm text-muted">{d.warrantyText}</p>
              <ul className="door-detail-list door-detail-list--compact">
                {d.warrantyBullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "reviews" ? (
            <div
              role="tabpanel"
              id="door-panel-reviews"
              aria-labelledby="door-tab-reviews"
              className="door-tab-panel"
            >
              {reviews.length === 0 ? (
                <p className="text-body-sm text-muted">{d.reviewsEmpty}</p>
              ) : (
                <ul className="door-reviews">
                  {reviews.map((review) => (
                    <li key={review.id} className="door-review">
                      <div className="door-review-meta">
                        <span className="door-review-author">
                          {review.authorName}
                        </span>
                        <span
                          className="door-review-stars"
                          aria-label={`${review.rating} / 5`}
                        >
                          {"★".repeat(review.rating)}
                          <span className="door-review-stars-empty">
                            {"☆".repeat(5 - review.rating)}
                          </span>
                        </span>
                        <time
                          className="door-review-date"
                          dateTime={review.createdAt}
                        >
                          {new Date(review.createdAt + "Z").toLocaleDateString(
                            locale === "en" ? "en-GB" : "sv-SE",
                            { year: "numeric", month: "short", day: "numeric" },
                          )}
                        </time>
                      </div>
                      {review.title ? (
                        <h3 className="door-review-title">{review.title}</h3>
                      ) : null}
                      <p className="door-review-body">{review.body}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </section>

      <SavedItemsSection
        locale={locale}
        dict={dict}
        catalogModels={catalogModels}
        currentSlug={model.slug}
      />

      {related.length > 0 ? (
        <section className="door-related site-section--tight-top">
          <div className="section-heading">
            <div>
              <h2 className="type-section-title">{d.relatedTitle}</h2>
              <p className="mt-2 text-body-sm text-muted">{d.relatedSubtitle}</p>
            </div>
          </div>
          <div className="door-related-grid catalog-products">
            {related.map((item) => (
              <ProductCard
                key={item.slug}
                locale={locale}
                model={item}
                priceFromLabel={c.priceFrom}
                detailsLabel={c.details}
                closeLabel={dict.nav.close}
                allowSave
                saveLabels={{
                  add: savedLabels.addShort,
                  remove: savedLabels.removeItem,
                  inList: savedLabels.inList,
                }}
              />
            ))}
          </div>
        </section>
      ) : null}
      <PhotoGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        title={model.name}
        images={gallery}
        initialIndex={activeImage}
        closeLabel={dict.nav.close}
      />

      <div
        className="door-mobile-order-bar"
        aria-label={
          cartEnabled && model.purchasable !== false && model.priceSek > 0
            ? dict.doorPage.addToCart
            : dict.doorPage.inquireCta
        }
      >
        <p className="door-mobile-order-bar__meta">
          <span className="door-mobile-order-bar__name">{model.name}</span>
          {priceLabel ? (
            <span className="door-mobile-order-bar__price">{priceLabel}</span>
          ) : (
            <span className="door-mobile-order-bar__price">{d.priceOnRequest}</span>
          )}
        </p>
        <ProductPurchaseActions
          locale={locale}
          dict={dict}
          model={model}
          cartEnabled={cartEnabled}
          sticky
        />
      </div>
    </div>
  );
}
