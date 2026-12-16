import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createParticlePositions } from '../../lib/particles';
import type { ParticleShape } from '../../lib/particles';
import { useMotionControl } from '../ui/MotionProvider';

const vertexShader = `
  attribute vec3 aTarget;
  attribute float aScale;
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  varying float vTone;
  varying float vAlpha;

  void main() {
    vec3 pos = mix(position, aTarget, smoothstep(0.0, 1.0, uMorph));
    float angle = uTime * 0.12 + uPointer.x * 0.42;
    mat2 rotation = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    pos.xz = rotation * pos.xz;
    pos.y += sin(pos.x * 2.5 + uTime * 0.8) * 0.025;
    pos.x += uPointer.x * 0.08 * pos.z;
    pos.y += uPointer.y * 0.08 * pos.z;
    vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aScale * uPixelRatio * (15.0 / max(1.0, -viewPosition.z));
    vTone = clamp(pos.y * 0.28 + 0.5, 0.0, 1.0);
    vAlpha = 0.55 + aScale * 0.2;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  varying float vTone;
  varying float vAlpha;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5));
    float alpha = 1.0 - smoothstep(0.12, 0.5, distanceToCenter);
    if (alpha < 0.01) discard;
    vec3 color = mix(uSecondaryColor, uColor, vTone);
    gl_FragColor = vec4(color, alpha * vAlpha);
  }
`;

interface ParticleFieldProps {
  className?: string;
  count?: number;
  shape?: ParticleShape;
  color?: string;
  secondaryColor?: string;
  speed?: number;
}

export function ParticleField({
  className = '',
  count = 6500,
  shape = 'orb',
  color = '#d6ff5f',
  secondaryColor = '#8c72e8',
  speed = 1,
}: ParticleFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const shapeRef = useRef(shape);
  const settingsRef = useRef({ speed, paused: false, reduceMotion: false });
  const reduceMotion = useReducedMotion();
  const { paused } = useMotionControl();
  settingsRef.current = { speed, paused, reduceMotion: Boolean(reduceMotion) };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const safeCount = Math.min(16000, Math.max(500, Math.floor(count)));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.z = 5.2;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const initial = createParticlePositions(safeCount, shapeRef.current);
    const scales = new Float32Array(safeCount);
    for (let i = 0; i < safeCount; i += 1) scales[i] = 0.65 + ((i * 37) % 100) / 85;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(initial.slice(), 3));
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(initial.slice(), 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 1 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uPointer: { value: new THREE.Vector2() },
        uColor: { value: new THREE.Color(color) },
        uSecondaryColor: { value: new THREE.Color(secondaryColor) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);
    geometryRef.current = geometry;
    materialRef.current = material;

    const pointer = new THREE.Vector2();
    let frame = 0;
    let visible = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(Math.max(1, width), Math.max(1, height), false);
      camera.aspect = Math.max(1, width) / Math.max(1, height);
      camera.updateProjectionMatrix();
    };
    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect();
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
      );
    };
    const draw = (now: number) => {
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!settingsRef.current.paused && !settingsRef.current.reduceMotion) {
        elapsed += delta * settingsRef.current.speed;
        material.uniforms.uTime.value = elapsed;
        material.uniforms.uMorph.value = Math.min(1, material.uniforms.uMorph.value + delta * 1.7);
      } else {
        material.uniforms.uMorph.value = 1;
      }
      material.uniforms.uPointer.value.lerp(pointer, 0.06);
      renderer.render(scene, camera);
    };
    const animate = (now: number) => {
      draw(now);
      if (visible && !settingsRef.current.paused && !settingsRef.current.reduceMotion) {
        frame = requestAnimationFrame(animate);
      }
    };
    renderOnceRef.current = () => {
      cancelAnimationFrame(frame);
      lastTime = performance.now();
      draw(lastTime);
      if (visible && !settingsRef.current.paused && !settingsRef.current.reduceMotion) {
        frame = requestAnimationFrame(animate);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      renderOnceRef.current?.();
    });
    resizeObserver.observe(host);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(animate);
      }
    });
    intersectionObserver.observe(host);
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    resize();
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      geometryRef.current = null;
      materialRef.current = null;
      renderOnceRef.current = null;
    };
  }, [color, count, secondaryColor]);

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    if (!geometry || !material || shapeRef.current === shape) return;
    const previousTarget = geometry.getAttribute('aTarget') as THREE.BufferAttribute;
    (geometry.getAttribute('position') as THREE.BufferAttribute).array.set(previousTarget.array);
    geometry.getAttribute('position').needsUpdate = true;
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(createParticlePositions(previousTarget.count, shape), 3));
    material.uniforms.uMorph.value = 0;
    shapeRef.current = shape;
    renderOnceRef.current?.();
  }, [shape]);

  useEffect(() => {
    renderOnceRef.current?.();
  }, [paused, reduceMotion]);

  return <div ref={hostRef} className={`particle-field ${className}`} role="img" aria-label={`Interactive 3D ${shape} particle field`} />;
}
