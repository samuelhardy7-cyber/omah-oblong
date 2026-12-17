export interface TimelineMilestone {
  year: string;
  title: string;
  location: string;
  summary: string;
  highlight: string;
}

export interface ShirtExhibit {
  id: string;
  accessionNo: string;
  title: string;
  line: string;
  category: 'heritage' | 'wayang' | 'philosophy' | 'humor';
  year: string;
  fabric: string;
  inkMethod: string;
  motifOrigin: string;
  image?: string;
  svgVariant?: 'jethe' | '8370';
  shirtColorHex: string;
  inkColorHex: string;
  description: string;
  culturalNote: string;
  stampsSuggested: string[];
}

export interface BrandLine {
  name: string;
  focus: string;
  description: string;
  exampleMotif: string;
}

export interface InkSpec {
  id: 'rubber' | 'plastisol';
  name: string;
  base: string;
  cureTempRange: [number, number];
  optimalTemp: number;
  finish: string;
  bestFor: string;
  craftNote: string;
}

export interface BatikMotifAsset {
  id: string;
  name: string;
  category: 'Batik' | 'Yogyakarta' | 'Geometry';
  meaning: string;
  viewBox: string;
  paths: { d: string; fillRule?: 'evenodd' | 'nonzero'; opacity?: number }[];
}

export const EXHIBITION_HERO_IMAGE = '/src/assets/images/hero_omah_oblong_workshop_1797485962026.jpg';
export const FACTORY_TOUR_IMAGE = '/src/assets/images/exhibition_muri_factory_1797485964555.jpg';

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: '2009',
    title: '01. Founding on Independence Day',
    location: 'Jl. Wachid Hasyim No. 7C, Ngabean',
    summary:
      'Sugianto founded Omah Oblong on August 17, 2009, right beside the Ngabean tourist bus park in central Yogyakarta. Initially known as Jogja T-Shirt, the label set out to elevate local souvenirs from rushed street prints into wearable Javanese art.',
    highlight: 'Launched August 17, 2009',
  },
  {
    year: '2009',
    title: '02. The Giant 36m × 44m MURI Record',
    location: 'Yogyakarta Cultural Showcase',
    summary:
      'To announce Yogyakarta’s local apparel craft to the nation, Omah Oblong stitched and screen-printed a colossal cultural T-shirt measuring 36 meters wide by 44 meters tall—earning an official record from the Museum Rekor-Dunia Indonesia (MURI).',
    highlight: '1,584 m² Record Canvas',
  },
  {
    year: '2012–2013',
    title: '03. The Eduwisata Transformation',
    location: 'Jl. Jambon, Biru, Trihanggo, Sleman',
    summary:
      'Outgrowing its Ngabean storefront, Omah Oblong moved to a spacious complex in Trihanggo, Gamping, Sleman. Rather than hiding its workshop behind closed doors, the store pioneered "Shop While You Learn" educational tourism.',
    highlight: 'Open Factory Tour & Cafe',
  },
  {
    year: 'Today',
    title: '04. Six Cultural Sub-Brands & Living Craft',
    location: 'Yogyakarta Creative Landmark',
    summary:
      'Student groups, design schools, and travelers now walk straight from the retail gallery onto the production floor—observing pattern cutting, sewing, hand-pulled rubber and plastisol sablon, and steam finishing under one timber roof.',
    highlight: '6 Distinct Shirt Lines',
  },
];

