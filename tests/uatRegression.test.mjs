import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const main=source('src/main.jsx'),css=source('src/style.css'),firefly=source('src/FireflyField.jsx'),gift=source('src/ChristmasGift.jsx'),account=source('src/accountStorage.js');
test('red singer follows Fireflies and restarts visibly when enabled',()=>{
 assert.match(main,/<FireflyField ambient=\{active.includes\('Fireflies'\)\}/);
 assert.match(firefly,/return ambient\?<ActiveFireflyField\/>:null/);
 assert.match(firefly,/useLayoutEffect\(\(\)=>\{/);
 assert.match(firefly,/resize\(\);refresh\(\);/);
 assert.match(firefly,/if\(motion.matches\|\|document.hidden\)return/);
 assert.match(firefly,/if\(ctx\)\{world.step[^\n]+\}\s*moveSinger\(dt\)/);
 assert.match(firefly,/if\(!motion.matches&&!document.hidden\)raf=requestAnimationFrame\(frame\)/);
 assert.match(firefly,/cancelAnimationFrame\(raf\);window.removeEventListener/);
});
test('invitation clue cycles every ten seconds and respects reduced motion',()=>{
 assert.match(css,/animation:circuit-fault-spark 10s linear infinite/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.circuit-sparks i\{animation:none/);
});
test('masthead navigation is independent of the fixed-height companion row',()=>{
 const nav=main.slice(main.indexOf('<nav className="masthead-primary-nav"'),main.indexOf('</nav>',main.indexOf('<nav className="masthead-primary-nav"'))+6);
 assert.match(nav,/aria-pressed=\{!deskOpen\}/);assert.match(nav,/aria-pressed=\{deskOpen\}/);
 assert.match(nav,/Daily Briefing/);assert.match(nav,/My Desk/);assert.doesNotMatch(nav,/BriefingCompanion/);
 assert.match(main,/masthead-companion-row"><BriefingCompanion/);
 assert.match(css,/masthead-companion-row\{height:66px/);
 assert.match(css,/masthead-primary-nav button\{[^}]*min-height:48px/);
});
test('custom palette darkness is bounded and the gallery has a visible fallback',()=>{
 const code=main.match(/function readingPalette\(hex\)\{[^\n]+\}/)[0];
 const normalise=Function(code+';return readingPalette')();
 assert.equal(normalise('#ffffff'),'#696969');assert.equal(normalise('#14251f'),'#14251f');assert.equal(normalise('#ff0000'),'#690000');
 assert.match(css,/--base:#182331/);assert.match(css,/var\(--chosen-color\) 78%/);
 assert.match(main,/data-scene=\{\(shown\|\|g\).slug\}/);
});
test('private invitation is not a public data bundle and is requested through account transport',()=>{
 assert.match(main,/if\(getAccountSnapshot\(\)\.state==='signed-in'\)setGiftOpen\(true\)/);
 const footer=main.slice(main.indexOf("const signedIn=auth.state==='signed-in';",main.indexOf('function EngineeringFooter')),main.indexOf('className="circuit-sparks"'));
 assert.match(footer,/const signedIn=auth\.state==='signed-in';/);
 assert.match(footer,/const secret=type==='flipflop', interactive=secret/);
 assert.match(footer,/interactive\?\{type:'button',onClick:signedIn\?onSecret:\(\)=>setFact\(previous=>nextCircuitFact\(previous\)\)/);
 assert.match(account,/request\('\/rest\/v1\/solafliy_private_invitation\?select=payload'\)/);
 assert.match(account,/owner!==snapshot.user\?\.id\|\|!accountReady\(\)/);
 assert.doesNotMatch(gift,/Reserved under |A Christmas gift from /);
 assert.match(gift,/!data\?\.canAccept/);assert.match(gift,/await createInvitationCalendarEvent/);assert.match(gift,/await saveInvitationRSVP/);
 const sql=source('supabase/private-invitation.sql');
 assert.match(sql,/enable row level security/i);assert.match(sql,/grant select\(payload\) .* to authenticated/i);
 assert.match(sql,/newspaper_account_access\(\)/);assert.match(sql,/recipient_email = lower/);
});
