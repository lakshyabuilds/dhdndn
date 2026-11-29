#!/usr/bin/env node
/**
 * Preview harness — NOT shipped content.
 *
 * The live site intentionally starts with an empty portfolio, no pricing and no
 * testimonials. To verify that those components actually render correctly
 * (cards, filters, price formatting, quote fallbacks) you can drop a throwaway
 * sample set into content/, look at it, and remove it again:
 *
 *   npm run preview:sample     # add sample projects + pricing + a testimonial
 *   npm run preview:clean      # remove everything this script created
 *
 * Anything created here is tracked in .preview-manifest.json so `clean` only
 * ever deletes files this script generated.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MANIFEST = path.join(ROOT, '.preview-manifest.json');

const y = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ';

const sample = {
  projects: {
    '01-aurora-ugc.json': {
      title: 'Aurora Labs — Creator Series',
      description:
        'Nine creator-led hooks for a skincare launch, cut for paid social and tested in three waves.',
      category: 'AI UGC',
      youtubeUrl: y,
      thumbnail: '/uploads/format-ai-ugc.webp',
      aspectRatio: '9:16',
      duration: '0:24',
      projectType: 'Performance / UGC ads',
      client: 'Aurora Labs',
      year: '2026',
      featured: true,
      published: true,
      displayOrder: 10,
      credits: ['Direction — Techiral', 'Edit — Techiral', 'Grade — Techiral'],
      campaignResults: [
        { value: '3.4x', metric: 'ROAS', tone: 'positive' },
        { value: '9', metric: 'Hooks tested', tone: 'neutral' },
      ],
    },
    '02-kestrel-launch.json': {
      title: 'Kestrel — Launch Film',
      description:
        'A 60-second hero film for a hardware launch, with vertical and square cutdowns delivered the same week.',
      category: 'Cinematic Commercials',
      youtubeUrl: 'https://youtu.be/aqz-KE-bpKQ',
      thumbnail: '/uploads/format-cinematic.webp',
      aspectRatio: '16:9',
      duration: '1:00',
      projectType: 'Product launch',
      client: 'Kestrel',
      year: '2026',
      featured: false,
      published: true,
      displayOrder: 20,
      credits: ['Direction — Techiral', 'Sound — Techiral'],
      campaignResults: [],
    },
    '03-verve-product.json': {
      title: 'Verve — Product Film',
      description: 'Macro product film built from pack shots for a PDP hero slot.',
      category: 'Product Films',
      youtubeUrl: 'https://youtube.com/shorts/aqz-KE-bpKQ',
      thumbnail: '/uploads/format-product-film.webp',
      aspectRatio: '1:1',
      duration: '0:18',
      projectType: 'Brand campaign',
      client: 'Verve',
      year: '2025',
      featured: false,
      published: true,
      displayOrder: 30,
      credits: [],
      campaignResults: [],
    },
  },
  pricing: {
    '01-single.json': {
      name: 'Single Film',
      description: 'One directed commercial in one aspect ratio.',
      price: { currency: 'INR', amount: 7500000 },
      additionalPrices: [{ currency: 'USD', amount: 90000 }],
      unit: 'per film',
      requestQuote: false,
      deliverables: ['Written treatment', '1 master film', '2 revisions'],
      ctaLabel: '',
      ctaHref: '',
      highlighted: false,
      badge: '',
      published: true,
      displayOrder: 10,
    },
    '02-campaign.json': {
      name: 'Campaign',
      description: 'A full campaign across every placement you need.',
      price: { currency: 'INR', amount: null },
      additionalPrices: [],
      unit: '',
      requestQuote: false,
      deliverables: ['3+ masters', 'Multi-format delivery', '4 revisions'],
      ctaLabel: 'Request a Quote',
      ctaHref: '#inquiry',
      highlighted: true,
      badge: 'Most commissioned',
      published: true,
      displayOrder: 20,
    },
  },
  testimonials: {
    '01-sample.json': {
      name: 'Sample Client',
      designation: 'Head of Marketing',
      company: 'Sample Brand',
      quote:
        'This is a layout preview only — delete it from content/testimonials before launch.',
      photo: '',
      project: '',
      published: true,
      displayOrder: 10,
    },
  },
};

const mode = process.argv[2];

if (mode === 'clean') {
  if (!fs.existsSync(MANIFEST)) {
    console.log('Nothing to clean (no .preview-manifest.json).');
    process.exit(0);
  }
  const created = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  created.forEach((file) => {
    const target = path.join(ROOT, file);
    if (fs.existsSync(target)) fs.unlinkSync(target);
  });
  fs.unlinkSync(MANIFEST);
  console.log(`Removed ${created.length} sample file(s).`);
  process.exit(0);
}

const created = [];
for (const [collection, files] of Object.entries(sample)) {
  const dir = path.join(ROOT, 'content', collection);
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, data] of Object.entries(files)) {
    const target = path.join(dir, name);
    if (fs.existsSync(target)) continue;
    fs.writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
    created.push(path.relative(ROOT, target));
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify(created, null, 2));
console.log(`Added ${created.length} sample file(s):`);
created.forEach((file) => console.log('  +', file));
console.log('\nRun `npm run preview:clean` to remove them again.');
