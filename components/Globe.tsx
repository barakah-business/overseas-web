'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Global Presence globe — plain three.js, lazily imported by
 * GlobalPresence.tsx via next/dynamic (never in the initial bundle).
 * Spec: radius-1 earth (day/bump/water maps), clouds layer, fresnel
 * atmosphere, HTML markers projected each frame and faded on the far side,
 * hub arcs, slow auto-rotate (paused on hover/drag/focus), pointer drag
 * with inertia that never hijacks vertical page scroll, smooth
 * focus-to-country rotation on row hover/focus. One rAF loop, paused
 * off-screen or when the tab is hidden; DPR capped at 2; disposed on unmount.
 */

export const TEXTURES = {
  day: '/textures/earth-day.webp',
  bump: '/textures/earth-bump.webp',
  water: '/textures/earth-water.webp',
  clouds: '/textures/earth-clouds.png',
} as const;

export interface GlobePoint {
  id: string;
  label: string;
  count: number;
  lat: number;
  lng: number;
  hub?: boolean;
}

interface GlobeProps {
  points: GlobePoint[];
  activeId: string | null;
  paused: boolean;
  onMarkerClick: (id: string) => void;
  onReady?: () => void;
  /** Centre this lat/lng facing the camera on mount (static framed globe). */
  frame?: { lat: number; lng: number };
}

const R = 1;
const EASE_CUBIC = [0.22, 1, 0.36, 1] as const;

function latLngToVec3(lat: number, lng: number, r = R * 1.02): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

