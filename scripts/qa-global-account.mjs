import assert from 'node:assert/strict';
import fs from 'node:fs';
import { accountIdentityLabel, accountLetter } from '../src/components/headerAccountIdentity.js';
import { placeGlobalPopover } from '../src/components/useGlobalPopover.js';

assert.equal(accountLetter({ display_name: 'Piyush' }, 'older_name', { email: 'u@example.invalid' }), 'P');
assert.equal(accountLetter({ display_name: '  ✦ Harsh ' }, '', {}), 'H');
assert.equal(accountLetter({ display_name: 'HYUN_DYO' }, '', {}), 'H');
assert.equal(accountLetter(null, 'old_harsh', { email: 'private@example.invalid' }), 'O');
assert.equal(accountLetter(null, '', { user_metadata: { name: 'Lata' }, email: 'private@example.invalid' }), 'L');
assert.equal(accountLetter(null, '', { email: 'private@example.invalid' }), 'P');
assert.equal(accountLetter(null, '', {}), 'U');
assert.equal(Array.from(accountLetter({ display_name: 'ßonne' }, '', {})).length, 1);
assert.equal(accountIdentityLabel({ display_name: 'sensitive@example.invalid' }, '', { email: 'private@example.invalid' }), 'Your account');

const widths = [320,360,375,390,393,412,430,480,600,768,820,900,901,1024,1280,1366,1440,1920,2560,2880];
for (const width of widths) {
  for (const [leftInset, rightInset, top, height] of [[12,12,0,844],[48,52,0,300],[12,12,90,255]]) {
    for (const wide of [false, true]) {
      for (const left of [leftInset, width - rightInset - 52, width / 2]) {
        const anchor = { left, right: left+44, top: top+4, bottom: top+48 };
        const placement = placeGlobalPopover(anchor, { bottom: top+102 }, {
          left: 0, right: width, top, bottom: top+height,
        }, { left: leftInset, right: rightInset }, wide);
        assert(placement.width > 0 && placement.maxHeight > 0);
        assert(placement.left+anchor.left >= leftInset-0.01);
        assert(placement.left+anchor.left+placement.width <= width-rightInset+0.01);
        assert(placement.top+anchor.top >= top+102);
        assert(placement.top+anchor.top+placement.maxHeight < top+height);
      }
    }
  }
}
const jsx = fs.readFileSync(new URL('../src/components/HeaderAuth.jsx', import.meta.url),'utf8');
assert.match(jsx, /aria-label="Account"/);
assert.doesNotMatch(jsx, /ProfileAvatar|header-auth__label/);
assert.equal((jsx.match(/<GlobalNotifications\b/g)||[]).length, 1);
console.log('Passed: account initials, privacy-safe identity fallback, one authenticated control, and overlay geometry at all 20 widths including inset/short viewport cases.');
