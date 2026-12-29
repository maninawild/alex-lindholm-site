export type OpportunityKind = "lead" | "job" | "partnership" | "speaking" | "other";

export type MessageTriage = {
  kind: OpportunityKind;
  score: number;
  matchedKeywords: string[];
  needsReply: boolean;
  priority: "high" | "normal" | "low";
  nextStep: string;
  suggestedReply: string | null;
};

const opportunityGroups: Record<Exclude<OpportunityKind, "other">, string[]> = {
  job: ["hiring", "vacancy", "job", "role", "position", "вакансия", "работа", "ищем сотрудника", "vacature", "solliciteren"],
  lead: ["consultant", "consultation", "advisor", "startup visa", "relocation", "price", "cost", "консультац", "релокац", "стоимость", "цена", "помощь", "pitch deck", "pitchdeck", "питчдек", "питч-дек", "стартап-виз", "ищем инвестора", "apply to the accelerator"],
  partnership: ["partner", "collaboration", "partnership", "cooperate", "партнер", "партнёр", "сотруднич", "samenwerking", "samenwerken"],
  speaking: ["speaker", "panel", "conference", "podcast", "interview", "спикер", "конференц", "подкаст", "интервью", "spreker", "gastspreker"],
};

const noReplyPatterns = [
  /^\s*(thanks|thank you|thx|спасибо|благодарю|ок|okay|понял[аи]?|принято|👍|🙏|👌)[.!\s🙏👍👌]*$/iu,
];

// Ignore routine acknowledgements and emoji-only reactions, but retain ambiguous messages in the digest.
const routinePatterns = [
  /^\s*(привет|здравствуйте|добрый день|доброе утро|добрый вечер|hi|hello|hey|good morning|good evening)[!.,\s]*$/iu,
  /^\s*(договорились|согласен|согласна|хорошо|отлично|увидимся|до встречи|sounds good|got it|noted|confirmed|see you|perfect|great)[!.,\s👍👌🙏]*$/iu,
  /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\s.!]+$/u,
];

const urgentKeywords = ["urgent", "asap", "today", "deadline", "срочно", "сегодня", "дедлайн", "горит", "could not store", "ошибка отправки"];

const prefabTopic = /lindhome|lind\.homes|prefab(?:ricated)?\s+(?:home|house|building)|modular\s+(?:home|house|building)|tiny\s+house|modulaire\s+(?:woning|huis)|модульн[а-яё]*\s+(?:дом|здани)|каркасн[а-яё]*\s+дом|быстровозводим[а-яё]*\s+дом/iu;
const storageTopic = /\bbess\b|battery\s+(?:energy\s+)?storage|(?:home|solar|industrial)\s+batter(?:y|ies)|thuisbatterij|energieopslag|accuopslag|энергонакопител|накопител[а-яё]*\s+энерг|домашн[а-яё]*\s+батаре/iu;
const otherServiceTopic = /bear[ -]?grid|beargridsolutions|startup[ -]?visa|стартап-виз|pitch[ -]?deck|питч[ -]?дек|inspirexchange|акселератор|relocat|релокац|relocating\.expert|crash[ -]?test|краш[ -]?тест|consult(?:ant|ation|ing)|консультац|adviesgesprek/iu;
const enquiryIntent = /\b(?:looking\s+for|we\s+need|i\s+need|need\s+a|want\s+to\s+(?:buy|order|get)|interested\s+in|request\s+(?:a\s+)?(?:quote|quotation|proposal|consultation)|can\s+you|who\s+can|how\s+much|what\s+does\s+it\s+cost|ik\s+zoek|wij\s+zoeken|we\s+zoeken|op\s+zoek\s+naar|offerte\s+(?:aanvragen|nodig)|kan\s+iemand|kunnen\s+jullie|wat\s+kost|hoeveel\s+kost|graag\s+advies)\b|(?<![\p{L}])(?:ищу|ищем|нужен|нужна|нужно|нужны|хочу\s+(?:купить|заказать|построить)|кто\s+может|подскажите|сколько\s+стоит|интересует|есть\s+предложения)(?![\p{L}])/iu;

