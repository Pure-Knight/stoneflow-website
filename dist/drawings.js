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
