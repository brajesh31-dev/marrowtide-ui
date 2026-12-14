const tag = 'marrow-lantern-shutter';
export class MarrowLanternShutter extends HTMLElement {
  #button; #housing;
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const blades = Array.from({length: 9}, (_, i) => '<g transform="rotate(' + i * 40 + ' 160 106)"><path class="blade" d="M160 25A81 81 0 0 1 222 54L184 116L137 129L97 66Z"/></g>').join('');
    const spores = Array.from({length: 27}, (_, i) => '<circle style="--d:' + i * 17 + 'ms" cx="' + (58 + i * 819 % 205) + '" cy="' + (37 + i * 321 % 134) + '" r="' + (.8 + (i % 3) * .42) + '"/>').join('');
    root.innerHTML = `<style>
      :host{display:block;color:#edddf5;font:14px system-ui,sans-serif}
      section{padding:clamp(17px,4vw,33px);border-radius:28px;background:linear-gradient(155deg,#433147,#171723 42%,#131221);box-shadow:inset 0 0 0 5px #372c3e,inset 0 0 0 6px #695774,0 20px 50px #0008;border:1px solid #795a7c}
      header{display:flex;justify-content:space-between;gap:.5rem;align-items:baseline;flex-wrap:wrap;color:#e5b9ec;font:700 .8rem ui-monospace,monospace;letter-spacing:.11em}
      svg{display:block;width:100%;max-width:530px;margin:10px auto 0;height:auto}.blade{fill:url(#brass);stroke:#d4a2a185;stroke-width:1.2;transform-origin:160px 106px;transition:transform 680ms cubic-bezier(.23,.63,.22,1)}[data-open] .blade{transform:rotate(-34deg) translateY(-41px)}
      .bloom{opacity:.15;transform-origin:160px 106px;transform:scale(.78);transition:transform 660ms ease-out,opacity 450ms ease-out}.spores circle{opacity:0;fill:#fffcc8;transition:opacity 380ms var(--d)}[data-open] .bloom{opacity:1;transform:scale(1)}[data-open] .spores circle{opacity:.77}
      .feedback{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center}button{color:#ffecfe;background:#513556;border:1px solid #d89cda;border-radius:12px;min-height:44px;padding:0 16px;font:inherit;font-weight:650;cursor:pointer}button[aria-pressed=true]{background:#e9bedc;color:#271931}button:focus-visible{outline:2px solid white;outline-offset:4px}p{color:#cab3cb;margin:0}
      @media(prefers-reduced-motion:reduce){.blade,.bloom,.spores circle{transition:none}}
    </style><section><header><span>MT / 02 · PHOTOPHORE IRIS</span><span class="status" aria-hidden="true">SEALED</span></header>
    <svg viewBox="0 0 320 211" aria-hidden="true"><defs>
    <linearGradient id="brass" x1="0" y1="0" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aa7478"/><stop offset=".27" stop-color="#593c57"/><stop offset=".78" stop-color="#201f38"/><stop offset="1" stop-color="#aa7478"/></linearGradient>
    <radialGradient id="lamp"><stop stop-color="#ffffb9"/><stop offset=".23" stop-color="#ffde95"/><stop offset=".55" stop-color="#fb86ce"/><stop offset="1" stop-color="#773396" stop-opacity=".07"/></radialGradient><clipPath id="ring"><circle cx="160" cy="106" r="81"/></clipPath></defs>
    <ellipse cx="160" cy="106" rx="145" ry="78" fill="none" stroke="#9c76a44a" pathLength="100" stroke-dasharray="2 1"/><circle cx="160" cy="106" r="91" fill="#12131e" stroke="#bc899e" stroke-width="2"/>
    <circle cx="160" cy="106" r="86" fill="#292036" stroke="#775574"/><g class="bloom"><circle cx="160" cy="106" r="77" fill="url(#lamp)"/><g class="spores">${spores}</g></g>
    <g clip-path="url(#ring)">${blades}</g><circle cx="160" cy="106" r="81" fill="none" stroke="#e4bed532" stroke-width="2"/></svg>
    <div class="feedback"><button type="button" aria-pressed="false">Lantern shutter</button><p>Open the nine-blade iris to expose the glow.</p></div></section>`;
    this.#button = root.querySelector('button'); this.#housing = root.querySelector('section');
    this.#button.addEventListener('click', () => {
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent('marrow-change',{detail:{open:this.open},bubbles:true,composed:true}));
    });
  }
  connectedCallback() { this.open = this.hasAttribute('open'); }
  get open() { return this.#button.getAttribute('aria-pressed') === 'true'; }
  set open(value) {
    this.#button.setAttribute('aria-pressed', String(Boolean(value)));
    this.#housing.toggleAttribute('data-open', Boolean(value));
    this.#housing.querySelector('.status').textContent = value ? 'EXPOSED' : 'SEALED';
  }
}
if (!customElements.get(tag)) customElements.define(tag, MarrowLanternShutter);
