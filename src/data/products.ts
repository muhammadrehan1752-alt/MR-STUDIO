import { Product } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_architectural_objects_1797263893110.jpg';
export const WORKSHOP_IMAGE = '/src/assets/images/craftsmanship_milan_workshop_1797263895120.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'monolith-01-chronometer',
    sku: 'MR-TC-01',
    name: 'Monolith 01 Desk Chronometer',
    category: 'Timepieces',
    price: 420,
    availability: 'In Stock',
    shortSummary: 'CNC-milled 6061 aluminum block with silent sweep Swiss quartz movement.',
    description:
      'Machined from a single billet of aerospace-grade aluminum and bead-blasted for a glare-free architectural finish. Engineered with a whisper-quiet sweep movement and sapphire front crystal.',
    image: '/src/assets/images/product_chronometer_desk_1797263895120.jpg',
    variants: [
      { id: 'titanium', name: 'Brushed Titanium', hex: '#7A7E85' },
      { id: 'obsidian', name: 'Anodized Obsidian', hex: '#181A1F' },
      { id: 'cobalt', name: 'Studio Cobalt', hex: '#1D4ED8', priceDelta: 30 },
    ],
    specs: [
      { label: 'Dimensions', value: '112 × 112 × 44 mm' },
      { label: 'Mass', value: '840 g' },
      { label: 'Material', value: '6061-T6 Anodized Aluminum' },
      { label: 'Movement', value: 'Silent Sweep High-Torque' },
    ],
  },
  {
    id: 'cantilever-02-lamp',
    sku: 'MR-LT-02',
    name: 'Cantilever 02 Task Lamp',
    category: 'Lighting',
    price: 560,
    availability: 'In Stock',
    shortSummary: 'Counterbalanced brushed aluminum arm with high-CRI 97+ linear LED.',
    description:
      'Precision friction hinges allow effortless single-finger articulation without exposed springs. Delivers flicker-free 3000K studio illumination with capacitive step-less dimming integrated into the weighted base.',
    image: '/src/assets/images/product_cantilever_lamp_1797263893886.jpg',
    variants: [
      { id: 'raw-alu', name: 'Brushed Aluminum', hex: '#C6C8CC' },
      { id: 'graphite', name: 'Matte Graphite', hex: '#2B2E34' },
    ],
    specs: [
      { label: 'Reach', value: '620 mm articulated span' },
      { label: 'Mass', value: '2,450 g' },
      { label: 'Color Fidelity', value: 'CRI 97+ · 3000K Warm Neutral' },
      { label: 'Power', value: '14W USB-C PD / Braided Cord' },
    ],
  },
  {
    id: 'cylinder-03-monitor',
    sku: 'MR-AU-03',
    name: 'Cylinder 03 Acoustic Monitor',
    category: 'Audio',
    price: 690,
    availability: 'Limited Run',
    shortSummary: 'Omnidirectional wireless reference speaker in bead-blasted alloy.',
    description:
      'Tuned in our Lahore listening room for transparent midrange clarity and zero cabinet resonance. Features a solid milled top dial for tactile volume control and lossless Wi-Fi / AirPlay 2 streaming.',
    image: '/src/assets/images/product_acoustic_speaker_1797263894898.jpg',
    variants: [
      { id: 'charcoal', name: 'Charcoal Alloy', hex: '#222428' },
      { id: 'cobalt', name: 'Deep Cobalt', hex: '#1E40AF', priceDelta: 40 },
    ],
    specs: [
      { label: 'Dimensions', value: 'Ø 148 × 238 mm' },
      { label: 'Mass', value: '3,100 g' },
      { label: 'Frequency', value: '42 Hz – 22 kHz (±2.5 dB)' },
      { label: 'Amplification', value: '90W Class-D Bi-Amped' },
    ],
  },
  {
    id: 'octagon-04-watch',
    sku: 'MR-WT-04',
    name: 'Octagon 04 Automatic Field Watch',
    category: 'Timepieces',
    price: 840,
    availability: 'In Stock',
    shortSummary: 'Faceted 39mm stainless steel case with Sellita automatic caliber.',
    description:
      'Inspired by Pakistani modernist geometry, the octagonal bezel transitions into an integrated lug profile. Fitted with anti-reflective sapphire glass, cobalt sweep second hand, and full-grain bridle leather strap.',
    image: '/src/assets/images/product_mechanical_watch_1797263897274.jpg',
    variants: [
      { id: 'slate', name: 'Slate / Brushed Steel', hex: '#525864' },
      { id: 'obsidian', name: 'DLC Black / Steel', hex: '#141518', priceDelta: 60 },
    ],
    specs: [
      { label: 'Case Diameter', value: '39.0 × 9.6 mm' },
      { label: 'Water Resistance', value: '100 m / 10 ATM' },
      { label: 'Caliber', value: 'Automatic 28,800 vph · 42h Reserve' },
      { label: 'Strap', value: '20 mm Quick-Release Calfskin' },
    ],
  },
  {
    id: 'datum-desk-tray',
    sku: 'MR-DO-05',
    name: 'Datum Architectural Desk Tray',
    category: 'Desk Objects',
    price: 195,
    availability: 'In Stock',
    shortSummary: 'Milled solid aluminum valet with cork-lined instrument channels.',
    description:
      'Organizes fountain pens, calipers, and daily pocket instruments into crisp parallel channels. Weighted underside with natural Portuguese micro-cork prevents surface micro-scratches on stone or timber desks.',
    illustrationKey: 'desk-tray',
    variants: [
      { id: 'silver', name: 'Natural Anodized', hex: '#B8BCC2' },
      { id: 'obsidian', name: 'Bead-Blasted Black', hex: '#191B1F' },
    ],
    specs: [
      { label: 'Dimensions', value: '240 × 108 × 16 mm' },
      { label: 'Mass', value: '510 g' },
      { label: 'Channels', value: '3 Precision-Milled Recesses' },
      { label: 'Base Insert', value: '2 mm Natural Micro-Cork' },
    ],
  },
  {
    id: 'lintel-linear-pendant',
    sku: 'MR-LT-06',
    name: 'Lintel Linear Pendant Bar',
    category: 'Lighting',
    price: 480,
    availability: 'Made to Order',
    shortSummary: 'Suspended extruded architectural luminaire for studio tables.',
    description:
      'Ultra-slim extruded aluminum profile suspended on micro-coaxial steel aircraft cables. Projects both direct task illumination downward and subtle ambient uplight across matte ceilings.',
    illustrationKey: 'pendant-bar',
    variants: [
      { id: 'silver', name: 'Anodized Silver', hex: '#C2C5CA' },
      { id: 'obsidian', name: 'Matte Black', hex: '#16181C' },
      { id: 'cobalt', name: 'Cobalt Accent', hex: '#1D4ED8', priceDelta: 35 },
    ],
    specs: [
      { label: 'Span', value: '1,200 × 24 × 32 mm' },
      { label: 'Mass', value: '1,650 g' },
      { label: 'Output', value: '2,100 lm · Dimmable DALI / Triac' },
      { label: 'Lead Time', value: '7 Business Days' },
    ],
  },
];
