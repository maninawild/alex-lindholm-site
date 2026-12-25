import { linkBrandMentions } from "@/lib/brand-links";
import { translator, localizedHref, type Locale } from "@/lib/i18n";
import { localizeTree } from "@/lib/i18n/tree";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { TestimonialsSection } from "@/components/testimonials-section";
import { TripPartnershipNote } from "@/components/trip-reviews";
import { siteUrl } from "@/lib/site";

const whatsappUrl = "https://wa.me/message/4OIGQ3FHUZQSD1";

export const metadata: Metadata = {
  title: "Hoge Veluwe",
  description:
    "Поездка в национальный парк Hoge Veluwe и музей Крёллер-Мюллер 3 и 17 октября 2026 года.",
  alternates: { canonical: `${siteUrl}/ru/trips/hoge-veluwe` },
  openGraph: {
    title: "Hoge Veluwe: Ван Гог и осенний парк",
    description: "Ван Гог, велосипеды, осенний лес и музей Крёллер-Мюллер.",
    url: "/ru/trips/hoge-veluwe",
    type: "website",
  },
};

const dates = [
  { iso: "2026-10-03", date: "3 октября", time: "08:00–21:00", places: 2 },
  { iso: "2026-10-17", date: "17 октября", time: "08:00–21:00", places: 4 },
] as const;

const gallery = [
  { src: "/media/trips/IMG_1971.jpeg", ru: "Посетитель рядом с фигурой волка", en: "A visitor beside a wolf exhibit", width: 720, height: 1280 },
  { src: "/media/trips/IMG_1965.jpeg", ru: "Участник поездки в стеклянной кабине", en: "A visitor inside a glass booth", width: 864, height: 1536 },
  { src: "/media/trips/IMG_1955.jpeg", ru: "Посетитель рассматривает пейзаж в музее Крёллер-Мюллер", en: "A visitor studying a landscape at the Kröller-Müller Museum", width: 720, height: 1280 },
  { src: "/media/trips/IMG_1946.jpeg", ru: "Скульптура шагающего человека в музейном зале", en: "Sculpture of a walking figure in the museum gallery", width: 1152, height: 1536 },
  { src: "/media/trips/hoge-veluwe-bridge.webp", ru: "Два человека на деревянном мостике в лесу Хоге-Велюве", en: "Two visitors on a wooden footbridge in the Hoge Veluwe forest", width: 1152, height: 1536 },
  { src: "/media/trips/IMG_2680.jpeg", ru: "Прогулка вдоль воды в парке Хоге-Велюве", en: "Two visitors walking along the water in Hoge Veluwe", width: 1536, height: 1152 },
  { src: "/media/trips/IMG_2683.jpeg", ru: "Дорожка через пустошь под облачным небом", en: "A path across the heath under a cloudy sky", width: 1152, height: 1536 },
  { src: "/media/trips/IMG_2677.jpeg", ru: "Участники поездки на мостике у сосен", en: "Visitors on a footbridge among pine trees", width: 1152, height: 1536 },
] as const;

