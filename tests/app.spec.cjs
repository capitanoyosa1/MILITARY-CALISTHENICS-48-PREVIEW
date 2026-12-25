const { test, expect } = require('@playwright/test');

const cardKeys = [
  'datos', 'recomendaciones', 'consulta', 'jornada',
  ...Array.from({ length: 12 }, (_, i) => 'semana-' + (i + 1)),
  'progreso'
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('14 · galería y 17 portadas fotográficas cargan correctamente', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.motivation-photos figure')).toHaveCount(13);
  await expect(page.locator('#cards [data-new-key]')).toHaveCount(17);
  await expect(page.locator('#cards .card-image img')).toHaveCount(17);
  const gallery = await page.locator('.motivation-photos img').evaluateAll(imgs =>
    imgs.map(img => ({ src: img.currentSrc || img.src, alt: img.alt }))
  );
  expect(new Set(gallery.map(x => x.src)).size).toBe(13);
  expect(gallery.every(x => x.alt.trim().length > 8)).toBeTruthy();
  await page.locator('img').evaluateAll(imgs => imgs.forEach(img => { img.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every(img => img.complete), null, { timeout: 30000 });
  const broken = await page.locator('img').evaluateAll(imgs =>
    imgs.filter(img => img.naturalWidth === 0).map(img => img.currentSrc || img.src)
  );
  expect(broken, 'Imágenes que no cargaron').toEqual([]);
});

test('17 · las 17 tarjetas abren su sección y el diálogo se puede cerrar', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  for (const key of cardKeys) {
    const card = page.locator('[data-new-key="' + key + '"]');
    await card.click();
    await expect(page.locator('#modal')).toBeVisible();
    await expect(page.locator('#modalTitle')).not.toBeEmpty();
    await page.locator('#close').click();
    await expect(page.locator('#modal')).not.toBeVisible();
  }
  expect(pageErrors, 'Errores JavaScript durante navegación').toEqual([]);
});

test('ficha personal: validación, cálculo y persistencia', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-new-key="datos"]').click();
  await page.locator('#pStart').fill('2026-01-01');
  await page.locator('#pAge').fill('48');
  await page.locator('#pWeight').fill('87');
  await page.locator('#pHeight').fill('167');
  await page.locator('#pWaist').fill('107');
  await page.locator('#pHip').fill('110');
  await page.locator('#pNeck').fill('40');
  await page.locator('#pSex').selectOption('hombre');
  await page.locator('#pActivity').selectOption({ index: 1 });
  await page.locator('#saveProfile').click();
  await expect(page.locator('#profileResults')).toContainText('IMC');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-profile-v2')));
  expect(stored.start).toBe('2026-01-01');
  expect(stored.weight).toBe(87);
  expect(stored.height).toBe(167);
});

test('calendario 84 días, extra alimentario y control diario', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-new-key="datos"]').click();
  await page.locator('#pStart').fill('2026-01-01');
  await page.locator('#pAge').fill('48');
  await page.locator('#pWeight').fill('87');
  await page.locator('#pHeight').fill('167');
  await page.locator('#pWaist').fill('107');
  await page.locator('#pSex').selectOption('hombre');
  await page.locator('#pActivity').selectOption({ index: 1 });
  await page.locator('#saveProfile').click();
  await page.locator('#close').click();

  await page.locator('[data-new-key="recomendaciones"]').click();
  await expect(page.locator('.day-tile')).toHaveCount(84);
  await page.locator('[data-day="1"]').click();
  await page.locator('#extraName').fill('Prueba de alimento');
  await page.locator('#extraKcal').fill('120');
  await page.locator('#saveExtra').click();
  await expect(page.locator('#extraList')).toContainText('Prueba de alimento');
  const extras = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-food-extra-v1')));
  expect(extras.some(x => x.name === 'Prueba de alimento' && x.kcal === '120')).toBeTruthy();

  await page.locator('#approvedMoves').fill('Transcripción de prueba; no constituye autorización.');
  await page.locator('#saveMoves').click();
  await expect(page.locator('#movesStatus')).toContainText('guardada');
  await page.locator('#dailySleep').fill('6.5');
  await page.locator('#dailyWater').fill('4');
  await page.locator('#dailyNote').fill('Control automatizado de prueba.');
  await page.locator('#saveDaily').click();
  await expect(page.locator('#dailyStatus')).toContainText('guardado');
  const daily = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-daily-check-v1')));
  expect(Object.values(daily).some(x => x.sleep === '6.5' && x.water === '4')).toBeTruthy();
});

test('las 12 semanas muestran días y guardan la medición semanal', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-new-key="datos"]').click();
  await page.locator('#pStart').fill('2026-01-01');
  await page.locator('#pAge').fill('48');
  await page.locator('#pWeight').fill('87');
  await page.locator('#pHeight').fill('167');
  await page.locator('#pWaist').fill('107');
  await page.locator('#pSex').selectOption('hombre');
  await page.locator('#pActivity').selectOption({ index: 1 });
  await page.locator('#saveProfile').click();
  await page.locator('#close').click();

  for (let week = 1; week <= 12; week++) {
    await page.locator('[data-new-key="semana-' + week + '"]').click();
    await expect(page.locator('.day-tile')).toHaveCount(7);
    if (week === 1) {
      await page.locator('#weekWeight').fill('86.5');
      await page.locator('#weekWaist').fill('106');
      await page.locator('#weekHip').fill('109');
      await page.locator('#weekPain').fill('3');
      await page.locator('#weekEnergy').fill('3');
      await page.locator('#weekNotes').fill('Prueba semanal.');
      await page.locator('#saveWeek').click();
      await expect(page.locator('#weekStatus')).toContainText('guard');
      const records = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-weekly-v2')));
      expect(records.length).toBe(1);
    }
    await page.locator('#close').click();
  }
});

test('historial médico y jornada laboral guardan los datos', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-new-key="consulta"]').click();
  await page.locator('#medicalLimits').fill('Solo registrar restricciones indicadas por el profesional.');
  await page.locator('#saveMedical').click();
  await expect(page.locator('#medicalStatus')).toContainText('guard');
  let profile = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-profile-v2')));
  expect(profile.medicalLimits).toContain('profesional');
  await page.locator('#close').click();

  await page.locator('[data-new-key="jornada"]').click();
  await page.locator('#workNote').fill('Prueba de registro de jornada.');
  await page.locator('#saveWork').click();
  await expect(page.locator('#workStatus')).toContainText('guard');
  profile = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-profile-v2')));
  expect(profile.workNotes.some(x => x.note === 'Prueba de registro de jornada.')).toBeTruthy();
});

test('progreso refleja registros guardados y no genera errores', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('mc48-profile-v2', JSON.stringify({ age:48, weight:87, height:167, waist:107, start:'2026-01-01' }));
    localStorage.setItem('mc48-weekly-v2', JSON.stringify([{ date:'2026-01-08', weight:'86.5', waist:'106', pain:'3' }]));
    localStorage.setItem('mc48-daily-check-v1', JSON.stringify({ '2026-01-01': { sleep:'6.5', water:'4', note:'Prueba' } }));
  });
  await page.locator('[data-new-key="progreso"]').click();
  await expect(page.locator('#modalTitle')).toContainText('Comparación semanal');
  await expect(page.locator('#modalContent .metric').filter({ hasText: 'Días registrados' })).toContainText('1');
  await expect(page.locator('#modalContent')).toContainText('86.5');
  expect(pageErrors).toEqual([]);
});
