// The StoneFlow Drawings page. The slider shows sheets saved from the real drawing tool (dist/assets/drawings-cill-v1.json),
// so none of the tool's own code is on this public site.
import {readFileSync} from 'node:fs';
import {arrow, demo, shot, tick} from './content.mjs';
import {drawingPrices} from './drawing-prices.mjs';

const interest = '/contact/?intent=question&about=drawings';
const firstSheet = readFileSync('drawings-sheet.svg.txt', 'utf8').trim();
const register = `<a class="button" href="${interest}">Register your interest ${arrow}</a>`;
const items = [
  ['cill', 'Cills', 'Stooled or slip, square, rounded or bullnose'], ['head', 'Heads', 'One window or several'], ['arch', 'Arches', 'Tudor, segmental, half round or pointed'], ['jamb', 'Jambs and mullions', 'With cast-in channels if you use them'],
  ['surround', 'Window and door surrounds', 'The whole set, with a sheet for each piece'], ['ring', 'Circular surrounds', 'With or without keystones'], ['keystone', 'Keystones', 'Including clip-over'], ['label', 'Label moulds', 'Over a head and down each side'],
  ['coping', 'Copings', 'Once or twice weathered, flat, chamfered or round'], ['ramp', 'Curved and turned-down copings', 'Up to a higher wall, or down at the end'], ['zed', 'Z-shaped copings', 'An outside and inside corner in one stone'], ['post', 'Corner post copings', 'Cut at the angle, notched round the post'],
  ['stop', 'Stop ends', 'The profile returned round the end of a coping or string'], ['dentil', 'Dentil courses', 'Spaced so each joint falls in a gap'], ['kneeler', 'Gable kneelers', 'At the foot or top of a slope'], ['apex', 'Gable apex stones', 'Any pitch, with or without a block'], ['bend', 'Mansard bend stones', 'Where one pitch meets another'], ['pier-cap', 'Pier caps', 'Weathered four ways'],
  ['step', 'Treads, risers and solid steps', 'Six nosings, with grip if you need it'], ['landing', 'Landing slabs', 'Nosing on any side'], ['string', 'Strings and plinths', 'Courses, corners and returned ends'], ['quoin', 'Quoins and ashlar', 'Corner blocks and facing stones'],
  ['padstone', 'Padstones', 'Under a beam or lintel'], ['hearth', 'Hearths, paving and slabs', 'Any size, with the edges you want finished'], ['corbel', 'Corbels', 'Scrolled and shaped ends'], ['panel', 'Name and date stones', 'Engraved or raised, up to four lines'], ['vent', 'Gable vents', 'Splayed recess or framed'], ['sphere', 'Spheres', 'On a square or round neck'],
];
// Each builder: what to type, what comes out, and the shapes to look at. Pictures are drawings-sheet-<builder>-<number>.webp.
const builders = [
  {id:'bay', tab:'Bays', name:'Bay windows', text:'Type the brickwork faces and the angles between them. StoneFlow sets out the cills, heads, jambs and mullions.',
    shapes:[['Three-sided', 'three-sided bay with 135 degree corners'], ['Square', 'square bay with 90 degree corners'], ['L-shaped', 'L-shaped bay on a corner']],
    does:['Any number of faces, any angle, any number of lights', 'A brickwork layout to check on screen before the stone'],
    options:[['Include', 'Cills only, cills and heads, or the full surround'], ['Corners', 'Short cast return, long units, separate corner units or mitres'], ['Stools', 'None, at the house, at the corners or at every mullion'], ['House ends', 'Square, or cut to the wall'], ['Lights', 'Shared equally, or each width typed'], ['Wall', 'Brick, stone or render']]},
  {id:'surround', tab:'Surrounds', name:'Window and door surrounds', text:'One opening size gives the cill, head, jambs, mullions and transoms as a matching set.',
    shapes:[['Two-light window', 'two-light window surround with a transom'], ['Door', 'door surround with plinth blocks'], ['Tudor head', 'window surround with a Tudor arched head'], ['Block jambs', 'window surround with block jambs and a label moulding']],
    does:['Windows with one light or several, and doorways', 'Matching chamfers on every piece round the opening'],
    options:[['Head', 'Straight, or Tudor, segmental, half round or pointed over one opening'], ['Jambs', 'Plain posts, or alternate long and short blocks'], ['Chamfers', 'Any size, full length or stopped above the cill'], ['Extras', 'Transoms, plinth blocks and a label moulding'], ['Projection', 'Flush, or standing out from the wall'], ['Joints', 'On every mullion, or only where a unit is too long']]},
  {id:'gable', tab:'Gables', name:'Whole gables', text:'Give the width and the pitch or height. StoneFlow works out the kneelers, copings and apex, with even joints up each slope.',
    shapes:[['Pitched', 'pitched gable'], ['Flat top', 'gable with a flat top'], ['Mansard', 'mansard gable'], ['Mansard, flat top', 'mansard gable with a flat top']],
    does:['Kneelers, bend stones, corner stones and apex included', 'Warns you when the stones will not fit, and suggests a size that does'],
    options:[['Pitch', 'Typed, or worked out from the height. The two sides can differ'], ['At the eaves', 'Kneelers, or run past the end of the wall'], ['Kneelers', 'Formed in the coping mould, or a bent unit'], ['Apex', 'With or without a solid block'], ['Lengths', 'All the same on a slope, or full lengths made up at the top'], ['Section', 'Any coping, with a moulding if you want one']]},
  {id:'parapet', tab:'Coping layouts', name:'Parapet and wall copings', text:'Type the length of each side. StoneFlow sets out the copings, corners and ends, aiming for the fewest different stones.',
    shapes:[['U shape', 'U-shaped parapet'], ['L shape', 'L-shaped parapet'], ['With railings', 'straight run with cutouts for railing posts'], ['Your own shape', 'wall with an outside and an inside corner']],
    does:['Straight, L, U, all the way round, or your own order of corners', 'Suggests a shorter longest unit when that means fewer different stones'],
    options:[['Corners', 'Formed in the straight mould, or separate L-shaped units'], ['Angles', 'Any angle, outside or inside'], ['Railings', 'Joints on the middle of each post, from the railing maker’s drawing or evenly spaced'], ['Tight corners', 'Z-shaped stones where two corners are close'], ['Ends', 'Drip returned, square, or against a wall'], ['Lengths', 'Fewest different, all the same, or full lengths']]},
  {id:'stepped', tab:'Stepped walls', name:'Stepped parapets and gables', text:'Give the number, length and height of the steps, or type each level. StoneFlow puts level copings on every step.',
    shapes:[['Stepped gable', 'stepped gable'], ['Climbs one way', 'parapet that steps up one way'], ['Your own steps', 'parapet with levels of different lengths and heights']],
    does:['Copings overhang where the wall drops, and meet it with a joint where it rises', 'One stone does either end where it can be turned round'],
    options:[['Shape', 'Up to the middle and down again, one way, or your own'], ['Steps', 'Up to 20, all the same or each one typed'], ['Free ends', 'Drip returned round the end, or square and finished'], ['Lengths', 'Suggests a size that means fewer different stones'], ['Section', 'Any coping, with a moulding if you want one'], ['Clearance', 'Warns you when a step is too low for the coping above']]},
  {id:'flight', tab:'Steps', name:'Flights and winding steps', text:'Give the width, rise and going. StoneFlow works out the treads, risers and landing, and checks the sizes for a house or another building.',
    shapes:[['Open sides', 'flight of steps with open sides'], ['Steps round the sides', 'flight of steps that returns round both sides'], ['Solid steps', 'flight of solid block steps'], ['Turning a corner', 'quarter turn of winding steps']],
    does:['Rise worked out from each step or the total height', 'Plan, section, nosing detail and 3D view on one sheet'],
    options:[['Made as', 'Treads on stone risers, treads on brick or block, or solid steps'], ['Sides', 'Open, against a wall, or steps that go round'], ['Nosing', 'Full or half bullnose, pencil round, chamfered, moulded or square'], ['Grip', 'Grooves, or a recess for a contrasting strip'], ['Landing', 'Any depth, or none'], ['Winding steps', 'Two to six round a post, turning left or right']]},
  {id:'arch', tab:'Arches', name:'Arches and circular windows', text:'Type the opening and the rise. StoneFlow sets out the curve and splits it into matching stones.',
    shapes:[['Tudor head', 'one-piece Tudor head'], ['Half round', 'half round arch with a keystone'], ['Pointed', 'pointed arch in two stones'], ['Segmental', 'segmental arch with a keystone'], ['Circular window', 'circular window surround with four keystones']],
    does:['A one-piece head with a flat top, or separate arch stones', 'Every stone in a circular surround the same, so one mould makes them all'],
    options:[['Shape', 'Tudor, segmental, half round or pointed'], ['Stones', 'As many as you choose'], ['Keystones', 'On or off, with its own size and projection'], ['Circles', 'No keystones, one, two or four'], ['Chamfer', 'Round the opening, the outside or both'], ['Bearing', 'Set at each end of a one-piece head']]},
];
const options = [
  ['Units and joints', 'Split at your longest unit, into a set number, or at lengths you type. Set the joint width, and show several lengths on one sheet.'],
  ['Weathering', 'Once or twice weathered, flat, chamfered, round, or flat in the middle for a finial.'],
  ['Stop ends', 'The profile returns round the end, stops against a plain block, or only the drip stops short.'],
  ['Dentils', 'Set the size, gap and projection. The gaps adjust so the pattern runs on from stone to stone.'],
  ['Mouldings', 'Chamfer, cavetto, ovolo, ogee, reverse ogee, half round, stepped or classical. Front, back or both.'],
  ['Drips', 'Half round or square, with your own width and position. The distance to the wall face is shown.'],
  ['Finished faces', 'Choose which faces are finished. They are marked on the drawing, and the rest are left as cast.'],
  ['Lifting', 'Sockets, wavy tails, pins or rope loops, positioned and dimensioned. Added over a weight you set.'],
  ['Dowel holes', 'Shown on copings as a guide for drilling on site, or left off.'],
  ['Handling bars', 'Galvanised, stainless, glass fibre or basalt fibre, with cover and layout shown.'],
  ['Cast-in channels', '28/15, lipped or dovetail. In short lengths or the full height.'],
  ['Railing cutouts', 'At either end, both ends or through the stone, with clearance round the post.'],
  ['Lettering', 'Up to four lines, each with its own font and size. Engraved or raised, inside a frame or on a plain face.'],
  ['Codes', 'Teach a code once and it keeps that section at every length. C1 at 1200 long becomes C1-1200.'],
  ['Drawing numbers', 'Set a pattern for each project. Numbers are given in order and never used twice.'],
  ['Revisions', 'Revision history, drawing status, signature boxes and up to three title boxes of your own.'],
  ['Material', 'Semi-dry or wet cast. Weights come from your own material’s density.'],
  ['Paper', 'A4, A3, A2 or A1. Views stay at ordinary scales on each one.'],
];
const styles = [['standard', 'Standard'], ['band', 'Colour band'], ['fine', 'Fine line'], ['classic', 'Traditional'], ['modern', 'Modern'], ['plain', 'Plain black']];
const sheet = (name, label, alt) => shot(`drawings-sheet-${name}`, label, alt, 1440, 1018).replace('screenshot', 'drawing-sheet').replace(' screenshot"', ' drawing"');
const builder = ({id, tab, name, text, shapes, does, options}) => `<article class="builder" id="build-${id}" data-builder="${tab}"><div class="builder-sheet"><div class="builder-paper">${sheet(`${id}-1`, name.toLowerCase(), `A3 layout sheet for a ${shapes[0][1]}`)}</div>
   <div class="shapes" role="group" aria-label="${name}: shapes to look at" data-shapes hidden>${shapes.map(([label, alt], i) => `<button type="button" aria-pressed="${!i}" data-full="/assets/drawings-sheet-${id}-${i + 1}.webp" data-small="/assets/drawings-sheet-${id}-${i + 1}-768.webp" data-alt="A3 layout sheet for a ${alt}">${label}</button>`).join('')}</div></div>
   <div class="builder-copy"><h3>${name}</h3><p>${text}</p>${tick(does)}<dl class="choices">${options.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl></div></article>`;
