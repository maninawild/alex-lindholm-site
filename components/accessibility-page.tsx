import { SiteHeader } from "@/components/site-header";
import { localeAlternates, localizedHref, type Locale } from "@/lib/i18n";
import { sitePreview } from "@/lib/i18n/metadata";

const copy = {
  en: {
    title: "Website accessibility",
    description: "How to navigate Alex Lindholm’s website, use the video controls and report an accessibility issue.",
    navigation: "Reading and navigation",
    tips: "Use Tab and Shift + Tab to move between links and buttons. Press Escape to close the mobile menu. The EN and RU links switch languages. You can zoom in using your browser.",
    media: "Video and documents",
    limitations: "Videos on the media page load when you press play. Each has a separate YouTube link. Captions and translations vary by recording. Some linked PDF files may be difficult to read with assistive technology.",
    help: "Need another format?",
    instructions: "Tell me which page or recording you were using, what got in the way and which format would help. You do not need to share medical information.",
    link: "Contact Alex",
  },
  ru: {
    title: "Доступность сайта",
    description: "Как пользоваться сайтом Алекса Линдхольма с клавиатуры, смотреть видео и сообщить о проблеме с доступностью.",
    navigation: "Чтение и навигация",
    tips: "Переходите между ссылками и кнопками с помощью Tab и Shift + Tab. Клавиша Escape закрывает мобильное меню. Ссылки EN и RU меняют язык. Увеличить текст можно в настройках масштаба браузера.",
    media: "Видео и документы",
    limitations: "На странице медиа плеер загружается после нажатия кнопки воспроизведения. Каждую запись можно открыть на YouTube. Субтитры и перевод есть не у всех видео. Некоторые файлы PDF может быть трудно прочесть с помощью экранного диктора.",
    help: "Нужен другой формат?",
    instructions: "Напишите мне, какую страницу или запись вы открыли, что помешало и в каком виде вам удобнее получить материал. Рассказывать о здоровье не нужно.",
    link: "Связаться с Алексом",
  },
};

export function accessibilityMetadata(locale: Locale) {
  const { title, description } = copy[locale];
  const url = localizedHref("/accessibility-statement", locale);
  return { title, description, alternates: localeAlternates(url),
    openGraph: { title, description, url, images: [sitePreview(locale)], locale: locale === "ru" ? "ru_RU" : "en_US" },
    twitter: { title, description, images: [sitePreview(locale)] } };
}

export function AccessibilityPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return <main lang={locale} className="min-h-screen bg-bone pt-28 text-ink">
    <SiteHeader transparentAtTop={false} contentLanguage={locale} />
    <article className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
      <h1 className="font-serif text-4xl sm:text-5xl">{t.title}</h1>
      {[[t.navigation, t.tips], [t.media, t.limitations], [t.help, t.instructions]].map(([heading, body]) =>
        <section key={heading} className="mt-8">
          <h2 className="text-xl font-medium">{heading}</h2>
          <p className="mt-2 text-lg leading-8 text-graphite">{body}</p>
        </section>)}
      <a href={localizedHref("/#contact", locale)} className="mt-5 inline-block text-electric underline underline-offset-4">{t.link} →</a>
    </article>
  </main>;
}
