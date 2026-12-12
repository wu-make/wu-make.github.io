import * as THREE from 'three';

export type LabSimMode = 'rcm' | 'dual' | 'heal';

export interface TelemetrySnapshot {
  mode: LabSimMode;
  rcmErrorMm: number;
  armAJoints: [number, number, number];
  armBJoints: [number, number, number];
  stateLabel: string;
}

interface SimpleArmRig {
  root: THREE.Group;
  baseYaw: THREE.Group;
  shoulderPitch: THREE.Group;
  elbowPitch: THREE.Group;
  wristPitch: THREE.Group;
  tipMarker: THREE.Mesh;
  beamLine?: THREE.Line;
}

/**
 * Lightweight, high-craft procedural 3D dual-arm surgical & embodied kinematics visualizer.
 * Designed for 60 FPS on laptops and mobile, with automatic IntersectionObserver pausing.
 */
export class SurgicalLabHeroScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rafId = 0;
  private isVisible = true;
  private isDisposed = false;
  private mode: LabSimMode = 'rcm';
  private clockStart = performance.now();

  private armEndo: SimpleArmRig;
  private armNurse: SimpleArmRig;
  private targetOrb: THREE.Mesh;
  private targetRing: THREE.Mesh;
  private rcmPortRing: THREE.Mesh;
  private fovCone: THREE.Mesh;
  private faultRing: THREE.Mesh;
  private orbitRingA: THREE.Mesh;
  private orbitRingB: THREE.Mesh;
  private particlePoints: THREE.Points;
  private trajLine: THREE.Line;
  private trajPoints: THREE.Vector3[] = [];
  private maxTrajPoints = 42;

  private orbitYaw = 0.42;
  private orbitPitch = 0.34;
  private targetYaw = 0.42;
  private targetPitch = 0.34;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerNormX = 0;
  private pointerNormY = 0;

  private onTelemetry?: (snap: TelemetrySnapshot) => void;
  private lastTelemetryTime = 0;
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;

  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: () => void;

  constructor(container: HTMLElement, onTelemetry?: (snap: TelemetrySnapshot) => void) {
    this.container = container;
    this.onTelemetry = onTelemetry;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060b16, 0.085);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    this.camera.position.set(2.4, 1.95, 3.35);
    this.camera.lookAt(0, 0.45, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Lighting — clinical cybernetics rig
    const ambient = new THREE.AmbientLight(0x9ec5e8, 0.78);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.65);
    keyLight.position.set(3.2, 5.4, 3.0);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.65);
    fillLight.position.set(-3.0, 2.2, 3.4);
    this.scene.add(fillLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 2.8, 10);
    cyanRim.position.set(-2.2, 1.9, 1.9);
    this.scene.add(cyanRim);

    const emeraldRim = new THREE.PointLight(0x10b981, 2.4, 10);
    emeraldRim.position.set(2.2, 1.7, -1.3);
    this.scene.add(emeraldRim);

    // Laboratory base grid + surgical table platform
    this.buildLabBase();

    // Dual surgical manipulators (Cyan Endoscope Arm on Left, Emerald Scrub-Nurse Arm on Right)
    this.armEndo = this.createManipulatorRig(0x22d3ee, -1.18, 0.08, 0.18, true);
    this.armNurse = this.createManipulatorRig(0x10b981, 1.18, 0.08, -0.18, false);
    this.scene.add(this.armEndo.root);
    this.scene.add(this.armNurse.root);

    // Holographic surgical RCM workspace & target orb
    const orbGeo = new THREE.OctahedronGeometry(0.095, 1);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.35,
      metalness: 0.25,
      roughness: 0.2,
    });
    this.targetOrb = new THREE.Mesh(orbGeo, orbMat);
    this.targetOrb.position.set(0, 0.52, 0);
    this.scene.add(this.targetOrb);

    const targetRingGeo = new THREE.TorusGeometry(0.22, 0.008, 12, 48);
    const targetRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
    });
    this.targetRing = new THREE.Mesh(targetRingGeo, targetRingMat);
    this.targetRing.rotation.x = Math.PI / 2;
    this.scene.add(this.targetRing);

    // RCM trocar port ring floating above surgical field
    const rcmGeo = new THREE.TorusGeometry(0.13, 0.012, 12, 36);
    const rcmMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    this.rcmPortRing = new THREE.Mesh(rcmGeo, rcmMat);
    this.rcmPortRing.position.set(-0.22, 0.96, 0.06);
    this.rcmPortRing.rotation.x = Math.PI / 2;
    this.scene.add(this.rcmPortRing);

    // Endoscopic Field-of-View translucent cone
    const coneGeo = new THREE.ConeGeometry(0.32, 0.62, 24, 1, true);
    coneGeo.translate(0, -0.31, 0);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.fovCone = new THREE.Mesh(coneGeo, coneMat);
    this.scene.add(this.fovCone);

    // Fault self-healing warning/recovery halo (active in 'heal' mode)
    const faultGeo = new THREE.TorusGeometry(0.46, 0.011, 10, 56);
    const faultMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.0,
    });
    this.faultRing = new THREE.Mesh(faultGeo, faultMat);
    this.faultRing.position.set(0, 0.52, 0);
    this.faultRing.rotation.x = Math.PI / 2;
    this.scene.add(this.faultRing);

    // Orbital telemetry rings around workspace
    const orbitMatA = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    this.orbitRingA = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.005, 8, 96), orbitMatA);
    this.orbitRingA.rotation.x = Math.PI / 2;
    this.orbitRingA.position.y = 0.04;
    this.scene.add(this.orbitRingA);

    const orbitMatB = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.16,
    });
    this.orbitRingB = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.005, 8, 72), orbitMatB);
    this.orbitRingB.rotation.set(Math.PI * 0.38, 0.2, 0.15);
    this.orbitRingB.position.y = 0.68;
    this.scene.add(this.orbitRingB);

    // Trajectory ribbon showing end-effector path
    const trajGeo = new THREE.BufferGeometry();
    const initialPos = new Float32Array(this.maxTrajPoints * 3);
    trajGeo.setAttribute('position', new THREE.BufferAttribute(initialPos, 3));
    const trajMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
    });
    this.trajLine = new THREE.Line(trajGeo, trajMat);
    this.scene.add(this.trajLine);

    // Ambient volumetric point cloud
    this.particlePoints = this.createTelemetryParticles();
    this.scene.add(this.particlePoints);

    // Pointer interaction
    this.boundPointerDown = (e: PointerEvent) => {
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };
    this.boundPointerMove = (e: PointerEvent) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNormX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      this.pointerNormY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.targetYaw -= dx * 0.0075;
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0055, 0.14, 0.92);
    };
    this.boundPointerUp = () => {
      this.isDragging = false;
    };

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    this.intersectionObserver.observe(container);

    this.animate();
  }

  public setMode(mode: LabSimMode): void {
    this.mode = mode;
    this.trajPoints = [];
  }

  private buildLabBase(): void {
    const grid = new THREE.GridHelper(6.4, 24, 0x1e3a5f, 0x0f1d33);
    grid.position.y = 0;
    const mat = grid.material as THREE.Material;
    mat.transparent = true;
    mat.opacity = 0.58;
    this.scene.add(grid);

    // Central surgical operating pad (dark metallic hex disc)
    const padGeo = new THREE.CylinderGeometry(0.68, 0.76, 0.07, 6);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.34,
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.035;
    this.scene.add(pad);

    const padEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(padGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 }),
    );
    padEdge.position.copy(pad.position);
    this.scene.add(padEdge);
  }

  private createManipulatorRig(
    accentHex: number,
    x: number,
    y: number,
    z: number,
    hasBeam: boolean,
  ): SimpleArmRig {
    const root = new THREE.Group();
    root.position.set(x, y, z);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.72,
      roughness: 0.26,
    });
    const darkJointMat = new THREE.MeshStandardMaterial({
      color: 0x162033,
      metalness: 0.82,
      roughness: 0.22,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.25,
    });

    // Pedestal base
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 16), darkJointMat);
    ped.position.y = 0.02;
    root.add(ped);

    const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.011, 8, 28), glowMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.09;
    root.add(pedRing);

    const baseYaw = new THREE.Group();
    baseYaw.position.y = 0.14;
    root.add(baseYaw);

    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 14), chassisMat);
    turret.position.y = 0.11;
    baseYaw.add(turret);

    const shoulderPitch = new THREE.Group();
    shoulderPitch.position.y = 0.22;
    baseYaw.add(shoulderPitch);

    const shoulderJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 16), darkJointMat);
    shoulderJoint.rotation.z = Math.PI / 2;
    shoulderPitch.add(shoulderJoint);

    const shoulderGlow = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.01, 8, 24), glowMat);
    shoulderGlow.rotation.y = Math.PI / 2;
    shoulderGlow.position.x = 0.1;
    shoulderPitch.add(shoulderGlow);

    // Upper arm link (L1 = 0.78)
    const upperLink = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.76, 0.1), chassisMat);
    upperLink.position.y = 0.39;
    shoulderPitch.add(upperLink);

    const elbowPitch = new THREE.Group();
    elbowPitch.position.y = 0.78;
    shoulderPitch.add(elbowPitch);

    const elbowJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.17, 16), darkJointMat);
    elbowJoint.rotation.z = Math.PI / 2;
    elbowPitch.add(elbowJoint);

    const elbowGlow = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.009, 8, 24), glowMat);
    elbowGlow.rotation.y = Math.PI / 2;
    elbowGlow.position.x = 0.086;
    elbowPitch.add(elbowGlow);

    // Forearm link (L2 = 0.68)
    const foreLink = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.66, 12), chassisMat);
    foreLink.position.y = 0.34;
    elbowPitch.add(foreLink);

    const wristPitch = new THREE.Group();
    wristPitch.position.y = 0.68;
    elbowPitch.add(wristPitch);

    const wristCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), darkJointMat);
    wristPitch.add(wristCap);

    // Slim surgical instrument shaft (endoscope or gripper probe)
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.18 }),
    );
    shaft.position.y = 0.22;
    wristPitch.add(shaft);

    const tipMarker = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), glowMat);
    tipMarker.position.y = 0.44;
    wristPitch.add(tipMarker);

    let beamLine: THREE.Line | undefined;
    if (hasBeam) {
      const bGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(0, 0.4, 0),
      ]);
      const bMat = new THREE.LineBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.58,
      });
      beamLine = new THREE.Line(bGeo, bMat);
      this.scene.add(beamLine);
    }

    return { root, baseYaw, shoulderPitch, elbowPitch, wristPitch, tipMarker, beamLine };
  }

  private createTelemetryParticles(): THREE.Points {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.35;
      const radius = 1.2 + ((i * 37) % 100) * 0.016;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.18 + ((i * 23) % 100) * 0.018;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.028,
      transparent: true,
      opacity: 0.48,
      sizeAttenuation: true,
    });
    return new THREE.Points(geo, mat);
  }

  /**
   * Analytic planar 2-link IK + yaw orientation so each robotic arm smoothly tracks its 3D target.
   */
  private aimArmAtTarget(arm: SimpleArmRig, worldTarget: THREE.Vector3, wristBias: number): [number, number, number] {
    const basePos = arm.root.position;
    const dx = worldTarget.x - basePos.x;
    const dz = worldTarget.z - basePos.z;
    const dy = worldTarget.y - (basePos.y + 0.36);

    const yaw = Math.atan2(dx, dz);
    arm.baseYaw.rotation.y = yaw;

    const horiz = Math.sqrt(dx * dx + dz * dz);
    const L1 = 0.78;
    const L2 = 1.06; // forearm + instrument shaft effective reach
    const dist = THREE.MathUtils.clamp(Math.sqrt(horiz * horiz + dy * dy), 0.42, L1 + L2 - 0.06);

    const cosElbow = THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -0.98, 0.98);
    const elbowInternal = Math.acos(cosElbow);
    const elbowPitch = Math.PI - elbowInternal;

    const alpha = Math.atan2(horiz, dy);
    const cosBeta = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -0.98, 0.98);
    const beta = Math.acos(cosBeta);
    const shoulderPitch = alpha - beta;

    arm.shoulderPitch.rotation.x = shoulderPitch;
    arm.elbowPitch.rotation.x = elbowPitch;
    arm.wristPitch.rotation.x = wristBias;

    return [
      THREE.MathUtils.radToDeg(yaw),
      THREE.MathUtils.radToDeg(shoulderPitch),
      THREE.MathUtils.radToDeg(elbowPitch),
    ];
  }

  private handleResize(): void {
    if (this.isDisposed) return;
    const width = Math.max(this.container.clientWidth, 300);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private animate = (): void => {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.isVisible) return;

    const now = performance.now();
    const t = (now - this.clockStart) * 0.001;

    // Gentle auto-orbit + smooth pointer parallax
    if (!this.isDragging) {
      this.targetYaw += 0.0016;
    }
    const desiredYaw = this.targetYaw + this.pointerNormX * 0.14;
    const desiredPitch = THREE.MathUtils.clamp(this.targetPitch - this.pointerNormY * 0.06, 0.16, 0.88);
    this.orbitYaw += (desiredYaw - this.orbitYaw) * 0.07;
    this.orbitPitch += (desiredPitch - this.orbitPitch) * 0.07;

    const camRadius = 3.85;
    this.camera.position.set(
      Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * camRadius,
      0.58 + Math.sin(this.orbitPitch) * camRadius,
      Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * camRadius,
    );
    this.camera.lookAt(0, 0.56, 0);

    // Compute mode-specific surgical targets
    const orbPos = new THREE.Vector3();
    const endoTarget = new THREE.Vector3();
    const nurseTarget = new THREE.Vector3();
    let faultOpacity = 0;
    let stateLabel = 'VLM · RCM LOCKED';
    let rcmErrorMm = 0.62;

    if (this.mode === 'rcm') {
      orbPos.set(
        Math.sin(t * 0.95) * 0.32,
        0.54 + Math.sin(t * 1.4) * 0.11,
        Math.cos(t * 0.95) * 0.24,
      );
      endoTarget.copy(orbPos).add(new THREE.Vector3(-0.16, 0.28, 0.1));
      nurseTarget.set(
        0.34 + Math.cos(t * 0.7) * 0.14,
        0.64 + Math.sin(t * 0.85) * 0.08,
        -0.14 + Math.sin(t * 0.7) * 0.12,
      );
      rcmErrorMm = 0.48 + Math.abs(Math.sin(t * 1.7)) * 0.26;
      stateLabel = 'IBVS-RCM · ACTIVE';
    } else if (this.mode === 'dual') {
      const phase = (Math.sin(t * 0.85) + 1) * 0.5;
      orbPos.set(
        THREE.MathUtils.lerp(-0.28, 0.28, phase),
        0.72 + Math.sin(phase * Math.PI) * 0.22,
        Math.sin(t * 1.2) * 0.14,
      );
      endoTarget.copy(orbPos).add(new THREE.Vector3(-0.22, 0.24, 0.14));
      nurseTarget.copy(orbPos).add(new THREE.Vector3(0.08, 0.06, -0.05));
      rcmErrorMm = 0.56 + Math.abs(Math.cos(t * 1.3)) * 0.31;
      stateLabel = 'DUAL-ARM · SYNC';
    } else {
      // Self-Healing mode: cyclical fault trigger -> verified recovery -> nominal
      const cycle = t % 6.0;
      const inFault = cycle < 2.2;
      orbPos.set(
        Math.sin(t * 1.1) * 0.25,
        0.56 + Math.cos(t * 1.5) * 0.1,
        Math.cos(t * 0.8) * 0.22,
      );
      if (inFault) {
        // Arm B experiences simulated occlusion/drift while Arm A re-centers & plans recovery
        faultOpacity = 0.45 + 0.45 * Math.sin(t * 10);
        endoTarget.copy(orbPos).add(new THREE.Vector3(-0.18, 0.36, 0.12));
        nurseTarget.set(0.58, 0.96 + Math.sin(t * 6) * 0.04, -0.32);
        rcmErrorMm = 1.42 + Math.abs(Math.sin(t * 4)) * 0.55;
        stateLabel = 'COHEAL · RECOVERING';
      } else {
        faultOpacity = Math.max(0, 0.22 * (1 - (cycle - 2.2) / 1.5));
        endoTarget.copy(orbPos).add(new THREE.Vector3(-0.16, 0.28, 0.08));
        nurseTarget.copy(orbPos).add(new THREE.Vector3(0.16, 0.12, -0.08));
        rcmErrorMm = 0.41 + Math.abs(Math.sin(t * 1.1)) * 0.18;
        stateLabel = 'CHECKSKILL · VERIFIED';
      }
    }

    this.targetOrb.position.copy(orbPos);
    this.targetOrb.rotation.y = t * 1.2;
    this.targetOrb.rotation.x = t * 0.7;

    this.targetRing.position.set(orbPos.x, 0.11, orbPos.z);
    const pulse = 1 + Math.sin(t * 3.1) * 0.08;
    this.targetRing.scale.set(pulse, pulse, 1);

    (this.faultRing.material as THREE.MeshBasicMaterial).opacity = faultOpacity;
    this.faultRing.position.set(orbPos.x, orbPos.y, orbPos.z);
    this.faultRing.rotation.z = t * 1.6;

    const armAJoints = this.aimArmAtTarget(this.armEndo, endoTarget, 0.18);
    const armBJoints = this.aimArmAtTarget(this.armNurse, nurseTarget, -0.14);

    // Update world matrices so beam & FOV cone lock accurately to endoscope tip
    this.armEndo.root.updateMatrixWorld(true);
    const endoTipWorld = new THREE.Vector3();
    this.armEndo.tipMarker.getWorldPosition(endoTipWorld);

    this.rcmPortRing.position.lerp(
      new THREE.Vector3().lerpVectors(endoTipWorld, orbPos, 0.38),
      0.16,
    );

    if (this.armEndo.beamLine) {
      const posAttr = this.armEndo.beamLine.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, endoTipWorld.x, endoTipWorld.y, endoTipWorld.z);
      posAttr.setXYZ(1, orbPos.x, orbPos.y, orbPos.z);
      posAttr.needsUpdate = true;
    }

    // Orient FOV cone from endoscope tip toward target orb
    this.fovCone.position.copy(endoTipWorld);
    const dir = new THREE.Vector3().subVectors(orbPos, endoTipWorld).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    this.fovCone.quaternion.copy(quat);

    // Append target trajectory trail
    this.trajPoints.push(orbPos.clone());
    if (this.trajPoints.length > this.maxTrajPoints) {
      this.trajPoints.shift();
    }
    const trajAttr = this.trajLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.maxTrajPoints; i++) {
      const pt = this.trajPoints[Math.min(i, this.trajPoints.length - 1)] ?? orbPos;
      trajAttr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    trajAttr.needsUpdate = true;

    this.orbitRingA.rotation.z = t * 0.14;
    this.orbitRingB.rotation.z = -t * 0.22;
    this.particlePoints.rotation.y = t * 0.05;

    this.renderer.render(this.scene, this.camera);

    if (this.onTelemetry && now - this.lastTelemetryTime > 120) {
      this.lastTelemetryTime = now;
      this.onTelemetry({
        mode: this.mode,
        rcmErrorMm,
        armAJoints,
        armBJoints,
        stateLabel,
      });
    }
  };

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });
    this.renderer.dispose();
    if (el.parentElement) {
      el.parentElement.removeChild(el);
    }
  }
}
