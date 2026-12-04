import cardBeastFlame from '../assets/images/card_beast_flame_1796388234951.jpg';
import cardBeastFrost from '../assets/images/card_beast_frost_1796388227957.jpg';
import cardGodCelestial from '../assets/images/card_god_celestial_1796388228430.jpg';
import cardGodTempest from '../assets/images/card_god_tempest_1796388229691.jpg';
import cardDemonEclipse from '../assets/images/card_demon_eclipse_1796388229551.jpg';
import cardDemonAbyss from '../assets/images/card_demon_abyss_1796388230483.jpg';

export type CardFaction = 'Beast' | 'God' | 'Demon';
export type CardRarity = 'N' | 'R' | 'SR' | 'SSR' | 'LR' | 'GR' | 'SGR' | 'SLR';

export interface CharacterCard {
  id: string;
  name: string;
  rarity: CardRarity;
  faction: CardFaction;
  imageUrl: string;
  isActualAsset: boolean;
  scenes: number[];
  voiceClips: string[];
  summary: string;
}

export const RARITY_ORDER: CardRarity[] = ['N', 'R', 'SR', 'SSR', 'LR', 'GR', 'SGR', 'SLR'];

export const RARITY_TEXT_COLOR: Record<CardRarity, string> = {
  N: 'text-slate-400',
  R: 'text-sky-400',
  SR: 'text-violet-300',
  SSR: 'text-amber-300',
  LR: 'text-rose-400',
  GR: 'text-teal-300',
  SGR: 'text-orange-300',
  SLR: 'text-fuchsia-300',
};

export const FACTION_TEXT_COLOR: Record<CardFaction, string> = {
  Beast: 'text-emerald-300',
  God: 'text-amber-200',
  Demon: 'text-purple-300',
};

const FACTION_PLACEHOLDERS: Record<CardFaction, [string, string]> = {
  Beast: [cardBeastFlame, cardBeastFrost],
  God: [cardGodCelestial, cardGodTempest],
  Demon: [cardDemonEclipse, cardDemonAbyss],
};

const FACTION_DESCRIPTIONS: Record<CardFaction, string[]> = {
  Beast: [
    'An untamed sovereign of ancient wilds whose primal roar reshapes the frontier.',
    'Keeper of forgotten crests and draconic bloodlines, revered across highland clans.',
  ],
  God: [
    'A celestial arbiter descending from the astral spire to weigh mortal oaths.',
    'Bearer of radiant stormlight, invoked in sanctuaries before decisive battles.',
  ],
  Demon: [
    'An eclipse-born strategist wielding forbidden sigils from the obsidian court.',
    'Sovereign of midnight citadels who trades victory for unbroken pacts.',
  ],
};

const LOCAL_CHARACTER_OVERRIDES: Record<
  string,
  {
    imageUrl: string;
    isActualAsset: boolean;
    scenes: number[];
    voiceClips: string[];
    summary: string;
  }
> = {
  '1300100': {
    imageUrl:
      '/cdn00.drapro-nutaku.dmmgames.com/static/adv/data/pnovel/fgimage/chara/1300100/130010003.png',
    isActualAsset: true,
    scenes: [1, 2, 3],
    voiceClips: [
      '/cdn00.drapro-nutaku.dmmgames.com/static/adv/data/pnovel/sound/1300100/1300100_f01_1.aac',
      '/cdn00.drapro-nutaku.dmmgames.com/static/adv/data/pnovel/sound/1300100/1300100_f01_2.aac',
      '/cdn00.drapro-nutaku.dmmgames.com/static/adv/data/pnovel/sound/1300100/1300100_f01_3.aac',
      '/cdn00.drapro-nutaku.dmmgames.com/static/adv/data/pnovel/sound/1300100/1300100_f01_4.aac',
    ],
    summary:
      'Primordial sovereign of the Beast lineage. Includes bundled character portrait, voice recordings, and playable Scenes 1–3.',
  },
};

function hashId(id: string): number {
  let acc = 0;
  for (let i = 0; i < id.length; i++) {
    acc = (acc * 31 + id.charCodeAt(i)) >>> 0;
  }
  return acc;
}

