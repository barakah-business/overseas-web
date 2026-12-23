import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Space globe module — three.js scene created only when a [data-globe]
 * mount exists (dynamically imported by SpaceGlobeTour).
 * Framing (2026-12-23): camera starts zoomed-in on the four globe markets.
 * Interactive drag rotation (mouse/touch via OrbitControls) IS enabled, but
 * the globe NEVER rotates on its own: no idle spin in the render loop and the
 * component never calls focus(). Markers track their locations and stay
 * clickable whenever they face the camera.
 * API (also exposed on the canvas dataset for page scripts):
 *   focus(lat, lng, ms, zoom) · setActive(id) · drawArc(id)
 *   drawAllArcs() · hideArcs() · highlightArc(id)
 * Render-on-demand (dirty flag), pauses off-screen, DPR capped 1.25–1.5,
 * antialias off on coarse pointers, OrbitControls pan/zoom disabled and
 * its wheel listener forced passive so the page keeps native scroll.
 */

export interface GlobePoint {
  id: string;
  label: string;
  count?: number;
  lat: number;
  lng: number;
  hub?: boolean;
}

export interface GlobeApi {
  focus: (lat: number, lng: number, ms?: number, zoom?: number) => void;
  setActive: (id: string) => void;
  drawArc: (id: string) => void;
  drawAllArcs: () => void;
  hideArcs: () => void;
  highlightArc: (id: string) => void;
  dispose: () => void;
}

const RADIUS = 2.5;
const TEX = {
  day: 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
  clouds: 'https://threejs.org/examples/textures/planets/earth_clouds_1024.png',
  bump: 'https://threejs.org/examples/textures/planets/earth_normal_2048.jpg',
  specular: 'https://threejs.org/examples/textures/planets/earth_specular_2048.jpg',
};

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/* Static framing centre: the four globe markets (UK/Türkiye/UAE/Greece)
   cluster around lat 42 / lng 28. Camera distance/fov adapt to the mount
   aspect so all four markers stay in frame (portrait phones widen fov). */
const FRAME_CENTER = { lat: 42, lng: 28 };
function frameCamera(camera: THREE.PerspectiveCamera, aspect: number) {
  const portrait = aspect < 1.15;
  const dist = portrait ? 8.4 : 5.9;
  const dir = latLngToVec3(FRAME_CENTER.lat, FRAME_CENTER.lng, 1);
  camera.position.copy(dir.multiplyScalar(dist));
  camera.fov = portrait ? 58 : 42;
  camera.aspect = aspect;
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}

interface Arc {
  id: string;
  curve: THREE.QuadraticBezierCurve3;
  tube: THREE.Mesh;
  halo: THREE.Mesh;
  bead: THREE.Mesh;
  progress: number;
  visible: boolean;
}

