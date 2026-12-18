import { supportsScene } from './art/gpu';
import { drawFrame } from './studio/draw';
import { decodeProject, formats, projectFor, scenes, type Project } from './studio/project';

const defaultScene = 'medusa';
const attributes = Object.keys(projectFor(defaultScene)).filter((key) => key !== 'id');

class AetherMotion extends HTMLElement {
  static observedAttributes = ['scene', 'paused', 'controls', ...attributes];

  #stage = document.createElement('div');
  #canvas = document.createElement('canvas');
  #ctx = this.#canvas.getContext('2d', { alpha: false });
  #toggle = document.createElement('button');
  #status = document.createElement('span');
  #motion = matchMedia('(prefers-reduced-motion: reduce)');
  #resize = new ResizeObserver(() => this.#sync());
  #intersection = new IntersectionObserver((entries) => {
    this.#visible = entries[entries.length - 1].isIntersecting;
    this.#sync();
  });
  #project: Project | null = null;
  #visible = false;
  #override = false;
  #elapsed = 0;
  #previous = 0;
  #frame = 0;
  #pointer = { x: 0, y: 0 };

  constructor() {
    super();
    const style = document.createElement('style');
    style.textContent = `
      :host{display:block}
      :host([hidden]),[hidden]{display:none}
      div{position:relative;overflow:hidden;background:#08090b;color:white;font:14px/1.4 system-ui}
      canvas,span{position:absolute;inset:0;width:100%;height:100%}
      span{display:grid;place-items:center;text-align:center}
      button{position:absolute;right:12px;bottom:12px;min-height:40px;background:#08090be6;color:white;
        border:1px solid #fff6;border-radius:24px;padding:8px 16px;font:inherit;cursor:pointer}
      button:focus-visible{outline:3px solid white;outline-offset:3px}
    `;
    this.#canvas.setAttribute('role', 'img');
    this.#status.setAttribute('role', 'status');
    this.#toggle.type = 'button';
    this.#toggle.setAttribute('part', 'controls');
    this.#toggle.onclick = () => (this.paused ? this.play() : this.pause());
    this.#canvas.onpointermove = (event) => {
      if (this.paused || this.#motion.matches) return;
      const { left, top, width, height } = this.#canvas.getBoundingClientRect();
      this.#pointer = {
        x: (2 * (event.clientX - left)) / width - 1,
        y: 1 - (2 * (event.clientY - top)) / height,
      };
    };
    this.#canvas.onpointerleave = () => (this.#pointer = { x: 0, y: 0 });
    this.#stage.append(this.#canvas, this.#status, this.#toggle);
    this.attachShadow({ mode: 'open' }).append(style, this.#stage);
  }

  connectedCallback() {
    this.#configure();
    this.#intersection.observe(this.#stage);
    this.#resize.observe(this.#stage);
    document.addEventListener('visibilitychange', this.#sync);
    this.#motion.addEventListener('change', this.#onMotionChange);
  }

  disconnectedCallback() {
    this.#visible = false;
    cancelAnimationFrame(this.#frame);
    this.#intersection.disconnect();
    this.#resize.disconnect();
    document.removeEventListener('visibilitychange', this.#sync);
    this.#motion.removeEventListener('change', this.#onMotionChange);
  }

  attributeChangedCallback(key: string) {
    if (!this.isConnected) return;
    if (key === 'paused' || key === 'controls') this.#sync();
    else this.#configure();
  }

  get currentTime() {
    return this.#elapsed;
  }

  get paused() {
    return this.hasAttribute('paused') || (this.#motion.matches && !this.#override);
  }

  play() {
    this.#override = true;
    if (this.hasAttribute('paused')) this.removeAttribute('paused');
    else this.#sync();
  }

  pause() {
    this.setAttribute('paused', '');
  }

  #onMotionChange = () => {
    this.#override = false;
    this.#pointer = { x: 0, y: 0 };
    this.#sync();
  };

  #configure() {
    const params = new URLSearchParams({ id: this.getAttribute('scene') ?? defaultScene });
    for (const key of attributes) {
      const value = this.getAttribute(key);
      if (value !== null) params.set(key, value);
    }
    const p = decodeProject('#studio?' + params);
    if (p?.id !== this.#project?.id) this.#elapsed = 0;
    this.#project = p;
    this.#stage.style.aspectRatio = formats[p?.format ?? 0].replace(':', '/');
    if (!p) return this.#fail('Unknown Aether Motion scene or invalid settings.');
    if (!this.#ctx) return this.#fail('This animation requires Canvas 2D.');
    if (!supportsScene(p.id)) return this.#fail('This scene requires WebGL 2.');
    const name = scenes.find((s) => s.id === p.id)?.name;
    this.#canvas.setAttribute('aria-label', [name, p.word, p.text].filter(Boolean).join(' · '));
    this.#elapsed = Math.min(this.#elapsed, p.duration);
    this.#canvas.hidden = false;
    this.#status.hidden = true;
    this.#sync();
  }

  #fail(message: string) {
    this.#project = null;
    this.#status.textContent = message;
    this.#status.hidden = false;
    this.#canvas.hidden = true;
    this.#sync();
  }

  #sync = () => {
    cancelAnimationFrame(this.#frame);
    this.#previous = 0;
    this.#toggle.hidden = !this.#project || !this.hasAttribute('controls');
    this.#toggle.textContent = this.paused ? 'Play' : 'Pause';
    if (!this.#project || !this.isConnected || !this.#visible || document.hidden) return;
    const { clientWidth: w, clientHeight: h } = this.#stage;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 2, 1920 / Math.max(w, h));
    const width = Math.max(1, Math.round(w * scale));
    const height = Math.max(1, Math.round(h * scale));
    if (this.#canvas.width !== width) this.#canvas.width = width;
    if (this.#canvas.height !== height) this.#canvas.height = height;
    // Paused scenes still need a single redraw after a resize or edit.
    this.#frame = requestAnimationFrame(this.#paint);
  };

  #paint = (now: number) => {
    const p = this.#project;
    if (!p || !this.#ctx) return;
    if (!this.#previous || now - this.#previous >= 1000 / 35) {
      if (this.#previous)
        this.#elapsed = (this.#elapsed + Math.min(0.2, (now - this.#previous) / 1000)) % p.duration;
      this.#previous = now;
      try {
        drawFrame(this.#ctx, p, this.#elapsed, this.#pointer);
      } catch {
        return this.#fail('Unable to render this animation on this device.');
      }
    }
    if (!this.paused) this.#frame = requestAnimationFrame(this.#paint);
  };
}

if (!customElements.get('aether-motion')) customElements.define('aether-motion', AetherMotion);