function resolveFaction(id: string): CardFaction {
  const first = id.charAt(0);
  if (first === '2') return 'God';
  if (first === '3') return 'Demon';
  return 'Beast';
}

function resolveRarity(rawName: string, id: string): { rarity: CardRarity; cleanName: string } {
  const match = /^\[([A-Za-z]+)\]\s*(.*)$/.exec(rawName.trim());
  if (match) {
    const candidate = match[1].toUpperCase() as CardRarity;
    if (RARITY_ORDER.includes(candidate)) {
      return { rarity: candidate, cleanName: match[2].trim() || id };
    }
  }
  const idx = parseInt(id.charAt(1), 10);
  const rarity = RARITY_ORDER[idx] ?? 'R';
  return { rarity, cleanName: rawName.trim() || `Card ${id}` };
}

export function buildCharacterCard(id: string, rawLabel: string): CharacterCard {
  const trimmedId = id.trim();
  const faction = resolveFaction(trimmedId);
  const { rarity, cleanName } = resolveRarity(rawLabel, trimmedId);
  const override = LOCAL_CHARACTER_OVERRIDES[trimmedId];

  if (override) {
    return {
      id: trimmedId,
      name: cleanName,
      rarity,
      faction,
      imageUrl: override.imageUrl,
      isActualAsset: override.isActualAsset,
      scenes: override.scenes,
      voiceClips: override.voiceClips,
      summary: override.summary,
    };
  }

  const slot = hashId(trimmedId) % 2;
  const imageUrl = FACTION_PLACEHOLDERS[faction][slot];
  const summary = FACTION_DESCRIPTIONS[faction][slot];

  return {
    id: trimmedId,
    name: cleanName,
    rarity,
    faction,
    imageUrl,
    isActualAsset: false,
    scenes: [],
    voiceClips: [],
    summary,
  };
}

export const FALLBACK_CARDS: CharacterCard[] = [
  ['1300100', '[SSR] Ancient Dragon'],
  ['1300010', '[SSR] Flame Beast Ifrit'],
  ['1300030', '[SSR] Sea Empress Leviathan'],
  ['1300040', '[SSR] Immortal Bird Phoenix'],
  ['1300110', '[SSR] Dragon Emperor Bahamut'],
  ['1300200', '[SSR] Ice-Wolf Fenrir'],
  ['2300010', '[SSR] Valkyrie of Dawn'],
  ['2300020', '[SSR] Athena, Shield of Wisdom'],
  ['2300040', '[SSR] Poseidon, Tempest Ruler'],
  ['2300080', '[SSR] Amaterasu, Solar Sovereign'],
  ['3300010', '[SSR] Lilith, Eclipse Matron'],
  ['3300020', '[SSR] Lucifer, Fallen Star'],
  ['3300040', '[SSR] Asmodeus, Ember Sovereign'],
  ['3300090', '[SSR] Mephistopheles, Pact Weaver'],
  ['1300140', '[SSR] Hades Guard Dog Cerberus'],
  ['1300160', '[SSR] Fairy Queen Titania'],
].map(([id, label]) => buildCharacterCard(id, label));

export async function loadCharacterCardsFromXml(): Promise<CharacterCard[]> {
  try {
    const response = await fetch('/CardID.xml');
    if (!response.ok) {
      return FALLBACK_CARDS;
    }
    const xmlText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/html');
    const nodes = doc.getElementsByTagName('CardIDData');
    const seen = new Set<string>();
    const cards: CharacterCard[] = [];

    for (let i = 0; i < nodes.length; i++) {
      const id = nodes[i].getAttribute('CardID')?.trim() ?? '';
      const rawName = nodes[i].getAttribute('CardName')?.trim() ?? '';
      if (!id || seen.has(id)) continue;
      seen.add(id);
      cards.push(buildCharacterCard(id, rawName));
    }

    return cards.length > 0 ? cards : FALLBACK_CARDS;
  } catch {
    return FALLBACK_CARDS;
  }
}
