import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function HeroVault3D() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglOk(false);
      return;
    }

    const w = el.clientWidth || 420;
    const h = el.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.2, 6.2);

    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    const dir = new THREE.DirectionalLight(0x99f6e4, 1.5);
    dir.position.set(4, 5, 6);
    scene.add(amb, dir);

    const vaultGroup = new THREE.Group();
    scene.add(vaultGroup);

    const ringSpecs = [
      { r: 1.05, tube: 0.06, color: 0xbe123c, tiltX: 0.45, tiltY: 0.2 },
      { r: 1.55, tube: 0.055, color: 0xd97706, tiltX: -0.35, tiltY: 0.5 },
      { r: 2.08, tube: 0.05, color: 0x14b8a6, tiltX: 0.25, tiltY: -0.4 },
    ];
    const rings: THREE.Mesh[] = [];
    ringSpecs.forEach((sp) => {
      const geo = new THREE.TorusGeometry(sp.r, sp.tube, 20, 72);
      const mat = new THREE.MeshStandardMaterial({ color: sp.color, metalness: 0.55, roughness: 0.25 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(sp.tiltX, sp.tiltY, 0);
      vaultGroup.add(mesh);
      rings.push(mesh);
    });

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0x0d7a5f, metalness: 0.4, roughness: 0.2, wireframe: false }),
    );
    vaultGroup.add(core);

    let rx = 0;
    let ry = 0;
    const onMove = (ev: MouseEvent) => {
      const r = el.getBoundingClientRect();
      ry = ((ev.clientX - r.left) / r.width - 0.5) * 0.7;
      rx = ((ev.clientY - r.top) / r.height - 0.5) * 0.5;
    };
    el.addEventListener('mousemove', onMove);

    const onResize = () => {
      const nw = el.clientWidth || 420;
      const nh = el.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      rings[0].rotation.z = t * 0.55;
      rings[1].rotation.z = -t * 0.35;
      rings[2].rotation.z = t * 0.22;
      core.rotation.y = t * 0.8;
      vaultGroup.rotation.x += (rx - vaultGroup.rotation.x) * 0.07;
      vaultGroup.rotation.y += (ry - vaultGroup.rotation.y) * 0.07;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  if (!webglOk) {
    return (
      <div className="card" style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 200 200" width="180" aria-hidden="true">
          <circle cx="100" cy="100" r="82" fill="none" stroke="var(--teal)" strokeWidth="4" strokeDasharray="8 6" />
          <circle cx="100" cy="100" r="58" fill="none" stroke="var(--amber)" strokeWidth="4" />
          <circle cx="100" cy="100" r="34" fill="none" stroke="var(--crimson)" strokeWidth="4" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Chronometric Expiration Vault 3D Rings"
      style={{
        width: '100%',
        height: 305,
        borderRadius: 14,
        border: '1px solid var(--line)',
        background: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--teal) 14%, var(--panel)), var(--panel))',
        overflow: 'hidden',
      }}
    />
  );
}
