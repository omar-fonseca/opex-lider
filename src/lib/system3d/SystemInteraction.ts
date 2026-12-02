/**
 * Contratos de cámara, resaltado e interacción para el sistema 3D de 4 fuerzas.
 * Reutiliza isGenuinePointerClick del adaptador de portada (sin modificar gears3d).
 */
import { isGenuinePointerClick } from '../gears3d/GearInteraction.ts';
import type { ForceId } from './SystemEducationalData.ts';

export { isGenuinePointerClick };

export type ForceVisualState = 'idle' | 'hovered' | 'active' | 'connected' | 'dimmed';

export interface CameraFocusPose {
  positionX: number;
  positionY: number;
  positionZ: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
  fov?: number;
}

/** Encuadre semisométrico: PERSONAS arriba, PROCESOS derecha, LIDERAZGO abajo, MEJORA izquierda. */
export const OVERVIEW_CAMERA_POSE: CameraFocusPose = {
  positionX: 0.2,
  positionY: 8.6,
  positionZ: 9.6,
  lookAtX: 0,
  lookAtY: 0.35,
  lookAtZ: 0,
  fov: 36,
};

/** Posiciones de plataformas en el plano XZ (Y = altura del suelo). */
export const FORCE_PLATFORM_POSITIONS: Record<ForceId, { x: number; y: number; z: number }> = {
  personas: { x: 0, y: 0, z: -4.05 },
  procesos: { x: 4.05, y: 0, z: 0 },
  liderazgo: { x: 0, y: 0, z: 4.05 },
  mejora: { x: -4.05, y: 0, z: 0 },
};

export const CENTER_PLATFORM_POSITION = { x: 0, y: 0, z: 0 };

export interface ForceHighlightMap {
  centerState: ForceVisualState;
  forceStates: Record<ForceId, ForceVisualState>;
  activeForce: ForceId | null;
  hoveredForce: ForceId | null;
  connectedIds: ForceId[];
  relationsMode: boolean;
}

export function computeForceHighlightMap(
  activeForce: ForceId | null,
  hoveredForce: ForceId | null,
  connectedIds: ForceId[],
  relationsMode = false
): ForceHighlightMap {
  const forceStates: Record<ForceId, ForceVisualState> = {
    personas: 'idle',
    procesos: 'idle',
    liderazgo: 'idle',
    mejora: 'idle',
  };

  if (relationsMode && !activeForce) {
    (Object.keys(forceStates) as ForceId[]).forEach((id) => {
      forceStates[id] = 'connected';
    });
    return {
      centerState: 'active',
      forceStates,
      activeForce: null,
      hoveredForce,
      connectedIds: ['personas', 'procesos', 'liderazgo', 'mejora'],
      relationsMode: true,
    };
  }

  if (!activeForce) {
    if (hoveredForce) {
      forceStates[hoveredForce] = 'hovered';
    }
    return {
      centerState: hoveredForce ? 'connected' : 'idle',
      forceStates,
      activeForce: null,
      hoveredForce,
      connectedIds: [],
      relationsMode: false,
    };
  }

  (Object.keys(forceStates) as ForceId[]).forEach((id) => {
    if (id === activeForce) {
      forceStates[id] = 'active';
    } else if (connectedIds.includes(id)) {
      forceStates[id] = 'connected';
    } else {
      forceStates[id] = 'dimmed';
    }
  });

  return {
    centerState: 'connected',
    forceStates,
    activeForce,
    hoveredForce,
    connectedIds,
    relationsMode: false,
  };
}

export function clampOrbitOffsets(
  yawDelta: number,
  pitchDelta: number
): { yaw: number; pitch: number } {
  const yaw = Math.max(-0.55, Math.min(0.55, yawDelta));
  const pitch = Math.max(-0.28, Math.min(0.32, pitchDelta));
  return { yaw, pitch };
}
