/**
 * Timelines GSAP educativas por fuerza (microescenas pedagógicas).
 * Una sola timeline activa; cancelación limpia al cambiar de fuerza.
 * Cada beat comunica causa → acción → consecuencia del caso compartido.
 */
import gsap from 'gsap';
import type * as THREE from 'three';
import type { ForceId } from './SystemEducationalData.ts';
import type { ForcePlatformBundle, SystemGeometryWorld } from './SystemGeometry.ts';
import { prefersReducedMotion } from '../presentationEngine.ts';

export interface PedagogyCue {
  forceId: ForceId;
  beatIndex: number;
  caption: string;
  /** Globos breves: slot a|b|c → texto. Null oculta el slot. */
  bubbles?: Partial<Record<'a' | 'b' | 'c', string | null>>;
  /** Fase del panel HTML de mejora (retrasos). */
  mejoraPhase?: 'idle' | 'before' | 'cause' | 'action' | 'during' | 'after' | 'compare';
  /** Resalte de etapa de procesos. */
  procesoStage?: 'entrada' | 'a' | 'b' | 'salida' | 'block' | 'fixed' | null;
}

export interface StoryPlaybackCallbacks {
  onBeat?: (forceId: ForceId, beatIndex: number, label: string) => void;
  onCue?: (cue: PedagogyCue) => void;
  onComplete?: (forceId: ForceId) => void;
}

function reveal(obj: THREE.Object3D | undefined, duration = 0.35): gsap.core.Tween | null {
  if (!obj) return null;
  obj.visible = true;
  if (prefersReducedMotion()) {
    obj.scale.setScalar(1);
    return null;
  }
  return gsap.fromTo(
    obj.scale,
    { x: 0.001, y: 0.001, z: 0.001 },
    { x: 1, y: 1, z: 1, duration, ease: 'back.out(1.6)' }
  );
}

function hide(obj: THREE.Object3D | undefined): void {
  if (!obj) return;
  obj.visible = false;
  obj.scale.setScalar(0.001);
}

function emit(
  callbacks: StoryPlaybackCallbacks,
  cue: PedagogyCue
): void {
  callbacks.onBeat?.(cue.forceId, cue.beatIndex, cue.caption);
  callbacks.onCue?.(cue);
}

function resetActor(actor: THREE.Object3D | undefined, rotY: number): void {
  if (!actor) return;
  actor.rotation.y = rotY;
  const head = actor.userData.head as THREE.Object3D | undefined;
  const torso = actor.userData.torso as THREE.Object3D | undefined;
  const armR = actor.userData.armR as THREE.Object3D | undefined;
  const armL = actor.userData.armL as THREE.Object3D | undefined;
  const elbowR = actor.userData.elbowR as THREE.Object3D | undefined;
  const elbowL = actor.userData.elbowL as THREE.Object3D | undefined;
  const rest = actor.userData.restPose as
    | {
        armL: { x: number; y: number; z: number };
        armR: { x: number; y: number; z: number };
        elbowL?: { x: number; y: number; z: number };
        elbowR?: { x: number; y: number; z: number };
        head: { x: number; y: number; z: number };
        torso: { x: number; y: number; z: number };
      }
    | undefined;
  if (rest) {
    if (head) head.rotation.set(rest.head.x, rest.head.y, rest.head.z);
    if (torso) torso.rotation.set(rest.torso.x, rest.torso.y, rest.torso.z);
    if (armR) armR.rotation.set(rest.armR.x, rest.armR.y, rest.armR.z);
    if (armL) armL.rotation.set(rest.armL.x, rest.armL.y, rest.armL.z);
    if (elbowR && rest.elbowR) elbowR.rotation.set(rest.elbowR.x, rest.elbowR.y, rest.elbowR.z);
    if (elbowL && rest.elbowL) elbowL.rotation.set(rest.elbowL.x, rest.elbowL.y, rest.elbowL.z);
  } else {
    if (head) head.rotation.set(0, 0, 0);
    if (torso) torso.rotation.set(0, 0, 0);
    if (armR) armR.rotation.set(0, 0, 0);
    if (armL) armL.rotation.set(0, 0, 0);
  }
}

function resetDelayBar(bar: THREE.Object3D | undefined): void {
  if (!bar) return;
  bar.visible = false;
  bar.scale.set(1, 0.001, 1);
}

