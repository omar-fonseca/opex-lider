import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getKpiZone, getSliderZoneStops, KPI_ZONES } from '../src/lib/kpiZones.ts';

describe('Zonas OTIF de la página 08', () => {
  test('los límites 0, 183, 184, 191, 192 y 200 caen en la zona aprobada', () => {
    assert.equal(getKpiZone(0).id, 'critica');
    assert.equal(getKpiZone(183).id, 'critica');
    assert.equal(getKpiZone(184).id, 'alerta');
    assert.equal(getKpiZone(191).id, 'alerta');
    assert.equal(getKpiZone(192).id, 'meta');
    assert.equal(getKpiZone(200).id, 'meta');
  });

  test('cada zona usa un token de estado fijo y una escena propia', () => {
    assert.deepEqual(KPI_ZONES.map((zone) => zone.token), ['--status-red', '--status-amber', '--status-green']);
    const paths = KPI_ZONES.flatMap((zone) => [zone.webp, zone.avif]);
    assert.equal(new Set(paths).size, 6);
    for (const zone of KPI_ZONES) {
      assert.equal(zone.token.includes('accent'), false);
      assert.match(zone.effect, /\S/);
      assert.match(zone.action, /\S/);
      assert.match(zone.alt, /azul noche/);
    }
  });

  test('el riel parte los tramos sobre el rango real del deslizador', () => {
    assert.deepEqual(getSliderZoneStops(140, 200), { redEnd: 73.3333, amberEnd: 86.6667 });
    assert.deepEqual(getSliderZoneStops(0, 200), { redEnd: 92, amberEnd: 96 });
  });
});