const plain = (name, width, height, alt) => `<img src="/assets/${name}.webp" width="${width}" height="${height}" alt="${alt}" loading="lazy" decoding="async">`;

export const drawings = `<div class="drawings"><section class="hero-band"><div class="wrap drawings-hero">
 <div class="drawings-intro"><p class="eyebrow pill"><span></span>IN TESTING NOW</p><h1>Type the size.<br><em>Get the drawing.</em></h1>
  <p class="lead">StoneFlow Drawings makes manufacturing drawings for cast stone, from one cill to a whole gable. Use it on its own, or inside StoneFlow, where every stone becomes a line on your quotation.</p>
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

<section class="wrap section drawings-film" id="demo" aria-labelledby="demo-title"><div class="section-heading"><h2 id="demo-title">Drawn and priced<br><em>in 65 seconds.</em></h2><p>Drawing inside a StoneFlow quotation, with an example company. There is no sound, and captions are on the picture.</p></div>
 <video controls muted playsinline preload="none" width="1600" height="900" poster="/assets/drawings-demo-poster.webp" aria-label="Demo of StoneFlow Drawings inside a quotation. A bay, a window surround, a gable, a stepped gable and a flight of steps are drawn. Then a run of copings is drawn, added to the quotation as priced lines, and changed when the wall gets longer. Last, the drawings go to the customer, who approves one and asks for a change to another."><source src="/assets/drawings-demo.mp4" type="video/mp4"><a href="/assets/drawings-demo.mp4">Download the demo video</a></video>
</section>

<section class="workflow section" id="builders" aria-labelledby="builders-title"><div class="wrap"><div class="section-heading"><h2 id="builders-title">Type the sizes.<br><em>Draw the set.</em></h2><p>Each builder works out every stone. You get a layout with a schedule, then a sheet for each different stone.</p></div>
 <div class="builders" data-builders>${builders.map(builder).join('\n  ')}</div></div></section>

<section class="dark section schedule" id="schedule" aria-labelledby="schedule-title"><div class="wrap"><div class="section-heading"><h2 id="schedule-title">Draw it once.<br><em>Quote from it.</em></h2><p>Inside StoneFlow, the builders open beside your quotation. The stones you draw become lines you can price.</p></div>
 <ol class="quote-steps">
  <li><div class="way-shot">${shot('drawings-quote-build', 'coping builder in a quotation', 'The coping builder open over a StoneFlow quotation, with the sizes on the left and the layout sheet on the right', 1440, 900)}</div><h3>1. Build it in the quotation</h3><p>Choose Build a set, then a bay, surround, gable, parapet, steps or arch. Or draw a single stone. The project, client and material are already there.</p></li>
  <li><div class="quote-dialog">${plain('drawings-quote-lines', 808, 501, 'Update the estimate, listing five copings to add, with code, height, width, length and quantity')}</div><h3>2. See what will be added</h3><p>StoneFlow lists each different stone with its code, size and quantity. Nothing changes until you agree.</p></li>
  <li><div class="way-shot">${shot('drawings-quote-schedule', 'quotation schedule', 'The quotation schedule with five new coping lines, each with its material, size, quantity and price', 1440, 608)}</div><h3>3. Price it</h3><p>Each stone is its own line, priced from your material rate. Its drawing is attached as a PDF.</p></li>
  <li><div class="quote-dialog">${plain('drawings-quote-change', 808, 501, 'Update the estimate after a wall got longer, showing three lines changed and two with no change')}</div><h3>4. Change it later</h3><p>If the wall gets longer, change the drawing. StoneFlow shows which lines will change, and keeps any price you typed.</p></li>
 </ol>
 <div class="quote-more"><div><h3>Already have the lines?</h3><p>Choose Draw on any line. StoneFlow reads its code, sizes and description to start the drawing for you.</p></div><div><h3>Got a long schedule?</h3><p>Draft lines draws every line StoneFlow can work out from its code or description. You check each one before it’s attached.</p></div><div><h3>Won the job?</h3><p>Checked drawings carry through to the sales order. You can draw order lines and library products too.</p></div></div>
 <p class="small-print">Drawing beside the schedule isn’t available on multi-plot quotations.</p></div></section>

<section class="workflow section" id="approval" aria-labelledby="approval-title"><div class="wrap feature checks"><div class="checks-shot">${plain('drawings-approval', 859, 782, 'The customer’s page, headed Drawings for approval. One drawing is approved and another has a change asked for')}</div>
 <div class="feature-copy"><h2 id="approval-title">Approved by your customer, online.</h2><p class="lead">Send a secure link. Your customer opens each drawing, then approves it or says what to change.</p>${tick(['Send drawings with the quotation, on their own, or as a whole pack', 'StoneFlow tells you when they answer', 'If a drawing changes, it needs approving again'])}<p class="small-print">The customer’s approval doesn’t release a drawing for manufacture. Your own team still does that.</p></div></div></section>

<section class="wrap section" aria-labelledby="ways-title"><div class="section-heading"><h2 id="ways-title">On its own,<br><em>or built in.</em></h2><p>Both use the same drawing tool, with your logo, materials and standard sections.</p></div>
 <div class="ways">
  <article class="way way-own"><div class="way-shot">${shot('drawings-editor', 'StoneFlow Drawings', 'StoneFlow Drawings showing a stooled cill split into two units, with its A3 sheet')}</div>
   <h3>StoneFlow Drawings</h3><p>For drawing offices that already have a way to quote and run jobs.</p>${tick(['Every builder, with packs, materials and a product library', 'Nothing else in the menu to work around', 'Send a drawing pack to your customer by link', 'Put another company’s logo and details on a sheet when you draw for them'])}</article>
  <article class="way way-in"><div class="way-shot">${shot('drawings-estimate', 'drawings in a quotation', 'A StoneFlow quotation with the Drawings panel open beside the lines, showing three draft drawings to check')}</div>
   <h3>Inside StoneFlow</h3><p>For teams that want the drawing and the price to stay together.</p>${tick(['Every builder opens beside the quotation', 'Each stone becomes a line with its size, quantity and drawing', 'Drawings go to the customer with the quotation, or separately', 'Checked drawings carry through to the sales order'])}</article>
 </div></section>

<section class="wrap section" aria-labelledby="items-title"><div class="section-heading"><h2 id="items-title">The stones<br><em>you make.</em></h2><p>Every picture here comes from a drawing made in the tool.</p></div>
 <ul class="stone-grid">${items.map(([file, name, text]) => `<li><img src="/assets/drawings-item-${file}.webp" width="520" height="390" alt="" loading="lazy" decoding="async"><h3>${name}</h3><p>${text}</p></li>`).join('')}</ul>
 <p class="stone-more">Make something else? <a href="${interest}">Tell us what you need.</a></p></section>

<section class="workflow section" id="options" aria-labelledby="options-title"><div class="wrap"><div class="section-heading"><h2 id="options-title">Set it up<br><em>your way.</em></h2><p>Choose your usual settings once for the company. Change any of them on a single drawing.</p></div>
 <dl class="option-grid">${options.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl></div></section>

<section class="wrap section" aria-labelledby="styles-title"><div class="section-heading"><h2 id="styles-title">Your sheet,<br><em>not ours.</em></h2><p>Start from one of six styles. Then choose the colour, lettering, title block, line weight and stone colour.</p></div>
 <ul class="style-grid">${styles.map(([id, name]) => `<li>${sheet(`style-${id}`, `${name} style`, `The same cill drawing in the ${name} sheet style`)}<h3>${name}</h3></li>`).join('')}</ul></section>

<section class="workflow section" aria-labelledby="checks-title"><div class="wrap feature checks"><div class="checks-shot"><img src="/assets/drawings-checks.webp" width="940" height="446" alt="Four checks marked Fix, each giving the reason a jamb is too slender and a button to shorten it" loading="lazy" decoding="async"></div>
 <div class="feature-copy"><h2 id="checks-title">Checked before it reaches the mould shop.</h2><p class="lead">StoneFlow checks each unit as you draw. If something needs changing, it says why and suggests a fix.</p>${tick(['Slenderness, drip clearance and joint widths', 'Weight from your own material’s density', 'Lifting sockets when a unit is over your weight limit'])}<p class="small-print">The checks are guidance. Someone competent should still approve each drawing and any lifting design.</p></div></div></section>

<section class="wrap section" aria-labelledby="issue-title"><div><div class="section-heading"><h2 id="issue-title">Ready to send,<br><em>ready to make.</em></h2></div>
 <div class="feature issue"><div class="way-shot">${shot('drawings-pack', 'drawing pack', 'A drawing pack for Larkfield Rise with six drawings in order')}</div>
 <dl class="outputs"><div><dt>PDF</dt><dd>Sheets from A4 to A1 with your logo, notes, revisions and approval boxes.</dd></div><div><dt>DXF</dt><dd>Views at full size for CAD, with the title sheet already laid out.</dd></div><div><dt>Drawing packs</dt><dd>One PDF for the job, with a cover, a register and a unit schedule. Send it for approval by link.</dd></div><div><dt>Standard products</dt><dd>Save a drawing to your library and use it on the next job.</dd></div></dl></div></div></section>

${drawingPrices(arrow)}

<section class="closing wrap"><div><h2>Want to try it on your own stone?</h2><p data-drawings-soon>StoneFlow Drawings is still being tested. Tell us what you make and we’ll let you know when it opens.</p><p data-drawings-open hidden>Start a free trial from the prices above, or tell us what you make and we’ll show you how it would be drawn.</p></div><div>${register}<a class="text-link" href="${demo}">Book a StoneFlow demo</a></div></section></div>`;