function resetForceStoryVisuals(bundle: ForcePlatformBundle): void {
  hide(bundle.storyNodes.warning);
  hide(bundle.storyNodes.commBeam);
  hide(bundle.storyNodes.token);
  hide(bundle.storyNodes.reviewFlag);
  hide(bundle.storyNodes.blockage);
  hide(bundle.storyNodes.checkA);
  hide(bundle.storyNodes.checkB);
  hide(bundle.storyNodes.deviation);
  hide(bundle.storyNodes.hypothesis);
  hide(bundle.storyNodes.proposal);
  hide(bundle.storyNodes.boardPointer);
  resetDelayBar(bundle.storyNodes.delayBefore);
  resetDelayBar(bundle.storyNodes.delayDuring);
  resetDelayBar(bundle.storyNodes.delayAfter);

  resetActor(bundle.storyNodes.observer, 0.55);
  resetActor(bundle.storyNodes.partner, -0.85);
  resetActor(bundle.storyNodes.standby, 0.15);
  resetActor(bundle.storyNodes.operator, Math.PI);
  resetActor(bundle.storyNodes.teammate, 0.7);
  resetActor(bundle.storyNodes.teammateB, 1.05);
  resetActor(bundle.storyNodes.leader, Math.PI / 2);
  resetActor(bundle.storyNodes.collaborator, -1.15);
  resetActor(bundle.storyNodes.analyst, 0.85);

  const token = bundle.storyNodes.token;
  if (token) token.position.set(-0.85, 0.55, 0.05);
  const proposal = bundle.storyNodes.proposal;
  if (proposal) proposal.position.set(0.42, 1.15, -0.15);
  const priorities = bundle.storyNodes.priorities;
  if (priorities) priorities.rotation.x = -0.75;
  const board = bundle.storyNodes.board;
  if (board) {
    if (board.name === 'liderazgo-board') {
      board.position.set(0.55, 0.3, -0.75);
      board.rotation.y = Math.PI / 2;
    } else {
      board.position.y = 0.28;
      board.rotation.y = 0;
    }
  }
  const blockage = bundle.storyNodes.blockage;
  if (blockage) {
    blockage.position.set(0.42, 0.62, 0.05);
    blockage.rotation.set(0, 0, 0);
  }
  // Restaurar brillo de pantallas de flujo.
  for (let i = 0; i < 4; i++) {
    const station = bundle.storyNodes[`station${i}`];
    const screen = station?.userData.screen as THREE.Mesh | undefined;
    if (screen?.material && 'emissiveIntensity' in screen.material) {
      (screen.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35;
    }
  }
}

export class SystemForceStoryDirector {
  private timeline: gsap.core.Timeline | null = null;

  constructor(private readonly world: SystemGeometryWorld) {}

  public isPlaying(): boolean {
    return Boolean(this.timeline && this.timeline.isActive() && !this.timeline.paused());
  }

  public cancel(): void {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }
    (Object.keys(this.world.forces) as ForceId[]).forEach((id) => {
      resetForceStoryVisuals(this.world.forces[id]);
    });
  }

  public pause(): void {
    this.timeline?.pause();
  }

  public resume(): void {
    this.timeline?.resume();
  }

  public playForce(forceId: ForceId, callbacks: StoryPlaybackCallbacks = {}): void {
    this.cancel();
    const bundle = this.world.forces[forceId];
    const reduced = prefersReducedMotion();

    if (reduced) {
      this.playReduced(forceId, bundle, callbacks);
      return;
    }

    const tl = gsap.timeline({
      paused: true,
      repeat: -1,
      repeatDelay: 0.7,
      defaults: { ease: 'sine.inOut' },
      onRepeat: () => callbacks.onComplete?.(forceId),
    });
    this.timeline = tl;

    switch (forceId) {
      case 'personas':
        this.buildPersonasStory(tl, bundle, callbacks);
        break;
      case 'procesos':
        this.buildProcesosStory(tl, bundle, callbacks);
        break;
      case 'liderazgo':
        this.buildLiderazgoStory(tl, bundle, callbacks);
        break;
      case 'mejora':
        this.buildMejoraStory(tl, bundle, callbacks);
        break;
    }

    tl.play(0);
  }

  private playReduced(
    forceId: ForceId,
    bundle: ForcePlatformBundle,
    callbacks: StoryPlaybackCallbacks
  ): void {
    if (forceId === 'personas') {
      reveal(bundle.storyNodes.warning, 0.01);
      reveal(bundle.storyNodes.commBeam, 0.01);
      emit(callbacks, {
        forceId,
        beatIndex: 4,
        caption: 'Acuerdan coordinarse',
        bubbles: { a: 'Riesgo', b: 'Escucho', c: 'Propongo' },
      });
    } else if (forceId === 'procesos') {
      reveal(bundle.storyNodes.token, 0.01);
      const token = bundle.storyNodes.token;
      if (token) token.position.set(0.42, 0.55, 0.05);
      reveal(bundle.storyNodes.blockage, 0.01);
      reveal(bundle.storyNodes.reviewFlag, 0.01);
      emit(callbacks, {
        forceId,
        beatIndex: 2,
        caption: 'Bloqueo en Actividad B',
        procesoStage: 'block',
      });
    } else if (forceId === 'liderazgo') {
      const leader = bundle.storyNodes.leader;
      const leaderArmR = leader?.userData.armR as THREE.Object3D | undefined;
      if (leader) leader.rotation.y = Math.PI / 2;
      if (leaderArmR) leaderArmR.rotation.set(-0.25, 0.12, -1.35);
      const leaderElbowR = leader?.userData.elbowR as THREE.Object3D | undefined;
      if (leaderElbowR) leaderElbowR.rotation.x = 0.45;
      reveal(bundle.storyNodes.boardPointer, 0.01);
      reveal(bundle.storyNodes.checkA, 0.01);
      emit(callbacks, {
        forceId,
        beatIndex: 2,
        caption: 'Señala la desviación',
        bubbles: { a: 'Desvío', b: 'Prioridad', c: null },
      });
    } else {
      const before = bundle.storyNodes.delayBefore;
      const during = bundle.storyNodes.delayDuring;
      const after = bundle.storyNodes.delayAfter;
      if (before) {
        before.visible = true;
        before.scale.set(1, 1, 1);
      }
      if (during) {
        during.visible = true;
        during.scale.set(1, 1, 1);
      }
      if (after) {
        after.visible = true;
        after.scale.set(1, 1, 1);
      }
      emit(callbacks, {
        forceId,
        beatIndex: 5,
        caption: 'Comparación: 8 → 5 → 2 retrasos',
        mejoraPhase: 'compare',
      });
    }
    callbacks.onComplete?.(forceId);
  }

  private bendElbow(
    tl: gsap.core.Timeline,
    actor: THREE.Object3D | undefined,
    side: 'L' | 'R',
    bend: number,
    at: number | string
  ): void {
    const elbow = actor?.userData[side === 'R' ? 'elbowR' : 'elbowL'] as THREE.Object3D | undefined;
    if (!elbow) return;
    tl.to(elbow.rotation, { x: bend, duration: 0.5 }, at);
  }

  private buildPersonasStory(
    tl: gsap.core.Timeline,
    bundle: ForcePlatformBundle,
    callbacks: StoryPlaybackCallbacks
  ): void {
    const observer = bundle.storyNodes.observer;
    const partner = bundle.storyNodes.partner;
    const standby = bundle.storyNodes.standby;
    const warning = bundle.storyNodes.warning;
    const commBeam = bundle.storyNodes.commBeam;
    const request = bundle.storyNodes.request;
    const oHead = observer?.userData.head as THREE.Object3D | undefined;
    const oTorso = observer?.userData.torso as THREE.Object3D | undefined;
    const oArmR = observer?.userData.armR as THREE.Object3D | undefined;
    const oArmL = observer?.userData.armL as THREE.Object3D | undefined;
    const pHead = partner?.userData.head as THREE.Object3D | undefined;
    const pArm = partner?.userData.armR as THREE.Object3D | undefined;
    const pTorso = partner?.userData.torso as THREE.Object3D | undefined;
    const sHead = standby?.userData.head as THREE.Object3D | undefined;
    const sArm = standby?.userData.armR as THREE.Object3D | undefined;
    const sTorso = standby?.userData.torso as THREE.Object3D | undefined;

    // 1. Detecta dificultad (~0–1.8s)
    tl.call(() =>
      emit(callbacks, {
        forceId: 'personas',
        beatIndex: 0,
        caption: 'Detecta una dificultad en la solicitud',
        bubbles: { a: '¿Retraso?', b: null, c: null },
      })
    );
    if (oTorso) tl.to(oTorso.rotation, { x: 0.28, duration: 0.7 }, 0);
    if (oHead) tl.to(oHead.rotation, { x: -0.3, y: 0.1, duration: 0.7 }, 0.12);
    if (oArmR) {
      tl.to(oArmR.rotation, { x: -0.95, duration: 0.7 }, 0);
      tl.addLabel('p-e1', 0);
    }
    if (request) tl.to(request.rotation, { x: -1.05, duration: 0.55 }, 0);
    tl.to({}, { duration: 0.35 });

    // 2. Comunica al equipo
    tl.call(() =>
      emit(callbacks, {
        forceId: 'personas',
        beatIndex: 1,
        caption: 'Comunica al equipo lo ocurrido',
        bubbles: { a: 'Hay riesgo', b: null, c: null },
      })
    );
    if (warning) {
      tl.set(warning, { visible: true });
      tl.fromTo(
        warning.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 1.15, y: 1.15, z: 1.15, duration: 0.4, ease: 'back.out(2)' }
      );
    }
    if (observer) tl.to(observer.rotation, { y: 0.15, duration: 0.55 }, '<');
    if (oArmR) {
      tl.to(oArmR.rotation, { x: -1.35, y: 0.25, z: -0.2, duration: 0.55 }, '<');
      tl.addLabel('p-e2', '<');
    }
    if (oHead) tl.to(oHead.rotation, { x: 0, y: 0.35, duration: 0.5 }, '<+=0.12');
    if (commBeam) {
      tl.set(commBeam, { visible: true });
      tl.fromTo(commBeam.scale, { y: 0.001 }, { y: 1, duration: 0.5 }, '<');
    }
    tl.to({}, { duration: 0.35 });

    // 3. Otro escucha y responde (desfasado)
    tl.call(() =>
      emit(callbacks, {
        forceId: 'personas',
        beatIndex: 2,
        caption: 'Escucha, orienta la cabeza y responde',
        bubbles: { a: 'Hay riesgo', b: 'Te escucho', c: null },
      })
    );
    if (partner) tl.to(partner.rotation, { y: -1.15, duration: 0.7 });
    if (pHead) tl.to(pHead.rotation, { y: -0.35, x: -0.08, duration: 0.55 }, '<+=0.22');
    if (pTorso) tl.to(pTorso.rotation, { x: 0.1, duration: 0.5 }, '<');
    if (pArm) {
      tl.to(pArm.rotation, { x: -0.65, duration: 0.55 }, '<+=0.1');
      tl.addLabel('p-e3', '<');
    }
    tl.to({}, { duration: 0.4 });

    // 4. Tercero señala acción posible
    tl.call(() =>
      emit(callbacks, {
        forceId: 'personas',
        beatIndex: 3,
        caption: 'Propone una acción posible',
        bubbles: { a: 'Hay riesgo', b: 'Te escucho', c: 'Revisemos B' },
      })
    );
    if (standby) tl.to(standby.rotation, { y: -0.25, duration: 0.6 });
    if (sHead) tl.to(sHead.rotation, { y: 0.2, x: -0.05, duration: 0.5 }, '<+=0.2');
    if (sArm) {
      tl.to(sArm.rotation, { x: -1.45, y: 0.3, z: -0.25, duration: 0.65 }, '<+=0.08');
      tl.addLabel('p-e4', '<');
    }
    if (sTorso) tl.to(sTorso.rotation, { y: -0.12, duration: 0.5 }, '<');
    if (oArmL) {
      tl.to(oArmL.rotation, { x: -0.25, z: 0.2, duration: 0.4 }, '<');
      tl.addLabel('p-e5', '<');
    }
    tl.to({}, { duration: 0.45 });

    // 5. Acuerdo de coordinación
    tl.call(() =>
      emit(callbacks, {
        forceId: 'personas',
        beatIndex: 4,
        caption: 'Los tres acuerdan coordinarse',
        bubbles: { a: 'De acuerdo', b: 'De acuerdo', c: 'De acuerdo' },
      })
    );
    if (oHead) tl.to(oHead.rotation, { x: 0.05, y: 0.1, duration: 0.5 }, '+=0.08');
    if (pHead) tl.to(pHead.rotation, { x: 0.05, y: -0.1, duration: 0.5 }, '<+=0.12');
    if (sHead) tl.to(sHead.rotation, { x: 0.05, y: 0, duration: 0.5 }, '<+=0.1');
    if (oArmR) {
      tl.to(oArmR.rotation, { x: -0.75, y: 0.1, duration: 0.5 }, '<');
      tl.addLabel('p-e6', '<');
    }
    if (pArm) {
      tl.to(pArm.rotation, { x: -0.8, duration: 0.5 }, '<+=0.08');
      tl.addLabel('p-e7', '<');
    }
    if (sArm) {
      tl.to(sArm.rotation, { x: -0.85, y: 0.1, z: -0.1, duration: 0.5 }, '<+=0.1');
      tl.addLabel('p-e8', '<');
    }
    tl.to({}, { duration: 1.5 });
    this.bendElbow(tl, observer, 'R', 0.4, 'p-e1+=0.08');
    this.bendElbow(tl, observer, 'R', 0.55, 'p-e2+=0.08');
    this.bendElbow(tl, partner, 'R', 0.4, 'p-e3+=0.08');
    this.bendElbow(tl, standby, 'R', 0.6, 'p-e4+=0.08');
    this.bendElbow(tl, observer, 'L', 0.25, 'p-e5+=0.08');
    this.bendElbow(tl, observer, 'R', 0.32, 'p-e6+=0.08');
    this.bendElbow(tl, partner, 'R', 0.34, 'p-e7+=0.08');
    this.bendElbow(tl, standby, 'R', 0.36, 'p-e8+=0.08');
  }

  private buildProcesosStory(
    tl: gsap.core.Timeline,
    bundle: ForcePlatformBundle,
    callbacks: StoryPlaybackCallbacks
  ): void {
    const token = bundle.storyNodes.token;
    const reviewFlag = bundle.storyNodes.reviewFlag;
    const blockage = bundle.storyNodes.blockage;
    const station0 = bundle.storyNodes.station0;
    const station1 = bundle.storyNodes.station1;
    const station2 = bundle.storyNodes.station2;
    const station3 = bundle.storyNodes.station3;
    const operator = bundle.storyNodes.operator;
    const armR = operator?.userData.armR as THREE.Object3D | undefined;
    const head = operator?.userData.head as THREE.Object3D | undefined;

    const pulse = (station: THREE.Object3D | undefined, intensity: number, at: string) => {
      const screen = station?.userData.screen as THREE.Mesh | undefined;
      if (screen?.material && 'emissiveIntensity' in screen.material) {
        tl.to(screen.material, { emissiveIntensity: intensity, duration: 0.35 }, at);
      }
    };

    const xs = [-0.85, -0.22, 0.42, 1.0];

    // 1. Elemento entra
    tl.call(() =>
      emit(callbacks, {
        forceId: 'procesos',
        beatIndex: 0,
        caption: 'La solicitud entra al flujo',
        procesoStage: 'entrada',
      })
    );
    if (token) {
      tl.set(token, { visible: true });
      tl.set(token.position, { x: xs[0], y: 0.55, z: 0.05 });
      tl.fromTo(
        token.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(1.7)' }
      );
    }
    pulse(station0, 1.15, '<');
    tl.to({}, { duration: 0.35 });

    // 2. Avanza a Actividad A
    tl.call(() =>
      emit(callbacks, {
        forceId: 'procesos',
        beatIndex: 1,
        caption: 'Avanza a Actividad A',
        procesoStage: 'a',
      })
    );
    if (token) tl.to(token.position, { x: xs[1], duration: 1.0, ease: 'power1.inOut' });
    pulse(station1, 1.2, '<');
    if (head) tl.to(head.rotation, { y: -0.2, duration: 0.5 }, '<+=0.12');
    tl.to({}, { duration: 0.3 });

    // 3. Bloqueo en B + alerta
    tl.call(() =>
      emit(callbacks, {
        forceId: 'procesos',
        beatIndex: 2,
        caption: 'Bloqueo en Actividad B — demora',
        procesoStage: 'block',
      })
    );
    if (token) tl.to(token.position, { x: xs[2] - 0.12, duration: 0.7, ease: 'power1.inOut' });
    if (blockage) {
      tl.set(blockage, { visible: true });
      tl.fromTo(
        blockage.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(1.6)' },
        '<'
      );
    }
    if (reviewFlag) {
      tl.set(reviewFlag, { visible: true });
      tl.fromTo(
        reviewFlag.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 1.25, y: 1.25, z: 1.25, duration: 0.4, ease: 'back.out(1.8)' },
        '<'
      );
      tl.to(reviewFlag.rotation, { y: `+=${Math.PI}`, duration: 0.9 }, '<');
    }
    pulse(station2, 1.4, '<');
    if (armR) {
      tl.to(armR.rotation, { x: -1.35, y: 0.25, duration: 0.5 }, '<');
      tl.addLabel('pr-e1', '<');
    }
    if (token) tl.to(token.position, { y: 0.7, duration: 0.25, yoyo: true, repeat: 2 });
    tl.to({}, { duration: 0.45 });

    // 4. Identifica causa
    tl.call(() =>
      emit(callbacks, {
        forceId: 'procesos',
        beatIndex: 3,
        caption: 'Se identifica la actividad que causa la demora',
        procesoStage: 'b',
      })
    );
    if (blockage) tl.to(blockage.rotation, { z: 0.15, duration: 0.35, yoyo: true, repeat: 1 });
    if (head) tl.to(head.rotation, { y: 0.25, x: -0.1, duration: 0.5 }, '<+=0.12');
    tl.to({}, { duration: 0.55 });

    // 5. Corrección del flujo → Salida
    tl.call(() =>
      emit(callbacks, {
        forceId: 'procesos',
        beatIndex: 4,
        caption: 'Se corrige el flujo y llega a Salida',
        procesoStage: 'fixed',
      })
    );
    if (blockage) {
      tl.to(blockage.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.4 });
      tl.set(blockage, { visible: false });
    }
    if (reviewFlag) {
      tl.to(reviewFlag.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3 }, '<');
      tl.set(reviewFlag, { visible: false });
    }
    if (token) tl.to(token.position, { x: xs[2], y: 0.55, duration: 0.45 });
    if (token) tl.to(token.position, { x: xs[3], duration: 0.9, ease: 'power1.inOut' });
    pulse(station3, 1.3, '<');
    if (armR) {
      tl.to(armR.rotation, { x: -0.6, duration: 0.45 }, '<');
      tl.addLabel('pr-e2', '<');
    }
    tl.to({}, { duration: 1.4 });
    this.bendElbow(tl, operator, 'R', 0.5, 'pr-e1+=0.08');
    this.bendElbow(tl, operator, 'R', 0.28, 'pr-e2+=0.08');
  }

  private buildLiderazgoStory(
    tl: gsap.core.Timeline,
    bundle: ForcePlatformBundle,
    callbacks: StoryPlaybackCallbacks
  ): void {
    const teammate = bundle.storyNodes.teammate;
    const teammateB = bundle.storyNodes.teammateB;
    const leader = bundle.storyNodes.leader;
    const checkA = bundle.storyNodes.checkA;
    const checkB = bundle.storyNodes.checkB;
    const priorities = bundle.storyNodes.priorities;
    const board = bundle.storyNodes.board;
    const boardPointer = bundle.storyNodes.boardPointer;
    const deviationBar = bundle.storyNodes.deviationBar;
    const tArm = teammate?.userData.armR as THREE.Object3D | undefined;
    const tHead = teammate?.userData.head as THREE.Object3D | undefined;
    const tBHead = teammateB?.userData.head as THREE.Object3D | undefined;
    const tBArm = teammateB?.userData.armR as THREE.Object3D | undefined;
    const leaderArmR = leader?.userData.armR as THREE.Object3D | undefined;
    const leaderArmL = leader?.userData.armL as THREE.Object3D | undefined;
    const leaderHead = leader?.userData.head as THREE.Object3D | undefined;
    const leaderTorso = leader?.userData.torso as THREE.Object3D | undefined;

    // 1. Observa el indicador
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 0,
        caption: 'El líder observa el indicador',
        bubbles: { a: null, b: 'Tablero', c: null },
      })
    );
    if (leader) tl.to(leader.rotation, { y: Math.PI / 2 - 0.12, duration: 0.7 }, 0);
    if (leaderHead) tl.to(leaderHead.rotation, { x: -0.15, y: -0.22, duration: 0.6 }, 0.12);
    if (leaderTorso) tl.to(leaderTorso.rotation, { x: 0.1, y: -0.08, duration: 0.6 }, 0);
    if (board) tl.to(board.position, { y: 0.4, duration: 0.55 }, 0);
    if (priorities) tl.to(priorities.rotation, { x: -1.05, duration: 0.5 }, 0);
    tl.to({}, { duration: 0.35 });

    // 2. Señala la desviación
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 1,
        caption: 'Señala claramente la desviación',
        bubbles: { a: null, b: 'Desvío ↑', c: null },
      })
    );
    if (leaderArmR) {
      tl.to(leaderArmR.rotation, { x: -0.2, y: 0.2, z: -1.45, duration: 0.75, ease: 'sine.out' });
      tl.addLabel('l-e1', '<');
    }
    if (leaderArmL) {
      tl.to(leaderArmL.rotation, { x: -0.18, z: 0.2, duration: 0.55 }, '<');
      tl.addLabel('l-e2', '<');
    }
    if (leaderHead) tl.to(leaderHead.rotation, { x: -0.05, y: -0.28, duration: 0.5 }, '<+=0.12');
    if (boardPointer) {
      const tw = reveal(boardPointer, 0.35);
      if (tw) tl.add(tw, '<');
    }
    if (deviationBar) {
      tl.to(deviationBar.scale, { y: 1.12, duration: 0.35, yoyo: true, repeat: 2 }, '<');
    }
    tl.to({}, { duration: 0.4 });

    // 3. Explicación breve
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 2,
        caption: 'Explica: la demora nace en el flujo',
        bubbles: { a: null, b: 'Causa en B', c: null },
      })
    );
    if (leaderTorso) tl.to(leaderTorso.rotation, { x: 0.08, y: -0.05, duration: 0.5 });
    if (leaderHead) tl.to(leaderHead.rotation, { y: -0.15, duration: 0.45 }, '<+=0.12');
    const ca = reveal(checkA);
    if (ca) tl.add(ca, '<');
    tl.to({}, { duration: 0.5 });

    // 4. Se orienta al equipo y comunica prioridad
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 3,
        caption: 'Comunica la prioridad al equipo',
        bubbles: { a: 'Prioridad: B', b: null, c: null },
      })
    );
    if (leader) tl.to(leader.rotation, { y: Math.PI / 2 + 0.28, duration: 0.7 });
    if (leaderHead) tl.to(leaderHead.rotation, { y: 0.28, x: 0.02, duration: 0.55 }, '<+=0.12');
    if (leaderArmR) {
      tl.to(leaderArmR.rotation, { x: -0.35, y: 0.1, z: -0.55, duration: 0.55 }, '<');
      tl.addLabel('l-e3', '<');
    }
    if (tHead) tl.to(tHead.rotation, { y: 0.2, duration: 0.5 }, '<+=0.15');
    if (tBHead) tl.to(tBHead.rotation, { y: 0.25, duration: 0.5 }, '<+=0.1');
    tl.to({}, { duration: 0.4 });

    // 5. Un colaborador responde
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 4,
        caption: 'Un colaborador responde',
        bubbles: { a: 'Prioridad: B', b: 'Entendido', c: null },
      })
    );
    if (teammate) tl.to(teammate.rotation, { y: 0.95, duration: 0.55 });
    if (tArm) {
      tl.to(tArm.rotation, { x: -0.9, duration: 0.55 }, '<+=0.1');
      tl.addLabel('l-e4', '<');
    }
    if (tHead) tl.to(tHead.rotation, { x: -0.08, duration: 0.45 }, '<+=0.1');
    tl.to({}, { duration: 0.4 });

    // 6. Asigna acción y seguimiento
    tl.call(() =>
      emit(callbacks, {
        forceId: 'liderazgo',
        beatIndex: 5,
        caption: 'Asigna acción y confirma seguimiento',
        bubbles: { a: 'Acción', b: 'Seguimiento', c: 'OK' },
      })
    );
    if (leader) tl.to(leader.rotation, { y: Math.PI / 2 + 0.1, duration: 0.55 });
    if (leaderArmR) {
      tl.to(leaderArmR.rotation, { x: -0.55, y: 0.15, z: -0.35, duration: 0.55 }, '<');
      tl.addLabel('l-e5', '<');
    }
    if (tBArm) {
      tl.to(tBArm.rotation, { x: -0.75, duration: 0.5 }, '<+=0.12');
      tl.addLabel('l-e6', '<');
    }
    const cb = reveal(checkB);
    if (cb) tl.add(cb, '<');
    if (teammate) tl.to(teammate.rotation, { y: 0.55, duration: 0.5 }, '<');
    tl.to({}, { duration: 1.5 });
    this.bendElbow(tl, leader, 'R', 0.45, 'l-e1+=0.08');
    this.bendElbow(tl, leader, 'L', 0.22, 'l-e2+=0.08');
    this.bendElbow(tl, leader, 'R', 0.3, 'l-e3+=0.08');
    this.bendElbow(tl, teammate, 'R', 0.42, 'l-e4+=0.08');
    this.bendElbow(tl, leader, 'R', 0.28, 'l-e5+=0.08');
    this.bendElbow(tl, teammateB, 'R', 0.38, 'l-e6+=0.08');
  }

  private buildMejoraStory(
    tl: gsap.core.Timeline,
    bundle: ForcePlatformBundle,
    callbacks: StoryPlaybackCallbacks
  ): void {
    const before = bundle.storyNodes.delayBefore;
    const during = bundle.storyNodes.delayDuring;
    const after = bundle.storyNodes.delayAfter;
    const deviation = bundle.storyNodes.deviation;
    const hypothesis = bundle.storyNodes.hypothesis;
    const proposal = bundle.storyNodes.proposal;
    const collaborator = bundle.storyNodes.collaborator;
    const analyst = bundle.storyNodes.analyst;
    const collabArm = collaborator?.userData.armR as THREE.Object3D | undefined;
    const collabHead = collaborator?.userData.head as THREE.Object3D | undefined;
    const analystHead = analyst?.userData.head as THREE.Object3D | undefined;
    const analystArm = analyst?.userData.armR as THREE.Object3D | undefined;

    const growBar = (bar: THREE.Object3D | undefined, at?: number | string) => {
      if (!bar) return;
      tl.set(bar, { visible: true }, at);
      tl.fromTo(
        bar.scale,
        { x: 1, y: 0.001, z: 1 },
        { x: 1, y: 1, z: 1, duration: 0.65, ease: 'power2.out' },
        at
      );
    };

    // 1. Antes: 8 retrasos
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 0,
        caption: 'Antes: 8 retrasos (problema inicial)',
        mejoraPhase: 'before',
      })
    );
    growBar(before, 0);
    if (collabHead) tl.to(collabHead.rotation, { x: -0.15, duration: 0.5 }, 0.32);
    tl.to({}, { duration: 0.55 });

    // 2. Identifica causa
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 1,
        caption: 'Se identifica la causa / desviación',
        mejoraPhase: 'cause',
      })
    );
    const dTw = reveal(deviation);
    if (dTw) tl.add(dTw);
    if (deviation) tl.to(deviation.position, { y: '+=0.1', yoyo: true, repeat: 2, duration: 0.28 });
    if (analystHead) tl.to(analystHead.rotation, { x: -0.22, duration: 0.5 }, '<+=0.12');
    if (analystArm) {
      tl.to(analystArm.rotation, { x: -0.9, duration: 0.5 }, '<');
      tl.addLabel('m-e1', '<');
    }
    tl.to({}, { duration: 0.4 });

    // 3. Acción de mejora
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 2,
        caption: 'Se aplica una acción de mejora',
        mejoraPhase: 'action',
      })
    );
    const hTw = reveal(hypothesis);
    if (hTw) tl.add(hTw);
    if (hypothesis) tl.to(hypothesis.rotation, { z: `+=${Math.PI}`, duration: 0.8 });
    if (collabArm) {
      tl.to(collabArm.rotation, { x: -1.35, y: 0.2, duration: 0.55 }, '<');
      tl.addLabel('m-e2', '<');
    }
    const pTw = reveal(proposal);
    if (pTw) tl.add(pTw, '-=0.2');
    tl.to({}, { duration: 0.4 });

    // 4. Durante: 5 retrasos
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 3,
        caption: 'Durante la mejora: 5 retrasos',
        mejoraPhase: 'during',
      })
    );
    growBar(during);
    if (collabHead) tl.to(collabHead.rotation, { y: -0.15, duration: 0.45 }, '<+=0.12');
    tl.to({}, { duration: 0.55 });

    // 5. Después: 2 retrasos
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 4,
        caption: 'Después: 2 retrasos (resultado verificado)',
        mejoraPhase: 'after',
      })
    );
    growBar(after);
    if (collabArm) {
      tl.to(collabArm.rotation, { x: -1.55, y: 0.35, duration: 0.55 }, '<');
      tl.addLabel('m-e3', '<');
    }
    if (analystHead) tl.to(analystHead.rotation, { x: -0.1, y: 0.15, duration: 0.45 }, '<+=0.12');
    tl.to({}, { duration: 0.5 });

    // 6. Comparación final
    tl.call(() =>
      emit(callbacks, {
        forceId: 'mejora',
        beatIndex: 5,
        caption: 'Comparación: menos retrasos = mejor resultado',
        mejoraPhase: 'compare',
      })
    );
    if (before) tl.to(before.scale, { y: 1.06, duration: 0.35, yoyo: true, repeat: 1 });
    if (during) tl.to(during.scale, { y: 1.06, duration: 0.35, yoyo: true, repeat: 1 }, '<+=0.08');
    if (after) tl.to(after.scale, { y: 1.08, duration: 0.35, yoyo: true, repeat: 1 }, '<+=0.08');
    tl.to({}, { duration: 1.55 });
    this.bendElbow(tl, analyst, 'R', 0.42, 'm-e1+=0.08');
    this.bendElbow(tl, collaborator, 'R', 0.55, 'm-e2+=0.08');
    this.bendElbow(tl, collaborator, 'R', 0.62, 'm-e3+=0.08');
  }
}