export const BRAND_LINES: BrandLine[] = [
  {
    name: 'Jogja T-Shirt',
    focus: 'Architectural & Cultural Heritage',
    description:
      'The foundational line celebrating iconic landmarks across Yogyakarta—from Tugu Monument and the Sultan’s Keraton to Prambanan temple reliefs and horse-drawn Andong carriages.',
    exampleMotif: 'Tugu Monument framed by Batik Parang',
  },
  {
    name: 'Kayontees',
    focus: 'Wayang & Hanacaraka Calligraphy',
    description:
      'Dedicated to Javanese shadow-puppet artistry (Wayang Kulit), Gunungan tree-of-life silhouettes, and traditional Hanacaraka script set in crisp archival layouts.',
    exampleMotif: 'Gunungan Wayang & "Urip Iku Urup"',
  },
  {
    name: 'Caosan',
    focus: 'Javanese Philosophy & Proverbs',
    description:
      'Turns classical Javanese wisdom, poetic pantun verses, and ethical maxims—such as Memayu Hayuning Bawana—into dignified everyday apparel.',
    exampleMotif: 'Memayu Hayuning Bawana frieze',
  },
  {
    name: 'Thole',
    focus: 'Malioboro Wit & Street Humor',
    description:
      'Captures the warm, self-deprecating humor and lively street banter of Yogyakarta’s Malioboro sidewalks in punchy, conversational prints.',
    exampleMotif: 'Playful Javanese idioms & city puns',
  },
  {
    name: '8370',
    focus: 'Bedjo & Family Narrative Cartoons',
    description:
      'Features original illustrated characters led by "Bedjo," portraying humorous everyday scenes of Javanese family life, market trips, and neighborhood camaraderie.',
    exampleMotif: 'Bedjo steering a wooden Andong',
  },
  {
    name: 'Jethe',
    focus: 'Minimalist Modern Classic',
    description:
      'Omah Oblong’s refined contemporary line pairing subtle tonal embroidery and small-chest batik crests with heavyweight combed cotton cuts.',
    exampleMotif: 'Tonal Kawung chest emblem',
  },
];

