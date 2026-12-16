import { mkdirSync, writeFileSync } from 'node:fs';
import { randomBytes, scryptSync } from 'node:crypto';

// Run only in a private checkout. Refuse to overwrite existing credentials.
const random = () => randomBytes(32).toString('hex');
const password = random();
const salt = random();
const email = 'staging-' + random().slice(0,12) + '@example.invalid';
mkdirSync('.private',{recursive:true,mode:0o700});
const options = {flag:'wx',mode:0o600};
writeFileSync('.private/staging-login.json',JSON.stringify({email,password}),options);
writeFileSync('.private/staging-secrets.json',JSON.stringify({
  ADMIN_EMAIL:email,
  ADMIN_HASH:scryptSync(password,salt,64).toString('hex'),
  ADMIN_SALT:salt,
  ADMIN_SESSION_KEY:random(),
}),options);
