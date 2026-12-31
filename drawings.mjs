// The StoneFlow Drawings page. The slider shows sheets saved from the real drawing tool (dist/assets/drawings-cill-v1.json),
// so none of the tool's own code is on this public site.
import {readFileSync} from 'node:fs';
import {arrow, demo, shot, tick} from './content.mjs';

const interest = '/contact/?intent=question&about=drawings';
const firstSheet = readFileSync('drawings-sheet.svg.txt', 'utf8').trim();
const register = `<a class="button" href="${interest}">Register your interest ${arrow}</a>`;
const items = [
  ['cill', 'Cills', 'Stooled or slip, square or bullnose'], ['head', 'Heads', 'One window or several'], ['arch', 'Arches', 'Tudor, segmental, half round or pointed'], ['jamb', 'Jambs and mullions', 'With cast-in channels if you use them'], ['surround', 'Window and door surrounds', 'The whole set, with a sheet for each piece'],
  ['coping', 'Copings', 'Once, twice or flat topped, with corners'], ['ramp', 'Curved and turned-down copings', 'Up to a higher wall, or down at the end'], ['kneeler', 'Gable kneelers', 'At the foot or top of a slope'], ['apex', 'Gable apex stones', 'Any pitch, with or without a block'], ['pier-cap', 'Pier caps', 'Weathered four ways'], ['string', 'Strings and plinths', 'Courses, corners and returned ends'],
  ['quoin', 'Quoins and ashlar', 'Corner blocks and facing stones'], ['keystone', 'Keystones', 'Including clip-over'], ['corbel', 'Corbels', 'Scrolled and shaped ends'],
  ['ring', 'Circular surrounds', 'With or without keystones'], ['label', 'Label moulds', 'Over a head and down each side'],
];

