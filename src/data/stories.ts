import storyMainChronicle from '../assets/images/story_main_chronicle_1796391601527.jpg';
import storyLoopHourglass from '../assets/images/story_loop_hourglass_1796391601000.jpg';
import storyAreaFrontier from '../assets/images/story_area_frontier_1796391602273.jpg';
import storyEventsFestival from '../assets/images/story_events_festival_1796391603359.jpg';
import storySubdueCitadel from '../assets/images/story_subdue_citadel_1796391603396.jpg';
import cardGodCelestial from '../assets/images/card_god_celestial_1796388228430.jpg';
import cardDemonEclipse from '../assets/images/card_demon_eclipse_1796388229551.jpg';
import cardBeastFrost from '../assets/images/card_beast_frost_1796388227957.jpg';

export type StoryCategoryId =
  | 'main'
  | 'loop'
  | 'card'
  | 'area'
  | 'event_r'
  | 'event_blaclo'
  | 'event_m'
  | 'event_other';

export interface StoryEpisode {
  file: string;
  label: string;
}

export interface StoryCategory {
  id: StoryCategoryId;
  title: string;
  codeHint: string;
  description: string;
  imageUrl: string;
  accentTone: 'gold' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';
  episodes: StoryEpisode[];
}

interface StoryCategoryMeta {
  id: StoryCategoryId;
  title: string;
  codeHint: string;
  description: string;
  imageUrl: string;
  accentTone: StoryCategory['accentTone'];
}

export const STORY_CATEGORY_META: StoryCategoryMeta[] = [
  {
    id: 'main',
    title: 'Main Story',
    codeHint: 'main_*',
    description:
      'Core chronicle chapters following the central Dragon Providence campaign from opening arcs through late-stage revelations.',
    imageUrl: storyMainChronicle,
    accentTone: 'gold',
  },
  {
    id: 'loop',
    title: 'Loop Stories',
    codeHint: '####_loop*',
    description:
      'Recurring narrative cycles and branching loop encounters structured across multi-part story progressions.',
    imageUrl: storyLoopHourglass,
    accentTone: 'cyan',
  },
  {
    id: 'card',
    title: 'Card Stories',
    codeHint: '###_#',
    description:
      'Focused character side vignettes highlighting individual heroes, guardians, and rare summon backstories.',
    imageUrl: cardGodCelestial,
    accentTone: 'amber',
  },
  {
    id: 'area',
    title: 'Area Stories',
    codeHint: 'area*',
    description:
      'Regional frontier explorations charting provinces, border watchtowers, and stage-by-stage field expeditions.',
    imageUrl: storyAreaFrontier,
    accentTone: 'emerald',
  },
  {
    id: 'event_r',
    title: 'Events (R-Series)',
    codeHint: 'r_*',
    description:
      'Limited-time story arcs including episodic adventures, festival tales, Alice in Wonderland, and seasonal specials.',
    imageUrl: storyEventsFestival,
    accentTone: 'cyan',
  },
  {
    id: 'event_blaclo',
    title: 'Blaclo Events',
    codeHint: 'blaclo_*',
    description:
      'Dark-court chronicle episodes spanning the numbered Blaclo event series from introductory skirmishes to finales.',
    imageUrl: cardDemonEclipse,
    accentTone: 'violet',
  },
  {
    id: 'event_m',
    title: 'Monthly & Seasonal',
    codeHint: 'm_* / month_*',
    description:
      'Anniversary celebrations, summer campaigns, Valentine, White Day, Wedding, and monthly featured event stories.',
    imageUrl: cardBeastFrost,
    accentTone: 'rose',
  },
  {
    id: 'event_other',
    title: 'Joint & Subdue',
    codeHint: 'joint_* / subdue_*',
    description:
      'Cooperative joint-battle stories, high-stakes subdue raid briefings, and standalone special campaign chapters.',
    imageUrl: storySubdueCitadel,
    accentTone: 'amber',
  },
];

