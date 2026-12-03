// Catálogo ERALIS: produtos cadastrados manualmente em products.json?v=5.
const grid=document.querySelector("#product-grid"),categoriesEl=document.querySelector("#categories"),searchInput=document.querySelector("#search"),countEl=document.querySelector("#product-count"),emptyEl=document.querySelector("#empty-state"),errorEl=document.querySelector("#load-error");
let products=[],selectedCategory="Todos";
const money=v=>typeof v==="number"&&Number.isFinite(v)?v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}):"";
function safeHttpUrl(v){try{const u=new URL(v);return u.protocol==="https:"?u.href:""}catch{return""}}
function safeImageUrl(v){
  const external=safeHttpUrl(v);
  if(external) return external;
  if(typeof v!=="string" || !v.trim() || v.startsWith("/") || v.startsWith("\\") || v.includes("..") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v) || v.startsWith("//")) return "";
  return v;
}
function makeCategoryFilters(){const names=[...new Set(products.filter(p=>p.active!==false&&p.category).map(p=>p.category))].sort((a,b)=>a.localeCompare(b,"pt-BR"));categoriesEl.replaceChildren();["Todos",...names].forEach(name=>{const b=document.createElement("button");b.className=`category-button${selectedCategory===name?" active":""}`;b.type="button";b.textContent=name;b.setAttribute("aria-pressed",String(selectedCategory===name));b.addEventListener("click",()=>{selectedCategory=name;makeCategoryFilters();renderProducts()});categoriesEl.append(b)})}
function createProductCard(p){
  const card=document.createElement("article");card.className="product-card";
  const wrap=document.createElement("div");wrap.className="product-image-wrap";
  const url=safeHttpUrl(p.mlUrl);
  if(url){const badge=document.createElement("span");badge.className="market-badge";badge.textContent="MERCADO LIVRE";wrap.append(badge)}
  const src=Array.isArray(p.images)?safeImageUrl(p.images[0]):"";
  if(src){const im=document.createElement("img");im.className="product-image";im.src=src;im.alt=p.name||"Produto ERALIS";im.loading="lazy";im.onerror=()=>{im.remove();const f=document.createElement("div");f.className="image-placeholder";f.textContent="E.";wrap.prepend(f)};wrap.append(im)}
  else{const f=document.createElement("div");f.className="image-placeholder";f.textContent="E.";wrap.prepend(f)}
  const info=document.createElement("div");info.className="product-info";
  const cat=document.createElement("span");cat.className="product-category";cat.textContent=p.category||"ERALIS";
  const name=document.createElement("h3");name.className="product-name";name.textContent=p.name||"Produto ERALIS";
  const desc=document.createElement("p");desc.className="product-description";desc.textContent=p.description||"";
  if(p.paymentNote){const payment=document.createElement("small");payment.className="payment-note";payment.textContent=p.paymentNote;info.append(cat,name,desc,payment)}
  const bottom=document.createElement("div");bottom.className="product-bottom";
  const price=money(p.price);
  if(price){const priceEl=document.createElement("span");priceEl.className="product-price";priceEl.textContent=price;bottom.append(priceEl);const caption=document.createElement("small");caption.className="price-caption";caption.textContent="Confira o valor atualizado no anúncio";bottom.append(caption)}
  if(url){const buy=document.createElement("a");buy.className="buy-link";buy.href=url;buy.target="_blank";buy.rel="noopener noreferrer";buy.textContent="Ver no Mercado Livre ↗";buy.setAttribute("aria-label",`Ver ${p.name||"produto"} no Mercado Livre`);bottom.append(buy)}
  if(!p.paymentNote) info.append(cat,name,desc);
  info.append(bottom);card.append(wrap,info);return card
}
function renderProducts(){const term=searchInput.value.trim().toLocaleLowerCase("pt-BR");const visible=products.filter(p=>p.active!==false&&(selectedCategory==="Todos"||p.category===selectedCategory)&&`${p.name||""} ${p.description||""} ${p.category||""}`.toLocaleLowerCase("pt-BR").includes(term));grid.replaceChildren(...visible.map(createProductCard));countEl.textContent=`${visible.length} ${visible.length===1?"produto":"produtos"}`;emptyEl.hidden=products.length>0;if(products.length>0&&visible.length===0){const msg=document.createElement("p");msg.className="empty-state";msg.textContent="Nenhum produto encontrado com esses filtros.";grid.append(msg)}}
async function loadCatalog(){
  searchInput.addEventListener("input",renderProducts);
  try{
    if(location.protocol==="file:") throw Error("Abra o catálogo por uma hospedagem (GitHub Pages/Netlify) ou servidor local; não use duplo clique no index.html.");
    const dataUrl=new URL("./products.json?v=5",document.baseURI);
    const r=await fetch(dataUrl.href,{cache:"no-store"});
    if(!r.ok) throw Error(`Não foi possível acessar ${dataUrl.pathname} (HTTP ${r.status}). Publique products.json?v=5 na mesma pasta de index.html.`);
    const d=await r.json();
    if(!Array.isArray(d)) throw Error("products.json?v=5 precisa conter uma lista JSON (começando com [ e terminando com ]).");
    products=d.filter(p=>p&&typeof p==="object"&&p.active!==false);
    makeCategoryFilters();renderProducts();
  }catch(e){
    console.error("Falha ao carregar o catálogo ERALIS:",e);
    countEl.textContent="Catálogo indisponível";
    errorEl.textContent=e.message||"Não foi possível carregar products.json?v=5. Confira se o arquivo está na mesma pasta de index.html.";
    errorEl.hidden=false;emptyEl.hidden=true;
  }
}
document.querySelector("#year").textContent=new Date().getFullYear();loadCatalog();

