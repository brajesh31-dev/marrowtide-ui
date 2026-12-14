const tag='marrow-lantern-shutter';
const polar=(a,r)=>[210+Math.cos(a)*r,133+Math.sin(a)*r];

export class MarrowLanternShutter extends HTMLElement {
  static observedAttributes=['open'];
  #button; #housing; #status;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    const blades=Array.from({length:9},(_,i)=>
      `<g transform="rotate(${i*40} 210 133)"><g class="blade" style="--delay:${(i%3)*12}ms">
         <path d="M210 49 A84 84 0 0 1 269 73 C256 91 233 131 210 134 C201 140 185 147 170 139 L145 79 Q173 53 210 49Z" fill="url(#metal)" stroke="#ad8b86aa"/>
         <path d="M151 79Q179 55 210 52A81 81 0 0 1 265 74M153 83Q172 72 189 67" fill="none" stroke="#ffcf99" stroke-opacity=".44"/>
         <path d="M257 81C241 106 233 127 209 133Q190 145 171 138" fill="none" stroke="#171320" stroke-opacity=".8" stroke-width="1.4"/>
       </g></g>`).join('');
    const marks=Array.from({length:48},(_,i)=>{
      const a=i*Math.PI/24,[x,y]=polar(a,105),[u,v]=polar(a,i%4===0?111:108);
      return `<path d="M${x} ${y}L${u} ${v}" opacity="${i%4===0?.78:.35}"/>`;
    }).join('');
    const ribs=Array.from({length:14},(_,i)=>
      `<g transform="rotate(${i*360/14} 210 133)">
        <path d="M209 134Q184 104 210 69Q222 100 209 134Z" fill="url(#gill)" stroke="#ffdfac" stroke-width=".45" stroke-opacity=".6"/>
        <path d="M209 132Q204 95 210 75" fill="none" stroke="#ffe3b8" stroke-width=".85" stroke-opacity=".54"/>
      </g>`).join('');
    const spores=Array.from({length:18},(_,i)=>{
      const a=i*2.39996,r=21+(i*11)%47,[x,y]=polar(a,r);
      return `<circle cx="${x}" cy="${y}" r="${.65+i%3*.36}" style="--delay:${(i*17)%155}ms;--dx:${Math.cos(a)*10}px;--dy:${Math.sin(a)*10}px"/>`;
    }).join('');
    root.innerHTML=`<style>
      :host{display:block;color:#f5e5ed;font:14px system-ui,sans-serif}
      section{padding:clamp(17px,4vw,32px);border-radius:25px;background:linear-gradient(145deg,#3d303d,#1e212e 52%,#171824);box-shadow:inset 0 0 0 4px #393141,inset 0 0 0 5px #6a5b69,0 20px 50px #0008;border:1px solid #8e7380}
      header{display:flex;justify-content:space-between;gap:.45rem;align-items:baseline;flex-wrap:wrap;color:#e3bdc6;font:700 .8rem ui-monospace,monospace;letter-spacing:.1em}
      .status{color:#f6ddb0}svg{display:block;width:100%;max-width:550px;height:auto;margin:7px auto}
      .blade,.clutch,.crown,.bloom,.spores circle{transform-box:view-box;transform-origin:210px 133px}
      .blade{transition:transform 475ms cubic-bezier(.22,.7,.23,1) var(--delay)}
      .clutch{transition:transform 260ms cubic-bezier(.18,.74,.31,1) 300ms}
      .crown{transition:transform 370ms cubic-bezier(.24,.76,.28,1) 240ms}
      .bloom{opacity:.19;transform:scale(.73);transition:transform 255ms ease-in,opacity 255ms ease-in}
      .spores circle{opacity:0;fill:#fff8cd;transition:opacity 190ms ease-in,transform 230ms ease-in}
      [data-open] .clutch{transform:rotate(-17deg);transition-delay:0ms}
      [data-open] .crown{transform:rotate(-12deg);transition-delay:55ms}
      [data-open] .blade{transform:rotate(-32deg) translateY(-47px);transition-delay:calc(100ms + var(--delay))}
      [data-open] .bloom{transform:scale(1);opacity:1;transition-duration:435ms;transition-timing-function:ease-out;transition-delay:220ms}
      [data-open] .spores circle{transform:translate(var(--dx),var(--dy));opacity:.82;transition-delay:calc(280ms + var(--delay))}
      .feedback{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center}
      button{color:#ffedf6;background:#543946;border:1px solid #ca9ba8;border-radius:10px;min-height:44px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer}
      button[aria-pressed=true]{background:#f1c9ac;color:#322333}button:focus-visible{outline:2px solid white;outline-offset:4px}p{color:#d8c3cf;margin:0}
      @media(prefers-reduced-motion:reduce){.blade,.clutch,.crown,.bloom,.spores circle{transition:none!important}}
    </style><section><header><span>MT / 02 · PHOTOPHORE IRIS</span><span class="status" aria-hidden="true">SEALED</span></header>
    <svg viewBox="0 0 420 263" aria-hidden="true"><defs>
      <linearGradient id="metal" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#b28b8b"/><stop offset=".19" stop-color="#84606d"/><stop offset=".53" stop-color="#403747"/><stop offset=".78" stop-color="#2a2b43"/><stop offset="1" stop-color="#805568"/></linearGradient>
      <radialGradient id="lamp"><stop stop-color="#f8c08d"/><stop offset=".27" stop-color="#bd6e83"/><stop offset=".57" stop-color="#642d57"/><stop offset="1" stop-color="#221b33"/></radialGradient>
      <radialGradient id="core"><stop stop-color="#fff6c3"/><stop offset=".37" stop-color="#ffd59d"/><stop offset="1" stop-color="#de836b" stop-opacity="0"/></radialGradient>
      <linearGradient id="gill" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff2b1"/><stop offset=".37" stop-color="#efac89"/><stop offset="1" stop-color="#ba6b9e" stop-opacity=".25"/></linearGradient>
      <radialGradient id="well"><stop stop-color="#253245"/><stop offset="1" stop-color="#111623"/></radialGradient>
      <linearGradient id="apron" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#604953"/><stop offset=".47" stop-color="#303040"/><stop offset="1" stop-color="#201c31"/></linearGradient>
      <clipPath id="gate"><circle cx="210" cy="133" r="84"/></clipPath>
    </defs>
    <path d="M46 83L102 31L165 22H255L320 32L375 83V182L319 230L255 240H165L102 229L46 182Z" fill="#191823" stroke="#6f5563" stroke-width="1.5"/>
    <path d="M58 87L110 40L165 30H256L314 40L362 87V177L314 221L255 230H165L110 221L58 177Z" fill="url(#apron)" stroke="#b18a8e" stroke-opacity=".57"/>
    <path d="M65 92L102 59M65 173L102 207M354 92L319 59M354 173L319 207" stroke="#bb927e" stroke-opacity=".55"/>
    <path d="M74 122H105M74 130H100M74 138H100M74 146H105M315 122H346M320 130H346M320 138H346M315 146H346" stroke="#dbc0a4" stroke-opacity=".38"/>
    <circle cx="210" cy="135" r="106" fill="#161322" stroke="#13111c" stroke-width="8"/>
    <circle cx="210" cy="133" r="101" fill="url(#well)" stroke="#806174" stroke-width="2.4"/>
    <g class="crown" stroke="#e5c29a">${marks}<circle cx="210" cy="133" r="113" fill="none" stroke="#5e4d62" stroke-width=".8"/><circle cx="210" cy="133" r="95" fill="none" stroke="#ae8989" stroke-opacity=".48" stroke-width="1" stroke-dasharray="2 7"/></g>
    <circle cx="210" cy="133" r="87" fill="#1e1930" stroke="#121322" stroke-width="7"/>
    <g clip-path="url(#gate)">
      <circle cx="210" cy="133" r="84" fill="#221b32"/>
      <g class="bloom"><circle cx="210" cy="133" r="82" fill="url(#lamp)"/>${ribs}<circle cx="210" cy="133" r="40" fill="url(#core)"/><g class="spores">${spores}</g></g>
      ${blades}
    </g>
    <circle cx="210" cy="133" r="84" fill="none" stroke="#fbe3ad" stroke-opacity=".57" stroke-width="1.35"/>
    <g class="clutch"><path d="M191 28V15L200 10H222L230 15V28L224 35H196Z" fill="#533d50" stroke="#ddb295" stroke-width="1.1"/><path d="M198 18H222M198 22H222M198 26H222" stroke="#f1c194" stroke-opacity=".72"/></g>
    <g fill="#241e2c" stroke="#b48d8a"><circle cx="72" cy="93" r="3.7"/><circle cx="348" cy="93" r="3.7"/><circle cx="72" cy="174" r="3.7"/><circle cx="348" cy="174" r="3.7"/></g>
    <path d="M134 247H286" stroke="#c89ca4" stroke-opacity=".4"/>
    <text x="210" y="258" text-anchor="middle" fill="#e1bbba" font-size="8" font-family="monospace" letter-spacing="1.7">NINE-LEAF OPTICAL ASSEMBLY</text></svg>
    <div class="feedback"><button type="button" aria-pressed="false">Lantern shutter</button><p>Release the clutch to expose the colony.</p></div></section>`;
    this.#button=root.querySelector('button');
    this.#housing=root.querySelector('section');
    this.#status=root.querySelector('.status');
    this.#button.addEventListener('click',()=>{
      this.open=!this.open;
      this.dispatchEvent(new CustomEvent('marrow-change',{detail:{open:this.open},bubbles:true,composed:true}));
    });
  }
  attributeChangedCallback(){this.#render();}
  connectedCallback(){this.#render();}
  get open(){return this.hasAttribute('open');}
  set open(value){this.toggleAttribute('open',Boolean(value));}
  #render(){
    this.#button.setAttribute('aria-pressed',String(this.open));
    this.#housing.toggleAttribute('data-open',this.open);
    this.#status.textContent=this.open?'EXPOSED':'SEALED';
  }
}
if(!customElements.get(tag))customElements.define(tag,MarrowLanternShutter);
