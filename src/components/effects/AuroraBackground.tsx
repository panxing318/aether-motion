import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useMotionControl } from '../ui/MotionProvider';

const DEFAULT_COLORS: [string, string, string] = ['#183d32', '#7653a6', '#d6ff5f'];

const vertexShader = `
  attribute vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / min(uResolution.x, uResolution.y);
    float t = uTime * 0.09;
    vec2 pointer = uPointer * 0.28;
    float warp = fbm(uv * 1.35 + vec2(t, -t * 0.7));
    vec2 p = uv + vec2(warp * 0.42, fbm(uv * 1.8 - t) * 0.32);
    float field = fbm(p * 1.7 + pointer + vec2(t * 0.4, -t * 0.25));
    float ribbon = sin((p.x + field * 0.85) * 3.0 - p.y * 1.4 + t) * 0.5 + 0.5;
    vec3 color = mix(vec3(0.025, 0.032, 0.03), uColorA, smoothstep(0.16, 0.88, field));
    color = mix(color, uColorB, smoothstep(0.42, 0.96, ribbon) * 0.78);
    float halo = exp(-2.4 * length(uv - pointer + vec2(0.35, -0.1)));
    color += uAccent * halo * 0.2;
    color += uAccent * pow(max(0.0, ribbon - 0.82), 5.0) * 0.75;
    float vignette = 1.0 - smoothstep(0.5, 1.65, length(uv * vec2(0.72, 0.9)));
    color *= 0.58 + vignette * 0.58;
    color += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.025;
    gl_FragColor = vec4(color, 1.0);
  }
`;

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? 'Shader compilation failed';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

interface AuroraBackgroundProps {
  className?: string;
  colors?: [string, string, string];
  speed?: number;
  interactive?: boolean;
}

export function AuroraBackground({
  className = '',
  colors = DEFAULT_COLORS,
  speed = 1,
  interactive = true,
}: AuroraBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const { paused } = useMotionControl();

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) {
      host.dataset.webgl = 'unavailable';
      return;
    }

    let frame = 0;
    let disposed = false;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;

    try {
      const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
      const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
      program = gl.createProgram();
      if (!program) throw new Error('Unable to create WebGL program');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL link failed');

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.useProgram(program);
      const position = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      const resolution = gl.getUniformLocation(program, 'uResolution');
      const time = gl.getUniformLocation(program, 'uTime');
      const pointerUniform = gl.getUniformLocation(program, 'uPointer');
      gl.uniform3fv(gl.getUniformLocation(program, 'uColorA'), hexToRgb(colors[0]));
      gl.uniform3fv(gl.getUniformLocation(program, 'uColorB'), hexToRgb(colors[1]));
      gl.uniform3fv(gl.getUniformLocation(program, 'uAccent'), hexToRgb(colors[2]));

      const pointer = { x: 0, y: 0 };
      const resize = () => {
        const bounds = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(bounds.width * dpr));
        const height = Math.max(1, Math.round(bounds.height * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!interactive) return;
        const bounds = host.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
        pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        pointer.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
      };
      const startedAt = performance.now();
      const render = (now: number) => {
        if (disposed) return;
        resize();
        gl.uniform2f(resolution, canvas.width, canvas.height);
        gl.uniform1f(time, ((now - startedAt) / 1000) * speed + 3.0);
        gl.uniform2f(pointerUniform, pointer.x, pointer.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!paused && !reduceMotion) frame = requestAnimationFrame(render);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      frame = requestAnimationFrame(render);
      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        window.removeEventListener('pointermove', onPointerMove);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      };
    } catch (error) {
      host.dataset.webgl = 'error';
      console.warn('AuroraBackground fell back to CSS:', error);
      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      };
    }
  }, [colors, interactive, paused, reduceMotion, speed]);

  return (
    <div ref={hostRef} className={`aurora-background ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
