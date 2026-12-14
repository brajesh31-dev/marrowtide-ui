const tag = 'marrow-pressure-lens';
export class MarrowPressureLens extends HTMLElement {
  #value = 460; #display = 460; #frame = 0;
  #ctx; #paint; #meter; #input; #motion;
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
    :host{display:block;color:#defbf5;font:14px system-ui,sans-serif}
    .hull{position:relative;overflow:hidden;border:1px solid #3d6767;border-radius:28px;background:linear-gradient(150deg,#193b3d,#0b1d26 38%,#08141d 80%);box-shadow:0 20px 55px #0009,inset 0 0 0 5px #1d3938,inset 0 0 0 6px #45686a;padding:clamp(16px,4vw,36px)}
    .hull::after{position:absolute;inset:6px;content:"";pointer-events:none;border-radius:22px;background:repeating-linear-gradient(108deg,transparent,transparent 4px,#cfe9d305 5px,transparent 6px)}
    .plate{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:.5rem;font:700 .8rem ui-monospace,monospace;letter-spacing:.12em;color:#9edbd1}
    output{font-size:1.3rem;color:#e1fff1;letter-spacing:.04em}
    .window{position:relative;overflow:hidden;border-radius:50% / 16%;margin:1rem auto;background:#052332;border:2px solid #759794;box-shadow:0 0 0 4px #122b34,0 0 0 5px #456364,inset 0 0 30px #000;max-width:560px}
    canvas{display:block;width:100%;height:auto;aspect-ratio:2/1}
    .window:after{position:absolute;inset:0;content:"";background:linear-gradient(146deg,#e4fffb20,transparent 28%,#ffffff0f 29%,transparent 31%);box-shadow:inset 0 0 28px 3px #00131f;pointer-events:none}
    label{display:block;margin-top:18px;font-weight:650}input{width:100%;height:44px;margin:0;accent-color:#83fce6}input:focus-visible{outline:2px solid #fff;outline-offset:3px}small{display:block;color:#a0bbb9}
    </style><section class="hull"><div class="plate"><span>MT / 01 · FLEXURAL LENS</span><output aria-hidden="true">460 m</output></div><div class="window"><canvas width="800" height="400" aria-hidden="true"></canvas></div><label for="depth">Water depth</label><input id="depth" type="range" min="0" max="1100" step="1" value="460" aria-valuetext="460 meters"><small>Change depth to flex the glass and reveal the colony behind it.</small></section>`;
    this.#ctx = root.querySelector('canvas').getContext('2d');
    this.#meter = root.querySelector('output');
    this.#input = root.querySelector('input');
    this.#motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.#paint = () => {
      this.#display += (this.#value - this.#display) * .15;
      if (Math.abs(this.#display - this.#value) < .35 || this.#motion.matches) this.#display = this.#value;
      this.#draw();
      this.#frame = (this.isConnected && this.#display !== this.#value) ? requestAnimationFrame(this.#paint) : 0;
    };
    this.#input.addEventListener('input', () => {
      this.value = this.#input.value;
      this.dispatchEvent(new CustomEvent('marrow-input', { detail: { value: this.value }, bubbles: true, composed: true }));
    });
  }
  connectedCallback() { this.value = this.getAttribute('value') ?? 460; }
  disconnectedCallback() { cancelAnimationFrame(this.#frame); this.#frame = 0; }
  get value() { return this.#value; }
  set value(raw) {
    const number = Number(raw);
    if (!Number.isFinite(number)) return;
    this.#value = Math.min(1100, Math.max(0, Math.round(number)));
    this.#input.value = String(this.#value);
    this.#input.setAttribute('aria-valuetext', this.#value + ' meters');
    this.#meter.value = this.#value + ' m';
    if (!this.#frame) this.#paint();
  }
  #draw() {
    const c = this.#ctx;
    if (!c) return;
    const depth = this.#display / 1100;
    const cx = 400, cy = 195;
    const water = c.createRadialGradient(cx, cy, 0, cx, cy, 480);
    water.addColorStop(0, 'hsl(' + (187 + 43 * depth) + ' 69% ' + (29 - depth * 10) + '%)');
    water.addColorStop(.52, '#063645'); water.addColorStop(1, '#010a19');
    c.fillStyle = water; c.fillRect(0, 0, 800, 400);
    c.lineCap = 'round';
    const prism = (x,y) => {
      const dx = x - cx, dy = y - cy;
      const k = 1 + ((dx * dx + dy * dy) / 170000) * (.27 - depth * .64);
      return [cx + dx * k, cy + dy * k];
    };
    for (let band = 0; band < 27; band++) {
      c.beginPath();
      for (let x = -30; x <= 830; x += 5) {
        const y = band * 16 - 7 + Math.sin((x + band * 9) / (64 + band)) * (5 + depth * 29) + Math.cos(x / 32 + band / 3) * 5;
        const p = prism(x,y); if (x === -30) c.moveTo(...p); else c.lineTo(...p);
      }
      c.strokeStyle = 'rgba(100,255,220,' + (.055 + (band % 3) * .035) + ')';
      c.lineWidth = band % 5 === 0 ? 2 : .7; c.stroke();
    }
    for (let n = 0; n < 130; n++) {
      const x = (n * 1891 % 811), y = (n * n * 17 + n * 19) % 401;
      const p = prism(x, y);
      c.fillStyle = n % 11 === 0 ? '#d2fefeb0' : '#5cd3c14a';
      c.beginPath(); c.arc(...p, .7 + (n % 4) * .38, 0, Math.PI * 2); c.fill();
    }
    for (let life = 0; life < 5; life++) {
      const x = 105 + 152 * life + Math.sin(depth * 2 + life) * 19;
      const y = 120 + (life * 53 % 145);
      const [px, py] = prism(x, y);
      const radius = 24 + (life % 3) * 14 + depth * 13;
      const halo = c.createRadialGradient(px, py, 2, px, py, radius * 1.6);
      halo.addColorStop(0, depth > .66 ? '#c686ff87' : '#52fae3bb'); halo.addColorStop(1, '#07fbc900');
      c.fillStyle = halo; c.fillRect(px - radius * 1.6, py - radius * 1.6, radius * 3.2, radius * 3.2);
      for (let t = 0; t < 12; t++) {
        const a = (t - 5.5) * .28;
        c.beginPath(); c.moveTo(px, py);
        c.bezierCurveTo(px + Math.sin(a)*radius*.35,py + radius*.25,px + Math.sin(a+depth)*radius*1.15,py + radius*.65,px + Math.sin(a)*radius,py + 1.4*radius);
        c.strokeStyle = depth > .66 ? '#e8c0ff79' : '#acfff78b'; c.lineWidth = .7 + t % 3 * .27; c.stroke();
      }
      c.beginPath(); c.ellipse(px, py, radius * .55, radius * .26, 0, Math.PI, Math.PI * 2);
      c.fillStyle = depth > .66 ? '#c979ff5c' : '#57e3c38e'; c.fill();
      c.strokeStyle = '#d6fffbc2'; c.lineWidth = 1.7; c.stroke();
    }
    c.strokeStyle = '#8db7b467'; c.lineWidth = .9;
    c.beginPath(); c.arc(cx,cy,134,0,Math.PI*2); c.stroke();
    c.beginPath(); c.arc(cx,cy,119,0,Math.PI * 2); c.stroke();
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24;
      c.beginPath(); c.moveTo(cx+Math.cos(a)*139,cy+Math.sin(a)*139); c.lineTo(cx+Math.cos(a)*(i%4===0?152:145),cy+Math.sin(a)*(i%4===0?152:145)); c.stroke();
    }
    c.beginPath(); c.arc(cx,cy,134,-Math.PI/2, depth * Math.PI * 2 - Math.PI/2); c.strokeStyle = '#97ffe0'; c.lineWidth = 2.8; c.stroke();
  }
}
if (!customElements.get(tag)) customElements.define(tag, MarrowPressureLens);
