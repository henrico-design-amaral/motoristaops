// Browser configuration is generated from deployment settings, never committed credentials.
import fs from 'node:fs';
const enabled = process.env.MOPS_PLACES_ENABLED === 'true';
const browserKey = (process.env.MOPS_PLACES_BROWSER_KEY || '').trim();
if (enabled && !/^AIza[0-9A-Za-z_-]{30,}$/.test(browserKey))
  throw Error('Google Places enabled without a valid browser key');
fs.writeFileSync('v2/assets/places-config.json', JSON.stringify({
  enabled, browserKey: enabled ? browserKey : ''
}) + '\n');
console.log(enabled ? 'Google Places browser configuration enabled' : 'Google Places disabled; manual entry available');
