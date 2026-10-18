/**
 * Seed Stars/Palaces vào SQLite (npm run db:seed).
 * Chạy: node src/scripts/migrate.js
 * Nội dung nằm trong src/data/meanings/legacy-*.v1.json; logic seed ở src/db/legacyMeaningSeed.js.
 */
import dotenv from 'dotenv';
import { initDatabase } from '../db/sqlite.js';
import { countPalaces, countStars } from '../db/repositories.js';
import { seedLegacyMeanings } from '../db/legacyMeaningSeed.js';

dotenv.config();

function migrate() {
  initDatabase();
  console.log('✅ SQLite ready');

  const report = seedLegacyMeanings();
  const line = (label, c, total) => `   ✓ ${label}: ${c.inserted} inserted, ${c.updated} updated, ${c.unchanged} unchanged (${total} in DB)`;
  console.log(line('stars', report.stars, countStars()));
  console.log(line('palaces', report.palaces, countPalaces()));
  console.log(`\n🎉 Seed complete (SQLite, legacy content v${report.contentVersion.stars}/v${report.contentVersion.palaces}).`);
}

try {
  migrate();
} catch (err) {
  console.error('❌ Migration failed:', err);
  process.exit(1);
}
