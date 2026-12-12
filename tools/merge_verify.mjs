import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const files = fs.readdirSync(path.join(HERE, '..')).filter((f) => f.startsWith('.verify-part-'));
let all = [];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(HERE, '..', f), 'utf8'));
  all = all.concat(data.results);
}
all.sort((a, b) => a.id.localeCompare(b.id));
const summary = {
  base: files.length ? JSON.parse(fs.readFileSync(path.join(HERE, '..', files[0]), 'utf8')).base : '',
  ranAt: new Date().toISOString(),
  total: all.length,
  passed: all.filter((r) => r.ok).length,
  failed: all.filter((r) => !r.ok).length,
  results: all
};
fs.writeFileSync(path.join(HERE, '..', 'verification.json'), JSON.stringify(summary, null, 1));
console.log(summary.passed + '/' + summary.total + ' passed, ' + summary.failed + ' failed');