export function projectFor(body: string) {
  if (/bear[ -]?grid|beargridsolutions/iu.test(body)) return "bear-grid";
  if (/relocating[ .-]expert|relocating\.expert/iu.test(body)) return "relocating-expert";
  if (prefabTopic.test(body) || /bulgaria|болгари|\bvarna\b|\bkiten\b|варна|китен/iu.test(body)) return "bulgaria";
  if (storageTopic.test(body)) return "bess-energy";
  if (/crash[ -]?test|краш[ -]?тест/iu.test(body)) return "crash-test";
  if (/startup visa|стартап-виз|pitch[ -]?deck|питч[ -]?дек|inspirexchange|акселератор|инвестор/iu.test(body)) return "inspirexchange";
  if (/relocat|релокац/iu.test(body)) return "relocating-expert";
  if (/career|карьер/iu.test(body)) return "career";
  if (/consult|консультац|adviesgesprek/iu.test(body)) return "personal-consulting";
  return "other";
}

export function safePreview(body: string) {
  return body.replace(/(?:https?:\/\/|(?:drive|docs)\.google\.com\/)\S+|\S+@\S+|\+?\d(?:[\s().-]*\d){7,}/giu, "[скрыто]");
}

export function triageMessage(text: string): MessageTriage {
  const normalized = text.toLocaleLowerCase();
  let kind: OpportunityKind = "other";
  let matchedKeywords: string[] = [];
  const question = /\?|\b(can you|could you|would you|please|when|where|how much|tell me|kan iemand|kunnen jullie|hoeveel|wat kost)\b|(?<![\p{L}])(можете|можешь|подскажите|когда|где|сколько|расскажите|нужно)(?![\p{L}])/iu.test(text);
  const intent = enquiryIntent.test(text);
  const projectTopic = prefabTopic.test(text) || storageTopic.test(text) || otherServiceTopic.test(text);
  const strongLead = /ищем инвестора|apply to the accelerator/iu.test(text);
  const directPurchase = /\b(?:buy|purchase|order|request\s+(?:a\s+)?(?:quote|quotation)|offerte\s+aanvragen)\b|(?:купить|заказать|смет[а-яё]*|коммерческое\s+предложение)/iu.test(text);
  const clearJob = /\b(?:hiring|job\s+opening|looking\s+for\s+(?:a\s+)?job|vacancy|vacature)\b|(?:ищу\s+работу|ищем\s+сотрудника|вакансия)/iu.test(text);
  const weakPriceWords = new Set(["price", "cost", "цена", "стоимость"]);

  for (const [candidate, keywords] of Object.entries(opportunityGroups) as [Exclude<OpportunityKind, "other">, string[]][]) {
    // Words like "price" and "cost" alone in an article are not customer demand.
    if (candidate === "lead" && !intent && !question && !strongLead) continue;
    const rawMatched = keywords.filter((keyword) => normalized.includes(keyword) && (candidate !== "lead" || !weakPriceWords.has(keyword) || projectTopic || directPurchase));
    const matched = rawMatched.filter((keyword) => !rawMatched.some((other) => other !== keyword && other.includes(keyword)));
    // A request about a prefab, storage system or one of the known business services
    // must not be missed merely because it does not contain generic CRM vocabulary.
    if (candidate === "lead" && intent && projectTopic && !clearJob) matched.push("project-enquiry", "explicit-intent");
    if (matched.length > matchedKeywords.length) {
      kind = candidate;
      matchedKeywords = matched;
    }
  }

  const urgent = urgentKeywords.some((keyword) => normalized.includes(keyword));
  const needsReply = Boolean(text.trim()) && ![...noReplyPatterns, ...routinePatterns].some((pattern) => pattern.test(text));
  const score = kind === "other" ? (question ? 20 : 0) : Math.min(100, 45 + matchedKeywords.length * 15 + (urgent ? 20 : 0));
  const russian = /[а-яё]/iu.test(text);
  const dutch = !russian && /\b(?:thuisbatterij|energieopslag|ik zoek|wij zoeken|kunnen jullie|offerte|vacature|samenwerking|graag advies|wat kost)\b/iu.test(text);

  return {
    kind,
    score,
    matchedKeywords,
    needsReply,
    priority: !needsReply ? "low" : urgent || score >= 65 ? "high" : "normal",
    nextStep: needsReply ? nextStep(kind, russian, urgent) : russian ? "Ответ не нужен." : "No reply needed.",
    suggestedReply: needsReply ? (dutch ? suggestedReplyDutch(kind) : suggestedReply(kind, russian)) : null,
  };
}

