import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

interface ScenicBackdropProps {
  arenaMode?: boolean;
  dark?: boolean;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArenaGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#cbb694';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle stone tile texture & runic grid
    ctx.strokeStyle = 'rgba(75, 46, 131, 0.22)';
    ctx.lineWidth = 4;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Center glowing runic duel ring
    ctx.strokeStyle = 'rgba(62, 201, 232, 0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 256, 185, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 166, 48, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 128, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildFloatingIsland(
  scale: number,
  withShrine: boolean
): { group: THREE.Group; crystal?: THREE.Mesh } {
  const group = new THREE.Group();

  // Tapered rocky underbelly
  const rockGeo = new THREE.ConeGeometry(2.2 * scale, 2.8 * scale, 7);
  rockGeo.rotateX(Math.PI);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x9c6b45,
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true,
  });
  const rock = new THREE.Mesh(rockGeo, rockMat);
  rock.position.y = -1.35 * scale;
  group.add(rock);

  // Lush grass cap
  const grassGeo = new THREE.CylinderGeometry(2.35 * scale, 2.2 * scale, 0.52 * scale, 8);
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x6fd98f,
    roughness: 0.72,
    metalness: 0.04,
    flatShading: true,
  });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.position.y = 0.22 * scale;
  group.add(grass);

  // Decorative prop on island
  let crystal: THREE.Mesh | undefined;
  if (withShrine) {
    const crysGeo = new THREE.OctahedronGeometry(0.65 * scale, 0);
    const crysMat = new THREE.MeshStandardMaterial({
      color: 0x3ec9e8,
      emissive: 0x2277aa,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.35,
    });
    crystal = new THREE.Mesh(crysGeo, crysMat);
    crystal.position.set(0, 1.35 * scale, 0);
    group.add(crystal);

    const pedGeo = new THREE.CylinderGeometry(0.55 * scale, 0.72 * scale, 0.45 * scale, 6);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0xe6dac4,
      roughness: 0.7,
      flatShading: true,
    });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.set(0, 0.65 * scale, 0);
    group.add(ped);
  } else {
    // Stylized 3D tree
    const trunkGeo = new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 0.9 * scale, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.set(0.35 * scale, 0.85 * scale, 0.1 * scale);
    group.add(trunk);

    const crownGeo = new THREE.DodecahedronGeometry(0.75 * scale, 0);
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0x45b874,
      roughness: 0.75,
      flatShading: true,
    });
    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.position.set(0.35 * scale, 1.55 * scale, 0.1 * scale);
    group.add(crown);
  }

  return { group, crystal };
}

