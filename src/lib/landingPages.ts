import type { Locale } from "@/lib/i18n";

export type LandingKey = "hidden" | "entrance" | "apartment" | "showroom";

type Copy = {
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  title: string;
  titleEm: string;
  lead: string;
  facts: { title: string; text: string }[];
  modelsTitle: string;
  faq: { question: string; answer: string }[];
};

export type LandingPage = {
  key: LandingKey;
  /** Catalogue category; the showroom page has none. */
  category: string | null;
  paths: Record<Locale, string>;
  copy: Record<Locale, Copy>;
};

const delivery = {
  sv: {
    question: "Hur lång är leveranstiden?",
    answer:
      "Beräknad leveranstid är 6–10 veckor från orderbekräftelsen, eftersom dörren tillverkas på beställning. Hemleverans i Storstockholm kostar 750 kr. Till övriga Sverige bekräftar vi kostnaden separat, och du kan alltid hämta i showroomet i Sundbyberg utan kostnad.",
  },
  en: {
    question: "How long is the delivery time?",
    answer:
      "The estimated delivery time is 6–10 weeks from the order confirmation, because the door is made to order. Home delivery in Greater Stockholm costs SEK 750. For the rest of Sweden we confirm the cost separately, and you can always collect from the showroom in Sundbyberg at no charge.",
  },
};

const mounting = {
  sv: {
    question: "Ingår montering?",
    answer:
      "Nej, montering ingår inte i priset om det inte står i offerten. Berätta gärna om du vill ha hjälp med den, så tar vi upp det i offerten.",
  },
  en: {
    question: "Is installation included?",
    answer:
      "No, installation is not included in the price unless the quote says so. Tell us if you would like help with it and we will cover it in the quote.",
  },
};

