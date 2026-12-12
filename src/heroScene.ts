import * as THREE from 'three';

export type HologramMode = 'rcm' | 'dual' | 'heal';

interface ArmRig {
  root: THREE.Group;
  baseYaw: THREE.Group;
  shoulderPitch: THREE.Group;
  elbowPitch: THREE.Group;
  wristPitch: THREE.Group;
  tipMarker: THREE.Mesh;
  beam?: THREE.Line;
}

/**
 * Floating transparent-background cyberpunk 3D dual-arm surgical hologram.
 * Renders directly over the page starfield with bright neon-cyan, violet & emerald highlights.
 */
export class CyberHologramStage {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rafId = 0;
  private visible = true;
  private disposed = false;
  private mode: HologramMode = 'rcm';
  private startMs = performance.now();

  private armLeft: ArmRig;
  private armRight: ArmRig;
  private coreOrb: THREE.Mesh;
  private coreWire: THREE.Mesh;
  private fovCone: THREE.Mesh;
  private ringOuter: THREE.Mesh;
  private ringInner: THREE.Mesh;
  private faultPulseRing: THREE.Mesh;
  private trailLine: THREE.Line;
  private trailHistory: THREE.Vector3[] = [];
  private readonly maxTrail = 38;

  private orbitYaw = 0.36;
  private orbitPitch = 0.28;
  private targetYaw = 0.36;
  private targetPitch = 0.28;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private mouseNormX = 0;
  private mouseNormY = 0;

  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;
  private onDown: (e: PointerEvent) => void;
  private onMove: (e: PointerEvent) => void;
  private onUp: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    this.camera.position.set(2.3, 1.85, 3.3);
    this.camera.lookAt(0, 0.55, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Bright cyberpunk studio lighting
    this.scene.add(new THREE.AmbientLight(0xb8dcff, 0.95));

    const key = new THREE.DirectionalLight(0xe0f2fe, 1.75);
    key.position.set(3.5, 5.5, 3.2);
    this.scene.add(key);

    const cyanLight = new THREE.PointLight(0x38e8ff, 3.6, 11);
    cyanLight.position.set(-2.3, 2.0, 2.0);
    this.scene.add(cyanLight);

    const violetLight = new THREE.PointLight(0xc084fc, 3.1, 11);
    violetLight.position.set(2.4, 1.8, -1.2);
    this.scene.add(violetLight);

    const pinkBack = new THREE.PointLight(0xf472b6, 1.8, 9);
    pinkBack.position.set(0, 0.4, -2.5);
    this.scene.add(pinkBack);

    // Glowing holographic base rings (floating in space — no boxy floor!)
    this.ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.012, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.48 }),
    );
    this.ringOuter.rotation.x = Math.PI / 2;
    this.ringOuter.position.y = 0.05;
    this.scene.add(this.ringOuter);

    this.ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.009, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.42 }),
    );
    this.ringInner.rotation.set(Math.PI * 0.42, 0.25, 0.1);
    this.ringInner.position.y = 0.62;
    this.scene.add(this.ringInner);

    // Subtle floating hex stage pad
    const padGeo = new THREE.CylinderGeometry(0.68, 0.76, 0.06, 6);
    const padMesh = new THREE.Mesh(
      padGeo,
      new THREE.MeshStandardMaterial({
        color: 0x16203a,
        metalness: 0.75,
        roughness: 0.25,
        transparent: true,
        opacity: 0.85,
      }),
    );
    padMesh.position.y = 0.04;
    this.scene.add(padMesh);
    const padWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(padGeo),
      new THREE.LineBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.78 }),
    );
    padWire.position.copy(padMesh.position);
    this.scene.add(padWire);

    // Dual cyberpunk robotic manipulators (Neon Cyan + Neon Violet-Mint)
    this.armLeft = this.buildArm(0x38e8ff, -1.16, 0.06, 0.16, true);
    this.armRight = this.buildArm(0xc084fc, 1.16, 0.06, -0.16, false);
    this.scene.add(this.armLeft.root);
    this.scene.add(this.armRight.root);

    // Glowing holographic core orb + wireframe icosahedron
    this.coreOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 1),
      new THREE.MeshStandardMaterial({
        color: 0x38e8ff,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.5,
        metalness: 0.2,
        roughness: 0.15,
      }),
    );
    this.coreOrb.position.set(0, 0.56, 0);
    this.scene.add(this.coreOrb);

    this.coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.21, 0),
      new THREE.MeshBasicMaterial({
        color: 0xf472b6,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      }),
    );
    this.scene.add(this.coreWire);

    // Endoscopic vision cone
    const coneGeo = new THREE.ConeGeometry(0.32, 0.64, 24, 1, true);
    coneGeo.translate(0, -0.32, 0);
    this.fovCone = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({
        color: 0x38e8ff,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.scene.add(this.fovCone);

    // Self-healing pulse halo
    this.faultPulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.014, 12, 56),
      new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0 }),
    );
    this.faultPulseRing.rotation.x = Math.PI / 2;
    this.scene.add(this.faultPulseRing);

    // Glowing trajectory curve
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.maxTrail * 3), 3));
    this.trailLine = new THREE.Line(
      tGeo,
      new THREE.LineBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.8 }),
    );
    this.scene.add(this.trailLine);

    this.onDown = (e: PointerEvent) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    this.onMove = (e: PointerEvent) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouseNormX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      this.mouseNormY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      if (!this.dragging) return;
      this.targetYaw -= (e.clientX - this.lastX) * 0.008;
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + (e.clientY - this.lastY) * 0.006, 0.12, 0.88);
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    this.onUp = () => {
      this.dragging = false;
    };

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('pointerup', this.onUp);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    this.intersectionObserver.observe(container);

    this.animate();
  }

  public setMode(mode: HologramMode): void {
    this.mode = mode;
    this.trailHistory = [];
  }

  private buildArm(accent: number, x: number, y: number, z: number, withBeam: boolean): ArmRig {
    const root = new THREE.Group();
    root.position.set(x, y, z);

    const linkMat = new THREE.MeshStandardMaterial({
      color: 0x3b4d6e,
      metalness: 0.72,
      roughness: 0.22,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x17233b,
      metalness: 0.82,
      roughness: 0.2,
    });
    const neonMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.45,
      metalness: 0.15,
      roughness: 0.2,
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 16), jointMat);
    base.position.y = 0.02;
    root.add(base);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.013, 10, 32), neonMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.09;
    root.add(baseRing);

    const baseYaw = new THREE.Group();
    baseYaw.position.y = 0.14;
    root.add(baseYaw);

    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 16), linkMat);
    turret.position.y = 0.11;
    baseYaw.add(turret);

    const shoulderPitch = new THREE.Group();
    shoulderPitch.position.y = 0.22;
    baseYaw.add(shoulderPitch);

    const sJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.2, 16), jointMat);
    sJoint.rotation.z = Math.PI / 2;
    shoulderPitch.add(sJoint);

    const sGlow = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.012, 10, 28), neonMat);
    sGlow.rotation.y = Math.PI / 2;
    sGlow.position.x = 0.102;
    shoulderPitch.add(sGlow);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.76, 0.105), linkMat);
    upper.position.y = 0.39;
    shoulderPitch.add(upper);

    const elbowPitch = new THREE.Group();
    elbowPitch.position.y = 0.78;
    shoulderPitch.add(elbowPitch);

    const eJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.18, 16), jointMat);
    eJoint.rotation.z = Math.PI / 2;
    elbowPitch.add(eJoint);

    const eGlow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 10, 28), neonMat);
    eGlow.rotation.y = Math.PI / 2;
    eGlow.position.x = 0.09;
    elbowPitch.add(eGlow);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 0.66, 14), linkMat);
    fore.position.y = 0.34;
    elbowPitch.add(fore);

    const wristPitch = new THREE.Group();
    wristPitch.position.y = 0.68;
    elbowPitch.add(wristPitch);

    wristPitch.add(new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 14), jointMat));

    const probe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.02, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.15 }),
    );
    probe.position.y = 0.22;
    wristPitch.add(probe);

    const tipMarker = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), neonMat);
    tipMarker.position.y = 0.45;
    wristPitch.add(tipMarker);

    let beam: THREE.Line | undefined;
    if (withBeam) {
      const bGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(0, 0.4, 0),
      ]);
      beam = new THREE.Line(
        bGeo,
        new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.8 }),
      );
      this.scene.add(beam);
    }

    return { root, baseYaw, shoulderPitch, elbowPitch, wristPitch, tipMarker, beam };
  }

  private solveArm(arm: ArmRig, target: THREE.Vector3, wristBias: number): void {
    const base = arm.root.position;
    const dx = target.x - base.x;
    const dz = target.z - base.z;
    const dy = target.y - (base.y + 0.36);

    arm.baseYaw.rotation.y = Math.atan2(dx, dz);

    const horiz = Math.sqrt(dx * dx + dz * dz);
    const L1 = 0.78;
    const L2 = 1.08;
    const dist = THREE.MathUtils.clamp(Math.sqrt(horiz * horiz + dy * dy), 0.44, L1 + L2 - 0.06);

    const cosElbow = THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -0.98, 0.98);
    const elbowPitch = Math.PI - Math.acos(cosElbow);

    const alpha = Math.atan2(horiz, dy);
    const cosBeta = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -0.98, 0.98);
    const shoulderPitch = alpha - Math.acos(cosBeta);

    arm.shoulderPitch.rotation.x = shoulderPitch;
    arm.elbowPitch.rotation.x = elbowPitch;
    arm.wristPitch.rotation.x = wristBias;
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 280);
    const height = Math.max(this.container.clientHeight, 260);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.visible) return;

    const t = (performance.now() - this.startMs) * 0.001;
    if (!this.dragging) {
      this.targetYaw += 0.0022;
    }

    const desiredYaw = this.targetYaw + this.mouseNormX * 0.16;
    const desiredPitch = THREE.MathUtils.clamp(this.targetPitch - this.mouseNormY * 0.06, 0.14, 0.86);
    this.orbitYaw += (desiredYaw - this.orbitYaw) * 0.07;
    this.orbitPitch += (desiredPitch - this.orbitPitch) * 0.07;

    const radius = 3.72;
    this.camera.position.set(
      Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * radius,
      0.56 + Math.sin(this.orbitPitch) * radius,
      Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * radius,
    );
    this.camera.lookAt(0, 0.58, 0);

    const orb = new THREE.Vector3();
    const leftT = new THREE.Vector3();
    const rightT = new THREE.Vector3();
    let faultAlpha = 0;

    if (this.mode === 'rcm') {
      orb.set(Math.sin(t * 0.95) * 0.34, 0.58 + Math.sin(t * 1.4) * 0.12, Math.cos(t * 0.95) * 0.25);
      leftT.copy(orb).add(new THREE.Vector3(-0.16, 0.28, 0.1));
      rightT.set(0.36 + Math.cos(t * 0.72) * 0.15, 0.68 + Math.sin(t * 0.9) * 0.08, -0.14 + Math.sin(t * 0.72) * 0.12);
    } else if (this.mode === 'dual') {
      const p = (Math.sin(t * 0.9) + 1) * 0.5;
      orb.set(THREE.MathUtils.lerp(-0.3, 0.3, p), 0.74 + Math.sin(p * Math.PI) * 0.22, Math.sin(t * 1.2) * 0.15);
      leftT.copy(orb).add(new THREE.Vector3(-0.22, 0.24, 0.14));
      rightT.copy(orb).add(new THREE.Vector3(0.08, 0.06, -0.05));
    } else {
      const cycle = t % 5.6;
      const recovering = cycle < 2.2;
      orb.set(Math.sin(t * 1.1) * 0.26, 0.6 + Math.cos(t * 1.5) * 0.1, Math.cos(t * 0.85) * 0.22);
      if (recovering) {
        faultAlpha = 0.55 + 0.4 * Math.sin(t * 11);
        leftT.copy(orb).add(new THREE.Vector3(-0.18, 0.36, 0.12));
        rightT.set(0.58, 0.98 + Math.sin(t * 6) * 0.04, -0.32);
      } else {
        faultAlpha = Math.max(0, 0.3 * (1 - (cycle - 2.2) / 1.4));
        leftT.copy(orb).add(new THREE.Vector3(-0.16, 0.28, 0.08));
        rightT.copy(orb).add(new THREE.Vector3(0.16, 0.12, -0.08));
      }
    }

    this.coreOrb.position.copy(orb);
    this.coreOrb.rotation.set(t * 0.8, t * 1.3, 0);
    this.coreWire.position.copy(orb);
    this.coreWire.rotation.set(-t * 0.55, -t * 0.9, t * 0.3);

    this.faultPulseRing.position.copy(orb);
    this.faultPulseRing.rotation.z = t * 1.8;
    (this.faultPulseRing.material as THREE.MeshBasicMaterial).opacity = faultAlpha;

    this.solveArm(this.armLeft, leftT, 0.18);
    this.solveArm(this.armRight, rightT, -0.14);

    this.armLeft.root.updateMatrixWorld(true);
    const tipWorld = new THREE.Vector3();
    this.armLeft.tipMarker.getWorldPosition(tipWorld);

    if (this.armLeft.beam) {
      const attr = this.armLeft.beam.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.setXYZ(0, tipWorld.x, tipWorld.y, tipWorld.z);
      attr.setXYZ(1, orb.x, orb.y, orb.z);
      attr.needsUpdate = true;
    }

    this.fovCone.position.copy(tipWorld);
    const dir = new THREE.Vector3().subVectors(orb, tipWorld).normalize();
    this.fovCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);

    this.trailHistory.push(orb.clone());
    if (this.trailHistory.length > this.maxTrail) {
      this.trailHistory.shift();
    }
    const tAttr = this.trailLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.maxTrail; i++) {
      const pt = this.trailHistory[Math.min(i, this.trailHistory.length - 1)] ?? orb;
      tAttr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    tAttr.needsUpdate = true;

    this.ringOuter.rotation.z = t * 0.18;
    this.ringInner.rotation.z = -t * 0.25;

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.dispose();
    el.remove();
  }
}