// Normal messages remain in the private digest; alert only on explicit priority.
export function shouldNotifyImmediately(triage: MessageTriage) {
  return triage.needsReply && triage.priority === "high";
}

function nextStep(kind: OpportunityKind, russian: boolean, urgent: boolean) {
  if (russian) {
    if (urgent) return "Ответить сегодня и сразу согласовать конкретный следующий шаг.";
    if (kind === "lead") return "Уточнить задачу, срок и бюджет; предложить короткий созвон.";
    if (kind === "job") return "Проверить соответствие профилю и запросить роль, формат и бюджет.";
    if (kind === "partnership") return "Уточнить взаимную ценность, аудиторию и формат сотрудничества.";
    if (kind === "speaking") return "Запросить тему, дату, аудиторию, формат и условия участия.";
    return "Ответить по существу или пометить как не требующее ответа.";
  }
  if (urgent) return "Reply today and agree on one concrete next step.";
  if (kind === "lead") return "Clarify the goal, timing and budget; offer a short call.";
  if (kind === "job") return "Check fit and ask for the role, format and budget.";
  if (kind === "partnership") return "Clarify mutual value, audience and collaboration format.";
  if (kind === "speaking") return "Ask for the topic, date, audience, format and terms.";
  return "Reply with the concrete next step or mark as no reply needed.";
}

function suggestedReply(kind: OpportunityKind, russian: boolean) {
  if (russian) {
    if (kind === "lead") return "Спасибо за обращение. Чтобы предложить лучший следующий шаг, уточните, пожалуйста, задачу, желаемый срок и ориентир по бюджету. После этого предложу короткий созвон.";
    if (kind === "job") return "Спасибо. Пришлите, пожалуйста, описание роли, формат работы, сроки и бюджет — я быстро оценю соответствие.";
    if (kind === "partnership") return "Спасибо за предложение. Расскажите, пожалуйста, о цели, аудитории, ожидаемом вкладе сторон и желаемом формате сотрудничества.";
    if (kind === "speaking") return "Спасибо за приглашение. Пришлите, пожалуйста, тему, дату, формат, аудиторию и условия участия.";
    return "Спасибо за сообщение. Я посмотрю детали и вернусь с конкретным следующим шагом.";
  }
  if (kind === "lead") return "Thanks for reaching out. Please share the goal, preferred timing and budget range, and I’ll suggest the best next step and a short call.";
  if (kind === "job") return "Thanks. Please send the role description, working format, timing and budget, and I’ll quickly assess the fit.";
  if (kind === "partnership") return "Thanks for the proposal. Please share the goal, audience, expected contribution from each side and preferred collaboration format.";
  if (kind === "speaking") return "Thanks for the invitation. Please share the topic, date, format, audience and participation terms.";
  return "Thanks for the message. I’ll review the details and come back with a concrete next step.";
}

function suggestedReplyDutch(kind: OpportunityKind) {
  if (kind === "lead") return "Bedankt voor je bericht. Kun je kort toelichten wat je nodig hebt, wat je planning is en welk budget je in gedachten hebt? Dan kunnen we de volgende stap bespreken.";
  if (kind === "job") return "Bedankt voor het bericht. Kun je de rol, de werkvorm, de planning en de salarisindicatie delen?";
  if (kind === "partnership") return "Bedankt voor het voorstel. Kun je de doelstelling, de doelgroep en de gewenste samenwerking toelichten?";
  if (kind === "speaking") return "Bedankt voor de uitnodiging. Kun je het onderwerp, de datum, het publiek en de voorwaarden delen?";
  return "Bedankt voor je bericht. Ik bekijk de details en kom bij je terug met een concrete volgende stap.";
}
