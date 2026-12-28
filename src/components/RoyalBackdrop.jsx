import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { getGyroState } from '../hooks/useGyroscope';

// Unified deep imperial maroon velvet palettes — 100% high contrast at every scroll pixel
const PALETTES = {
  intro: { a: '#22050A', b: '#4A0E18', g: '#D9861F', gx: 0.5, gy: 0.35 },
  family: { a: '#26060C', b: '#52101D', g: '#DF9226', gx: 0.5, gy: 0.28 },
  ceremonies: { a: '#1B0308', b: '#4A0E1A', g: '#EA9821', gx: 0.5, gy: 0.48 },
  venue: { a: '#23060C', b: '#4D121F', g: '#D69B38', gx: 0.5, gy: 0.55 },
  footer: { a: '#160306', b: '#360811', g: '#C9892E', gx: 0.5, gy: 0.72 },
};

export default function RoyalBackdrop({ activeSection, showPetals }) {
  const canvasRef = useRef(null);
  const uniformsRef = useRef(null);
  const petalGroupRef = useRef(null);
  const showPetalsRef = useRef(showPetals);

  useEffect(() => {
    showPetalsRef.current = showPetals;
    if (petalGroupRef.current) {
      gsap.to(petalGroupRef.current.children.map((m) => m.material), {
        opacity: showPetals ? 0.62 : 0,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, [showPetals]);

  useEffect(() => {
    const uniforms = uniformsRef.current;
    if (!uniforms) return;
    const pal = PALETTES[activeSection] || PALETTES.family;
    const cA = new THREE.Color(pal.a);
    const cB = new THREE.Color(pal.b);
    const cG = new THREE.Color(pal.g);
    gsap.to(uniforms.uColorA.value, { r: cA.r, g: cA.g, b: cA.b, duration: 1.2, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(uniforms.uColorB.value, { r: cB.r, g: cB.g, b: cB.b, duration: 1.2, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(uniforms.uGlow.value, { r: cG.r, g: cG.g, b: cG.b, duration: 1.2, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(uniforms.uGlowPos.value, { x: pal.gx, y: pal.gy, duration: 1.4, ease: 'power2.inOut', overwrite: 'auto' });
  }, [activeSection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const onContextLost = (e) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const isMobile = window.innerWidth < 768;
    // Cap DPR slightly lower on mobile so mid-range GPUs stay locked at 60fps on the GLSL fbm shader
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 16;

    // 1. Custom GLSL flowing royal velvet silk shader
    const uniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(PALETTES.family.a) },
      uColorB: { value: new THREE.Color(PALETTES.family.b) },
      uGlow: { value: new THREE.Color(PALETTES.family.g) },
      uGlowPos: { value: new THREE.Vector2(PALETTES.family.gx, PALETTES.family.gy) },
    };
    uniformsRef.current = uniforms;

    const bgGeo = new THREE.PlaneGeometry(82, 62);
    const bgMat = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uGlow;
        uniform vec2 uGlowPos;
        varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p){
          float v = 0.0, amp = 0.5;
          for (int i = 0; i < 4; i++) {
            v += amp * noise(p);
            p *= 2.02;
            amp *= 0.5;
          }
          return v;
        }
        void main() {
          vec2 uv = vUv;
          vec2 warp = vec2(
            fbm(uv * 2.1 + vec2(uTime * 0.08, 0.0)),
            fbm(uv * 2.1 + vec2(1.9, -uTime * 0.06))
          );
          float silk = fbm(uv * 2.8 + warp * 1.25 + vec2(0.0, uTime * 0.045));
          vec3 col = mix(uColorA, uColorB, smoothstep(0.14, 0.86, silk));
          float d = length((uv - uGlowPos) * vec2(1.0, 1.35));
          float halo = smoothstep(0.88, 0.0, d);
          col = mix(col, uGlow, halo * 0.24 + pow(silk, 3.2) * 0.12);
          float grain = (hash(uv * 340.0 + uTime * 0.08) - 0.5) * 0.018;
          gl_FragColor = vec4(col + grain, 1.0);
        }
      `,
    });
    const bgPlane = new THREE.Mesh(bgGeo, bgMat);
    bgPlane.position.z = -18;
    scene.add(bgPlane);

    // 2. Subtle rotating antique-gold orbital filigree rings
    const ringGroup = new THREE.Group();
    ringGroup.position.z = -6;
    const r1Geo = new THREE.TorusGeometry(6.8, 0.022, 8, 128);
    const r1Mat = new THREE.MeshBasicMaterial({ color: 0xc9a34e, transparent: true, opacity: 0.2 });
    const r2Geo = new THREE.TorusGeometry(8.5, 0.016, 8, 144);
    const r2Mat = new THREE.MeshBasicMaterial({ color: 0xf0d896, transparent: true, opacity: 0.12 });
    const ring1 = new THREE.Mesh(r1Geo, r1Mat);
    const ring2 = new THREE.Mesh(r2Geo, r2Mat);
    ring1.rotation.x = 0.52;
    ring2.rotation.y = 0.44;
    ringGroup.add(ring1, ring2);
    scene.add(ringGroup);

    // 3. Soft golden bokeh embers drifting upward
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dctx = dotCanvas.getContext('2d');
    if (dctx) {
      const grad = dctx.createRadialGradient(16, 16, 1, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255, 236, 178, 1)');
      grad.addColorStop(0.45, 'rgba(232, 169, 55, 0.55)');
      grad.addColorStop(1, 'rgba(232, 169, 55, 0)');
      dctx.fillStyle = grad;
      dctx.fillRect(0, 0, 32, 32);
    }
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const dustCount = isMobile ? 75 : 140;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = (Math.random() - 0.5) * 34;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
      dustSpeeds[i] = 0.005 + Math.random() * 0.012;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: dotTex,
      size: isMobile ? 0.34 : 0.44,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // 4. Outer-margin 3D petals (stay strictly away from center text)
    const petalGroup = new THREE.Group();
    petalGroupRef.current = petalGroup;
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.28, 0.18, 0.14, 0.52);
    petalShape.quadraticCurveTo(0, 0.66, -0.14, 0.52);
    petalShape.quadraticCurveTo(-0.28, 0.18, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 6);
    const posAttr = petalGeo.attributes.position;
    for (let v = 0; v < posAttr.count; v += 1) {
      const px = posAttr.getX(v);
      const py = posAttr.getY(v);
      posAttr.setZ(v, Math.sin(py * Math.PI * 1.4) * 0.08 + px * px * 0.55);
    }
    petalGeo.computeVertexNormals();

    const paletteHex = [0xf4b94d, 0xe8961f, 0xc9a34e, 0xb83e50, 0xe9a0ac];
    const petalMats = paletteHex.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: hex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: showPetalsRef.current ? 0.62 : 0,
        })
    );

    const petalCount = isMobile ? 16 : 32;
    const petals = [];
    for (let j = 0; j < petalCount; j += 1) {
      const mesh = new THREE.Mesh(petalGeo, petalMats[j % petalMats.length]);
      const s = 0.58 + Math.random() * 0.72;
      mesh.scale.set(s, s, s);
      const side = j % 2 === 0 ? -1 : 1;
      const spread = isMobile ? 3.8 + Math.random() * 4.2 : 7.8 + Math.random() * 8.5;
      mesh.position.set(side * spread, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 8);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      mesh.userData = {
        side,
        vy: 0.014 + Math.random() * 0.02,
        sway: 0.4 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        rx: (Math.random() - 0.5) * 0.025,
        ry: (Math.random() - 0.5) * 0.028,
        rz: (Math.random() - 0.5) * 0.016,
      };
      petalGroup.add(mesh);
      petals.push(mesh);
    }
    scene.add(petalGroup);

    let targetX = 0;
    let targetY = 0;
    let scrollRot = 0;
    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 0.9;
    };
    const onScroll = () => {
      scrollRot = window.scrollY * 0.001;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    if (prefersReduced) {
      renderer.render(scene, camera);
    }

    let rafId = 0;
    let t = 0;
    let lastNow = performance.now();
    let hidden = document.hidden;

    const animate = (now) => {
      if (hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      // Delta-time normalization keeps motion speed identical across 60Hz & 120Hz phones
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const frameScale = dt * 60;
      t += 0.78 * dt;
      uniforms.uTime.value = t;

      const gyro = getGyroState();
      const desiredX = gyro.active ? gyro.x * 1.9 : targetX;
      const desiredY = gyro.active ? -gyro.y * 1.25 : targetY;
      const camEase = 1 - Math.pow(1 - 0.045, frameScale);
      const ringEase = 1 - Math.pow(1 - 0.04, frameScale);
      camera.position.x += (desiredX - camera.position.x) * camEase;
      camera.position.y += (desiredY - camera.position.y) * camEase;

      ringGroup.rotation.z = t * 0.07 + scrollRot;
      ringGroup.rotation.x += ((gyro.active ? gyro.y * 0.28 : 0) - ringGroup.rotation.x) * ringEase;
      ringGroup.rotation.y += ((gyro.active ? gyro.x * 0.34 : 0) - ringGroup.rotation.y) * ringEase;
      ring1.rotation.y = Math.sin(t * 0.22) * 0.32;
      ring2.rotation.x = Math.cos(t * 0.18) * 0.32;

      const dp = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i += 1) {
        dp[i * 3 + 1] += dustSpeeds[i] * frameScale;
        dp[i * 3] += Math.sin(t + i) * 0.0024 * frameScale;
        if (dp[i * 3 + 1] > 12) dp[i * 3 + 1] = -12;
      }
      dustGeo.attributes.position.needsUpdate = true;

      for (let j = 0; j < petals.length; j += 1) {
        const p = petals[j];
        const d = p.userData;
        p.position.y -= d.vy * frameScale;
        p.position.x += Math.sin(t * d.sway + d.phase) * 0.012 * frameScale;
        p.rotation.x += d.rx * frameScale;
        p.rotation.y += d.ry * frameScale;
        p.rotation.z += d.rz * frameScale;
        if (p.position.y < -12) {
          p.position.y = 12;
          p.position.x = d.side * (isMobile ? 3.8 + Math.random() * 4.2 : 7.8 + Math.random() * 8.5);
        }
      }

      renderer.render(scene, camera);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !prefersReduced && !rafId) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (!prefersReduced) rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      gsap.killTweensOf([
        uniforms.uColorA.value,
        uniforms.uColorB.value,
        uniforms.uGlow.value,
        uniforms.uGlowPos.value,
        ...petalMats,
      ]);
      uniformsRef.current = null;
      petalGroupRef.current = null;
      bgGeo.dispose();
      bgMat.dispose();
      r1Geo.dispose();
      r1Mat.dispose();
      r2Geo.dispose();
      r2Mat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dotTex.dispose();
      petalGeo.dispose();
      petalMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
