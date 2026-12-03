const minutesPerDay = 24 * 60;

for (const preview of document.querySelectorAll('[data-oven-preview]')) {
  const korean = preview.lang === 'ko';
  const locale = korean ? 'ko-KR' : 'en-US';
  const clock = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    ...(korean ? { hourCycle: 'h23' } : { hour12: true }),
    timeZone: 'UTC',
  });
  const controls = preview.querySelector('.preview-controls');
  const serving = controls.querySelector('input');
  const proof = controls.querySelector('select');
  const focacciaShape = Array.from(preview.querySelectorAll('[data-focaccia-shape]'));
  const conflict = preview.querySelector('[data-conflict]');
  const steps = Array.from(preview.querySelectorAll('time[data-offset]'));

  function timeOfDay(minutes) {
    const day = Math.floor(minutes / minutesPerDay);
    const clockMinutes = minutes - day * minutesPerDay;
    const hours = String(Math.floor(clockMinutes / 60)).padStart(2, '0');
    const mins = String(clockMinutes % 60).padStart(2, '0');
    const time = clock.format(new Date(Date.UTC(2000, 0, 1, 0, clockMinutes)));
    const dayLabel = day < 0 ? (korean ? '전날 ' : 'Previous day ') : '';
    return { datetime: `${hours}:${mins}`, label: `${dayLabel}${time}` };
  }

  function update() {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(serving.value)) return;
    const [hours, minutes] = serving.value.split(':').map(Number);
    const ready = hours * 60 + minutes;
    const addedProof = Number(proof.value) - 50;

    for (const step of steps) {
      const time = timeOfDay(ready + Number(step.dataset.offset));
      step.dateTime = time.datetime;
      step.textContent = time.label;
    }
    for (const [index, marker] of focacciaShape.entries()) {
      const time = timeOfDay(ready + [-110, -100][index] - addedProof);
      marker.dateTime = time.datetime;
      marker.textContent = time.label;
    }

    const overlapStart = Math.max(-175, -110 - addedProof);
    const overlapEnd = Math.min(-163, -100 - addedProof);
    const overlap = overlapEnd - overlapStart;
    conflict.dataset.overlap = String(overlap > 0);
    if (overlap > 0) {
      const start = timeOfDay(ready + overlapStart).label;
      const end = timeOfDay(ready + overlapEnd).label;
      conflict.textContent = korean
        ? `성형이 ${overlap}분 겹칩니다. ${start}~${end}`
        : `Shaping overlaps for ${overlap} minutes, ${start}–${end}.`;
    } else {
      conflict.textContent = korean ? '손작업이 겹치지 않습니다.' : 'No hands-on steps overlap.';
    }
  }

  serving.addEventListener('input', update);
  serving.addEventListener('change', update);
  proof.addEventListener('change', update);
  update();
  controls.hidden = false;
}
