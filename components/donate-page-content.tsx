import { ContributionOptions } from "./contribution-options";
import {linkBrandMentions} from "@/lib/brand-links";
import { SiteHeader } from "@/components/site-header";

const whatsapp = "https://wa.me/message/4OIGQ3FHUZQSD1";
const hillelSource = "https://www.sefaria.org/Pirkei_Avot.1.14?lang=bi";

const translations = {
  en: {
    lang: { href: "/ru/donate", label: "RU", ariaLabel: "Открыть страницу на русском" },
    eyebrow: "Giving & initiatives", title: "Values matter when they become action.",
    intro: "Every year, whatever that year brings, I commit 10% of my income to people and initiatives that need support. Some are long-term projects; others are one urgent, human case.",
    explore: "Explore the initiatives ↓", share: "Share a case ↗",
    belief: "I believe care should be both generous and useful. This page brings together the causes I support personally and the projects where I invite friends, colleagues and visitors to take part.",
    olam: "The world is built through love and kindness... and everyone can take part in building it.",
    trust: "You can support one of these directions, suggest a case, contribute time or expertise, or ask for more detail before deciding. Trust is the way each initiative should be selected, explained and followed through.",
    hillel: "If I am not for myself, who will be for me? And when I am for myself alone, what am I? And if not now, then when?", hillelBy: "Hillel the Elder · Pirkei Avot 1:14",
    where: "Where support goes", five: "Five ways care becomes practical.", more: "Read more",
    method: "How I try to work", methodTitle: "Trust needs a method.",
    principles: [["Specific", "Every public appeal should name its purpose, intended result and, where appropriate, the amount needed."], ["Human", "I review cases personally or through people I trust. Dignity and privacy come before storytelling."], ["Transparent", "When a public collection closes, I aim to share what was raised, where it went and what happened next."]],
    contribute: "Contribute ↓", contributeTitle: "How to contribute", note: "A note before contributing", legal1: "This PayPal link accepts personal contributions, not payment for goods or services. Contributions are coordinated by Alex personally unless a named initiative is explicitly managed by a registered organisation.", legal2: "Tax deductibility is not assumed. For a large contribution, a receipt, or a restricted gift, please contact me before sending funds.",
    items: [
      ["Anya Tishinskaya Grant", "A memorial grant and connected initiatives created in Anya Tishinskaya’s name.", "The grant preserves Anya’s voice and memory by supporting meaningful work and people whose plans need a timely chance. Explore Anya’s story and the grant’s public reports on the dedicated page.", [["Explore the grant", "/donate/anya-tishinskaya"]]],
      ["Support through a difficult divorce", "Urgent help for people facing a painful separation.", "Support may include a first psychological consultation, professional guidance, safety planning and essential short-term assistance. Each case is handled confidentially.", [["Discuss a confidential case", whatsapp]]],
      ["Individual cases", "Direct support when timely help can change the course of a difficult situation.", "These are specific, verifiable needs with a clear purpose: treatment, recovery, living costs, education or another defined step. JEPS.ru is one example of a platform enabling direct support.", [["See cases at JEPS.ru", "https://jeps.ru/"], ["Suggest a case", whatsapp]]],
      ["Environmental & community initiatives", "Local projects that protect shared places and strengthen communities.", "Priority goes to community-led work with a concrete local result: restoration, clean-up, responsible use of resources, shared infrastructure or support for a community under pressure.", [["Propose an initiative", whatsapp]]],
      ["Urgent local help", "Fast support where established systems move too slowly.", "This is for exceptional local situations requiring a rapid, trusted human response. Before collecting money, I clarify the immediate need, delivery responsibility and a privacy-respecting way to confirm the outcome.", [["Tell me about a case", whatsapp]]],
    ],
  },
  ru: {
    lang: { href: "/donate", label: "EN", ariaLabel: "Open this page in English" },
    eyebrow: "Благотворительность и инициативы", title: "Ценности имеют смысл, когда становятся действием. Давайте чинить мир вместе.",
    intro: "Каждый год, каким бы он ни был, я направляю 10% своего дохода людям и инициативам, которым нужна поддержка. Про большинство кейсов я не хочу и не буду рассказывать. Иногда это долгосрочные проекты, иногда — один конкретный срочный кейс, где человек нуждается в помощи.\n\nНо некоторые невозможно осилить в одиночку. Поэтому я прошу вас присоединяться. Давай исправлять мир вместе.",
    explore: "Смотреть инициативы ↓", share: "Рассказать о случае ↗",
    belief: "Я верю, что помощь должна быть одновременно щедрой (такой суммой, что жалко дать) и полезной. Здесь собраны направления, которые я регулярно поддерживаю лично, и проекты, к которым приглашаю присоединиться друзей, коллег и посетителей сайта.",
    olam: "Мир строится любовью и добротой... и каждый может участвовать в этом строительстве",
    trust: "Можно поддержать одно из направлений, предложить конкретный случай, помочь временем или экспертизой либо запросить подробности. Доверие — это способ выбирать, объяснять и доводить инициативы до результата.",
    hillel: "Если я не за себя, то кто за меня? Но если я только за себя, то что я? И если не сейчас, то когда?", hillelBy: "Мудрец Гилель, Пиркей Авот 1:14",
    where: "Куда направляется помощь", five: "Пять способов превратить заботу в действие.", more: "Подробнее",
    method: "Как я стараюсь работать", methodTitle: "Доверию нужен понятный метод.",
    principles: [["Конкретно", "Каждый публичный сбор должен объяснять цель, ожидаемый результат и, когда уместно, необходимую сумму."], ["По-человечески", "Я проверяю случаи лично или через людей, которым доверяю. Достоинство и приватность важнее публичной истории."], ["Прозрачно", "После завершения публичного сбора я стремлюсь сообщить, сколько собрано, куда направлены средства и каков результат."]],
    contribute: "Поддержать ↓", contributeTitle: "Как поддержать инициативу", note: "Перед переводом", legal1: "По этой ссылке PayPal принимаются личные взносы, а не оплата товаров или услуг. Алекс координирует их лично, если для конкретной инициативы прямо не указана зарегистрированная организация.", legal2: "Налоговый вычет не предполагается. Перед крупным или целевым взносом, а также если нужна квитанция, свяжитесь со мной.",
    items: [
      ["Грант Ани Тишинской", "Мемориальный грант и связанные инициативы, созданные в память об Ане Тишинской.", "Грант сохраняет голос и память Ани через поддержку значимых проектов и людей, которым нужен своевременный шанс. История Ани и открытые отчёты гранта собраны на отдельной странице.", [["Открыть страницу гранта", "/ru/donate/anya-tishinskaya"]]],
      ["Помощь при тяжёлом разводе", "Экстренная поддержка людей, переживающих болезненное расставание.", "Помощь может включать первую психологическую консультацию, профессиональную навигацию, план безопасности и необходимую краткосрочную поддержку. Каждый случай рассматривается конфиденциально.", [["Обсудить случай конфиденциально", whatsapp]]],
      ["Частные случаи", "Прямая помощь, когда своевременный взнос способен изменить ход сложной ситуации.", "Это конкретные проверяемые потребности с ясной целью: лечение, восстановление, базовые расходы, образование или другой определённый шаг. JEPS.ru – пример площадки прямой помощи.", [["Посмотреть случаи на JEPS.ru", "https://jeps.ru/"], ["Предложить случай", whatsapp]]],
      ["Экологические и общественные инициативы", "Локальные проекты, защищающие общее пространство и укрепляющие сообщества.", "Приоритет получают инициативы снизу с понятным местным результатом: восстановление, уборка, ответственное использование ресурсов, общая инфраструктура или помощь сообществу.", [["Предложить инициативу", whatsapp]]],
      ["Экстренная локальная помощь", "Быстрая поддержка там, где существующие системы реагируют слишком медленно.", "Это направление для исключительных локальных ситуаций. До начала сбора я уточняю непосредственную потребность, ответственного за помощь и способ подтвердить результат без нарушения приватности.", [["Рассказать о случае", whatsapp]]],
    ],
  },
} as const;

