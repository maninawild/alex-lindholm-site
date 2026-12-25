type Media = {
  kind: "photo" | "poster";
  width: number;
  height: number;
  en: string;
  ru: string;
};

function photo(width: number, height: number, en: string, ru: string): Media {
  return { kind: "photo", width, height, en, ru };
}

const build = "/images/events/build-night-4";
const warsaw = "/images/events/sexxxess-night-warsaw";

export const eventMedia: Record<string, Media> = {
  "/images/events/dating-is-dead-localie/alex-localie-talk.webp": photo(1280, 960,
    "Alex Lindholm presenting Swipe Is Dead at Localie Hub Amsterdam",
    "Алекс Линдхольм с докладом Swipe Is Dead в Localie Hub Amsterdam"),
  "/images/events/megathon-amsterdam/startup-track.webp": photo(1266, 852,
    "Two presenters on the MEGATHON Startup Track finals stage at The HUBB in Amsterdam",
    "Два ведущих на сцене финала MEGATHON Startup Track в The HUBB в Амстердаме"),
  [`${build}/cover.jpg`]: {
    kind: "poster", width: 800, height: 800,
    en: "DAY42 Build Night #4 poster for Alex Lindholm’s talk on testing ideas",
    ru: "Афиша выступления Алекса Линдхольма о проверке идей на DAY42 Build Night № 4",
  },
  [`${build}/gallery-1.jpg`]: photo(3854, 2569,
    "The Build Night audience around the tables at Mollie in Amsterdam",
    "Гости Build Night за столиками в офисе Mollie в Амстердаме"),
  [`${build}/gallery-2.jpg`]: photo(3854, 2569,
    "Alex presenting to the audience at DAY42 Build Night",
    "Выступление Алекса перед гостями DAY42 Build Night"),
  [`${build}/gallery-3.jpg`]: photo(2048, 1365,
    "Two speakers demonstrating an idea on stage at Build Night",
    "Два спикера показывают свою идею на сцене Build Night"),
  [`${build}/gallery-4.jpg`]: photo(2048, 1365,
    "View across the crowded hall during the presentation",
    "Вид на полный зал во время выступления"),
  [`${build}/gallery-5.jpg`]: photo(2048, 1365,
    "A speaker addressing guests seated under the skylight at Mollie",
    "Выступление под стеклянной крышей офиса Mollie"),
  [`${build}/gallery-6.jpg`]: photo(3854, 2569,
    "A slide from the talk about testing ideas at Build Night",
    "Слайд из выступления о проверке идей на Build Night"),
  [`${build}/gallery-7.jpg`]: photo(3854, 2569,
    "Alex and a DAY42 host holding up a T-shirt on stage",
    "Алекс и ведущий DAY42 показывают футболку на сцене"),
  [`${build}/gallery-8.jpg`]: photo(3854, 2569,
    "Alex speaking into a microphone at Mollie in Amsterdam",
    "Алекс с микрофоном в офисе Mollie в Амстердаме"),
  [`${build}/gallery-9.jpg`]: photo(3854, 2569,
    "Build Night guests talking on the balcony",
    "Гости Build Night беседуют на балконе"),
  [`${warsaw}/cover.jpg`]: photo(1800, 1200,
    "Alex Lindholm pointing to a chart at SeXXXess Night in Warsaw",
    "Алекс Линдхольм объясняет диаграмму на SeXXXess Night в Варшаве"),
  [`${warsaw}/gallery-1.jpg`]: photo(1800, 1200,
    "Alex discussing dating apps at the Ū HUB event",
    "Алекс рассказывает о приложениях для знакомств на встрече Ū HUB"),
  [`${warsaw}/gallery-2.jpg`]: photo(1800, 1200,
    "The audience at Świetlica Wolności in Warsaw",
    "Зрители в зале Świetlica Wolności в Варшаве"),
  [`${warsaw}/gallery-3.jpg`]: photo(1800, 1200,
    "Guests in conversation beneath a neon sign",
    "Разговор гостей под неоновой вывеской"),
  [`${warsaw}/gallery-4.jpg`]: photo(1800, 1200,
    "A group of participants talking between sessions",
    "Участники беседуют в перерыве между выступлениями"),
  [`${warsaw}/gallery-5.jpg`]: photo(1800, 1200,
    "A speaker on the purple-lit stage at SeXXXess Night",
    "Спикер на сцене SeXXXess Night в фиолетовом свете"),
};

export const partnerMarks: Record<string, { file: string; dark?: boolean }> = {
  "Localie Hub Amsterdam": { file: "localie.svg" },
  InspireXchange: { file: "inspirexchange.svg", dark: true },
  GUIDE: { file: "guide.png" },
  svaha: { file: "svaha.svg" },
  TAG: { file: "tag.svg" },
  "Amsterdam Tech Week": { file: "atw.png" },
  "OpenAI Codex": { file: "openai.png" },
  Mollie: { file: "mollie.png" },
  Visa: { file: "visa.png" },
  Base44: { file: "base44.png" },
  Cognition: { file: "cognition.png" },
  Peak: { file: "peak.png" },
  Miro: { file: "miro.png" },
  Netlify: { file: "netlify.png" },
  "Consent Studio CMP": { file: "consent.svg" },
  Lovable: { file: "lovable.png" },
  "PHAM. Creative": { file: "pham.png" },
  WeExpert: { file: "weexpert.png", dark: true },
  "Fotando Global": { file: "fotando.png", dark: true },
  "Zubr Capital": { file: "zubr.png" },
};
