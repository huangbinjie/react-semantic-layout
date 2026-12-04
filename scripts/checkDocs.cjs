const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const componentsDir = 'src/components';
const queryDir = 'docs/page-data/sq/d';
const db = readdirSync(queryDir)
  .filter(file => file.endsWith('.json'))
  .map(file => JSON.parse(readFileSync(join(queryDir, file), 'utf8')))
  .find(query => query.data?.doczDb?.db);

assert(db, 'The documentation site is missing its Docz database');
const { props = [] } = JSON.parse(db.data.doczDb.db);

for (const name of readdirSync(componentsDir)) {
  const dir = join(componentsDir, name);
  const page = join(dir, `${name}.mdx`);
  if (!existsSync(page) || !readFileSync(page, 'utf8').includes('<Props of=')) continue;

  const entry = props.find(item => item.key === `${componentsDir}/${name}/index.tsx`);
  const definition = entry?.value.find(component => component.displayName === name);
  assert(Object.keys(definition?.props || {}).length > 0, `The ${name} Props table is empty`);
}