export function DonatePageContent({ language }: { language: "en" | "ru" }) {
  const t = translations[language];
  return linkBrandMentions(<><SiteHeader transparentAtTop={false} languageSwitch={t.lang} /><main lang={language} className="bg-white text-graphite">
    <section className="bg-blue-50 px-6 pb-16 pt-36 text-graphite sm:px-12 sm:pb-20 sm:pt-44 lg:px-16"><div className="mx-auto max-w-6xl"><p className="text-xs font-medium uppercase tracking-[0.2em] text-electric">{t.eyebrow}</p><h1 className="mt-6 max-w-5xl text-balance font-serif text-5xl font-normal leading-[0.98] tracking-[-0.045em] sm:text-7xl lg:text-[5.5rem]">{t.title}</h1><p className="mt-8 max-w-3xl whitespace-pre-line text-lg leading-8 text-graphite/70 sm:text-xl">{t.intro}</p><div className="mt-10 flex flex-wrap gap-3"><a href="#contribute" className="inline-flex min-h-12 items-center rounded-lg bg-electric px-6 py-3 font-medium text-white hover:bg-blue-700">{t.contribute}</a><a href="#initiatives" className="inline-flex min-h-12 items-center rounded-lg border border-ink/30 px-6 py-3 font-medium hover:border-ink">{t.explore}</a><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-lg border border-ink/30 px-6 py-3 font-medium hover:border-ink">{t.share}</a></div></div></section>
    <section className="px-6 py-14 sm:px-12 sm:py-20 lg:px-16"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.25fr_.75fr] lg:gap-20"><div className="space-y-7 text-lg leading-9"><p>{t.belief}</p><blockquote className="border-l-2 border-electric pl-6 font-serif text-3xl leading-tight tracking-[-0.025em] sm:text-4xl"><p>“Olam chesed yibaneh.”</p>{language === "ru" ? <p lang="he" dir="rtl" className="mt-3 text-3xl">עוֹלָם חֶסֶד יִבָּנֶה</p> : null}<p className="mt-3 text-xl leading-8 text-graphite/70">{t.olam}</p></blockquote><p>{t.trust}</p></div><blockquote className="self-start border-t border-ink/15 pt-7 font-serif text-2xl leading-9 tracking-[-0.02em]"><p>“{t.hillel}”</p><footer className="mt-5 font-sans text-sm not-italic leading-6 text-graphite/70"><a href={hillelSource} target="_blank" rel="noopener noreferrer" className="underline decoration-electric/50 underline-offset-4 hover:text-electric">{t.hillelBy} ↗</a></footer></blockquote></div></section>
    <section id="initiatives" className="border-t border-ink/10 bg-white px-6 py-14 sm:px-12 sm:py-20 lg:px-16"><div className="mx-auto max-w-6xl"><p className="text-xs font-medium uppercase tracking-[0.18em] text-graphite/70">{t.where}</p><h2 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-[-0.035em] text-ink sm:text-5xl">{t.five}</h2><div className="mt-12 border-b border-ink/15">{t.items.map(([title, lead, detail, links], index) => <details key={title} className="group border-t border-ink/15 py-8"><summary className="grid cursor-pointer list-none gap-5 sm:grid-cols-[3rem_1fr_auto]"><span className="text-sm text-bluegray">{String(index + 1).padStart(2, "0")}</span><div><h3 className="font-serif text-3xl leading-tight tracking-[-0.025em] text-ink">{title}</h3><p className="mt-3 max-w-2xl leading-7 text-graphite/75">{lead}</p></div><span className="text-sm font-medium text-ink">{t.more} <b className="inline-block text-xl text-electric transition-transform group-open:rotate-45">＋</b></span></summary><div className="mt-6 grid gap-6 sm:ml-[5rem] lg:grid-cols-[1fr_15rem]"><p className="max-w-2xl leading-7">{detail}</p><div className="space-y-3">{links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="block text-sm font-medium text-electric underline decoration-electric/40 decoration-2 underline-offset-4">{label} ↗</a>)}</div></div></details>)}</div></div></section>
    <section className="bg-electric/5 px-6 py-14 sm:px-12 sm:py-20 lg:px-16"><div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.35fr]"><div><p className="text-xs font-medium uppercase tracking-[0.18em] text-electric">{t.method}</p><h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.035em] text-ink sm:text-5xl">{t.methodTitle}</h2></div><div className="grid gap-7 sm:grid-cols-3">{t.principles.map(([title, text]) => <div key={title} className="border-t-2 border-electric pt-5"><h3 className="text-lg font-semibold text-ink">{title}</h3><p className="mt-3 text-sm leading-6 text-graphite/75">{text}</p></div>)}</div></div></section>
    <section id="contribute" className="bg-blue-50 px-6 py-12 text-graphite sm:px-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-8 font-serif text-4xl leading-tight tracking-[-0.035em] text-ink sm:text-5xl">{t.contributeTitle}</h2>
        <ContributionOptions language={language} />
        <aside className="mt-8 border-t border-ink/15 pt-5 text-sm leading-6 text-graphite/80">
          <h3 className="font-semibold text-ink">{t.note}</h3>
          <p className="mt-2">{t.legal1}</p>
          <p className="mt-2">{t.legal2}</p>
        </aside>
      </div>
    </section>
  </main></>);
}
