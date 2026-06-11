/**
 * Testes da RECONCILIAÇÃO entre os dois catálogos de drivers.
 *
 * Bug real (2026-06-11): o sistema tinha DOIS espaços de ID/slug para
 * "os 12 drivers" — o catálogo NR-1 (PLAYBOOK_DRIVERS, numérico, usado pelo
 * engine que persiste driver_id no banco) e o catálogo de UI
 * (WELLBEING_DRIVERS, slugs). O mock do plano de ação usava a ORDEM do
 * catálogo de UI com IDs numéricos: id 5 significava "Energia" no mock e
 * "Suporte" no engine. No piloto, isso seria corrupção semântica silenciosa.
 *
 * Reconciliação adotada (decision log 2026-06-11):
 *  1. IDs numéricos têm UMA fonte: PLAYBOOK_DRIVERS (semântica NR-1).
 *  2. Mock realinhado — todo driverId/driverName/subscale derivado da matriz.
 *  3. Ponte explícita uiSlug (A→B) para interop com a UI, com mapeamentos
 *     não-1:1 documentados (belonging+inclusion→inclusion_belonging,
 *     autonomy→flexibility).
 */
import { describe, it, expect } from 'vitest';
import {
  PLAYBOOK_DRIVERS,
  getDriverById,
  getMatrixNode,
} from '@/lib/driver-copsoq-nr1-map';
import { WELLBEING_DRIVERS } from '@/lib/wellbeing-drivers-data';
import { MOCK_NR1_ACTIONS } from '@/lib/nr1/actionPlanMock';

describe('[INVARIANTE MAP-001] ponte uiSlug — todo driver NR-1 aponta para driver de UI existente', () => {
  const uiSlugs = new Set(WELLBEING_DRIVERS.map((d) => d.slug));

  it('todo uiSlug resolve no catálogo de UI (zero referência fantasma)', () => {
    for (const driver of PLAYBOOK_DRIVERS) {
      expect(
        uiSlugs.has(driver.uiSlug),
        `Driver ${driver.id} (${driver.slug}) aponta uiSlug fantasma "${driver.uiSlug}"`,
      ).toBe(true);
    }
  });

  it('cobertura da UI: 10 dos 12 drivers de UI são alcançáveis a partir do NR-1', () => {
    // management e stress (UI) não têm contraparte no catálogo NR-1 —
    // decisão documentada, este teste trava o número para mudanças conscientes.
    const reached = new Set(PLAYBOOK_DRIVERS.map((d) => d.uiSlug));
    expect(reached.size).toBe(10);
    expect(reached.has('management')).toBe(false);
    expect(reached.has('stress')).toBe(false);
  });

  it('mapeamentos não-1:1 são exatamente os documentados', () => {
    expect(getDriverById(2)?.uiSlug).toBe('inclusion_belonging'); // belonging
    expect(getDriverById(6)?.uiSlug).toBe('inclusion_belonging'); // inclusion
    expect(getDriverById(11)?.uiSlug).toBe('flexibility'); // autonomy
    expect(getDriverById(1)?.uiSlug).toBe('compensation'); // fair-pay
    expect(getDriverById(12)?.uiSlug).toBe('appreciation'); // recognition
  });
});

describe('[INVARIANTE MAP-002] mock do plano de ação é consistente com o catálogo canônico', () => {
  // Este é o teste que teria capturado a colisão de IDs: o mock usava a ordem
  // do catálogo de UI (id 5 = Energia) enquanto o engine grava semântica NR-1
  // (id 5 = Suporte).
  it('todo driverId do mock existe e o driverName bate com o catálogo', () => {
    for (const action of MOCK_NR1_ACTIONS) {
      const driver = getDriverById(action.driverId);
      expect(driver, `${action.id}: driverId ${action.driverId} não existe`).toBeDefined();
      expect(
        action.driverName,
        `${action.id}: driverName "${action.driverName}" ≠ catálogo "${driver!.name}" (id ${action.driverId})`,
      ).toBe(driver!.name);
    }
  });

  it('toda copsoqSubscale do mock existe na matriz canônica (zero subescala fantasma)', () => {
    for (const action of MOCK_NR1_ACTIONS) {
      expect(
        getMatrixNode(action.copsoqSubscale),
        `${action.id}: subescala "${action.copsoqSubscale}" não existe na matriz`,
      ).toBeDefined();
    }
  });

  it('o driver de cada item do mock participa do nó da sua subescala (coerência com o engine)', () => {
    for (const action of MOCK_NR1_ACTIONS) {
      const node = getMatrixNode(action.copsoqSubscale)!;
      expect(
        node.drivers.some((d) => d.driverId === action.driverId),
        `${action.id}: driver ${action.driverId} não participa do nó "${action.copsoqSubscale}" — o engine nunca geraria esta combinação`,
      ).toBe(true);
    }
  });
});