export const ScenicBackdrop: React.FC<ScenicBackdropProps> = ({
  arenaMode = false,
  dark = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const arenaModeRef = useRef(arenaMode);
  const darkRef = useRef(dark);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    arenaModeRef.current = arenaMode;
  }, [arenaMode]);

  useEffect(() => {
    darkRef.current = dark;
  }, [dark]);

  const stars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${((i * 37 + 13) % 97).toFixed(1)}%`,
        top: `${((i * 19 + 5) % 42).toFixed(1)}%`,
        delay: `-${((i * 0.7) % 4).toFixed(1)}s`,
        small: i % 2 === 1,
      })),
    []
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setWebglReady(false);
      return;
    }

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(darkRef.current ? 0x26154f : 0x9be6f2, 0.018);

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      160
    );
    camera.position.set(0, 3.6, 17);

    // Three-point + Hemisphere studio lighting
    const hemi = new THREE.HemisphereLight(0xd9f7ff, 0x5c4b7a, 1.05);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
    sunLight.position.set(12, 18, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7be0a4, 0.65);
    rimLight.position.set(-14, 7, -12);
    scene.add(rimLight);

    // Floating 3D sky islands at layered Z-depths
    const islandConfigs = [
      { pos: [-11.5, 4.2, -10], scale: 1.15, shrine: true, phase: 0 },
      { pos: [11.8, 3.4, -12], scale: 1.25, shrine: false, phase: 1.7 },
      { pos: [-16, -0.5, -20], scale: 1.6, shrine: false, phase: 3.1 },
      { pos: [16.5, 0.4, -22], scale: 1.5, shrine: true, phase: 4.5 },
      { pos: [0.5, 6.8, -26], scale: 1.4, shrine: true, phase: 2.3 },
    ];

    const islands: {
      group: THREE.Group;
      crystal?: THREE.Mesh;
      baseY: number;
      phase: number;
    }[] = islandConfigs.map((cfg) => {
      const built = buildFloatingIsland(cfg.scale, cfg.shrine);
      built.group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      scene.add(built.group);
      return {
        group: built.group,
        crystal: built.crystal,
        baseY: cfg.pos[1],
        phase: cfg.phase,
      };
    });

    // 3D Sculpted Arena Battle Deck & Floating Runic Ring (shown in arenaMode)
    const arenaGroup = new THREE.Group();
    const gridTex = createArenaGridTexture();
    const deckGeo = new THREE.CylinderGeometry(11.8, 13.2, 1.1, 32);
    const deckMat = new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.78,
      metalness: 0.08,
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.position.y = -3.8;
    arenaGroup.add(deckMesh);

    const ringGeo = new THREE.TorusGeometry(12.0, 0.16, 12, 64);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffa630,
      emissive: 0xff7bb5,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.5,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = -3.22;
    arenaGroup.add(ringMesh);

    // 4 Corner Runic Pillars around the 3D Arena
    const pillarGeo = new THREE.BoxGeometry(0.85, 3.2, 0.85);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0xb7a68a,
      roughness: 0.82,
      flatShading: true,
    });
    const runeOrbGeo = new THREE.OctahedronGeometry(0.42, 0);
    const runeOrbMat = new THREE.MeshStandardMaterial({
      color: 0x3ec9e8,
      emissive: 0x3ec9e8,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    });
    const runeOrbs: THREE.Mesh[] = [];
    [
      [-9.5, -5.5],
      [9.5, -5.5],
      [-10.8, 2.2],
      [10.8, 2.2],
    ].forEach(([px, pz]) => {
      const pMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pMesh.position.set(px, -2.1, pz);
      arenaGroup.add(pMesh);

      const orb = new THREE.Mesh(runeOrbGeo, runeOrbMat);
      orb.position.set(px, 0.1, pz);
      arenaGroup.add(orb);
      runeOrbs.push(orb);
    });

    arenaGroup.position.set(0, arenaModeRef.current ? 0 : -9, -1.5);
    scene.add(arenaGroup);

    // 4D Volumetric Floating Energy Particles / Fireflies
    const particleCount = 240;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xfff6e5),
      new THREE.Color(0xffd43b),
      new THREE.Color(0x3ec9e8),
      new THREE.Color(0xff9ec8),
    ];
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 38;
      pPositions[i * 3 + 1] = Math.random() * 18 - 4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 32 - 4;
      const col = palette[i % palette.length];
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleTex = createSoftParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.42,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer & DeviceOrientation Parallax Targets
    let targetCamX = 0;
    let targetCamY = 3.6;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetCamX = nx * 1.85;
      targetCamY = 3.6 - ny * 0.95;
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
      const ny = THREE.MathUtils.clamp((e.beta - 35) / 35, -1, 1);
      targetCamX = nx * 1.9;
      targetCamY = 3.6 - ny * 1.0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;
    let paused = false;

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      paused = true;
      cancelAnimationFrame(rafId);
    };
    const onContextRestored = () => {
      paused = false;
      clock.start();
      rafId = requestAnimationFrame(animate);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const clock = new THREE.Clock();
    const dayFogColor = new THREE.Color(0x9be6f2);
    const nightFogColor = new THREE.Color(0x281652);

    const animate = () => {
      if (paused) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // Smooth Day / Night lighting & fog interpolation
      const isDark = darkRef.current;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(isDark ? nightFogColor : dayFogColor, dt * 3);
      }
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, isDark ? 0.72 : 1.08, dt * 3);
      sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, isDark ? 0.85 : 1.55, dt * 3);

      // Smooth camera parallax + arena pitch
      const goalY = arenaModeRef.current ? targetCamY + 1.2 : targetCamY;
      const goalZ = arenaModeRef.current ? 14.8 : 17.2;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 3.8);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, goalY, dt * 3.8);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, goalZ, dt * 3.2);
      camera.lookAt(0, arenaModeRef.current ? -0.8 : 1.2, -4);

      // Floating islands gentle motion
      islands.forEach((isl, idx) => {
        isl.group.position.y = isl.baseY + Math.sin(t * 0.9 + isl.phase) * 0.42;
        isl.group.rotation.y = Math.sin(t * 0.25 + idx) * 0.14;
        if (isl.crystal) {
          isl.crystal.rotation.y += dt * 1.1;
          isl.crystal.position.y =
            (islandConfigs[idx].scale * 1.35) + Math.sin(t * 2.2 + isl.phase) * 0.12;
        }
      });

      // Slide 3D Arena Deck in/out smoothly when entering/leaving battle
      const targetDeckY = arenaModeRef.current ? 0 : -11;
      arenaGroup.position.y = THREE.MathUtils.lerp(arenaGroup.position.y, targetDeckY, dt * 4.5);
      ringMesh.rotation.z = t * 0.18;
      runeOrbs.forEach((orb, idx) => {
        orb.rotation.y += dt * 1.6;
        orb.position.y = 0.15 + Math.sin(t * 2.4 + idx * 1.2) * 0.2;
      });

      // 4D floating particles drift
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = posAttr.getY(i) + dt * (0.38 + (i % 4) * 0.12);
        const px = posAttr.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.22;
        if (py > 14) py = -4;
        posAttr.setXY(i, px, py);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = Math.sin(t * 0.08) * 0.12;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      gridTex.dispose();
      particleTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{
        background:
          'linear-gradient(var(--bibo-sky-top), var(--bibo-sky-mid) 48%, var(--bibo-sky-bot))',
      }}
    >
      {/* Sun & Moon */}
      <div
        className="absolute right-[10%] top-[6%] w-28 h-28 rounded-full transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(#fff9d6 25%, #ffd45a 55%, rgba(255,212,90,0) 72%)',
          opacity: 'calc(1 - var(--bibo-star))',
          animation: 'bibo-glow 5s ease-in-out infinite',
        }}
      />
      <div
        className="absolute right-[10%] top-[6%] w-16 h-16 rounded-full transition-opacity duration-500"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #fffbe8, #e8dcb8)',
          boxShadow: '0 0 36px #fff6c0',
          opacity: 'var(--bibo-star)',
        }}
      />

      {/* Twinkling Starfield */}
      <div className="absolute inset-0">
        {stars.map((s) => (
          <i
            key={s.id}
            className="absolute rounded-full bg-white block"
            style={{
              left: s.left,
              top: s.top,
              width: s.small ? '4px' : '6px',
              height: s.small ? '4px' : '6px',
              opacity: 'calc(0.22 + var(--bibo-star) * 0.6)',
              animation: `bibo-twinkle ${s.small ? '4.2s' : '3s'} ease-in-out infinite`,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      {/* Real-Time Three.js 3D Spatial Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Graceful fallback hills only if reduced motion / WebGL unavailable */}
      {!webglReady && (
        <svg
          className="absolute left-0 bottom-0 w-full h-36"
          viewBox="0 0 800 220"
          preserveAspectRatio="none"
        >
          <path d="M0 110 Q150 30 300 100 T600 80 T800 95 V220 H0Z" fill="#8fd9a0" />
          <path d="M0 150 Q200 80 400 140 T800 130 V220 H0Z" fill="#6cc48a" />
        </svg>
      )}
    </div>
  );
};