export const drawings = `<div class="drawings"><section class="hero-band"><div class="wrap drawings-hero">
 <div class="drawings-intro"><p class="eyebrow pill"><span></span>IN TESTING NOW</p><h1>Type the size.<br><em>Get the drawing.</em></h1>
  <p class="lead">StoneFlow Drawings makes A3 manufacturing drawings for cast stone. Use it on its own, or inside StoneFlow with your quotations and orders.</p>
  <div class="actions">${register}<a class="text-link" href="#demo">Watch the demo</a></div></div>
 <div class="sheet-demo" data-sheet-demo>
  <div class="sheet-paper"><div class="sheet-crop"><svg viewBox="0 0 420 297" role="img" aria-label="Example A3 drawing of a stooled cast stone cill, with elevation, plan, section, drip detail and isometric view" data-sheet>${firstSheet}</svg></div></div>
  <div class="sheet-controls" data-sheet-controls hidden>
   <label for="opening">Opening width <output for="opening" data-opening>900 mm</output></label>
   <input id="opening" type="range" min="600" max="2400" step="100" value="900">
   <p data-sheet-summary aria-live="polite">1 piece, 1105 mm overall, 44.8 kg</p>
  </div>
  <p class="sheet-hint" data-sheet-hint hidden>Drag the slider. These are real sheets from StoneFlow Drawings.</p>
 </div>
</div></section>

<section class="wrap section drawings-film" id="demo" aria-labelledby="demo-title"><div class="section-heading"><h2 id="demo-title">A cill, then a bay,<br><em>in 35 seconds.</em></h2><p>Screens from StoneFlow Drawings with an example company. There is no sound, and captions are on the picture.</p></div>
 <video controls muted playsinline preload="none" width="1600" height="900" poster="/assets/drawings-demo-poster.webp" aria-label="Demo of StoneFlow Drawings. A cill is drawn from its opening width, split into two units, then a bay window is checked and drawn."><source src="/assets/drawings-demo.mp4" type="video/mp4"><a href="/assets/drawings-demo.mp4">Download the demo video</a></video>
</section>

<section class="workflow section" aria-labelledby="ways-title"><div class="wrap"><div class="section-heading"><h2 id="ways-title">On its own,<br><em>or built in.</em></h2><p>Both use the same drawing tool, with your logo, materials and standard sections.</p></div>
 <div class="ways">
  <article class="way way-own"><div class="way-shot">${shot('drawings-editor', 'StoneFlow Drawings', 'StoneFlow Drawings showing a stooled cill split into two units, with its A3 sheet')}</div>
   <h3>StoneFlow Drawings</h3><p>For drawing offices that already have a way to quote and run jobs.</p>${tick(['Drawings, packs, materials and a product library', 'Nothing else in the menu to work around', 'Put another company’s logo and details on a sheet when you draw for them'])}</article>
  <article class="way way-in"><div class="way-shot">${shot('drawings-estimate', 'drawings in a quotation', 'A StoneFlow quotation with the Drawings panel open beside the lines, showing four draft drawings to check')}</div>
   <h3>Inside StoneFlow</h3><p>For teams that want the drawing and the price to stay together.</p>${tick(['Draw a quotation line without leaving the quotation', 'Known codes are drafted at the line’s length for you to check', 'Checked drawings carry through to the sales order'])}</article>
 </div></div></section>

<section class="wrap section" aria-labelledby="items-title"><div class="section-heading"><h2 id="items-title">The stones<br><em>you make.</em></h2><p>Every picture here comes from a drawing made in the tool.</p></div>
 <ul class="stone-grid">${items.map(([file, name, text]) => `<li><img src="/assets/drawings-item-${file}.webp" width="520" height="390" alt="" loading="lazy" decoding="async"><h3>${name}</h3><p>${text}</p></li>`).join('')}
  <li class="stone-more"><h3>Also included</h3><p>Name and date stones, gable vents, spheres, plaques and complete bay windows.</p><p>Make something else? <a href="${interest}">Tell us what you need.</a></p></li></ul></section>

<section class="dark section" aria-labelledby="bay-title"><div class="wrap feature"><div class="feature-copy"><h2 id="bay-title">Set out the bay once.</h2><p class="lead">Enter the brickwork faces and angles. StoneFlow works out the cills, heads, jambs and mullions.</p>${tick(['A brickwork layout on screen, so you can check the shape first', 'A layout sheet with every unit marked and weighed', 'A separate sheet for each unit', 'In StoneFlow, add the units to the quotation as lines'])}</div>
 <div class="feature-shot">${shot('drawings-bay', 'bay window drawing', 'Bay window layout sheet with elevation, plan, sections and a schedule of units')}</div></div></section>

<section class="wrap section feature checks" aria-labelledby="checks-title"><div class="checks-shot"><img src="/assets/drawings-checks.webp" width="940" height="446" alt="Four checks marked Fix, each giving the reason a jamb is too slender and a button to shorten it" loading="lazy" decoding="async"></div>
 <div class="feature-copy"><h2 id="checks-title">Checked before it reaches the mould shop.</h2><p class="lead">StoneFlow checks each unit as you draw. If something needs changing, it says why and suggests a fix.</p>${tick(['Slenderness, drip clearance and joint widths', 'Weight from your own material’s density', 'Lifting sockets when a unit is over your weight limit'])}<p class="small-print">The checks are guidance. Someone competent should still approve each drawing and any lifting design.</p></div></section>

<section class="workflow section" aria-labelledby="issue-title"><div class="wrap"><div class="section-heading"><h2 id="issue-title">Ready to send,<br><em>ready to make.</em></h2></div>
 <div class="feature issue"><div class="way-shot">${shot('drawings-pack', 'drawing pack', 'A drawing pack for Larkfield Rise with six drawings in order')}</div>
 <dl class="outputs"><div><dt>PDF</dt><dd>A3 sheets with your logo, notes, revision and approval boxes.</dd></div><div><dt>DXF</dt><dd>Views at full size for CAD, with an A3 title sheet laid out.</dd></div><div><dt>Drawing packs</dt><dd>One PDF for the job, with a cover and a register.</dd></div><div><dt>Standard products</dt><dd>Save a drawing to your library and use it on the next job.</dd></div></dl></div></div></section>

<section class="closing wrap"><div><h2>Want to try it on your own stone?</h2><p>StoneFlow Drawings is still being tested. Tell us what you make and we’ll let you know when it opens.</p></div><div>${register}<a class="text-link" href="${demo}">Book a StoneFlow demo</a></div></section></div>`;