/** Evaluate a cubic-bezier easing (x1,y1,x2,y2) at t. */
function bezierEase(t: number, [x1, y1, x2, y2]: readonly [number, number, number, number]): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // Invert x(u)=t via Newton iterations, then return y(u).
  let u = t;
  for (let i = 0; i < 5; i++) {
    const cx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    u -= (cx - t) / dx;
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

export default function Globe({ points, activeId, paused, onMarkerClick, onReady, frame }: GlobeProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ focusCountry: (id: string) => void; setActive: (id: string | null) => void } | null>(null);
  const pausedRef = useRef(paused);
  const activeRef = useRef<string | null>(activeId);
  const clickRef = useRef(onMarkerClick);
  const readyRef = useRef(onReady);
  pausedRef.current = paused;
  activeRef.current = activeId;
  clickRef.current = onMarkerClick;
  readyRef.current = onReady;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Declared first: resize() and texture callbacks below assign it synchronously.
    let dirty = true;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);
    camera.position.set(0, 0, 2.3);

    const group = new THREE.Group();
    scene.add(group);
    // Static framed start: centre the requested lat/lng facing the camera.
    let baseX = 0;
    if (frame) {
      const v = latLngToVec3(frame.lat, frame.lng, 1);
      group.rotation.y = -Math.atan2(v.x, v.z);
      baseX = (frame.lat * Math.PI) / 180;
      group.rotation.x = baseX;
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(2.5, 1.5, 2);
    scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x9db8d6, 0x0b0f14, 0.3));

    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const loadTex = (url: string, srgb = false) =>
      loader.load(url, (t) => {
        t.anisotropy = maxAniso;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        markDirty();
      });

    // Earth. NOTE: the "water" map is a specular mask (white = ocean), so it
    // is wired as specularMap with a Phong material — as a roughnessMap it
    // would invert (glossy land, matte sea) and wash the map out.
    const earthMat = new THREE.MeshPhongMaterial({
      map: loadTex(TEXTURES.day, true),
      bumpMap: loadTex(TEXTURES.bump),
      bumpScale: 0.35,
      specularMap: loadTex(TEXTURES.water),
      specular: new THREE.Color(0x2a3442),
      shininess: 12,
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 96), earthMat);
    group.add(earth);

    // Clouds (rotate ~1.6x via additional spin below)
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.006, 64, 64),
      new THREE.MeshBasicMaterial({
        alphaMap: loadTex(TEXTURES.clouds),
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    );
    group.add(clouds);

    // Atmosphere fresnel rim
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.02, 64, 64),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color(0x5b8cff) } },
        vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i * 0.35; }`,
      }),
    );
    atmo.scale.setScalar(1.16);
    group.add(atmo);

    // Hub arcs (quiet lines, midpoint elevated)
    const hub = points.find((p) => p.hub) ?? points[0];
    const disposables: Array<{ dispose: () => void }> = [earth.geometry, earthMat, clouds.geometry, clouds.material as THREE.Material, atmo.geometry, atmo.material as THREE.Material];
    if (hub) {
      const from = latLngToVec3(hub.lat, hub.lng, R * 1.01);
      points.filter((p) => p.id !== hub.id).forEach((p) => {
        const to = latLngToVec3(p.lat, p.lng, R * 1.01);
        const mid = from.clone().add(to).normalize().multiplyScalar(R * 1.22);
        const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
        const geo = new THREE.TubeGeometry(curve, 64, 0.0038, 6, false);
        const tube = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe3b3, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
        group.add(tube);
        disposables.push(geo, tube.material as THREE.Material);
      });
    }

    // HTML markers
    const layer = document.createElement('div');
    layer.className = 'gp-marker-layer';
    container.appendChild(layer);
    const markerEls = new Map<string, HTMLButtonElement>();
    const markerLocal = new Map<string, THREE.Vector3>();
    points.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gp-marker';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-label', `${p.label} — ${p.count} ${p.count === 1 ? 'project' : 'projects'}`);
      btn.innerHTML = `<span class="gp-marker-halo"></span><span class="gp-marker-dot"></span><span class="gp-marker-chip"><strong>${p.label}</strong><span>${p.count} ${p.count === 1 ? 'project' : 'projects'}</span></span>`;
      btn.addEventListener('click', () => clickRef.current(p.id));
      layer.appendChild(btn);
      markerEls.set(p.id, btn);
      markerLocal.set(p.id, latLngToVec3(p.lat, p.lng, R * 1.02));
    });

    // Drag + inertia (never hijacks vertical scroll: capture after 6px horizontal move)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let startX = 0;
    let startY = 0;
    let captured = false;
    const canvas = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true; captured = false;
      startX = lastX = e.clientX; startY = lastY = e.clientY;
      velY = 0; cancelFocus();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (!captured && Math.abs(e.clientX - startX) > 6 && Math.abs(e.clientX - startX) > Math.abs(e.clientY - startY)) {
        captured = true;
        canvas.setPointerCapture(e.pointerId);
      }
      if (captured) {
        group.rotation.y += dx * 0.005;
        group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + dy * 0.003, baseX - 0.6, baseX + 0.6);
        velY = dx * 0.005;
      }
      lastX = e.clientX; lastY = e.clientY;
    };
    const onUp = () => { dragging = false; captured = false; };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    // Focus tween: rotate group.y so the country faces the camera (+Z)
    let focusRaf = 0;
    let focusAnim: { from: number; to: number; start: number } | null = null;
    function cancelFocus() { focusAnim = null; cancelAnimationFrame(focusRaf); }
    function focusCountry(id: string) {
      const v = markerLocal.get(id);
      if (!v) return;
      const target = -Math.atan2(v.x, v.z);
      const twoPi = Math.PI * 2;
      const current = group.rotation.y;
      let delta = ((target - current) % twoPi + Math.PI * 3) % twoPi - Math.PI;
      const to = current + delta;
      if (reduced) { group.rotation.y = to; markDirty(); return; }
      cancelFocus();
      focusAnim = { from: current, to, start: performance.now() };
      const step = (now: number) => {
        if (!focusAnim) return;
        const t = Math.min((now - focusAnim.start) / 900, 1);
        group.rotation.y = focusAnim.from + (focusAnim.to - focusAnim.from) * bezierEase(t, EASE_CUBIC);
        markDirty();
        if (t < 1) focusRaf = requestAnimationFrame(step);
        else focusAnim = null;
      };
      focusRaf = requestAnimationFrame(step);
    }

    apiRef.current = {
      focusCountry,
      setActive(id) {
        markerEls.forEach((el, pid) => el.classList.toggle('is-active', pid === id));
      },
    };
    if (activeRef.current) apiRef.current.setActive(activeRef.current);

    // Resize (cached dims; no layout reads in the render loop)
    let W = 1, H = 1;
    const resize = () => {
      const r = container.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      // Portrait wrappers widen the fov so the full marker spread stays in frame.
      camera.fov = camera.aspect < 1 ? 62 : 54;
      camera.updateProjectionMatrix();
      markDirty();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Visibility gating
    let visible = true;
    const io = new IntersectionObserver((es) => { visible = Boolean(es[0]?.isIntersecting); }, { threshold: 0.02 });
    io.observe(container);

    // Render loop
    let rafId = 0;
    let readyFired = false;
    const tmp = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    function markDirty() { dirty = true; }
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const autoPaused = pausedRef.current || dragging || Boolean(focusAnim);
      if (!reduced && !autoPaused) {
        group.rotation.y += 0.0009;
        clouds.rotation.y += 0.00054; // ~1.6x total
        if (Math.abs(velY) > 0.00001) { group.rotation.y += velY; velY *= 0.94; }
        markDirty();
      } else if (!dragging && Math.abs(velY) > 0.00001) {
        group.rotation.y += velY; velY *= 0.94; markDirty();
      }
      if (!dirty && !autoPaused) {
        // still need marker projection while rotating
        if (reduced || pausedRef.current || dragging) return;
      }
      group.updateMatrixWorld();
      points.forEach((p) => {
        const el = markerEls.get(p.id);
        const local = markerLocal.get(p.id);
        if (!el || !local) return;
        tmp.copy(local).applyMatrix4(group.matrixWorld);
        nrm.copy(tmp).normalize();
        toCam.copy(camera.position).sub(tmp).normalize();
        const facing = nrm.dot(toCam);
        const proj = tmp.clone().project(camera);
        const x = (proj.x * 0.5 + 0.5) * W;
        const y = (-proj.y * 0.5 + 0.5) * H;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%,-50%)`;
        el.style.opacity = facing < 0.02 ? '0' : facing > 0.25 ? '1' : String((facing - 0.02) / 0.23);
        el.style.pointerEvents = facing < 0.08 ? 'none' : 'auto';
      });
      renderer.render(scene, camera);
      if (!readyFired) { readyFired = true; readyRef.current?.(); }
      dirty = false;
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      cancelFocus();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      disposables.forEach((d) => d.dispose());
      [earthMat.map, earthMat.bumpMap, earthMat.specularMap, (clouds.material as THREE.MeshBasicMaterial).alphaMap].forEach((t) => t?.dispose());
      renderer.dispose();
      canvas.remove();
      layer.remove();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    apiRef.current?.setActive(activeId);
    if (activeId) apiRef.current?.focusCountry(activeId);
  }, [activeId]);

  return <div ref={mountRef} className="gp-globe-mount" aria-hidden="true" role="presentation" data-globe-presence />;
}