export function classifyStoryFile(name: string): StoryCategoryId {
  if (/^main_\d+$/.test(name)) return 'main';
  if (/^\d{4}_loop\d_\d$/.test(name)) return 'loop';
  if (/^\d+_\d+$/.test(name)) return 'card';
  if (name.startsWith('area')) return 'area';
  if (name.startsWith('r_')) return 'event_r';
  if (name.startsWith('blaclo_')) return 'event_blaclo';
  if (name.startsWith('m_') || name.startsWith('month_')) return 'event_m';
  return 'event_other';
}

function storySortKey(name: string): string {
  return name.replace(/_op$/, '_0').replace(/_ed$/, '_99999');
}

function capitalizeWord(word: string): string {
  if (!word) return '';
  if (word === 'op') return 'Opening';
  if (word === 'ed') return 'Ending';
  if (/^ep(\d+)$/i.test(word)) {
    return `Episode ${word.slice(2)}`;
  }
  if (/^loop(\d+)$/i.test(word)) {
    return `Loop ${word.slice(4)}`;
  }
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function formatStoryLabel(file: string): string {
  if (/^main_(\d+)$/.test(file)) {
    return `Chapter ${file.slice(5)}`;
  }
  const loopMatch = /^(\d{4})_loop(\d)_(\d)$/.exec(file);
  if (loopMatch) {
    return `Arc ${loopMatch[1]} · Loop ${loopMatch[2]}-${loopMatch[3]}`;
  }
  const areaMatch = /^area(\d+)_loop(\d)_(\w+)$/.exec(file);
  if (areaMatch) {
    const suffix = areaMatch[3] === 'ed' ? 'Ending' : `Part ${areaMatch[3]}`;
    return `Area ${areaMatch[1]} · Loop ${areaMatch[2]} ${suffix}`;
  }
  const cardMatch = /^(\d+)_(\d+)$/.exec(file);
  if (cardMatch) {
    return `Card #${cardMatch[1]} · Part ${cardMatch[2]}`;
  }
  const cleaned = file.replace(/^(r|m|month)_/, '');
  const parts = cleaned.split('_').filter(Boolean).map(capitalizeWord);
  return parts.join(' · ') || file;
}

const FALLBACK_STORY_NAMES = [
  'main_23',
  'main_24',
  'main_25',
  'main_37',
  '1001_loop1_1',
  '1001_loop1_2',
  '103_1',
  '103_4',
  'area1_loop1_1',
  'area1_loop1_2',
  'r_ep1_op',
  'r_ep1_ed',
  'blaclo_1_1',
  'blaclo_1_4',
  'm_2anniv_op',
  'm_2anniv_ed',
  'joint_arthur_1',
  'subdue_gil_op',
];

function buildCategoriesFromNames(names: string[]): StoryCategory[] {
  const buckets: Record<StoryCategoryId, string[]> = {
    main: [],
    loop: [],
    card: [],
    area: [],
    event_r: [],
    event_blaclo: [],
    event_m: [],
    event_other: [],
  };

  const seen = new Set<string>();
  for (const raw of names) {
    const name = raw.trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    buckets[classifyStoryFile(name)].push(name);
  }

  return STORY_CATEGORY_META.map((meta) => {
    const sortedFiles = buckets[meta.id].sort((a, b) =>
      storySortKey(a).localeCompare(storySortKey(b), undefined, { numeric: true })
    );
    return {
      ...meta,
      episodes: sortedFiles.map((file) => ({
        file,
        label: formatStoryLabel(file),
      })),
    };
  });
}

export async function loadStoryCategories(): Promise<StoryCategory[]> {
  try {
    const response = await fetch('/player/js/stories-list.js');
    if (!response.ok) {
      return buildCategoriesFromNames(FALLBACK_STORY_NAMES);
    }
    const text = await response.text();
    const match = /var\s+STORY_FILES\s*=\s*"([^"]*)"/.exec(text);
    if (!match || !match[1]) {
      return buildCategoriesFromNames(FALLBACK_STORY_NAMES);
    }
    const names = match[1].split(/\s+/).filter(Boolean);
    return names.length > 0
      ? buildCategoriesFromNames(names)
      : buildCategoriesFromNames(FALLBACK_STORY_NAMES);
  } catch {
    return buildCategoriesFromNames(FALLBACK_STORY_NAMES);
  }
}
