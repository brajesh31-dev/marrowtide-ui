const tag='marrow-drift-trim';
export class MarrowDriftTrim extends HTMLElement {
  #value=0; #input; #housing; #vector;
  constructor() {
    super();
    const root=this.attachShadow({mode:'open'});
    const threads=Array.from({length:22},(_,i)=>'<path class="thread" style="--k:' + (i % 7 / 7) + ';--delay:' + (7 * i) + 'ms" d="M' + (26+i*11) + ' 10Q' + (33+i*11) + ' ' + (35+i%4*8) + ' ' + (19+i*11) + ' 98T' + (28+i*11) + ' 159"/>').join('');
    const ticks=Array.from({length:37},(_,i)=>'<path d="M150 23v' +(i % 3===0?10:4)+ '" transform="rotate(' + (i*10) + ' 150 92)"/>').join('');
    root.innerHTML=`<style>
    :host{display:block;color:#ecf4e2;font:14px system-ui,sans-serif}
    section{border:1px solid #667b55;border-radius:28px;padding:clamp(17px,4vw,33px);background:linear-gradient(148deg,#303e31,#131f20 56%,#102323);box-shadow:inset 0 0 0 5px #273932,inset 0 0 0 6px #537062,0 20px 50px #0008}
    header{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.5rem;color:#c8dfa1;font:700 .8rem ui-monospace,monospace;letter-spacing:.12em}output{font-weight:800;color:#effac7}
    svg{margin:12px auto 0;display:block;width:100%;max-width:480px;height:auto}.thread{stroke:#b6ed934f;fill:none;stroke-width:1;transform-origin:150px 18px;transform:skewX(calc(var(--current,0) * (6deg + var(--k) * 15deg)));transition:transform 520ms var(--delay) cubic-bezier(.15,1.3,.35,1)}
    .vane{transform-origin:150px 92px;transform:rotate(calc(var(--current,0) * 49deg));transition:transform 440ms cubic-bezier(.15,1.3,.35,1)}
    .controls{display:flex;gap:.55rem;align-items:center}.controls input{flex:1;min-width:0;accent-color:#c7f589}button{font:inherit;color:#efffcb;background:#344532;border:1px solid #a0bc74;border-radius:8px;min-height:44px;min-width:50px;cursor:pointer}input{height:44px}label{font-weight:650}small{display:block;color:#b8cbb0}button:focus-visible,input:focus-visible{outline:2px solid #fff;outline-offset:2px}@media(prefers-reduced-motion:reduce){.thread,.vane{transition:none}}
    </style><section><header><span>MT / 03 · KELP FLOW VANE</span><output aria-hidden="true">0° · CENTER</output></header>
    <svg viewBox="0 0 300 180" aria-hidden="true"><defs><radialGradient id="field"><stop stop-color="#4b765e"/><stop offset="1" stop-color="#0d2022"/></radialGradient><linearGradient id="vane"><stop stop-color="#52a57a"/><stop offset=".45" stop-color="#e9f8a2"/><stop offset=".6" stop-color="#9ac764"/><stop offset="1" stop-color="#345b40"/></linearGradient><clipPath id="view"><rect x="12" y="12" width="276" height="155" rx="28"/></clipPath></defs>
    <rect x="12" y="12" width="276" height="155" rx="28" fill="url(#field)" stroke="#859962"/><g clip-path="url(#view)">${threads}</g><circle cx="150" cy="92" r="69" fill="#102a2580" stroke="#a6c98882"/><g stroke="#adc499b0">${ticks}</g><g class="vane"><path d="M150 28C124 51 138 87 150 151C156 96 176 49 150 28Z" fill="url(#vane)" stroke="#d7f591"/><path d="M150 34C145 67 149 101 150 143" fill="none" stroke="#365d46" stroke-width="2"/></g><circle cx="150" cy="92" r="6" fill="#dbeaa2" stroke="#273f3a" stroke-width="2"/></svg>
    <label for="angle">Drift angle</label><div class="controls"><input id="angle" type="range" min="-45" max="45" step="1" value="0"><button type="button">Center</button></div><small>Trim left or right; the vane and threads settle at different speeds.</small></section>`;
    this.#input=root.querySelector('input'); this.#housing=root.querySelector('section'); this.#vector=root.querySelector('output');
    this.#input.addEventListener('input',()=>this.#update(this.#input.value));
    root.querySelector('button').addEventListener('click',()=>this.#update(0));
  }
  connectedCallback(){ this.value=this.getAttribute('value') ?? 0; }
  get value(){return this.#value;}
  set value(raw){
    const n=Number(raw);
    if(!Number.isFinite(n))return;
    this.#value=Math.min(45,Math.max(-45,Math.round(n)));
    const label=this.#value === 0 ? 'center' : this.#value < 0 ? 'port' : 'starboard';
    this.#input.value=String(this.#value); this.#input.setAttribute('aria-valuetext', Math.abs(this.#value)+' degrees, '+label);
    this.#vector.value=Math.abs(this.#value)+'° · '+label.toUpperCase();
    this.#housing.style.setProperty('--current',String(this.#value/45));
  }
  #update(value){this.value=value;this.dispatchEvent(new CustomEvent('marrow-input',{detail:{value:this.value},bubbles:true,composed:true}));}
}
if(!customElements.get(tag))customElements.define(tag,MarrowDriftTrim);