export const SHIRT_EXHIBITS: ShirtExhibit[] = [
  {
    id: 'tugu-parang',
    accessionNo: 'ACC. OO-2009.01',
    title: 'Tugu Yogyakarta & Parang Frame',
    line: 'Jogja T-Shirt',
    category: 'heritage',
    year: '2009–Present',
    fabric: '100% Soft Combed Cotton 24s (Sogan Espresso)',
    inkMethod: 'Dual-Layer Water-Based Rubber & Metallic Ochre Accent',
    motifOrigin: 'Tugu Pal Putih Landmark · Classic Batik Parang Rusak',
    image: '/src/assets/images/shirt_jogja_heritage_1797485962463.jpg',
    shirtColorHex: '#3B2316',
    inkColorHex: '#F3E7D3',
    description:
      'A signature piece pairing Yogyakarta’s white-and-gold Tugu monument—the philosophical axis linking Mount Merapi, the Keraton Palace, and the Indian Ocean—with diagonal Batik Parang borders symbolizing unbroken perseverance.',
    culturalNote:
      'In royal Javanese court tradition, Parang motifs represent the ceaseless motion of ocean waves and inner strength. Pairing it with Tugu turns a city souvenir into an emblem of cultural continuity.',
    stampsSuggested: ['tugu', 'parang'],
  },
  {
    id: 'gunungan-kayontees',
    accessionNo: 'ACC. OO-2011.04',
    title: 'Gunungan Urip Iku Urup',
    line: 'Kayontees',
    category: 'wayang',
    year: '2011–Present',
    fabric: '100% Unbleached Combed Cotton 30s (Warm Parchment)',
    inkMethod: 'High-Mesh Plastisol (120T Screen) in Sogan & Antique Gold',
    motifOrigin: 'Wayang Kulit Kayon (Gunungan) · Javanese Hanacaraka Script',
    image: '/src/assets/images/shirt_wayang_kayontees_1797485962549.jpg',
    shirtColorHex: '#EFE4D2',
    inkColorHex: '#4B2B18',
    description:
      'Inspired by the Gunungan (Kayon) leather puppet that opens and closes every Wayang performance, surrounded by vertical columns of Hanacaraka calligraphy and the proverb "Urip Iku Urup" (Life is meant to illuminate others).',
    culturalNote:
      'Fine foliage carvings inside the Gunungan require high-tension silkscreen mesh and oil-based plastisol ink so the hairline details stay sharp after dozens of washes.',
    stampsSuggested: ['gunungan', 'kawung'],
  },
  {
    id: 'memayu-caosan',
    accessionNo: 'ACC. OO-2013.07',
    title: 'Memayu Hayuning Bawana',
    line: 'Caosan',
    category: 'philosophy',
    year: '2013–Present',
    fabric: '100% Soft Combed Cotton 24s (Terracotta Sogan)',
    inkMethod: 'Elastic Water-Based Rubber Ink (Ivory Matte Finish)',
    motifOrigin: 'Mataram Kingdom Ethical Maxim · Canting Woodblock Borders',
    image: '/src/assets/images/shirt_caosan_philosophy_1797485961411.jpg',
    shirtColorHex: '#6F341D',
    inkColorHex: '#F7EFE2',
    description:
      'Minimal architectural typography flanked by hand-drawn batik geometric bands. "Memayu Hayuning Bawana" is one of Yogyakarta’s foundational cultural duties: striving to beautify, protect, and harmonize the world.',
    culturalNote:
      'Caosan shirts use breathable water-based rubber ink so wide horizontal bars remain flexible and cool in Yogyakarta’s tropical afternoon heat.',
    stampsSuggested: ['parang', 'kawung'],
  },
  {
    id: 'bedjo-andong',
    accessionNo: 'ACC. OO-2014.12',
    title: 'Bedjo’s Malioboro Andong',
    line: '8370 & Thole',
    category: 'humor',
    year: '2014–Present',
    fabric: '100% Combed Cotton 24s (Roasted Coffee)',
    inkMethod: '4-Color Spot Separation Plastisol Screen Print',
    motifOrigin: '8370 Original Cartoon Series · Traditional Blangkon & Andong',
    image: '/src/assets/images/shirt_bedjo_thole_1797485963614.jpg',
    shirtColorHex: '#332218',
    inkColorHex: '#F2E5CE',
    description:
      'Starring Omah Oblong’s beloved mascot Bedjo wearing a traditional batik blangkon while steering a horse-drawn Andong past Yogyakarta’s historic arches—celebrating everyday warmth and street-level storytelling.',
    culturalNote:
      'To preserve the hand-inked comic linework without muddying the warm cream and ochre fills, each color is pulled sequentially on a multi-station manual carousel.',
    stampsSuggested: ['andong', 'sunburst'],
  },
  {
    id: 'jethe-kawung-crest',
    accessionNo: 'ACC. OO-2018.02',
    title: 'Kawung Sogan Pocket Crest',
    line: 'Jethe',
    category: 'heritage',
    year: '2018–Present',
    fabric: 'Heavyweight Combed Cotton 20s (Deep Teak)',
    inkMethod: 'Discharge & Soft-Hand Sogan Gold Pigment',
    motifOrigin: 'Sultan Agung Era Batik Kawung Geometry',
    svgVariant: 'jethe',
    shirtColorHex: '#2A1A11',
    inkColorHex: '#D5A058',
    description:
      'A quiet contemporary garment from the Jethe collection featuring a single geometric Kawung lotus rosette over the left chest—proving traditional Javanese motifs translate effortlessly into minimalist tailoring.',
    culturalNote:
      'Kawung consists of four intersecting ovals symbolizing purity, balance, and the four cardinal directions surrounding a central spiritual core.',
    stampsSuggested: ['kawung'],
  },
  {
    id: '8370-kalcer-emblem',
    accessionNo: 'ACC. OO-2020.09',
    title: 'Jogja Slow-Living Seal',
    line: '8370',
    category: 'philosophy',
    year: '2020–Present',
    fabric: '100% Soft Combed Cotton 30s (Sandstone)',
    inkMethod: 'Matte Water-Based Rubber Screen Print',
    motifOrigin: 'Javanese Proverb "Alon-Alon Waton Kelakon"',
    svgVariant: '8370',
    shirtColorHex: '#D9C8B2',
    inkColorHex: '#3B2316',
    description:
      'Centered circular crest pairing the classic Javanese proverb "Alon-Alon Waton Kelakon" (Steady and mindful steps ensure arrival) with sun rays and stepped temple geometry.',
    culturalNote:
      'Often misread as laziness, the proverb actually reflects deliberate craftsmanship—the same patience required to align and cure each hand-pulled screen print.',
    stampsSuggested: ['mandala', 'sunburst'],
  },
];

