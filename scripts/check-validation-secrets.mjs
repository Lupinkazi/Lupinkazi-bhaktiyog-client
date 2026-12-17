import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync, statSync} from 'node:fs';

const build = process.argv.includes('--build');
const privateFile = /^(?:\.env|\.dev\.vars)(?:\.|$)/;
const sensitive = /^(?:ADMIN_(?:HASH|SALT|SESSION_KEY|PASSWORD)|CLOUDFLARE_API_(?:TOKEN|KEY)|CF_API_(?:TOKEN|KEY)|AWS_(?:ACCESS_KEY_ID|SECRET_ACCESS_KEY|SESSION_TOKEN)|R2_(?:ACCESS_KEY_ID|SECRET_ACCESS_KEY))$/;
if (Object.keys(process.env).some(k => sensitive.test(k) && process.env[k])) {
  throw new Error('Unexpected credential in validation environment');
}
if (readdirSync('.').some(f => privateFile.test(f) && !f.endsWith('.example'))) {
  throw new Error('Unexpected local environment file');
}
const files = build
  ? readdirSync('.open-next',{recursive:true}).map(f => '.open-next/' + f)
  : execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const token = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:AKIA|ASIA)[A-Z0-9]{16}|gh[pousr]_[\w]{36}|github_pat_[\w]{60,}|cfat_[\w-]{30,}/;
const assignment = /\b(?:ADMIN_(?:HASH|SALT|SESSION_KEY|PASSWORD)|CLOUDFLARE_API_(?:TOKEN|KEY)|CF_API_(?:TOKEN|KEY)|(?:AWS|R2)_(?:ACCESS_KEY_ID|SECRET_ACCESS_KEY))["']?\s*[:=]\s*["'`]?(?!your_)([\w+/=-]{12,})/;
for (const file of files) {
  if (!statSync(file).isFile()) continue;
  const name = file.split(/[\\/]/).pop();
  if (privateFile.test(name) && !name.endsWith('.example')) throw new Error('Unexpected env file: ' + file);
  const text = readFileSync(file,'latin1');
  if (token.test(text) || assignment.test(text) || containsKnownValue(text)) {
    throw new Error('Possible credential in ' + file);
  }
}
console.log('Credential pattern scan passed:', build ? 'Worker and assets' : 'tracked files');

// Compare fingerprints only; never supply historical credentials to CI.
function containsKnownValue(text) {
  const fingerprints = new Set([
    '0390a1bf2b8b2fa7ff83f47e0ef6c6ae1323a4b3fec896e99c83f218206e43cc',
    'f1c37b0d7fa7588d427fb0ba7da7c3e2add45a0301f18bd99a86e5b14ed35fa7',
    'bc44b987fb122be2a492d5f1e36bc49e9462fcbe919ef2735a96689c8c0dffd7',
  ]);
  return (text.match(/\b(?:[a-f0-9]{128}|[a-f0-9]{64}|[a-f0-9]{32})\b/g) ?? [])
    .some(value => fingerprints.has(createHash('sha256').update(value).digest('hex')));
}
