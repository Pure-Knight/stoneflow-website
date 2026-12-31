// The opening width slider on the StoneFlow Drawings page. Each sheet is a list of shared lines saved from the real tool.
(() => {
  const box = document.querySelector('[data-sheet-demo]');
  if (!box) return;
  const sheet = box.querySelector('[data-sheet]'), slider = box.querySelector('input'), output = box.querySelector('[data-opening]'), summary = box.querySelector('[data-sheet-summary]');
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const marks = [...sheet.querySelectorAll('path,text,image')];
    marks.forEach((mark, i) => { if (mark.tagName === 'path' && !mark.hasAttribute('stroke-dasharray')) mark.setAttribute('pathLength', '1'); mark.style.setProperty('--at', (i / marks.length * 1.9).toFixed(2) + 's'); });
    sheet.classList.add('is-drawing');
    setTimeout(settle, 2700);
  }
  function settle() {
    if (!sheet.classList.contains('is-drawing')) return;
    sheet.classList.remove('is-drawing');
    sheet.querySelectorAll('[pathLength]').forEach(path => path.removeAttribute('pathLength'));
  }
  fetch('/assets/drawings-cill-v1.json').then(response => response.ok ? response.json() : Promise.reject()).then(({lines, sheets}) => {
    function show() {
      const size = sheets[slider.value], pieces = size.kg.length;
      settle();
      sheet.innerHTML = size.parts.map(part => lines[part]).join('');
      output.textContent = `${slider.value} mm`;
      slider.setAttribute('aria-valuetext', `${slider.value} millimetres`);
      const each = [...new Set(size.kg)].map(kg => `${kg} kg`).join(' and ');
      summary.textContent = `${pieces === 1 ? '1 piece' : `Split into ${pieces} pieces`}, ${size.overall} mm overall, ${each}${pieces > 1 ? ' each' : ''}${size.kg.some(kg => kg > 50) ? '. Over 50 kg, so lifting sockets are added' : ''}`;
    }
    // Browsers may keep the last slider position when someone comes back to the page.
    slider.value = 900;
    slider.addEventListener('input', show);
    for (const part of box.querySelectorAll('[hidden]')) part.hidden = false;
  }).catch(() => {});
})();

// The builders: one tab each, and buttons that swap the sheet for another shape.
(() => {
  const box = document.querySelector('[data-builders]');
  if (!box) return;
  const panels = [...box.querySelectorAll('[data-builder]')], list = document.createElement('div');
  list.className = 'builder-tabs';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Builders');
  const tabs = panels.map(panel => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${panel.id}`;
    tab.textContent = panel.dataset.builder;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => choose(tab));
    list.append(tab);
    return tab;
  });
  function choose(tab, focus) {
    tabs.forEach((each, i) => {
      const on = each === tab;
      each.setAttribute('aria-selected', String(on));
      each.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (focus) tab.focus();
  }
  list.addEventListener('keydown', event => {
    const at = tabs.indexOf(document.activeElement), next = {ArrowRight:at + 1, ArrowLeft:at - 1, Home:0, End:tabs.length - 1}[event.key];
    if (at < 0 || next === undefined) return;
    event.preventDefault();
    choose(tabs[(next + tabs.length) % tabs.length], true);
  });
  box.prepend(list);
  box.classList.add('is-tabbed');
  // A link such as /drawings/#build-gable opens that builder.
  const linked = () => tabs[panels.findIndex(panel => `#${panel.id}` === location.hash)];
  choose(linked() || tabs[0]);
  addEventListener('hashchange', () => { if (linked()) choose(linked()); });
  for (const shapes of box.querySelectorAll('[data-shapes]')) {
    const button = shapes.parentElement.querySelector('[data-image]'), image = button.querySelector('img');
    shapes.hidden = false;
    shapes.addEventListener('click', event => {
      const pick = event.target.closest('button');
      if (!pick) return;
      for (const each of shapes.children) each.setAttribute('aria-pressed', String(each === pick));
      image.srcset = `${pick.dataset.small} 768w, ${pick.dataset.full} 1440w`;
      image.src = pick.dataset.small;
      image.alt = pick.dataset.alt;
      button.dataset.image = pick.dataset.full;
    });
  }
})();
