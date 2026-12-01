/**
 * Zonas visuales del OTIF semanal (Página 08, reutilizable en Página 09).
 * La base sigue siendo la de otifEngine: 200 pedidos, 183 inicial, 192 de meta.
 * El motor existente clasifica el estado del simulador en otro corte
 * (crítico por debajo de 90 %, cerca desde 90 % y meta desde 96 %).
 * Estas zonas no reemplazan ese corte: pintan el riel y la escena del Gemba.
 */

import {
  INITIAL_COMPLIANT_ORDERS,
  TARGET_COMPLIANT_ORDERS,
  TOTAL_WEEKLY_ORDERS,
} from './otifEngine.ts';

export type KpiZoneId = 'critica' | 'alerta' | 'meta';

export interface KpiZone {
  id: KpiZoneId;
  label: string;
  rangeLabel: string;
  token: '--status-red' | '--status-amber' | '--status-green';
  webp: string;
  avif: string;
  alt: string;
  effect: string;
  action: string;
  minOrders: number;
  maxOrders: number;
}

export const KPI_ALERT_MIN_ORDERS = 184;
export const KPI_META_MIN_ORDERS = TARGET_COMPLIANT_ORDERS;

const CRITICA: KpiZone = {
  id: 'critica',
  label: 'Zona crítica',
  rangeLabel: 'Menos de 92 % · menos de 184 de 200 pedidos',
  token: '--status-red',
  webp: '/images/page-08/kpi-zona-critica.webp',
  avif: '/images/page-08/kpi-zona-critica.avif',
  alt: 'Operario junto a un camión y varias cajas, con iconos rojos de alerta, reloj y una gráfica que cae, sobre una plataforma azul noche.',
  effect: 'Con menos de 184 pedidos conformes el OTIF queda bajo 92 %. La entrega completa y a tiempo no se sostiene.',
  action: 'Baja al Gemba y contiene los pedidos desviados. El número rojo no se corrige desde la planilla.',
  minOrders: 0,
  maxOrders: KPI_ALERT_MIN_ORDERS - 1,
};

const ALERTA: KpiZone = {
  id: 'alerta',
  label: 'Zona de alerta',
  rangeLabel: 'De 92 % a 95,9 % · 184 a 191 de 200 pedidos',
  token: '--status-amber',
  webp: '/images/page-08/kpi-zona-alerta.webp',
  avif: '/images/page-08/kpi-zona-alerta.avif',
  alt: 'Dos operarios ante una consola, con iconos ámbar de una onda y de un ojo, sobre una plataforma azul noche.',
  effect: 'Entre 184 y 191 pedidos el resultado se acerca al 96 %, pero la brecha con la meta sigue abierta.',
  action: 'En el terreno, mira qué pedidos aún fallan en hora o en contenido antes de cerrar la semana.',
  minOrders: KPI_ALERT_MIN_ORDERS,
  maxOrders: KPI_META_MIN_ORDERS - 1,
};

const META: KpiZone = {
  id: 'meta',
  label: 'Zona meta',
  rangeLabel: '96 % o más · 192 a 200 de 200 pedidos',
  token: '--status-green',
  webp: '/images/page-08/kpi-zona-meta.webp',
  avif: '/images/page-08/kpi-zona-meta.avif',
  alt: 'Furgoneta con la puerta abierta junto a una cinta de cajas, un escudo y una gráfica ascendente verdes, sobre una plataforma azul noche.',
  effect: 'Desde 192 pedidos el OTIF alcanza o supera el 96 %. El proceso cumple la entrega acordada.',
  action: 'Sostén el estándar en el Gemba y vigila que la semana no vuelva a abrir brecha.',
  minOrders: KPI_META_MIN_ORDERS,
  maxOrders: TOTAL_WEEKLY_ORDERS,
};

export const KPI_ZONES: readonly KpiZone[] = [CRITICA, ALERTA, META];

export function getKpiZone(valor: number): KpiZone {
  const orders = Math.max(0, Math.min(TOTAL_WEEKLY_ORDERS, Math.round(Number.isFinite(valor) ? valor : 0)));
  if (orders >= KPI_META_MIN_ORDERS) return META;
  if (orders >= KPI_ALERT_MIN_ORDERS) return ALERTA;
  return CRITICA;
}

/** Cortes del riel sobre el rango real del control, no sobre 0 si el mínimo es otro. */
export function getSliderZoneStops(min: number, max: number): { redEnd: number; amberEnd: number } {
  const span = max - min;
  if (!(span > 0)) return { redEnd: 0, amberEnd: 0 };
  const stop = (boundary: number) => {
    const raw = ((boundary - min) / span) * 100;
    const clamped = Math.min(100, Math.max(0, raw));
    return Math.round(clamped * 10000) / 10000;
  };
  return {
    redEnd: stop(KPI_ALERT_MIN_ORDERS),
    amberEnd: stop(KPI_META_MIN_ORDERS),
  };
}

export const KPI_ZONE_REFERENCE = {
  totalOrders: TOTAL_WEEKLY_ORDERS,
  initialOrders: INITIAL_COMPLIANT_ORDERS,
  alertMinOrders: KPI_ALERT_MIN_ORDERS,
  metaMinOrders: KPI_META_MIN_ORDERS,
};
