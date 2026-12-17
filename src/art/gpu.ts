import { forms, surfaceBody, material } from '../works/forms';
import { light } from '../works/light';
import { atmosphere } from './atmosphere';
import { vertex, fragment } from './surface';
import { plane, sky } from './atmosphere';
import type { Project } from '../studio/project';
import { fxPalettes } from './palettes';

export const gpuScenes = [
  'prism-fold',
  'golden-hour',
  'eclipse',
  'silk-ridge',
  ...forms.map((s) => s[0]),
  ...light.map((s) => s[0]),
];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function createEngine() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) return null;
  const gl = context;
  function pipeline(v: string, f: string, columns: number, rows: number, blades = false, bands = 1) {
    const program = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) ?? 'Link failed');
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const span = (columns + 1) / bands;
    const coords = [],
      faces = [];
    for (let y = 0; y <= rows; y++)
      for (let x = 0; x <= columns; x++) {
        coords.push(
          blades
            ? Math.floor(x / 11) + 0.001 + (0.998 * (x % 11)) / 10
            : bands > 1
              ? (Math.floor(x / span) + 0.0001 + (0.9998 * (x % span)) / (span - 1)) / bands
              : x / columns,
          y / rows,
        );
        if (x < columns && y < rows && (!blades || x % 11 !== 10) && (bands === 1 || x % span !== span - 1)) {
          const a = y * (columns + 1) + x,
            b = a + columns + 1;
          faces.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    const buffer = gl.createBuffer(),
      indices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(faces), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'uv');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const loc = (k: string) => gl.getUniformLocation(program, k);
    const u = {
      phase: loc('phase'),
      resolution: loc('resolution'),
      power: loc('power'),
      detail: loc('detail'),
      mode: loc('mode'),
      tint: loc('tint'),
      accent: loc('accent'),
      mouse: loc('mouse'),
    };
    return {
      draw(p: Project, t: number, mode: number, x: number, y: number) {
        const pal = fxPalettes[p.palette];
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.uniform2f(u.resolution, canvas.width, canvas.height);
        gl.uniform2f(u.mouse, x, y);
        gl.uniform1f(u.phase, t);
        gl.uniform1f(u.power, p.intensity);
        gl.uniform1f(u.detail, p.density);
        gl.uniform1i(u.mode, mode);
        gl.uniform3fv(u.tint, rgb(pal.primary));
        gl.uniform3fv(u.accent, rgb(pal.secondary));
        gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_INT, 0);
      },
      dispose() {
        gl.deleteBuffer(buffer);
        gl.deleteBuffer(indices);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      },
    };
  }
  const background = pipeline(plane, sky, 1, 1);
  const surface = pipeline(vertex, fragment, 640, 100);
  const blades = pipeline(vertex, fragment, 703, 32, true);
  let selected: ReturnType<typeof pipeline> | undefined;
  let key = '';
  gl.enable(gl.DEPTH_TEST);
  canvas.addEventListener('webglcontextlost', () => {
    if (engine?.canvas === canvas) engine = undefined;
  });

  return {
    canvas,
    draw(c: CanvasRenderingContext2D, p: Project, t: number, x: number, y: number) {
      const mode = gpuScenes.indexOf(p.id) + 1;
      const { width, height } = c.canvas;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      if (mode > 4) {
        const shader = light.find((s) => s[0] === p.id);
        if (key !== p.id) {
          selected?.dispose();
          selected = undefined;
          key = '';
          if (shader) selected = pipeline(plane, atmosphere(shader[4]), 1, 1);
          else {
            const { vertex, bands } = surfaceBody(p.id);
            selected = pipeline(vertex, material, bands === 1 ? 384 : bands * 48 - 1, 112, false, bands);
          }
          key = p.id;
        }
        if (!shader) background.draw(p, t, 0, x, y);
        selected!.draw(p, t, mode, x, y);
      } else background.draw(p, t, mode, x, y);
      if (mode <= 2) (mode === 1 ? surface : blades).draw(p, t, mode, x, y);
      c.drawImage(canvas, 0, 0);
    },
    dispose() {
      selected?.dispose();
      background.dispose();
      surface.dispose();
      blades.dispose();
      canvas.width = canvas.height = 1;
    },
  };
}
let engine: ReturnType<typeof createEngine> | undefined;
let idle: number;
let capable: boolean | undefined;
export function supportsScene(id: string) {
  if (!gpuScenes.includes(id)) return true;
  if (capable === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2');
    capable = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return capable;
}
export function drawGPU(c: CanvasRenderingContext2D, p: Project, t: number, x: number, y: number) {
  if (engine === undefined) engine = createEngine();
  if (!engine) throw Error('WebGL 2 is unavailable');
  window.clearTimeout(idle);
  idle = window.setTimeout(() => {
    engine?.dispose();
    engine = undefined;
  }, 15000);
  engine.draw(c, p, t, x, y);
}
