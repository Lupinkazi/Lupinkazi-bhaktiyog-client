import { execFileSync } from 'node:child_process';
import { existsSync, renameSync, statSync, readdirSync, readFileSync } from 'node:fs';

import { parseEnv } from 'node:util';

const secrets = [];
const sources = [process.env];
for (const file of readdirSync('.').filter(name => /^(?:\.env|\.dev\.vars)(?:\.|$)/.test(name) && !name.endsWith('.example')))
  sources.push(parseEnv(readFileSync(file,'utf8')));
for (const source of sources)
  for (const key of ['ADMIN_HASH','ADMIN_SALT','ADMIN_SESSION_KEY','ADMIN_PASSWORD'])
    if (source[key]) secrets.push(source[key]);

const sharp = 'node_modules/sharp';
const backup = 'node_modules/.sharp-backup';
if (existsSync(backup)) {
  if (existsSync(sharp)) throw new Error('Ambiguous Sharp backup; inspect before rebuilding');
  renameSync(backup, sharp);
}
const staging = process.argv.includes('--staging');
const env = {...process.env, BHAKTI_STAGING_BUILD:staging?'1':'0', GITHUB_PAGES:'false', NEXT_PUBLIC_BASE_PATH:''};
for (const key of ['ADMIN_EMAIL','ADMIN_HASH','ADMIN_SALT','ADMIN_SESSION_KEY']) env[key] = '';
const moved = existsSync(sharp);
if (moved) renameSync(sharp, backup);
try {
  execFileSync(process.execPath, ['node_modules/@opennextjs/cloudflare/dist/cli/index.js','build',
    ...(staging ? ['--config','wrangler.staging.local.toml'] : [])], {stdio:'inherit',env});
  if (!statSync('.open-next/worker.js').size || !statSync('.open-next/assets').isDirectory())
    throw new Error('Missing Worker output');
  for (const path of readdirSync('.open-next',{recursive:true})) {
    const file = '.open-next/'+path;
    if (statSync(file).isFile() && secrets.length) {
      const bytes = readFileSync(file);
      if (secrets.some(value=>bytes.includes(value))) throw new Error('Private value in '+path);
    }
    if (path.endsWith('.node') || /^assets[\\/].*\.map$/.test(path))
      throw new Error('Unexpected native binary or public source map: '+path);
  }
} finally {
  if (moved) renameSync(backup,sharp);
}