export function createGlobe(
  container: HTMLElement,
  points: GlobePoint[],
  onMarkerClick?: (id: string) => void,
): GlobeApi {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5));
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  // Neutral route origin (first destination) — no HQ claim is made.
  const origin = points[0];
  frameCamera(camera, 1.9);
  scene.add(camera);

  // Lights: ambient + directional attached to the camera.
  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.75);
  sun.position.set(4, 2, 6);
  camera.add(sun);

  // Earth (day map + gentle bump/specular), falls back to a plain sphere offline.
  // Near-white tint lets the day texture read vivid (blue oceans, green land);
  // specular kept very low — the specular map otherwise speckles coastlines.
  const dayMat = new THREE.MeshPhongMaterial({
    color: 0xe8f1f7,
    shininess: 6,
    specular: new THREE.Color(0x11151a),
    bumpScale: 0.6,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 72, 72), dayMat);
  scene.add(earth);

  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 1.006, 64, 64),
    new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }),
  );
  scene.add(clouds);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const applyTex = (url: string, assign: (t: THREE.Texture) => void) => {
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        assign(texture);
        dayMat.needsUpdate = true;
        markDirty();
      },
      undefined,
      () => {
        /* offline fallback: plain material remains */
      },
    );
  };
  applyTex(TEX.day, (t) => (dayMat.map = t));
  applyTex(TEX.bump, (t) => (dayMat.bumpMap = t));
  applyTex(TEX.specular, (t) => (dayMat.specularMap = t));
  loader.load(TEX.clouds, (t) => {
    (clouds.material as THREE.MeshLambertMaterial).alphaMap = t;
    (clouds.material as THREE.MeshLambertMaterial).needsUpdate = true;
    markDirty();
  });

  // OrbitControls: no pan/zoom, damped, polar-limited, passive wheel.
  const canvas = renderer.domElement;
  const origAdd = canvas.addEventListener.bind(canvas);
  (canvas as unknown as { addEventListener: typeof canvas.addEventListener }).addEventListener = ((
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => {
    if (type === 'wheel') {
      const base = typeof options === 'object' && options !== null ? options : {};
      return origAdd(type, listener, { ...base, passive: true });
    }
    return origAdd(type, listener, options);
  }) as typeof canvas.addEventListener;
  const controls = new OrbitControls(camera, canvas);
  canvas.addEventListener = origAdd;
  controls.enablePan = false;
  controls.enableZoom = false;
  // Interactive: drag (mouse/touch) rotates; the globe NEVER rotates on its
  // own (no idle spin, and the component never calls focus()).
  controls.enableRotate = true;
  controls.enabled = true;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.55;
  controls.minPolarAngle = 0.85;
  controls.maxPolarAngle = 2.25;
  controls.addEventListener('change', markDirty);
  // Idle rotation pauses while the user is dragging.
  let interacting = false;
  controls.addEventListener('start', () => {
    interacting = true;
  });
  controls.addEventListener('end', () => {
    interacting = false;
  });

  // ResizeObserver — re-fit globe when column resizes (lg breakpoint toggles, etc.)
  const resizeRO = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === container) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        markDirty();
      }
    }
  });
  resizeRO.observe(container);

  // ── Markers (DOM, projected each dirty frame) ──────────────────────────
  const layer = document.createElement('div');
  layer.className = 'absolute inset-0 overflow-hidden';
  layer.style.pointerEvents = 'none';
  container.appendChild(layer);
  const raycaster = new THREE.Raycaster();
  const markerEls = new Map<string, HTMLButtonElement>();
  const markerLocal = new Map<string, THREE.Vector3>();

  points.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ax-globe-marker';
    btn.setAttribute('aria-label', p.label);
    btn.dataset.id = p.id;
    btn.setAttribute('aria-label', p.label);
    btn.innerHTML = `<span class="ax-marker-dot"></span><span class="ax-marker-label">${p.label}</span>`;
    btn.addEventListener('click', () => onMarkerClick?.(p.id));
    layer.appendChild(btn);
    markerEls.set(p.id, btn);
    markerLocal.set(p.id, latLngToVec3(p.lat, p.lng, RADIUS));
  });

  const tmpV = new THREE.Vector3();
  let activeId: string | undefined;
  function updateMarkers() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    points.forEach((p) => {
      const el = markerEls.get(p.id)!;
      const local = markerLocal.get(p.id)!;
      tmpV.copy(local).project(camera);
      const behind = tmpV.z > 1;
      const x = (tmpV.x * 0.5 + 0.5) * w;
      const y = (-tmpV.y * 0.5 + 0.5) * h;
      // Occlusion: ray from camera to marker vs sphere.
      let occluded = behind;
      if (!behind) {
        const dir = local.clone().sub(camera.position).normalize();
        raycaster.set(camera.position, dir);
        const hit = raycaster.intersectObject(earth, false)[0];
        const distToMarker = camera.position.distanceTo(local);
        occluded = Boolean(hit && hit.distance < distToMarker - RADIUS * 0.06);
      }
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.classList.toggle('is-active', p.id === activeId);
      el.classList.toggle('is-occluded', occluded);
      el.style.pointerEvents = occluded ? 'none' : 'auto';
    });
  }
  function setActive(id: string) {
    activeId = id;
    markDirty();
  }

  // ── Arcs (HQ → market tubes with travelling beads) ─────────────────────
  const arcs = new Map<string, Arc>();
  const originVec = latLngToVec3(origin.lat, origin.lng, RADIUS);
  points
    .filter((p) => p.id !== origin.id)
    .forEach((p) => {
      const end = latLngToVec3(p.lat, p.lng, RADIUS);
      const angle = originVec.angleTo(end);
      const midDir = originVec.clone().add(end).normalize();
      const mid = midDir.multiplyScalar(RADIUS + RADIUS * (0.16 + 0.38 * (angle / Math.PI)));
      const curve = new THREE.QuadraticBezierCurve3(originVec.clone(), mid, end.clone());
      const tubeGeo = new THREE.TubeGeometry(curve, 80, 0.008, 6, false);
      const tube = new THREE.Mesh(
        tubeGeo,
        new THREE.MeshBasicMaterial({ color: 0x7fc3ef, transparent: true, opacity: 0.95 }),
      );
      const halo = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 80, 0.03, 6, false),
        new THREE.MeshBasicMaterial({
          color: 0x0e9b78,
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x2bae85 }),
      );
      tube.visible = halo.visible = bead.visible = false;
      tubeGeo.setDrawRange(0, 0);
      (halo.geometry as THREE.TubeGeometry).setDrawRange(0, 0);
      scene.add(tube, halo, bead);
      arcs.set(p.id, { id: p.id, curve, tube, halo, bead, progress: 0, visible: false });
    });

  const setArcProgress = (arc: Arc, t: number) => {
    arc.progress = t;
    const indexCount = (arc.tube.geometry as THREE.TubeGeometry).index?.count ?? 0;
    const count = Math.floor((indexCount * t) / 3) * 3;
    (arc.tube.geometry as THREE.TubeGeometry).setDrawRange(0, count);
    (arc.halo.geometry as THREE.TubeGeometry).setDrawRange(0, count);
    arc.bead.position.copy(arc.curve.getPoint(Math.min(t, 1)));
    markDirty();
  };

  let arcAnimRaf = 0;
  const animateArc = (arc: Arc) => {
    arc.visible = true;
    arc.tube.visible = arc.halo.visible = arc.bead.visible = true;
    const start = performance.now();
    const dur = 1300;
    const from = arc.progress;
    cancelAnimationFrame(arcAnimRaf);
    const step = (now: number) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = t * t * (3 - 2 * t);
      setArcProgress(arc, from + (1 - from) * eased);
      if (t < 1) arcAnimRaf = requestAnimationFrame(step);
    };
    arcAnimRaf = requestAnimationFrame(step);
  };

  // Travelling beads loop while their arc is visible.
  let beadClock = 0;

  // ── Camera focus tween ─────────────────────────────────────────────────
  let focusRaf = 0;
  let tweening = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UP = new THREE.Vector3(0, 1, 0);
  const focus = (lat: number, lng: number, ms = 1600, zoom = 1) => {
    const targetDir = latLngToVec3(lat, lng, 1);
    const targetDist = THREE.MathUtils.clamp(
      camera.position.length() * zoom,
      5.8,
      12,
    );
    const targetPos = targetDir.multiplyScalar(targetDist);
    const startPos = camera.position.clone();
    const startSph = new THREE.Spherical().setFromVector3(startPos);
    const endSph = new THREE.Spherical().setFromVector3(targetPos);
    let dTheta = endSph.theta - startSph.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    const start = performance.now();
    cancelAnimationFrame(focusRaf);
    tweening = true;
    controls.enabled = false;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const sph = new THREE.Spherical(
        THREE.MathUtils.lerp(startSph.radius, endSph.radius, eased),
        THREE.MathUtils.lerp(startSph.phi, endSph.phi, eased),
        startSph.theta + dTheta * eased,
      );
      camera.position.setFromSpherical(sph);
      camera.lookAt(0, 0, 0);
      markDirty();
      if (t < 1) focusRaf = requestAnimationFrame(step);
      else {
        tweening = false;
        controls.enabled = true;
      }
    };
    focusRaf = requestAnimationFrame(step);
  };

  // ── Render-on-demand loop ──────────────────────────────────────────────
  let dirty = true;
  let running = true;
  let rafId = 0;
  function markDirty() {
    dirty = true;
  }
  let lastTick = performance.now();
  const tick = (now: number) => {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min((now - lastTick) / 1000, 0.05);
    lastTick = now;
    if (!running || document.hidden) return;
    // Static globe (2026-12-23): no idle rotation. The camera framing is
    // fixed so all four markers remain visible at all times.
    const anyBead = [...arcs.values()].some((a) => a.visible && a.progress > 0);
    if (!dirty && !anyBead) return;
    controls.update();
    if (anyBead) {
      beadClock = (beadClock + 0.16) % 1;
      arcs.forEach((a) => {
        if (a.visible && a.progress > 0) {
          a.bead.position.copy(a.curve.getPoint(beadClock * a.progress));
        }
      });
    }
    updateMarkers();
    renderer.render(scene, camera);
    dirty = false;
  };

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    // Preserve the user's rotated direction; only re-fit distance/fov.
    const aspectNow = w / h;
    const portraitNow = aspectNow < 1.15;
    const dirNow = camera.position.clone().normalize();
    camera.position.copy(dirNow.multiplyScalar(portraitNow ? 8.4 : 5.9));
    camera.fov = portraitNow ? 58 : 42;
    camera.aspect = aspectNow;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    markDirty();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const io = new IntersectionObserver(
    (entries) => {
      running = Boolean(entries[0]?.isIntersecting);
      if (running) markDirty();
    },
    { threshold: 0.02 },
  );
  io.observe(container);
  rafId = requestAnimationFrame(tick);

  const api: GlobeApi = {
    focus,
    setActive(id) {
      setActive(id);
    },
    drawArc(id) {
      const arc = arcs.get(id);
      if (arc) animateArc(arc);
    },
    drawAllArcs() {
      arcs.forEach((a) => animateArc(a));
    },
    hideArcs() {
      arcs.forEach((a) => {
        a.visible = false;
        a.tube.visible = a.halo.visible = a.bead.visible = false;
        setArcProgress(a, 0);
      });
    },
    highlightArc(id) {
      arcs.forEach((a) => {
        const active = a.id === id;
        (a.tube.material as THREE.MeshBasicMaterial).opacity = active ? 1 : 0.3;
        (a.halo.material as THREE.MeshBasicMaterial).opacity = active ? 0.16 : 0.05;
      });
      markDirty();
    },
    dispose() {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(focusRaf);
      cancelAnimationFrame(arcAnimRaf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
      layer.remove();
    },
  };

  // Page-level hooks (also callable from console/integrations).
  const host = container as HTMLElement & { __axGlobe?: GlobeApi };
  host.__axGlobe = api;
  canvas.dataset.globeApi = 'focus,setActive,drawArc,drawAllArcs,hideArcs,highlightArc';
  return api;
}