export function HogeVeluweTripPage({locale = "ru"}: {locale?:Locale}) {
  const t = translator(locale);
  const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Amsterdam",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const archived = dates.every(item => item.iso < today);
  return linkBrandMentions(localizeTree((
    <main lang={locale} className="bg-white text-ink">
      <SiteHeader contentLanguage={locale} transparentAtTop={false} />

      <section className="relative min-h-[68svh] overflow-hidden bg-ink text-white">
        <Image src="/media/alex/alex-travel-01.jpg" alt="Поездка с Алексом Линдхольмом" fill priority sizes="100vw" className="object-cover object-[55%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,19,26,0.94)_0%,rgba(16,19,26,0.70)_48%,rgba(16,19,26,0.22)_82%)]" />
        <div className="relative z-10 mx-auto flex min-h-[68svh] max-w-7xl flex-col justify-end px-5 pb-10 pt-28 sm:px-8 sm:pb-16">
          <Link href={localizedHref("/trips", locale)} className="mb-8 text-sm font-semibold text-white/72 hover:text-white">← Все поездки</Link>
          <h1 className="max-w-4xl text-4xl font-medium leading-[1.04] tracking-[-0.035em] text-balance sm:text-6xl">Hoge Veluwe: Ван Гог и осенний парк</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/82 sm:text-lg">Однодневная поездка в музей Крёллер-Мюллер и национальный парк.</p>
        </div>
      </section>

      <section className="border-b border-ink/10 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper">{archived ? "Архив поездки" : "Бронирование"}</p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em]">{archived ? "Даты поездки уже прошли" : "Выберите дату"}</h2>
            </div>
            <p className="text-sm text-graphite/68"><strong className="text-ink">€90</strong> Гаага и Роттердам · <strong className="text-ink">€99</strong> Амстердам</p>
          </div>
          <div>
            {dates.map((item) => (
              <article key={item.date} className="grid gap-4 border-b border-ink/10 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-8">
                <div>
                  <p className="text-lg font-semibold">{item.date}</p>
                  <p className="mt-1 text-sm text-graphite/68">{item.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5" aria-hidden="true">
                    {[0, 1, 2, 3].map((place) => <span key={place} className={`h-2.5 w-7 rounded-full ${place < item.places ? "bg-copper" : "bg-ink/10"}`} />)}
                  </div>
                  <p className="whitespace-nowrap text-sm font-semibold">{item.iso < today ? "Дата прошла" : `${item.places} ${locale === "ru" ? "места" : "places"}`}</p>
                </div>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-md bg-blue-50 px-5 text-sm font-semibold text-graphite transition hover:bg-electric">{item.iso < today ? "Спросить о следующей поездке" : "Я еду!"}</a>
              </article>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-graphite/68">В цену включены билеты в национальный парк и музей, а также транспорт. При покупке билета укажите свой адрес.</p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper">О поездке</p>
          </div>
          <article className="max-w-3xl space-y-6 text-base leading-8 text-graphite/86 sm:text-lg">
            <p className="text-xl font-semibold leading-8 text-ink sm:text-2xl">Все 88 картин Ван Гога из частной коллекции Крёллер-Мюллер впервые за 40 лет показывают вместе - уникальный шанс успеть до конца декабря.</p>
            <p>Музей находится в одном из самых интересных национальных парков Нидерландов – Hoge Veluwe.</p>
            <p>Идеальный повод ехать: велосипеды и осенний лес, глоток живой природы охраняемого заповедника, полноценный доступный взору Ван Гог, ну и загадка дня - что же у нас багажнике (сюрприз-сюрприз).</p>
            <p>Мы неформально познакомимся, узнаем об истории создания парка и коллекции, проведем успокаивающий и вдохновляющий день в лесном музее, полакомимся локальным обедом в заповедном ресторане. У нас будет возможность самостоятельно побродить по лесу. Внимание - проверяйте актуальный прогноз погоды и если нужно, возьмите дождевик. Парк и музей прекрасны в любую погоду - проверено.</p>
            <p>В национальном парке мы возьмем велосипеды, чтобы передвигаться быстро и независимо, посетим подземный музей заповедника, локальный Ресторан, музей искусства семейства Кроллер Мюллер, музей под открытым небом, и, если погода позволит, сделаем несколько кругов по национальному парку в поисках кабанов, оленей и торгующих скрытых жемчужин парка.</p>
            <p>После этого мы отправимся домой, всех доставим прямо к двери.</p>
            <p>Выедем утром в субботу 3 октября - Гаага, Амстердам, забираем от порога.</p>
            <p>Группа всего 4 человека.</p>
          </article>
        </div>
      </section>

      <section className="bg-blue-50 py-14 text-graphite sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="text-2xl font-medium tracking-[-0.02em] sm:text-3xl">Фотографии предыдущих поездок</h2>
          <div className="mt-7 columns-2 gap-3 lg:columns-4">
            {gallery.map((image) => (
              <div key={image.src} className="mb-3 break-inside-avoid overflow-hidden rounded-sm bg-white/5">
                <Image src={image.src} alt={image[locale]} width={image.width} height={image.height} sizes="(min-width: 1024px) 25vw, 50vw" className="h-auto w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection locale={locale} />
      <TripPartnershipNote locale={locale} />
    </main>
  ), t));
}