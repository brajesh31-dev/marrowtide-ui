const tag = 'marrow-pressure-lens';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const TAU = Math.PI * 2;
const W = 900, H = 454;
const portrait = [
  [451, 207, 108, 0], [209, 145, 55, 1], [691, 175, 59, 2],
  [299, 280, 34, 3], [599, 291, 39, 4], [120, 277, 29, 5], [791, 255, 31, 6]
];

export class MarrowPressureLens extends HTMLElement {
  #value = 460;
  #scene = { glass: 460, water: 460, colony: 460 };
  #frame = 0;
  #ctx;
  #meter;
  #input;
  #motion;
  #caption;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      :host{display:block;color:#e7f9f2;font:14px/1.5 system-ui,sans-serif}
      .hull{overflow:hidden;position:relative;border:1px solid #57726b;border-radius:24px;padding:clamp(14px,4vw,34px);background:linear-gradient(148deg,#315252,#182f38 40%,#121e2b 77%);box-shadow:0 20px 70px #010910b5,inset 0 0 0 5px #294546,inset 0 0 0 6px #8390876e}
      .hull::before{position:absolute;inset:7px;pointer-events:none;border-radius:19px;content:"";background:repeating-linear-gradient(112deg,transparent 0 4px,#c5e3d508 5px,transparent 6px)}
      .plate{position:relative;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.3rem .8rem;font:700 .75rem/1.4 ui-monospace,monospace;letter-spacing:.14em;color:#a9dcd3}
      output{font-size:clamp(1rem,3.8vw,1.55rem);color:#e5fff0;letter-spacing:.03em;white-space:nowrap}
      .housing{position:relative;margin:15px auto 10px;max-width:720px;border-radius:27% / 19%;padding:7px;background:linear-gradient(154deg,#b6ad85,#5d7b76 18%,#263c42 35%,#698f85 60%,#243a45 82%,#7c9b8d);border:1px solid #bdc7a1aa;box-shadow:0 5px 22px #020b16a0,inset 0 0 0 2px #dae0b16b,inset 0 0 0 4px #1f3742}
      .screw{position:absolute;display:block;width:clamp(6px,1.7vw,11px);aspect-ratio:1;z-index:1;border:1px solid #45574a;border-radius:50%;background:linear-gradient(135deg,#d2c6a1,#5d6f66);box-shadow:0 1px 2px #081c26}
      .screw::after{content:"";position:absolute;inset:45% 14% auto;height:1px;background:#274245;transform:rotate(-28deg)}
      .screw:nth-of-type(1){top:7%;left:9%}.screw:nth-of-type(2){top:7%;right:9%}.screw:nth-of-type(3){bottom:7%;left:9%}.screw:nth-of-type(4){bottom:7%;right:9%}
      .glazing{isolation:isolate;overflow:hidden;position:relative;border-radius:26% / 16%;background:#061d2b;border:1px solid #0f2f3c}
      canvas{display:block;width:100%;height:auto}
      .glazing::after{position:absolute;inset:0;pointer-events:none;content:"";background:linear-gradient(154deg,#b8f1df25,transparent 22%,transparent 29%,#d7f7ec13 29.3%,transparent 30.3%);box-shadow:inset 0 0 13px 4px #254454,inset 0 0 35px 8px #071623fa}
      .band{display:flex;flex-wrap:wrap;gap:.25em .7em;justify-content:space-between;font:.7rem/1.5 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.1em;color:#acbebe}
      .zone{color:#b9e1d4}
      label{display:block;margin-top:15px;font-weight:700}
      input{display:block;width:100%;height:44px;margin:0;accent-color:#91efdf;cursor:pointer}
      input:focus-visible{outline:2px solid #fff;outline-offset:2px}
      small,.scale{color:#c0d4ce}.scale{display:flex;justify-content:space-between;align-items:center;font:.68rem ui-monospace,monospace;letter-spacing:.06em;margin:0 0 8px}
    </style>
    <section class="hull"><div class="plate"><span>MT / 01 · FLEXURAL LENS</span><output aria-hidden="true">460 m</output></div>
    <div class="housing" aria-hidden="true"><i class="screw"></i><i class="screw"></i><i class="screw"></i><i class="screw"></i><div class="glazing"><canvas width="900" height="454"></canvas></div></div>
    <div class="band" aria-hidden="true"><span>Optical window · Mk II</span><span class="zone">Twilight drift</span></div>
    <label for="depth">Water depth</label><input id="depth" type="range" min="0" max="1100" step="1" value="460" aria-valuetext="460 meters" aria-describedby="description">
    <div class="scale" aria-hidden="true"><span>0 m</span><span>550 m</span><span>1,100 m</span></div>
    <small id="description">Change depth to flex the glass and reveal the colony behind it.</small></section>`;
    this.#ctx = root.querySelector('canvas').getContext('2d', { alpha: false });
    this.#meter = root.querySelector('output');
    this.#input = root.querySelector('input');
    this.#caption = root.querySelector('.zone');
    this.#motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.#input.addEventListener('input', () => {
      this.value = this.#input.value;
      this.dispatchEvent(new CustomEvent('marrow-input', { detail: { value: this.value }, bubbles: true, composed: true }));
    });
  }

  connectedCallback() {
    const attr = this.getAttribute('value');
    if (attr !== null && Number.isFinite(Number(attr))) this.#value = Math.round(clamp(Number(attr), 0, 1100));
    this.#sync();
    this.#settle();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  get value() { return this.#value; }

  set value(raw) {
    const number = Number(raw);
    if (!Number.isFinite(number)) return;
    const next = Math.round(clamp(number, 0, 1100));
    if (next === this.#value) return;
    this.#value = next;
    this.#sync();
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    if (!this.isConnected || this.#motion.matches || !this.#ctx) {
      this.#settle();
      return;
    }

    // Sample the material state, not the old logical target: an interrupted drag stays continuous.
    const from = { ...this.#scene };
    const bend = clamp((next - from.glass) / 540, -1, 1);
    const duration = 360 + Math.abs(bend) * 450;
    const start = performance.now();
    const render = now => {
      if (!this.isConnected) return;
      const t = clamp((now - start) / duration);
      if (this.#motion.matches || t >= 1) {
        this.#settle();
        return;
      }
      const elastic = ramp(t, .40, .64) * (1 - ramp(t, .64, .98));
      const sweep = ramp(t, .12, .5) * (1 - ramp(t, .55, 1));
      this.#scene = {
        glass: mix(from.glass, next, ramp(t, 0, .61)) + .075 * 1100 * bend * elastic,
        water: mix(from.water, next, ramp(t, .10, .80)),
        colony: mix(from.colony, next, ramp(t, .24, 1))
      };
      this.#draw(bend * sweep, elastic);
      this.#frame = requestAnimationFrame(render);
    };
    this.#frame = requestAnimationFrame(render);
  }

  #sync() {
    this.#input.value = String(this.#value);
    this.#input.setAttribute('aria-valuetext', this.#value + ' meters');
    this.#meter.value = this.#value + ' m';
    this.#caption.textContent = this.#value < 250 ? 'Shelf light' : this.#value < 745 ? 'Twilight drift' : 'Abyssal bloom';
  }

  #settle() {
    this.#frame = 0;
    this.#scene = { glass: this.#value, water: this.#value, colony: this.#value };
    this.#draw(0, 0);
  }

  #draw(sweep, recoil) {
    const c = this.#ctx;
    if (!c) return;
    const glass = this.#scene.glass / 1100, water = clamp(this.#scene.water / 1100), life = clamp(this.#scene.colony / 1100);
    const cx = 450, cy = 226;
    const lift = mix(23, 8, water), grad = c.createRadialGradient(cx - 19, cy - 39, 1, cx, cy, 490);
    const hue = mix(176, 230, water);
    grad.addColorStop(0, `hsl(${hue} 56% ${lift + 5}%)`);
    grad.addColorStop(.45, `hsl(${hue + 6} 62% ${lift * .75}%)`);
    grad.addColorStop(1, '#040b17');
    c.fillStyle = grad; c.fillRect(0, 0, W, H);
    c.lineJoin = 'round'; c.lineCap = 'round';

    // Lens mapping: the falloff increases towards the rim. The transient front leads water and animals.
    const refract = (x, y, plane = 1) => {
      const dx = x - cx, dy = y - cy;
      const d = (dx * dx + dy * dy) / 220000;
      const k = 1 + d * (.16 - glass * .46) * plane;
      return [cx + dx * k + sweep * 31 * Math.sin(y / 107) * plane, cy + dy * k + sweep * 17 * Math.cos(x / 153) * plane];
    };
    const trace = (path, color, width = 1) => {
      c.beginPath();
      for (let i = 0; i < path.length; i++) i ? c.lineTo(...path[i]) : c.moveTo(...path[i]);
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    };
    const ellipse = (x, y, rx, ry, fill) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill();
    };

    // Broad backscatter and a lower thermocline, before objects are painted over either plane.
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const x = 105 + i * 137 - 62 * water, y = -13 + i * 13;
      const beam = c.createLinearGradient(x, y, x + 120, 370);
      beam.addColorStop(0, `hsla(${hue - 8} 77% 62% / ${.115 * (1 - water * .83)})`);
      beam.addColorStop(1, 'transparent');
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 39, y); c.lineTo(x + 221, 410); c.lineTo(x + 130, 410); c.closePath();
      c.fillStyle = beam; c.fill();
    }
    c.restore();
    for (let ridge = 0; ridge < 4; ridge++) {
      c.beginPath(); c.moveTo(-50, H);
      for (let x = -50; x <= W + 80; x += 8) {
        const edge = 323 + ridge * 29 + Math.sin(x / (69 + ridge * 10) + ridge) * (20 + ridge * 2)
          + 11 * Math.cos(x / 29 + ridge * 1.31) + x * .045;
        c.lineTo(...refract(x, edge, .36));
      }
      c.lineTo(W + 80, H + 60); c.closePath();
      c.fillStyle = ['#1c3b4868', '#19323e8a', '#102430a8', '#091824bc'][ridge]; c.fill();
    }
    for (let band = 0; band < 19; band++) {
      const contour = [];
      for (let x = -30; x <= W + 35; x += 11) {
        const y = 36 + band * 23 + (7 + water * 12) * Math.sin((x + band * 29) / (82 + band * 2))
          + 8 * Math.sin(x / 29 + band / 3);
        contour.push(refract(x, y, .63));
      }
      trace(contour, `hsla(${hue - 17} 58% 70% / ${.048 + band % 4 * .022})`, band % 5 === 0 ? 1.4 : .62);
    }
    for (let i = 0; i < 151; i++) {
      const px = i * 1877 % 933 - 14, py = (i * i * 37 + i * 13) % 451;
      const [x, y] = refract(px + sweep * (i % 6) * 8, py + Math.sin(i) * water * 11, .38 + i % 5 * .17);
      const r = .49 + i % 7 * .27;
      ellipse(x, y, r, r * .72, i % 11 === 0 ? '#dfebc8bb' : i % 7 === 0 ? '#c0aeed84' : '#87d8c64b');
    }

    const planktonHue = mix(164, 279, ramp(life, .32, .91));
    const renderColony = ([ox, oy, scale, id]) => {
      const [x, y] = refract(ox + (life - .43) * (id % 2 ? 39 : -42), oy + (life - .43) * (14 + (id % 3) * 28), id === 0 ? .89 : .71);
      const span = scale * (.85 + life * .15);
      const glow = c.createRadialGradient(x, y - span * .09, span * .045, x, y, span * 1.14);
      const color = planktonHue + (id % 3 - 1) * 16;
      glow.addColorStop(0, `hsla(${color} 90% 67% / ${id ? .15 : .36})`);
      glow.addColorStop(.5, `hsla(${color} 85% 53% / ${id ? .05 : .12})`);
      glow.addColorStop(1, 'transparent');
      ellipse(x, y, span * 1.14, span * 1.12, glow);

      // Fine trailing filaments lag behind the body and open by different amounts.
      for (let i = 0; i < (id === 0 ? 24 : 10); i++) {
        const n = id === 0 ? 24 : 10;
        const u = i / (n - 1), dx = (u - .5) * span * 1.15;
        const drift = (Math.sin(u * 10 + id + life * 4) * .18 + sweep * .32) * span;
        const tip = span * (.56 + .7 * Math.sin(u * Math.PI) + (i % 4) * .095);
        c.beginPath(); c.moveTo(x + dx, y - 1);
        c.bezierCurveTo(x + dx * .59 - drift, y + span * .32, x + dx * 1.7 + drift, y + tip * .63, x + dx * 1.32 + drift * 1.44, y + tip);
        c.strokeStyle = `hsla(${color + i % 4 * 4} 82% ${i % 6 === 0 ? 84 : 68}% / ${id ? .29 : .53})`;
        c.lineWidth = id ? .8 : i % 5 === 0 ? 1.55 : .85; c.stroke();
        if (id === 0 && i % 2 === 0) ellipse(x + dx * 1.32 + drift * 1.44, y + tip, 1.7, 1.35, '#d4fbe98e');
      }

      const mantle = c.createLinearGradient(x, y - span * .68, x, y + span * .11);
      mantle.addColorStop(0, `hsla(${color} 76% 87% / .81)`);
      mantle.addColorStop(.27, `hsla(${color} 63% 59% / .49)`);
      mantle.addColorStop(.72, `hsla(${color + 21} 54% 45% / .42)`);
      mantle.addColorStop(1, `hsla(${color} 79% 70% / .67)`);
      c.beginPath(); c.moveTo(x - span * .62, y + span * .024);
      c.bezierCurveTo(x - span * .60, y - span * .5, x - span * .25, y - span * .76, x + span * .06, y - span * .68);
      c.bezierCurveTo(x + span * .36, y - span * .65, x + span * .52, y - span * .43, x + span * .64, y);
      c.bezierCurveTo(x + span * .38, y + span * .14, x - span * .32, y + span * .15, x - span * .62, y + span * .024);
      c.fillStyle = mantle; c.fill();
      c.strokeStyle = `hsla(${color} 86% 84% / ${id ? .59 : .79})`; c.lineWidth = id ? 1.15 : 1.85; c.stroke();
      for (let r = 0; r < (id ? 6 : 15); r++) {
        const offset = (r - (id ? 2.5 : 7)) / (id ? 5 : 14);
        c.beginPath(); c.moveTo(x + span * .05, y - span * .65);
        c.quadraticCurveTo(x + offset * span * 1.15, y - span * .34, x + offset * span * 1.19, y + span * .04);
        c.strokeStyle = `hsla(${color + 12} 71% 82% / ${r % 4 === 0 ? .34 : .18})`; c.lineWidth = .65; c.stroke();
      }
      c.beginPath(); c.ellipse(x + span * .013, y + span * .006, span * .62, span * .11, 0, 0, TAU);
      c.fillStyle = `hsla(${color + 15} 72% 74% / .19)`; c.fill();
      c.strokeStyle = `hsla(${color - 11} 86% 90% / .72)`; c.lineWidth = id ? .8 : 1.7; c.stroke();
      for (let i = 0; i < (id ? 7 : 24); i++) {
        const angle = i / (id ? 7 : 24) * TAU;
        ellipse(x + Math.cos(angle) * span * .61, y + Math.sin(angle) * span * .11, id ? 1 : 1.75, id ? 1 : 1.26, '#e5f9dfa8');
      }

      if (id === 0) {
        // Foreground refraction glint is short-lived and follows the recoil, never the initial input edge.
        c.save();
        c.globalCompositeOperation = 'screen';
        for (let k = 0; k < 4; k++) ellipse(x - span * (.19 - k * .14), y - span * (.47 + Math.sin(k) * .076), span * (.2 - k * .031), span * .022, `hsla(${color} 92% 87% / ${.32 - k * .044 + recoil * .08})`);
        c.restore();
      }
    };
    for (const body of portrait.slice(1)) renderColony(body);
    renderColony(portrait[0]);

    // Etched gauge tracks the input-linked glass, independent of the biological settling.
    c.save(); c.translate(cx, cy);
    const radius = 179;
    c.beginPath(); c.arc(0, 0, radius + 12, -.98 * Math.PI, .02 * Math.PI);
    c.strokeStyle = '#9ec3b66f'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.arc(0, 0, radius - 7, .04 * Math.PI, .98 * Math.PI);
    c.strokeStyle = '#77988d53'; c.lineWidth = .85; c.stroke();
    for (let i = 0; i <= 40; i++) {
      const angle = Math.PI + i / 40 * Math.PI;
      const outside = radius + 9;
      trace([[Math.cos(angle) * (radius + (i % 5 ? 4 : -2)), Math.sin(angle) * (radius + (i % 5 ? 4 : -2))], [Math.cos(angle) * outside, Math.sin(angle) * outside]], i % 5 ? '#accdc280' : '#d3e4b9c0', i % 5 ? .8 : 1.65);
    }
    if (glass > 0) {
      c.beginPath(); c.arc(0, 0, radius - 1, Math.PI, Math.PI + clamp(glass) * Math.PI);
      c.strokeStyle = '#b2f3d9d9'; c.lineWidth = 2.7; c.stroke();
    }
    const angle = Math.PI + clamp(glass) * Math.PI;
    const x = Math.cos(angle) * (radius - 1), y = Math.sin(angle) * (radius - 1);
    ellipse(x, y, 4.8 + Math.abs(sweep) * 1.8, 4.8, '#efffd6');
    c.restore();
    if (Math.abs(sweep) > .005) {
      c.save(); c.globalCompositeOperation = 'screen';
      const hz = 208 + sweep * 145;
      const glint = c.createLinearGradient(0, hz - 38, 0, hz + 37);
      glint.addColorStop(0, 'transparent'); glint.addColorStop(.48, `hsla(${planktonHue} 88% 87% / ${Math.abs(sweep) * .22})`); glint.addColorStop(1, 'transparent');
      c.fillStyle = glint; c.fillRect(0, hz - 41, W, 83); c.restore();
    }
  }
}
if (!customElements.get(tag)) customElements.define(tag, MarrowPressureLens);
