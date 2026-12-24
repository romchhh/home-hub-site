import { defaultEntranceCategoryExtra } from "@/lib/boverketGrant";

export type CategoryContentDefaults = {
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

const EMPTY: CategoryContentDefaults = {
  description_sv: "",
  description_en: "",
  extra_sv: "",
  extra_en: "",
  h1_sv: "",
  h1_en: "",
  meta_title_sv: "",
  meta_title_en: "",
  meta_description_sv: "",
  meta_description_en: "",
  meta_keywords_sv: "",
  meta_keywords_en: "",
  og_image: "",
};

const BY_SLUG: Record<string, CategoryContentDefaults> = {
  apartment: {
    description_sv:
      "Säkerhetsdörrar i stål för lägenhetens entré. Alla modeller har inbrottsskydd i klass RC3, brandklass EI30 och ljudisolering Rw 43 dB. Dörren tillverkas efter dina mått. Välkommen till showroomet i Sundbyberg, så hjälper vi dig att välja modell, yta och beslag.",
    description_en:
      "Steel security doors for apartment entrances. Every model offers RC3 burglary resistance, EI30 fire rating and Rw 43 dB sound insulation. Each door is made to your measurements. Visit the showroom in Sundbyberg and we will help you choose model, finish and hardware.",
    extra_sv: "",
    extra_en: "",
    h1_sv: "Lägenhetsdörrar",
    h1_en: "Apartment doors",
    meta_title_sv: "Lägenhetsdörrar RC3 och EI30 — showroom i Sundbyberg",
    meta_title_en: "Apartment doors RC3 and EI30 — showroom in Sundbyberg",
    meta_description_sv:
      "Lägenhetsdörrar i stål med inbrottsskydd RC3, brandklass EI30 och ljudisolering Rw 43 dB. Tillverkas efter dina mått. Showroom i Sundbyberg.",
    meta_description_en:
      "Steel apartment doors with RC3 burglary resistance, EI30 fire rating and Rw 43 dB sound insulation. Made to measure. Showroom in Sundbyberg.",
    meta_keywords_sv: "lägenhetsdörrar, säkerhetsdörr, RC3, EI30, Sundbyberg, Stockholm",
    meta_keywords_en: "apartment doors, security door, RC3, EI30, Sundbyberg, Stockholm",
    og_image: "/images/og-home-hub.jpg",
  },
  entrance: {
    description_sv:
      "Ytterdörrar till villa, radhus och lägenhet. Jämför modeller i showroomet i Sundbyberg och få en offert efter mått och specifikation.",
    description_en:
      "Entrance doors for houses, terraces and apartments. Compare models in the Sundbyberg showroom and get a quote after measurements and specification.",
    extra_sv: defaultEntranceCategoryExtra("sv"),
    extra_en: defaultEntranceCategoryExtra("en"),
    h1_sv: "Ytterdörrar",
    h1_en: "Entrance doors",
    meta_title_sv: "Ytterdörrar — showroom i Sundbyberg",
    meta_title_en: "Entrance doors — showroom in Sundbyberg",
    meta_description_sv:
      "Ytterdörrar och lägenhetsdörrar i Home Hub-showroomet i Sundbyberg. Se modeller, material och beslag innan du beställer.",
    meta_description_en:
      "Entrance doors and apartment doors in the Home Hub showroom in Sundbyberg. See models, materials and hardware before you order.",
    meta_keywords_sv: "ytterdörrar, lägenhetsdörrar, Sundbyberg, Stockholm",
    meta_keywords_en: "entrance doors, apartment doors, Sundbyberg, Stockholm",
    og_image: "/images/og-home-hub.jpg",
  },
  interior: {
    description_sv:
      "Innerdörrar med tydlig karaktär — målade, fanerade och måttanpassade. Se utföranden i showroomet i Sundbyberg.",
    description_en:
      "Interior doors with a clear character — painted, veneered and made to measure. See finishes in the Sundbyberg showroom.",
    extra_sv: "",
    extra_en: "",
    h1_sv: "Innerdörrar",
    h1_en: "Interior doors",
    meta_title_sv: "Innerdörrar — showroom i Sundbyberg",
    meta_title_en: "Interior doors — showroom in Sundbyberg",
    meta_description_sv:
      "Innerdörrar för hem och projekt. Jämför ytor, karmar och beslag i showroomet i Sundbyberg.",
    meta_description_en:
      "Interior doors for homes and projects. Compare finishes, frames and hardware in the Sundbyberg showroom.",
    meta_keywords_sv: "innerdörrar, Sundbyberg, Stockholm",
    meta_keywords_en: "interior doors, Sundbyberg, Stockholm",
    og_image: "/images/og-home-hub.jpg",
  },
  hidden: {
    description_sv:
      "Dolda dörrar som ligger i liv med väggen. Se hur karmen och beslagen fungerar i showroomet i Sundbyberg.",
    description_en:
      "Concealed doors that sit flush with the wall. See how the frame and hardware work in the Sundbyberg showroom.",
    extra_sv: "",
    extra_en: "",
    h1_sv: "Dolda dörrar",
    h1_en: "Hidden doors",
    meta_title_sv: "Dolda dörrar — showroom i Sundbyberg",
    meta_title_en: "Hidden doors — showroom in Sundbyberg",
    meta_description_sv:
      "Dolda dörrar med osynlig karm. Upplev utförandet i Home Hub-showroomet i Sundbyberg.",
    meta_description_en:
      "Concealed doors with a hidden frame. See the finish in the Home Hub showroom in Sundbyberg.",
    meta_keywords_sv: "dolda dörrar, Sundbyberg, Stockholm",
    meta_keywords_en: "hidden doors, concealed doors, Sundbyberg, Stockholm",
    og_image: "/images/og-home-hub.jpg",
  },
  flooring: {
    description_sv:
      "Parkett och golv som möter dörr och list. Jämför mönster och träslag i showroomet i Sundbyberg.",
    description_en:
      "Parquet and flooring that meet the door and skirting. Compare patterns and wood species in the Sundbyberg showroom.",
    extra_sv: "",
    extra_en: "",
    h1_sv: "Golv",
    h1_en: "Flooring",
    meta_title_sv: "Golv och parkett — showroom i Sundbyberg",
    meta_title_en: "Flooring and parquet — showroom in Sundbyberg",
    meta_description_sv:
      "Parkettgolv i fiskben, chevron och plank. Se mönster och prover i showroomet i Sundbyberg.",
    meta_description_en:
      "Parquet flooring in herringbone, chevron and plank. See patterns and samples in the Sundbyberg showroom.",
    meta_keywords_sv: "parkett, golv, Sundbyberg, Stockholm",
    meta_keywords_en: "parquet, flooring, Sundbyberg, Stockholm",
    og_image: "/images/floors/chevron/01.jpg",
  },
};

export function categoryContentDefaults(slug: string): CategoryContentDefaults {
  return { ...EMPTY, ...(BY_SLUG[slug] || {}) };
}

export function categoryPublicPath(slug: string): string {
  return `/kategori/${slug}`;
}
