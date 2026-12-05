export interface ChatCard { id: string; text: string }
export interface ChatService {
  id: string;
  nameKey: string;
  phone?: string;
  verified?: boolean;
  checkedOn?: string;
  source?: string;
  needs?: string[];
}
type Words = Record<string, unknown>;

export interface ChatContent {
  words: Words;
  lessons: Words;
  cards: string[];
  guide: { nodes: { id: string; textKey: string }[] };
  services: ChatService[];
}

const common = new Set(['about', 'does', 'from', 'have', 'that', 'this', 'what', 'when', 'with', 'would', 'guide', 'card']);

function terms(text: string): Set<string> {
  return new Set((text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}]{3,}/gu) ?? []).filter((word) => !common.has(word)));
}

export function retrieve(q: string, content: ChatContent): ChatCard[] {
  const cards: ChatCard[] = [];
  function add(id: string, text: unknown) {
    if (typeof text === 'string' && text.trim()) cards.push({ id, text: text.trim().slice(0, 700) });
  }
  for (const id of content.cards) add(id, content.words[id]);
  for (const node of content.guide.nodes) add('guide.' + node.id, content.words[node.textKey]);
  for (const service of content.services) add(service.id, content.words[service.nameKey]);
  for (const [key, title] of Object.entries(content.lessons)) {
    const lesson = /^(L\.[a-z]\d+)\.t$/.exec(key)?.[1];
    if (lesson && typeof title === 'string') {
      const lines = ['s1', 's2', 's3'].map((line) => content.lessons[lesson + '.' + line]);
      add('learn.' + lesson, [title, ...lines].filter((line) => typeof line === 'string').join('\n'));
    }
  }

  // Match word stems, not exact words (live 6 Dec: "violence" never met "violent", so no card reached the AI).
  const stem = (word: string) => word.slice(0, 5);
  const query = new Set([...terms(q)].map(stem));
  const ranked = cards.map((card) => ({
    card,
    score: new Set([...terms(card.text)].map(stem).filter((word) => query.has(word))).size,
  })).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ card }) => card);
  // Nothing matched: give the main help cards, so the AI still points to a safe next step.
  return ranked.length ? ranked : cards.slice(0, 3);
}

export function verifiedPhones(services: ChatService[]): Set<string> {
  return new Set(services.flatMap(({ phone, verified, checkedOn, source }) =>
    verified && typeof source === 'string' && source.trim() && /^\d{4}-\d{2}-\d{2}$/.test(checkedOn ?? '') &&
    typeof phone === 'string' && /^\+?\d(?:[ ().-]*\d){2,14}$/.test(phone)
      ? [phone.replace(/\D/g, '')] : [],
  ));
}
