const minutesPerDay = 24 * 60;

const scheduleLabels = {
  en: {
    locale: 'en-US',
    previous: 'Previous day ',
    clear: 'No hands-on steps overlap.',
    conflict: (minutes, start, end) => `Shaping overlaps for ${minutes} minutes, ${start}–${end}.`,
  },
  fi: {
    locale: 'fi-FI',
    previous: 'edellisenä päivänä ',
    clear: 'Taikinat muotoillaan eri aikaan.',
    conflict: (minutes, start, end) => `Molempia taikinoita pitäisi muotoilla yhtä aikaa ${minutes} minuutin ajan (klo ${start}–${end}).`,
  },
  ko: {
    locale: 'ko-KR',
    previous: '전날 ',
    clear: '손작업이 겹치지 않습니다.',
    conflict: (minutes, start, end) => `성형이 ${minutes}분 겹칩니다. ${start}~${end}`,
  },
  'zh-Hans': {
    locale: 'zh-CN',
    previous: '前一天 ',
    clear: '两份面团的整形时间没有重叠。',
    conflict: (minutes, start, end) => `${start}–${end} 需要同时给两份面团整形，共 ${minutes} 分钟。`,
  },
  'zh-Hant': {
    locale: 'zh-TW',
    previous: '前一天 ',
    clear: '兩份麵糰的整形時間沒有重疊。',
    conflict: (minutes, start, end) => `${start}–${end} 需要同時為兩份麵糰整形，共 ${minutes} 分鐘。`,
  },
  'pt-BR': {
    locale: 'pt-BR',
    previous: 'véspera, ',
    clear: 'As etapas de modelagem acontecem em horários diferentes.',
    conflict: (minutes, start, end) => `As duas massas precisam ser modeladas ao mesmo tempo por ${minutes} minutos (${start}–${end}).`,
  },
};

for (const preview of document.querySelectorAll('[data-oven-preview]')) {
  const copy = scheduleLabels[preview.lang] || scheduleLabels.en;
  const clock = new Intl.DateTimeFormat(copy.locale, {
    hour: copy.locale === 'pt-BR' ? '2-digit' : 'numeric',
    minute: '2-digit',
    ...(copy.locale === 'en-US' ? { hour12: true } : { hourCycle: 'h23' }),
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
    const dayLabel = day < 0 ? copy.previous : '';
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
      conflict.textContent = copy.conflict(overlap, start, end);
    } else {
      conflict.textContent = copy.clear;
    }
  }

  serving.addEventListener('input', update);
  serving.addEventListener('change', update);
  proof.addEventListener('change', update);
  update();
  controls.hidden = false;
}
