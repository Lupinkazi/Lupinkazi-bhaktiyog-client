import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { parseEnv } from 'node:util';
import assert from 'node:assert/strict';

const [mode,id] = process.argv.slice(2);
const production = readFileSync('wrangler.toml','utf8');
const forbidden = [...production.matchAll(/^(?:id|preview_id|name|service|bucket_name|preview_bucket_name) = "([^"]+)"/gm)].map(m=>m[1]);
const publicAddress = readFileSync('next.config.ts','utf8').match(/: "([^"]+@[^"]+)" }/);
assert(publicAddress, 'Check contact configuration before staging');
forbidden.push(publicAddress[1]);
assert.match(id ?? '',/^[a-f0-9]{32}$/);
assert(!forbidden.includes(id));
const path = 'wrangler.staging.local.toml';
const config = readFileSync('wrangler.staging.template.toml','utf8').replace('STAGING_NAMESPACE_ID',id);
assert(!/^(?:routes?|custom_domain|account_id|vars|env)\b/m.test(config));
assert(!forbidden.some(value=>config.includes(value)));
assert.equal(config.match(/^service = "(.+)"/m)?.[1],'bhaktiyog-foundation-staging');
assert.equal(config.match(/^name = "(.+)"/m)?.[1],'bhaktiyog-foundation-staging');
assert.equal(config.match(/^bucket_name = "(.+)"/m)?.[1],'bhaktiyog-staging-images');
if (mode === 'prepare') {
  writeFileSync(path,config);
} else {
  assert.equal(mode,'verify');
  assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),config.replaceAll('\r\n','\n'));
  const sources = [process.env];
  for (const file of readdirSync('.').filter(f=>/^(?:\.env|\.dev\.vars)(?:\.|$)/.test(f) && !f.endsWith('.example')))
    sources.push(parseEnv(readFileSync(file,'utf8')));
  if (existsSync('.private/staging-secrets.json'))
    sources.push(JSON.parse(readFileSync('.private/staging-secrets.json','utf8')));
  if (existsSync('.private/staging-login.json'))
    forbidden.push(JSON.parse(readFileSync('.private/staging-login.json','utf8')).password);
  for (const source of sources)
    for (const key of ['ADMIN_EMAIL','ADMIN_HASH','ADMIN_SALT','ADMIN_SESSION_KEY','ADMIN_PASSWORD'])
      if (source[key]) forbidden.push(source[key]);
  assert(existsSync('.open-next/worker.js') && existsSync('.open-next/assets'));
  let syntheticRecipient = false;
  for (const entry of readdirSync('.open-next',{recursive:true,withFileTypes:true})) {
    if (!entry.isFile()) continue;
    const file = entry.parentPath + '/' + entry.name;
    const bytes = readFileSync(file);
    if (bytes.includes('draft@example.invalid')) syntheticRecipient = true;
    if (/^\.(env|dev\.vars)/.test(entry.name) || forbidden.some(value=>bytes.includes(value)))
      throw new Error('Forbidden file or identifier in '+file);
  }
  assert(syntheticRecipient, 'Expected a staging build, not a production artifact');
  console.log('Staging config and known-value checks passed');
}