// Animação da impressora 3D: estrutura cartesiana, extrusor compacto e peça construída por camadas.
(function animatePrinter(){
  const canvas=document.querySelector("#printer-animation");
  if(!canvas) return;
  const ctx=canvas.getContext("2d");
  let w=0,h=0,dpr=1,raf=0;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const started=performance.now();

  function resize(){
    const rect=canvas.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=rect.width; h=rect.height;
    canvas.width=Math.max(1,Math.round(w*dpr));
    canvas.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  if("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize",resize);
  resize();

  const stroke=(x1,y1,x2,y2,color,width=2)=>{
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  };
  function draw(now){
    if(!w||!h){raf=requestAnimationFrame(draw);return;}
    const elapsed=(reduced?0:(now-started)/1000);
    const scale=Math.min(w/560,h/340);
    const ox=(w-560*scale)/2,oy=(h-340*scale)/2;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);

    const c={frame:"#9a7057",frameLight:"#c99b7e",metal:"#d8b8a0",dark:"#684b3a",
      panel:"#fdf5ee",accent:"#c77e56",accentLight:"#e6ad87",bed:"#b98c70",
      shadow:"rgba(111,75,54,.13)",white:"#fffaf5"};

    // Fundo e sombra suave
    const glow=ctx.createRadialGradient(282,168,18,282,168,220);
    glow.addColorStop(0,"rgba(255,250,245,.82)");
    glow.addColorStop(1,"rgba(255,250,245,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,560,340);
    ctx.fillStyle=c.shadow;ctx.beginPath();ctx.ellipse(282,302,190,13,0,0,Math.PI*2);ctx.fill();

    // Estrutura principal da impressora
    ctx.lineCap="round";ctx.lineJoin="round";
    ctx.strokeStyle=c.frame;ctx.lineWidth=12;
    ctx.beginPath();ctx.moveTo(128,42);ctx.lineTo(128,278);ctx.lineTo(430,278);ctx.lineTo(430,42);ctx.stroke();
    stroke(128,42,430,42,c.frameLight,12);
    stroke(141,54,417,54,"rgba(255,250,245,.8)",2);
    stroke(141,266,417,266,c.frameLight,5);

    // Travessa superior e guias lineares
    ctx.fillStyle="#d9b69c";ctx.fillRect(148,59,262,17);
    ctx.fillStyle=c.white;ctx.fillRect(153,62,252,5);
    stroke(158,86,400,86,c.dark,4);

    // Movimento do cabeçote
    const travel=reduced?0:(Math.sin(elapsed*1.35)*.5+.5);
    const headX=188+travel*170;
    const printCycle=(elapsed%9)/9;
    const layerCount=reduced?10:5+Math.floor(printCycle*13);
    const layerHeight=5.2,baseY=246;
    const topY=baseY-layerCount*layerHeight;

    // Carrinho do eixo X
    ctx.fillStyle=c.panel;ctx.strokeStyle=c.frame;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(headX-25,67,50,44,6);ctx.fill();ctx.stroke();
    ctx.fillStyle="#e9d5c5";ctx.fillRect(headX-17,75,34,7);
    ctx.fillStyle=c.frameLight;ctx.fillRect(headX-7,82,14,21);

    // Corpo do extrusor: bloco retangular, sem elementos triangulares
    ctx.fillStyle="#d6b49a";ctx.strokeStyle=c.dark;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(headX-13,101,26,37,4);ctx.fill();ctx.stroke();
    ctx.fillStyle="#9c7258";ctx.fillRect(headX-9,108,18,17);
    ctx.fillStyle="#f4dfcf";ctx.fillRect(headX-6,111,12,11);
    // Garganta e bico cilíndrico/vertical, sem ponta em triângulo
    ctx.fillStyle=c.dark;ctx.fillRect(headX-4,138,8,12);
    ctx.fillStyle=c.accent;ctx.fillRect(headX-3,150,6,7);
    ctx.fillStyle=c.accentLight;ctx.beginPath();ctx.arc(headX,158,3,0,Math.PI*2);ctx.fill();

    // Filamento de alimentação e carretel
    ctx.strokeStyle=c.frameLight;ctx.lineWidth=7;
    ctx.beginPath();ctx.arc(82,105,29,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#f9e9dc";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(82,105,15,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=c.frame;ctx.beginPath();ctx.arc(82,105,5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=c.accent;ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(82,76);ctx.bezierCurveTo(94,43,headX-40,42,headX-8,66);ctx.stroke();

    // Mesa aquecida
    ctx.fillStyle=c.dark;ctx.beginPath();ctx.roundRect(157,254,244,10,3);ctx.fill();
    ctx.fillStyle="#d9b49b";ctx.fillRect(148,264,262,9);
    ctx.fillStyle="#f8e7da";ctx.fillRect(158,266,242,3);
    ctx.fillStyle=c.frame;ctx.fillRect(270,273,18,8);

    // Peça impressa: corpo em camadas elípticas progressivas
    const widthAt=(i)=>Math.max(36,88-i*2.1);
    for(let i=0;i<layerCount;i++){
      const yy=baseY-i*layerHeight;
      const rx=widthAt(i);
      ctx.beginPath();ctx.ellipse(279,yy,rx,7,0,0,Math.PI*2);
      ctx.fillStyle=i===layerCount-1?c.accentLight:c.accent;ctx.fill();
      ctx.strokeStyle="#a96e4d";ctx.lineWidth=1;ctx.stroke();
      // Linhas finas de deposição para evidenciar as camadas
      if(i%2===0) stroke(279-rx*.62,yy,279+rx*.62,yy,"rgba(255,239,225,.42)",1);
    }

    // Traço de filamento até o ponto de impressão; termina no topo da peça
    const nozzleX=headX;
    const depositing=Math.abs(nozzleX-279)<widthAt(layerCount-1)+18;
    if(depositing){
      ctx.setLineDash([3,3]);stroke(nozzleX,159,nozzleX,Math.max(166,topY-2),"rgba(199,126,86,.75)",1.7);ctx.setLineDash([]);
      ctx.fillStyle=c.accent;ctx.beginPath();ctx.arc(nozzleX,Math.max(166,topY-2),2.6,0,Math.PI*2);ctx.fill();
    }

    // Detalhes frontais discretos
    ctx.fillStyle=c.dark;
    [[128,42],[430,42],[128,278],[430,278]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();});
    ctx.restore();
    raf=requestAnimationFrame(draw);
  }
  raf=requestAnimationFrame(draw);
})();
