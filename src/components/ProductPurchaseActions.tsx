"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import type { DoorModel } from "@/data/models";
import type { Dictionary } from "@/dictionaries";
import { depositTexts } from "@/lib/deposit";
import { localePath, type Locale } from "@/lib/i18n";
import { trackMetaAddToCart } from "@/lib/metaPixel";
import { commercePath } from "@/lib/routes";
import { DoorRequestPill } from "./DoorRequestPill";
import { Pill } from "./Pill";

export function canPurchaseProduct(
  cartEnabled: boolean,
  model: Pick<DoorModel, "priceSek" | "purchasable">,
): boolean {
  return cartEnabled && model.purchasable !== false && model.priceSek > 0;
}

export function ProductPurchaseActions({
  locale,
  dict,
  model,
  cartEnabled,
  sticky = false,
}: {
  locale: Locale;
  dict: Dictionary;
  model: DoorModel;
  cartEnabled: boolean;
  sticky?: boolean;
}) {
  const router = useRouter();
  const { items, addItem, openDrawer } = useCart();
  const [added, setAdded] = useState(false);
  const purchasable = canPurchaseProduct(cartEnabled, model);
  const ctaClass = sticky
    ? "door-cta door-cta--primary door-cta--sticky"
    : "door-cta door-cta--primary";
  const secondaryClass = sticky
    ? "door-cta door-cta--secondary door-cta--sticky"
    : "door-cta door-cta--secondary";

  function addCurrent() {
    addItem({
      slug: model.slug,
      name: model.name,
      image: model.image,
      priceSek: model.priceSek,
      category: model.category,
    });
    trackMetaAddToCart(model.slug, model.priceSek);
  }

  if (!purchasable) {
    return (
      <DoorRequestPill
        label={model.priceSek > 0 ? dict.nav.contactCta : dict.doorPage.inquireCta}
        modelName={model.name}
        className={ctaClass}
      />
    );
  }

  return (
    <div className={`door-purchase-actions ${sticky ? "door-purchase-actions--sticky" : ""}`}>
      <Pill
        className={ctaClass}
        onClick={() => {
          addCurrent();
          setAdded(true);
          openDrawer();
        }}
      >
        {added ? dict.doorPage.addedToCart : dict.doorPage.addToCart}
      </Pill>
      <Pill
        outline
        className={secondaryClass}
        onClick={() => {
          // Buying a door that is already in the cart must not order it twice.
          if (!items.some((item) => item.slug === model.slug)) addCurrent();
          router.push(localePath(locale, commercePath(locale, "checkout")));
        }}
      >
        {dict.doorPage.buyNow}
      </Pill>
      {sticky ? null : <p className="door-deposit-note">{depositTexts(locale).product}</p>}
    </div>
  );
}