export const INK_SPECS: InkSpec[] = [
  {
    id: 'rubber',
    name: 'Water-Based Rubber Ink',
    base: 'Water-based elastic acrylic emulsion',
    cureTempRange: [110, 135],
    optimalTemp: 122,
    finish: 'Matte, flexible, breathable & directly iron-safe',
    bestFor: 'Everyday tropical wear, bold typography, wide color blocks (Caosan & Thole)',
    craftNote:
      'The workhorse of traditional Yogyakarta sablon tables. It bonds softly into cotton fibers, stretches without cracking, and air-dries cleanly before a gentle press set.',
  },
  {
    id: 'plastisol',
    name: 'Oil-Based Plastisol Ink',
    base: 'PVC resin suspended in plasticizer',
    cureTempRange: [155, 175],
    optimalTemp: 165,
    finish: 'High-opacity, ultra-crisp edges, subtle satin sheen',
    bestFor: 'Intricate Wayang line art, halftone gradients, dark cotton garments (Kayontees & Jogja T-Shirt)',
    craftNote:
      'Never air-dries on the screen—giving artisans unhurried precision during multi-pass pulls—but demands high-temperature curing to fuse permanently into the weave.',
  },
];

export const BATIK_MOTIF_ASSETS: BatikMotifAsset[] = [
  {
    id: 'kawung',
    name: 'Batik Kawung',
    category: 'Batik',
    meaning: 'Four-petal palm fruit symmetry symbolizing balance and purity',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M50 50 C38 22, 62 22, 50 50 M50 50 C78 38, 78 62, 50 50 M50 50 C62 78, 38 78, 50 50 M50 50 C22 62, 22 38, 50 50',
      },
      {
        d: 'M50 8 C61 24, 61 38, 50 48 C39 38, 39 24, 50 8 Z M92 50 C76 61, 62 61, 52 50 C62 39, 76 39, 92 50 Z M50 92 C39 76, 39 62, 50 52 C61 62, 61 76, 50 92 Z M8 50 C24 39, 38 39, 48 50 C38 61, 24 61, 8 50 Z',
      },
      {
        d: 'M50 44 A6 6 0 1 1 49.9 44 Z',
      },
    ],
  },
  {
    id: 'gunungan',
    name: 'Gunungan Wayang',
    category: 'Yogyakarta',
    meaning: 'Sacred cosmic mountain & tree of life from Javanese Wayang Kulit',
    viewBox: '0 0 100 120',
    paths: [
      {
        d: 'M50 6 C66 28, 86 58, 86 82 C86 98, 72 106, 50 106 C28 106, 14 98, 14 82 C14 58, 34 28, 50 6 Z M50 18 C39 36, 25 60, 25 80 C25 91, 34 96, 50 96 C66 96, 75 91, 75 80 C75 60, 61 36, 50 18 Z M46 106 L54 106 L54 116 L46 116 Z',
        fillRule: 'evenodd',
      },
      {
        d: 'M50 28 L50 92 M50 54 C40 46, 34 48, 32 54 M50 54 C60 46, 66 48, 68 54 M50 70 C38 62, 30 66, 28 74 M50 70 C62 62, 70 66, 72 74 M38 82 L62 82 L62 96 L38 96 Z',
      },
    ],
  },
  {
    id: 'tugu',
    name: 'Tugu Yogyakarta',
    category: 'Yogyakarta',
    meaning: 'Iconic white-and-gold obelisk linking Merapi, Keraton & South Sea',
    viewBox: '0 0 100 120',
    paths: [
      {
        d: 'M48 6 L52 6 L53 16 L47 16 Z M44 17 L56 17 L59 32 L41 32 Z M43 34 L57 34 L62 72 L38 72 Z M34 74 L66 74 L70 90 L30 90 Z M24 92 L76 92 L80 102 L20 102 Z M14 104 L86 104 L88 112 L12 112 Z',
      },
    ],
  },
  {
    id: 'parang',
    name: 'Parang Wave Band',
    category: 'Batik',
    meaning: 'Royal diagonal wave band representing enduring spirit & courage',
    viewBox: '0 0 120 44',
    paths: [
      {
        d: 'M6 6 L114 6 L114 10 L6 10 Z M6 34 L114 34 L114 38 L6 38 Z',
      },
      {
        d: 'M12 28 C18 14, 28 14, 34 28 C30 28, 25 20, 21 20 C17 20, 15 28, 12 28 Z M38 28 C44 14, 54 14, 60 28 C56 28, 51 20, 47 20 C43 20, 41 28, 38 28 Z M64 28 C70 14, 80 14, 86 28 C82 28, 77 20, 73 20 C69 20, 67 28, 64 28 Z M90 28 C96 14, 106 14, 112 28 C108 28, 103 20, 99 20 C95 20, 93 28, 90 28 Z',
      },
    ],
  },
  {
    id: 'andong',
    name: 'Andong Wheel',
    category: 'Yogyakarta',
    meaning: 'Traditional Malioboro four-wheeled carriage spoked wheel',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M50 8 A42 42 0 1 0 50 92 A42 42 0 1 0 50 8 Z M50 16 A34 34 0 1 1 50 84 A34 34 0 1 1 50 16 Z',
        fillRule: 'evenodd',
      },
      {
        d: 'M50 38 A12 12 0 1 0 50 62 A12 12 0 1 0 50 38 Z M47 15 L53 15 L53 85 L47 85 Z M15 47 L85 47 L85 53 L15 53 Z M23 27 L27 23 L77 73 L73 77 Z M73 23 L77 27 L27 77 L23 73 Z',
      },
    ],
  },
  {
    id: 'mandala',
    name: 'Keraton Rosette',
    category: 'Geometry',
    meaning: 'Eight-pointed Javanese architectural star framing central motifs',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M50 6 L61 35 L94 35 L67 54 L77 86 L50 67 L23 86 L33 54 L6 35 L39 35 Z',
      },
      {
        d: 'M50 28 A22 22 0 1 0 50 72 A22 22 0 1 0 50 28 Z M50 36 A14 14 0 1 1 50 64 A14 14 0 1 1 50 36 Z',
        fillRule: 'evenodd',
        opacity: 0.75,
      },
    ],
  },
  {
    id: 'sunburst',
    name: 'Surya Majapahit',
    category: 'Geometry',
    meaning: 'Classical Javanese eight-rayed solar emblem of vitality',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M50 6 L55 30 L50 34 L45 30 Z M50 94 L55 70 L50 66 L45 70 Z M6 50 L30 45 L34 50 L30 55 Z M94 50 L70 45 L66 50 L70 55 Z M19 19 L38 33 L35 38 L33 38 Z M81 81 L62 67 L65 62 L67 62 Z M81 19 L67 38 L62 35 L62 33 Z M19 81 L33 62 L38 65 L38 67 Z',
      },
      {
        d: 'M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z M50 41 A9 9 0 1 1 50 59 A9 9 0 1 1 50 41 Z',
        fillRule: 'evenodd',
      },
    ],
  },
  {
    id: 'frame',
    name: 'Batik Arch Frame',
    category: 'Geometry',
    meaning: 'Javanese Joglo gateway outline to frame custom lettering',
    viewBox: '0 0 120 120',
    paths: [
      {
        d: 'M20 16 L100 16 L108 32 L108 104 L12 104 L12 32 Z M24 22 L18 34 L18 98 L102 98 L102 34 L96 22 Z',
        fillRule: 'evenodd',
      },
    ],
  },
];

export const SHIRT_COLORS = [
  { name: 'Sogan Espresso', hex: '#382216', lightText: true },
  { name: 'Unbleached Cotton', hex: '#EFE5D5', lightText: false },
  { name: 'Terracotta Clay', hex: '#73351E', lightText: true },
  { name: 'Roasted Teak', hex: '#543521', lightText: true },
  { name: 'Charcoal Ink', hex: '#231D1A', lightText: true },
];

export const INK_SWATCHES = [
  { name: 'Bone Cream', hex: '#F4EBDD' },
  { name: 'Sogan Gold', hex: '#C68B43' },
  { name: 'Deep Espresso', hex: '#2B190F' },
  { name: 'Terracotta', hex: '#A94A2A' },
  { name: 'Warm Sand', hex: '#D6BFA0' },
  { name: 'Forest Moss', hex: '#3B5233' },
];
