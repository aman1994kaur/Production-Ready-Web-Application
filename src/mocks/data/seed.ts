/**
 * FAKE DATA for the mock API: 3 users (one per role), 5 categories and ~42 products.
 * The products are generated with a fixed random seed, so every run produces the same data
 * (tests rely on this).
 */
import type { Category, Product } from '@/features/products';
import type { Role, User } from '@/features/auth';

export const MOCK_PASSWORD = 'Password123!';

export const seedUsers: (User & { role: Role })[] = [
  { id: 'u_1', email: 'admin@stockpilot.dev', name: 'Ada Admin', role: 'admin' },
  { id: 'u_2', email: 'manager@stockpilot.dev', name: 'Max Manager', role: 'manager' },
  { id: 'u_3', email: 'viewer@stockpilot.dev', name: 'Vic Viewer', role: 'viewer' },
];

export const seedCategories: Category[] = [
  { id: 'cat_electronics', name: 'Electronics' },
  { id: 'cat_office', name: 'Office Supplies' },
  { id: 'cat_furniture', name: 'Furniture' },
  { id: 'cat_kitchen', name: 'Kitchen' },
  { id: 'cat_outdoor', name: 'Outdoor' },
];

const NAMES: Record<string, string[]> = {
  cat_electronics: [
    'USB-C Hub',
    'Wireless Mouse',
    'Mechanical Keyboard',
    '27" Monitor',
    'Noise-Cancelling Headphones',
    'Webcam HD',
    'Portable SSD 1TB',
    'Smart Plug',
    'Bluetooth Speaker',
    'Laptop Stand',
  ],
  cat_office: [
    'A4 Paper Ream',
    'Gel Pens (12)',
    'Sticky Notes',
    'Stapler',
    'Desk Organizer',
    'Whiteboard Markers',
    'Notebook A5',
    'Paper Clips',
    'File Folders',
    'Label Maker',
  ],
  cat_furniture: [
    'Ergonomic Chair',
    'Standing Desk',
    'Bookshelf',
    'Filing Cabinet',
    'Monitor Arm',
    'Footrest',
    'Desk Lamp',
    'Side Table',
  ],
  cat_kitchen: [
    'Espresso Machine',
    'Electric Kettle',
    'Coffee Grinder',
    'Water Bottle',
    'Travel Mug',
    'Lunch Box',
    'Toaster',
  ],
  cat_outdoor: [
    'Camping Tent',
    'Hiking Backpack',
    'Sleeping Bag',
    'Headlamp',
    'Folding Chair',
    'Cooler Box',
    'Trekking Poles',
  ],
};

/** Deterministic PRNG so every run (and every test) sees the same data. */
function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeedProducts(): Product[] {
  const rand = mulberry32(42);
  const base = Date.parse('2026-11-01T09:00:00.000Z');
  const products: Product[] = [];
  let n = 1;
  for (const category of seedCategories) {
    for (const name of NAMES[category.id] ?? []) {
      const reorderLevel = 5 + Math.floor(rand() * 10);
      const roll = rand();
      const quantity =
        roll < 0.1
          ? 0
          : roll < 0.25
            ? Math.floor(rand() * reorderLevel) + 1
            : reorderLevel + Math.floor(rand() * 200);
      const created = new Date(base - Math.floor(rand() * 90) * 86_400_000).toISOString();
      const updated = new Date(
        Date.parse(created) + Math.floor(rand() * 30) * 86_400_000,
      ).toISOString();
      const statusRoll = rand();
      products.push({
        id: `prd_${String(n).padStart(4, '0')}`,
        sku: `${category.id.slice(4, 7).toUpperCase()}-${String(1000 + n)}`,
        name,
        description: `${name} — a reliable choice for everyday use.`,
        categoryId: category.id,
        categoryName: category.name,
        price: Math.round((5 + rand() * 495) * 100) / 100,
        quantity,
        reorderLevel,
        status: statusRoll < 0.8 ? 'active' : statusRoll < 0.92 ? 'draft' : 'archived',
        createdAt: created,
        updatedAt: updated,
      });
      n++;
    }
  }
  return products;
}
