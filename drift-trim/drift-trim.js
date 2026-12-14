const tag='marrow-drift-trim';
const CX=210,CY=149;
const point=(angle,r)=>{
  const a=angle*Math.PI/180;
  return [+(CX+Math.sin(a)*r).toFixed(2),+(CY-Math.cos(a)*r).toFixed(2)];
};

export class MarrowDriftTrim extends HTMLElement {
  #value=0; #input; #housing; #vector;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    const kelp=(near)=>Array.from({length:near?12:19},(_,i)=>{
      const side=i%2?1:-1;
      const x=210+side*((near?76:49)+Math.floor(i/2)*(near?16:11));
      const y=near?34+i%4*5:20+i%5*7;
      const length=near?139-i%4*10:155-i%5*9;
      const width=near?4+(i*3)%6:1.4+(i*2)%4;
      const bend=side*(8+(i*11)%32);
      const delay=(near?128:62)+Math.abs(x-210)*.65+i%3*13;
      return `<g class="thread ${near?'near':'far'}" style="--d:${delay}ms;--y:${y}px;--flex:${.72+i%5*.12}">
        <path d="M${x} ${y} C${x+bend*.55} ${y+length*.35} ${x-bend*.7} ${y+length*.6} ${x+bend} ${y+length} C${x-bend*.8+width} ${y+length*.63} ${x+bend*.48+width} ${y+length*.27} ${x} ${y}Z"/>
        ${near?`<path class="rib" d="M${x} ${y+12} C${x+bend*.5} ${y+length*.37} ${x-bend*.58} ${y+length*.62} ${x+bend*.75} ${y+length*.92}"/>`:''}
        </g>`;
    }).join('');
    const ticks=Array.from({length:19},(_,i)=>{
      const angle=i*5-45,major=i%3===0,a=point(angle,108),b=point(angle,major?119:114);
      return `<path d="M${a.join(' ')}L${b.join(' ')}" opacity="${major?.97:.44}" stroke-width="${major?1.3:.75}"/>`;
    }).join('');
    const [left,right]=[point(-45,103),point(45,103)];
    const trace=(end,direction)=>`M210 46 A103 103 0 0 ${direction} ${end.join(' ')}`;
    root.innerHTML=`<style>
      :host{display:block;color:#f2f0db;font:14px system-ui,sans-serif}
      section{border:1px solid #697c66;border-radius:25px;padding:clamp(17px,4vw,32px);background:linear-gradient(145deg,#35453b,#14252b 56%,#101d23);box-shadow:inset 0 0 0 4px #273931,inset 0 0 0 5px #526f60,0 20px 50px #0008}
      header{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.5rem;color:#c4d1a6;font:700 .8rem ui-monospace,monospace;letter-spacing:.1em}
      output{font-weight:800;color:#f6e7b3}svg{margin:7px auto 9px;display:block;width:100%;max-width:550px;height:auto}
      .thread{transform-box:view-box;transform-origin:210px var(--y);transform:skewX(calc(var(--flow,0deg)*var(--flex)));transition:transform 610ms cubic-bezier(.16,.72,.24,1) var(--d)}
      .far{fill:url(#far);opacity:.6}.near{fill:url(#kelp);stroke:#abc288;stroke-width:.38;stroke-opacity:.45;transition-duration:730ms;transition-timing-function:cubic-bezier(.2,1.19,.35,1)}
      .thread .rib{fill:none;stroke:#d3dca8;stroke-width:.54;stroke-opacity:.44}
      .vane,.shadow-vane{transform-box:view-box;transform-origin:210px 149px;transform:rotate(var(--angle,0deg))}
      .vane{transition:transform 405ms cubic-bezier(.19,1.21,.37,1)}
      .shadow-vane{transition:transform 460ms cubic-bezier(.19,1.1,.37,1) 24ms}
      .trace{stroke-dasharray:0 100;transition:stroke-dasharray 360ms cubic-bezier(.14,.7,.3,1)}
      [data-side="port"] .port-trace,[data-side="starboard"] .starboard-trace{stroke-dasharray:var(--extent,0) 100}
      .side-medal{opacity:.47;transition:opacity 180ms ease}
      [data-side="port"] .port-medal,[data-side="starboard"] .starboard-medal,[data-side="center"] .center-medal{opacity:1}
      .controls{display:flex;gap:.55rem;align-items:center}.controls input{flex:1;min-width:0;accent-color:#d9d392}
      button{font:inherit;font-weight:650;color:#f7edc5;background:#384a3c;border:1px solid #91a17a;border-radius:9px;min-height:44px;min-width:57px;cursor:pointer}
      input{height:44px}label{font-weight:650}small{display:block;color:#c3cfb0}
      button:focus-visible,input:focus-visible{outline:2px solid #f8efba;outline-offset:3px}
      @media(prefers-reduced-motion:reduce){.thread,.vane,.shadow-vane,.trace,.side-medal{transition:none}}
    </style><section data-side="center"><header><span>MT / 03 · KELP FLOW VANE</span><output aria-hidden="true">0° · CENTER</output></header>
    <svg viewBox="0 0 420 250" aria-hidden="true"><defs>
      <linearGradient id="chassis" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#686c55"/><stop offset=".51" stop-color="#34443a"/><stop offset="1" stop-color="#1b2b31"/></linearGradient>
      <radialGradient id="water" cx=".46" cy=".37" r=".78"><stop stop-color="#426858"/><stop offset=".52" stop-color="#213f40"/><stop offset="1" stop-color="#101f28"/></radialGradient>
      <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#faf0be"/><stop offset=".21" stop-color="#bfa56f"/><stop offset=".61" stop-color="#554c3b"/><stop offset=".83" stop-color="#a68c5d"/><stop offset="1" stop-color="#d4c79c"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#f0e6bb" stop-opacity=".22"/><stop offset=".52" stop-color="#dee8c1" stop-opacity="0"/><stop offset="1" stop-color="#07181f" stop-opacity=".24"/></linearGradient>
      <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#79a782" stop-opacity=".65"/><stop offset="1" stop-color="#335f58" stop-opacity=".26"/></linearGradient>
      <linearGradient id="kelp" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#637956"/><stop offset=".44" stop-color="#aab781"/><stop offset=".63" stop-color="#738b67"/><stop offset="1" stop-color="#314c45"/></linearGradient>
      <linearGradient id="needle" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#fbe8a7"/><stop offset=".39" stop-color="#ceb77e"/><stop offset=".43" stop-color="#e8d197"/><stop offset=".51" stop-color="#a29162"/><stop offset="1" stop-color="#635c43"/></linearGradient>
      <clipPath id="water-window"><path d="M68 30H351L383 63V183L352 216H68L37 184V63Z"/></clipPath>
    </defs>
    <path d="M65 20H355L395 60V188L355 226H65L25 188V60Z" fill="#151f26" stroke="#718575" stroke-width="1.3"/>
    <path d="M68 26H352L389 62V185L353 221H67L31 185V62Z" fill="url(#chassis)" stroke="#9f9f75"/>
    <path d="M68 30H351L383 63V183L352 216H68L37 184V63Z" fill="url(#water)" stroke="#0f1f26" stroke-width="5"/>
    <g clip-path="url(#water-window)">
      <path d="M100 10L127 10 193 188 157 188ZM272 15L291 15 336 189 314 189Z" fill="#e1edbf" opacity=".064"/>
      <path d="M44 158C151 139 266 144 388 169M45 175C165 149 283 171 387 182M45 189C163 178 279 184 390 206M45 203C162 189 295 204 387 203" fill="none" stroke="#a2be94" stroke-opacity=".13" stroke-width=".78"/>
      ${kelp(false)}${kelp(true)}
      <path d="M68 30H351L383 63V183L352 216H68L37 184V63Z" fill="url(#glass)"/>
    </g>
    <path d="M61 111H109M61 116H93M311 111H359M328 116H359M62 139H98M322 139H358" stroke="#ecdca2" stroke-opacity=".26"/>
    <path d="M116 150A94 94 0 0 1 304 150L275 195H145Z" fill="#13272c" fill-opacity=".85" stroke="#567560"/>
    <path d="M123 151A87 87 0 0 1 297 151L270 189H150Z" fill="url(#water)" stroke="#b0b181" stroke-opacity=".54" stroke-width=".8"/>
    <path d="M${left.join(' ')}A103 103 0 0 1 ${right.join(' ')}" fill="none" stroke="#c5b689" stroke-opacity=".48" stroke-width="1.7"/>
    <g fill="none" stroke="#ffdfa1" stroke-width="2.3" stroke-linecap="round">
      <path class="trace port-trace" d="${trace(left,0)}" pathLength="100"/><path class="trace starboard-trace" d="${trace(right,1)}" pathLength="100"/>
    </g>
    <g stroke="#f3dcad">${ticks}</g>
    <g fill="#ecdca6" font-family="monospace" font-size="8" font-weight="700" text-anchor="middle">
      <text class="side-medal port-medal" x="116" y="62">PORT</text><text class="side-medal center-medal" x="210" y="24">0</text><text class="side-medal starboard-medal" x="304" y="62">STBD</text>
      <text x="158" y="166" fill="#b8c8ab">−45</text><text x="262" y="166" fill="#b8c8ab">+45</text>
    </g>
    <g class="shadow-vane" opacity=".42"><path d="M213 54L228 94L218 147L222 177L210 190L196 176L203 146L199 93Z" fill="#0a141b"/></g>
    <g class="vane">
      <path d="M210 54L224 92L216 145L219 175L210 187L201 175L204 145L196 92Z" fill="url(#needle)" stroke="#f0d69e" stroke-width="1.1"/>
      <path d="M210 60L210 143M202 94L207 108M218 94L213 108M205 174L210 180L215 174" fill="none" stroke="#605f45" stroke-width="1.2"/>
      <path d="M210 68L218 92L212 127L210 136Z" fill="#e2efaa" opacity=".72"/>
      <path d="M210 54L214 64H206Z" fill="#fff0ab"/>
    </g>
    <circle cx="210" cy="149" r="13" fill="#1b2b30" stroke="#c4a878" stroke-width="1.3"/>
    <circle cx="210" cy="149" r="8.4" fill="url(#brass)" stroke="#fee0a5" stroke-opacity=".7"/>
    <path d="M208 150L212 148" stroke="#464839" stroke-width="1.5" stroke-linecap="round"/>
    <g fill="url(#brass)" stroke="#191d23" stroke-width="1.1"><circle cx="54" cy="66" r="4.3"/><circle cx="366" cy="66" r="4.3"/><circle cx="54" cy="181" r="4.3"/><circle cx="366" cy="181" r="4.3"/></g>
    <path d="M135 234H285" stroke="#c0bd83" stroke-opacity=".42"/>
    <text x="210" y="245" fill="#d6d6a8" text-anchor="middle" font-family="monospace" font-size="8" letter-spacing="1.6">TRIM ARRAY / CURRENT FOLLOWING</text></svg>
    <label for="angle">Drift angle</label><div class="controls"><input id="angle" type="range" min="-45" max="45" step="1" value="0" aria-describedby="trim-hint"><button type="button">Center</button></div><small id="trim-hint">Trim left or right. The brass vane moves first; deep fibers and foreground kelp follow.</small></section>`;
    this.#input=root.querySelector('input');
    this.#housing=root.querySelector('section');
    this.#vector=root.querySelector('output');
    this.#input.addEventListener('input',()=>this.#update(this.#input.value));
    root.querySelector('button').addEventListener('click',()=>this.#update(0));
  }
  connectedCallback(){this.value=this.getAttribute('value')??0;}
  get value(){return this.#value;}
  set value(raw){
    const n=Number(raw);
    if(!Number.isFinite(n))return;
    this.#value=Math.min(45,Math.max(-45,Math.round(n)));
    const label=this.#value===0?'center':this.#value<0?'port':'starboard';
    const magnitude=Math.abs(this.#value);
    this.#input.value=String(this.#value);
    this.#input.setAttribute('aria-valuetext',magnitude+' degrees, '+label);
    this.#vector.value=magnitude+'° · '+label.toUpperCase();
    this.#housing.dataset.side=label;
    this.#housing.style.setProperty('--angle',this.#value+'deg');
    this.#housing.style.setProperty('--flow',this.#value*.57+'deg');
    this.#housing.style.setProperty('--extent',String(magnitude/45*100));
  }
  #update(value){
    this.value=value;
    this.dispatchEvent(new CustomEvent('marrow-input',{detail:{value:this.value},bubbles:true,composed:true}));
  }
}
if(!customElements.get(tag))customElements.define(tag,MarrowDriftTrim);
