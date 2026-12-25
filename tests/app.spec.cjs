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
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileLayout = await page.locator('.motivation-photos').evaluate(el => el.scrollWidth <= el.clientWidth);
  expect(mobileLayout, 'La galería no debe desbordarse en móvil').toBeTruthy();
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
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-new-key="datos"]').click();
  await page.locator('#pStart').fill('2026-01-01');
  await page.locator('#pAge').fill('17');
  await page.locator('#pWeight').fill('87');
  await page.locator('#pHeight').fill('167');
  await page.locator('#pWaist').fill('107');
  let invalidMessage = '';
  page.once('dialog', async dialog => { invalidMessage = dialog.message(); await dialog.accept(); });
  await page.locator('#saveProfile').click();
  expect(invalidMessage).toContain('Revisa los datos');
  expect(await page.evaluate(() => localStorage.getItem('mc48-profile-v2'))).toBeNull();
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
  expect(pageErrors).toEqual([]);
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


test('respaldo JSON, restauración, exportación CSV e impresión', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#homeCoverButton').click();
  await page.locator('[data-open-key="progreso"]').click();
  await page.locator('#trackDate').fill('2026-01-01');
  await page.locator('#trackWeight').fill('87');
  await page.locator('#trackWaist').fill('107');
  await page.locator('#trackEnergy').selectOption('4');
  await page.locator('#trackPain').selectOption('3');
  await page.locator('#trackSleep').fill('6');
  await page.locator('#trackSitting').fill('8');
  await page.locator('#trackNotes').fill('Registro de prueba para respaldo.');
  await page.locator('#saveTrack').click();
  await expect(page.locator('#trackStatus')).toContainText('guardado y verificado');
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-progress')));
  expect(saved).toHaveLength(1);

  const [csv] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#exportTrack').click()
  ]);
  expect(csv.suggestedFilename()).toContain('.csv');
  await expect(page.locator('#exportStatus')).toContainText('CSV preparado');

  const [backupFile] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#backupTrack').click()
  ]);
  expect(backupFile.suggestedFilename()).toContain('.json');
  await expect(page.locator('#backupStatus')).toContainText('Copia de seguridad descargada');

  const restore = {
    app: 'MILITARY CALISTHENICS 48+',
    formatVersion: 2,
    recordCount: 1,
    dailyChecks: {},
    profile: {},
    workdays: {},
    medical: {},
    weekNotes: {},
    records: [{ date: '2026-01-02', weight: '86', waist: '106', energy: '4', pain: '2', leg: 'Igual que de costumbre', sleep: '7', sitting: '8', notes: 'Registro restaurado de prueba.' }]
  };
  await page.locator('#restoreTrackFile').setInputFiles({
    name: 'respaldo-prueba.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(restore))
  });
  await page.locator('#restoreTrack').click();
  await expect(page.locator('#restoreStatus')).toContainText('Restauración completada');
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mc48-progress')));
  expect(saved.map(x => x.date).sort()).toEqual(['2026-01-01', '2026-01-02']);

  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.locator('#printTrackSummary').click()
  ]);
  await expect(popup.locator('h1')).toContainText('Resumen de seguimiento');
  await popup.close();
});


test('portada usa solo la franja superior, elimina mentalidad y abre días a pantalla completa', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.motivation-panel')).toHaveCount(0);
  await expect(page.locator('#homeCoverButton img')).toHaveCount(1);
  const hero = await page.locator('#homeCoverButton img').evaluate(el => ({
    objectFit: getComputedStyle(el).objectFit,
    objectPosition: getComputedStyle(el).objectPosition,
    height: el.getBoundingClientRect().height
  }));
  expect(hero.objectFit).toBe('cover');
  expect(hero.objectPosition).toContain('top');
  expect(hero.height).toBeGreaterThan(100);

  await page.locator('[data-new-key="datos"]').click();
  await page.locator('#pStart').fill('2026-03-10');
  await page.locator('#pAge').fill('48');
  await page.locator('#pWeight').fill('87');
  await page.locator('#pHeight').fill('167');
  await page.locator('#pWaist').fill('107');
  await page.locator('#pSex').selectOption('hombre');
  await page.locator('#pActivity').selectOption({ index: 1 });
  await page.locator('#saveProfile').click();
  await page.locator('#close').click();

  await page.locator('[data-new-key="recomendaciones"]').click();
  await expect(page.locator('[data-day="1"]')).toContainText('martes, 10 de marzo de 2026');
  await expect(page.locator('[data-day="84"]')).toContainText('lunes, 1 de junio de 2026');
  await page.locator('[data-day="1"]').click();
  await expect(page.locator('#modal')).toHaveClass(/day-screen/);
  await expect(page.locator('.day-layout .day-panel')).toHaveCount(4);
  await expect(page.locator('.day-layout')).toContainText('Menú del día');
  await expect(page.locator('.day-layout')).toContainText('Alimentos o bebidas extras');
  await expect(page.locator('.day-layout')).toContainText('Rutina física');
  await expect(page.locator('.day-layout')).toContainText('Control diario');
  await page.locator('[data-back="1"]').click();
  await expect(page.locator('#modal')).not.toHaveClass(/day-screen/);
});