export const LANDING_PAGES: LandingPage[] = [
  {
    key: "hidden",
    category: "hidden",
    paths: { sv: "/dolda-dorrar", en: "/concealed-doors" },
    copy: {
      sv: {
        metaTitle: "Dolda dörrar med aluminiumkant och osynlig karm",
        metaDescription:
          "Dolda dörrar som ligger i liv med väggen. Aluminiumkant, karm utan synliga foder och yta i målad MDF, faner eller lackerat glas. Showroom i Sundbyberg.",
        breadcrumb: "Dolda dörrar",
        title: "Dolda dörrar",
        titleEm: "i liv med väggen.",
        lead: "Ingen synlig karm och inga foder, bara en ren yta. Du väljer om dörren ska smälta in i väggen eller bli det man lägger märke till.",
        facts: [
          {
            title: "Kant i aluminium",
            text: "En tunn aluminiumkant runt dörrbladet ger skarpa linjer och skyddar kanten där en dörr annars slits först.",
          },
          {
            title: "Karm som inte syns",
            text: "Karmen byggs in i väggen, så att dörrblad och vägg hamnar i samma plan. Därför är det bra att bestämma sig innan väggen är klar.",
          },
          {
            title: "Ytan du vill ha",
            text: "Grundad för målning på plats, färdigmålad, fanerad eller med lackerat glas. Vill du ha samma kulör som väggen målar vi i RAL eller NCS.",
          },
        ],
        modelsTitle: "Våra dolda dörrar",
        faq: [
          {
            question: "När i renoveringen behöver jag bestämma mig?",
            answer:
              "Helst innan väggen gipsas och spacklas, eftersom karmen monteras i själva väggen. Kom gärna förbi med ritning eller mått, så går vi igenom vad som behöver förberedas.",
          },
          delivery.sv,
          mounting.sv,
        ],
      },
      en: {
        metaTitle: "Concealed doors with aluminium edge and hidden frame",
        metaDescription:
          "Concealed doors that sit flush with the wall. Aluminium edge, a frame without visible casing and painted MDF, veneer or lacquered glass. Showroom in Sundbyberg.",
        breadcrumb: "Concealed doors",
        title: "Concealed doors",
        titleEm: "flush with the wall.",
        lead: "No visible frame and no casing, just one clean surface. You decide whether the door blends into the wall or becomes the detail people notice.",
        facts: [
          {
            title: "Aluminium edge",
            text: "A slim aluminium edge around the leaf gives crisp lines and protects the spot where a door usually wears first.",
          },
          {
            title: "A frame you do not see",
            text: "The frame is built into the wall so that leaf and wall share the same plane. That is why it helps to decide before the wall is finished.",
          },
          {
            title: "The finish you want",
            text: "Primed for painting on site, painted, veneered or with lacquered glass. If you want the same colour as the wall, we paint in RAL or NCS.",
          },
        ],
        modelsTitle: "Our concealed doors",
        faq: [
          {
            question: "When in the renovation do I need to decide?",
            answer:
              "Preferably before the wall is boarded and plastered, because the frame is installed inside the wall itself. Bring a drawing or measurements and we will go through what needs to be prepared.",
          },
          delivery.en,
          mounting.en,
        ],
      },
    },
  },
  {
    key: "entrance",
    category: "entrance",
    paths: { sv: "/ytterdorrar", en: "/entrance-doors" },
    copy: {
      sv: {
        metaTitle: "Ytterdörrar i stål med termisk brytning, Ud 0,89",
        metaDescription:
          "Ytterdörrar i stål för villa och radhus. Termisk brytning, Ud 0,89 för enkeldörr och 0,97 för pardörr. Galvaniserat eller rostfritt stål. Showroom i Sundbyberg.",
        breadcrumb: "Ytterdörrar",
        title: "Ytterdörrar",
        titleEm: "som håller värmen.",
        lead: "En ytterdörr ska tåla vinter, regn och några tusen öppningar om året. Våra är byggda i stål med termisk brytning och tillverkas efter dina mått.",
        facts: [
          {
            title: "Ud 0,89 – och 0,97 för pardörr",
            text: "Ud-värdet visar hur mycket värme som läcker ut genom hela dörren. Ju lägre värde, desto bättre isolerar den.",
          },
          {
            title: "Termisk brytning",
            text: "Ett isolerande skikt skiljer utsidan från insidan. Då leds mindre kyla in genom karm och dörrblad.",
          },
          {
            title: "Två sorters stål",
            text: "Proof tillverkas i galvaniserat stål och Hardy i rostfritt stål. Vi hjälper dig att välja efter läge, väder och budget.",
          },
        ],
        modelsTitle: "Ett urval av våra ytterdörrar",
        faq: [
          {
            question: "Kan jag få bidrag när jag byter ytterdörr?",
            answer:
              "Bor du i småhus med värdeår före 1990 och utan fjärrvärme kan du ha rätt till bidrag från Boverket för materialet. Du ansöker själv och länsstyrelsen beslutar. Home Hub betalar inte ut eller garanterar bidraget.",
          },
          delivery.sv,
          mounting.sv,
        ],
      },
      en: {
        metaTitle: "Steel entrance doors with thermal break, Ud 0.89",
        metaDescription:
          "Steel entrance doors for houses. Thermal break, Ud 0.89 for a single door and 0.97 for a double door. Galvanised or stainless steel. Showroom in Sundbyberg.",
        breadcrumb: "Entrance doors",
        title: "Entrance doors",
        titleEm: "that keep the heat in.",
        lead: "An entrance door has to cope with winter, rain and a few thousand openings a year. Ours are built in steel with a thermal break and made to your measurements.",
        facts: [
          {
            title: "Ud 0.89 – and 0.97 for a double door",
            text: "The Ud value shows how much heat escapes through the whole door. The lower the value, the better it insulates.",
          },
          {
            title: "Thermal break",
            text: "An insulating layer separates the outside from the inside, so less cold is conducted through frame and leaf.",
          },
          {
            title: "Two kinds of steel",
            text: "Proof is made of galvanised steel and Hardy of stainless steel. We help you choose by location, weather and budget.",
          },
        ],
        modelsTitle: "A selection of our entrance doors",
        faq: [
          {
            question: "Can I get a grant when I replace my entrance door?",
            answer:
              "If you live in a small house with a value year before 1990 and without district heating, you may be eligible for a Boverket grant for the material. You apply yourself and the county administrative board decides. Home Hub does not pay out or guarantee the grant.",
          },
          delivery.en,
          mounting.en,
        ],
      },
    },
  },
  {
    key: "apartment",
    category: "apartment",
    paths: { sv: "/lagenhetsdorrar", en: "/apartment-doors" },
    copy: {
      sv: {
        metaTitle: "Säkerhetsdörr till lägenhet – RC3, EI30 och 43 dB",
        metaDescription:
          "Säkerhetsdörrar till lägenhet i stål. Inbrottsskydd RC3, brandklass EI30 och ljudisolering Rw 43 dB. Tillverkas efter dina mått. Showroom i Sundbyberg.",
        breadcrumb: "Lägenhetsdörrar",
        title: "Lägenhetsdörrar",
        titleEm: "som stänger ute.",
        lead: "Dörren mot trapphuset ska stå emot inbrott, brand och grannens hund. Alla våra lägenhetsdörrar klarar RC3, EI30 och Rw 43 dB, oavsett vilken modell du väljer.",
        facts: [
          {
            title: "RC3 mot inbrott",
            text: "RC3 är en europeisk klass för inbrottsskydd. Dörren är provad mot inbrottsförsök med verktyg som kofot och skruvmejsel.",
          },
          {
            title: "EI30 mot brand",
            text: "Dörren håller emot både eld och värme i minst 30 minuter. Det ger tid om det börjar brinna i trapphuset.",
          },
          {
            title: "Rw 43 dB mot ljud",
            text: "Steg, röster och hissen dämpas tydligt. Du märker störst skillnad om du har en äldre dörr i dag.",
          },
        ],
        modelsTitle: "Våra lägenhetsdörrar",
        faq: [
          {
            question: "Behöver jag fråga bostadsrättsföreningen?",
            answer:
              "Ja, gör det innan du beställer. Många föreningar har regler för hur dörren ska se ut mot trapphuset och vilken brandklass som krävs. Vi hjälper dig gärna med produktinformation att visa styrelsen.",
          },
          delivery.sv,
          mounting.sv,
        ],
      },
      en: {
        metaTitle: "Apartment security doors – RC3, EI30 and 43 dB",
        metaDescription:
          "Steel security doors for apartments. RC3 burglary resistance, EI30 fire rating and Rw 43 dB sound insulation. Made to measure. Showroom in Sundbyberg.",
        breadcrumb: "Apartment doors",
        title: "Apartment doors",
        titleEm: "that shut the rest out.",
        lead: "The door to the stairwell has to withstand burglary, fire and the neighbour’s dog. All our apartment doors meet RC3, EI30 and Rw 43 dB, whichever model you choose.",
        facts: [
          {
            title: "RC3 against burglary",
            text: "RC3 is a European class for burglary resistance. The door is tested against break-in attempts with tools such as a crowbar and a screwdriver.",
          },
          {
            title: "EI30 against fire",
            text: "The door holds back both flames and heat for at least 30 minutes. That buys time if a fire starts in the stairwell.",
          },
          {
            title: "Rw 43 dB against noise",
            text: "Footsteps, voices and the lift are clearly muted. The difference is greatest if you have an older door today.",
          },
        ],
        modelsTitle: "Our apartment doors",
        faq: [
          {
            question: "Do I need to ask my housing association?",
            answer:
              "Yes, please do so before you order. Many associations have rules for how the door should look from the stairwell and which fire rating is required. We are happy to provide product information for the board.",
          },
          delivery.en,
          mounting.en,
        ],
      },
    },
  },
  {
    key: "showroom",
    category: null,
    paths: { sv: "/showroom", en: "/showroom" },
    copy: {
      sv: {
        metaTitle: "Showroom i Sundbyberg – dörrar, golv och handtag",
        metaDescription:
          "Besök Home Hub på Fredensvägen 4C i Sundbyberg. Se och känn på dörrar, golv och handtag. Mån–fre 09–18, lör 10–15. Boka tid direkt på sidan.",
        breadcrumb: "Showroom",
        title: "Showroom",
        titleEm: "i Sundbyberg.",
        lead: "Stäng en dörr, dra handen över ytan och lägg golvprovet bredvid. Vissa saker går inte att avgöra på en skärm.",
        facts: [
          {
            title: "Ta med mått och bilder",
            text: "Ungefärliga mått räcker långt. En planritning eller några bilder från mobilen gör det lättare att hitta rätt.",
          },
          {
            title: "Jämför på plats",
            text: "Ställ dörr, golv och handtag bredvid varandra och se vad som fungerar ihop i samma ljus.",
          },
          {
            title: "Boka så har vi tid för dig",
            text: "Du är välkommen utan bokning när vi har öppet. Bokar du en tid kan vi förbereda modellerna du är nyfiken på.",
          },
        ],
        modelsTitle: "",
        faq: [],
      },
      en: {
        metaTitle: "Showroom in Sundbyberg – doors, flooring and handles",
        metaDescription:
          "Visit Home Hub at Fredensvägen 4C in Sundbyberg. See and feel doors, flooring and handles. Mon–Fri 09–18, Sat 10–15. Book a time on this page.",
        breadcrumb: "Showroom",
        title: "Showroom",
        titleEm: "in Sundbyberg.",
        lead: "Close a door, run your hand over the surface and lay the floor sample next to it. Some things cannot be judged on a screen.",
        facts: [
          {
            title: "Bring measurements and photos",
            text: "Rough measurements go a long way. A floor plan or a few phone photos make it easier to find the right solution.",
          },
          {
            title: "Compare on site",
            text: "Put door, floor and handle side by side and see what works together in the same light.",
          },
          {
            title: "Book and we have time for you",
            text: "You are welcome without a booking during opening hours. If you book, we can prepare the models you are curious about.",
          },
        ],
        modelsTitle: "",
        faq: [],
      },
    },
  },
];

/** Finds a landing page by its path in either language. */
export function landingByPath(path: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.paths.sv === path || page.paths.en === path);
}
