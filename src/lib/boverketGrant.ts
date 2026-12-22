export const BOVERKET_GRANT_URL =
  "https://www.boverket.se/sv/bidrag--garantier/bidrag-for-energieffektivisering-i-smahus/";

export const boverketGrantLong = {
  heading: "Bidrag från Boverket – kan gälla din nya ytterdörr",
  intro:
    "Bor du i villa, radhus eller parhus och ska byta ytterdörr? Då kan du ha rätt till bidrag för energieffektivisering i småhus.",
  bullets: [
    "Bidraget kan vara upp till 30 % av materialkostnaden, högst 60 000 kr per småhus – så länge det finns medel.",
    "Du ska äga och bo permanent i huset.",
    "Huset ska ha värdeår före 1990 och får inte vara anslutet till fjärrvärme.",
    "Bidraget gäller materialet, inte arbetet.",
    "Du ansöker själv. Länsstyrelsen i ditt län handlägger och tar beslutet, och ansökan ska in inom sex månader från att arbetet påbörjats.",
  ],
  disclaimer:
    "Home Hub betalar inte ut bidraget och kan inte garantera att du får det. Vi hjälper dig gärna med produktinformation och en offert där materialet är specificerat, så har du underlaget redo.",
  linkLabel: "Bidrag för energieffektivisering i småhus",
  linkLead: "Läs villkoren och ansök via Boverket:",
} as const;

export const boverketGrantShort = {
  body: "Bor du i småhus med värdeår före 1990 och utan fjärrvärme kan du ha rätt till bidrag från Boverket för materialet när du byter ytterdörr – upp till 30 %, högst 60 000 kr, så länge det finns medel. Du ansöker själv och länsstyrelsen beslutar. Home Hub betalar inte ut eller garanterar bidraget.",
  linkLabel: "Läs villkoren hos Boverket",
} as const;

export const boverketGrantLongEn = {
  heading: "Boverket grant – may apply to your new entrance door",
  intro:
    "Do you live in a detached house, terraced house or semi-detached house and plan to replace the entrance door? You may be eligible for a grant for energy efficiency in small houses.",
  bullets: [
    "The grant can be up to 30% of the material cost, capped at SEK 60,000 per small house – for as long as funds remain.",
    "You must own the house and live there permanently.",
    "The house must have a value year before 1990 and must not be connected to district heating.",
    "The grant covers the material, not the labour.",
    "You apply yourself. The county administrative board in your county processes and decides the application, which must be submitted within six months of the work starting.",
  ],
  disclaimer:
    "Home Hub does not pay out the grant and cannot guarantee that you will receive it. We are happy to help with product information and a quote that specifies the material, so you have the documentation ready.",
  linkLabel: "Grant for energy efficiency in small houses",
  linkLead: "Read the terms and apply via Boverket:",
} as const;

export const boverketGrantShortEn = {
  body: "If you live in a small house with a value year before 1990 and without district heating, you may be eligible for a Boverket grant for the material when you replace the entrance door – up to 30%, capped at SEK 60,000, for as long as funds remain. You apply yourself and the county administrative board decides. Home Hub does not pay out or guarantee the grant.",
  linkLabel: "Read the terms at Boverket",
} as const;

export function defaultEntranceCategoryExtra(locale: "sv" | "en"): string {
  if (locale === "en") {
    const g = boverketGrantLongEn;
    return [
      g.heading,
      "",
      g.intro,
      "",
      ...g.bullets.map((b) => `• ${b}`),
      "",
      g.disclaimer,
      "",
      `${g.linkLead} ${g.linkLabel} (${BOVERKET_GRANT_URL})`,
    ].join("\n");
  }
  const g = boverketGrantLong;
  return [
    g.heading,
    "",
    g.intro,
    "",
    ...g.bullets.map((b) => `• ${b}`),
    "",
    g.disclaimer,
    "",
    `${g.linkLead} ${g.linkLabel} (${BOVERKET_GRANT_URL})`,
  ].join("\n");
}
