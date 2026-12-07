/* BEIT HATZIRAH — Museo digital del Mishkán y del Beit Hamikdash (versión 0.31).
   Portada, reconstrucción interactiva con varias vistas, recorrido por los espacios, fichas completas, Beit Hamikdash
   (Primer y Segundo Templo), planos, comparador histórico, diccionario especializado, sacerdocio y vestiduras,
   materiales y medidas, juegos de aprendizaje e integración con el Moreh. Las secciones anteriores del módulo
   (servicio y festividades) se conservan. Cada dato indica su fuente; lo no descrito se señala como representación. */
(function () {
  'use strict';
  /*CSS-MUSEO*/const MK_CSS = ".mk-svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}.mk-svg .mk-sel{cursor:pointer;transition:filter var(--t-med),opacity var(--t-med)}.mk-svg .mk-sel:hover,.mk-svg .mk-sel:focus{filter:brightness(1.12) drop-shadow(0 0 1.2px #fff6d0);outline:none}.mk-svg .mk-sel.on{filter:brightness(1.18) drop-shadow(0 0 2px #FFD36B) drop-shadow(0 0 4px #FFC24A);animation:mk-pulse 1.6s ease-in-out infinite}@keyframes mk-pulse{50%{filter:brightness(1.3) drop-shadow(0 0 3px #FFD36B) drop-shadow(0 0 7px #FFC24A)}}.mk-lbl{font-family:var(--sans);font-size:2.2px;fill:#3a2a18;text-anchor:middle;font-weight:600;paint-order:stroke;stroke:#fbf3e2;stroke-width:.45px;stroke-linejoin:round;pointer-events:none}.mk-lbl.he{font-family:var(--hebrew);font-size:2.6px;fill:#6B4F1D}.mk-lbl.mk-sm{font-size:1.6px}.mk-lbl-c{font-size:4px}.mk-interior .mk-lbl,.mk-santisimo .mk-lbl{font-size:4px;fill:#F6E7C8;stroke:none}.mk-det .mk-lbl{font-size:7px;stroke:none;fill:#5E5546}.mk-t2 .mk-lbl{font-size:5px}.mk-t2 .mk-lbl.mk-sm{font-size:4px}.mk-t2 .mk-lbl.he{font-size:5.5px}.mk-l-v{writing-mode:vertical-rl}.mk-med path{stroke:#8A6A2E;stroke-width:.25;fill:none}.mk-med text{font-family:var(--sans);font-size:1.9px;fill:#6B4F1D;text-anchor:middle;font-weight:600}.mk-rosa text{font-family:var(--sans);font-size:2.6px;font-weight:800;fill:#8A6A2E}.mk-t2 .mk-rosa text{font-size:6px}.mk-slot{fill:rgba(255,255,255,.35);stroke:#8A6A2E;stroke-width:.35;stroke-dasharray:1 .6;cursor:pointer}.mk-slot.done{fill:rgba(47,107,79,.25);stroke:#2F6B4F;stroke-dasharray:none}.mk-hero{display:grid;gap:0;margin:14px 0 6px;border-radius:var(--r-xl);overflow:hidden;background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-card)}.mk-hero-img{background:#F3E2C3;cursor:pointer;min-height:180px}.mk-hero-img .mk-svg{max-height:340px}.mk-hero-t{padding:18px 20px 20px}.mk-hero-t .he{font-size:1.7rem;color:var(--accent-strong);margin:0;text-align:right}.mk-hero-t h2{margin:2px 0 8px;font-size:1.5rem}.mk-hero-t p{color:var(--text-2);line-height:1.6}@media (min-width:900px){.mk-hero{grid-template-columns:1.25fr 1fr;align-items:stretch}.mk-hero-img .mk-svg{max-height:none;height:100%;object-fit:cover}.mk-hero-t{padding:26px 28px;align-self:center}}.mk-espacios{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.mk-espacios a{position:relative;display:grid;gap:2px;padding:14px;border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1);text-decoration:none;color:var(--text);text-align:right;transition:transform var(--t-fast),border-color var(--t-med)}.mk-espacios a:active{transform:scale(.97)}.mk-espacios .he{font-size:1.15rem;color:var(--accent-strong)}.mk-espacios b{font-size:.86rem;text-align:left;font-family:var(--sans);font-weight:600}.mk-letra{position:absolute;left:12px;top:10px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--gold-grad);color:#2a1d0c!important;font-size:.95rem!important}@media (min-width:700px){.mk-espacios{grid-template-columns:repeat(3,1fr)}}@media (min-width:1180px){.mk-espacios{grid-template-columns:repeat(6,1fr)}}.mk-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.mk-card{display:grid;gap:3px;align-content:start;padding:14px;border-radius:var(--r-card);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-card);text-decoration:none;color:var(--text);min-height:118px;transition:transform var(--t-med),box-shadow var(--t-med)}@media (hover:hover){.mk-card:hover{transform:translateY(-2px);box-shadow:var(--sh-pop)}}.mk-card-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent)}.mk-card-ic svg{width:21px;height:21px}.mk-card b{font-size:.95rem;line-height:1.25}.mk-card small{font-size:.76rem;color:var(--muted);line-height:1.35}.mk-card em{font-style:normal;font-family:var(--sans);font-size:.72rem;color:var(--accent);font-weight:600}@media (min-width:700px){.mk-grid{grid-template-columns:repeat(4,1fr)}}.mk-nota{display:block;font-family:var(--sans);font-size:.8rem;color:var(--muted);line-height:1.5;margin:14px 2px}.mk-nota svg{width:16px;height:16px;vertical-align:-3px;margin-right:6px;color:var(--accent)}.mk-src{display:inline-block;padding:2px 8px;border-radius:999px;font-family:var(--sans);font-size:.68rem;font-weight:700;letter-spacing:.02em;vertical-align:middle;border:1px solid transparent;white-space:nowrap}.mk-src-tora{background:color-mix(in srgb,#C6A15B 22%,var(--card));color:#6B4F1D;border-color:color-mix(in srgb,#C6A15B 50%,transparent)}.mk-src-historicos{background:color-mix(in srgb,#7A5B41 18%,var(--card));color:#5a4030}.mk-src-brit{background:color-mix(in srgb,#3B5970 16%,var(--card));color:#2f4a5e}.mk-src-tradicion{background:color-mix(in srgb,#6B2E62 14%,var(--card));color:#5a2752}.mk-src-historia{background:color-mix(in srgb,#5E7F69 16%,var(--card));color:#3d5a47}.mk-src-arqueologia{background:color-mix(in srgb,#9A6A12 16%,var(--card));color:#7a530c}.mk-src-reconstruccion{background:transparent;color:var(--muted);border:1px dashed var(--line-strong)}:root[data-theme=\"dark\"] .mk-src:not(.mk-src-reconstruccion){color:var(--text)}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .mk-src:not(.mk-src-reconstruccion){color:var(--text)}}.mk-wide.wrap{max-width:1180px}.mk-explora{display:grid;gap:14px;margin-top:10px}@media (min-width:1000px){.mk-explora{grid-template-columns:minmax(0,1fr) 340px;align-items:start}.mk-panel{position:sticky;top:76px}}.mk-vistas{grid-template-columns:repeat(6,1fr);margin:8px 0}.mk-vistas button{font-size:.78rem;padding:8px 2px}.mk-stage{position:relative;overflow:hidden;border-radius:var(--r-lg);background:#F3E7D2;border:1px solid var(--line);box-shadow:var(--sh-card);touch-action:none}.mk-pz{transform-origin:50% 50%;transition:transform .12s ease-out;will-change:transform}.mk-stage-sm{border-radius:var(--r-lg);overflow:hidden;background:#F3E7D2;border:1px solid var(--line)}.mk-ctrl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}.mk-ctrl .icon-btn{background:var(--card);border:1px solid var(--line);font-size:1.1rem;font-weight:700}.mk-hint{font-family:var(--sans);font-size:.76rem;color:var(--muted)}.mk-panel{border-radius:var(--r-lg);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-card);padding:16px;animation:bh-rise .3s var(--ease-out)}.mk-panel-empty{text-align:center;color:var(--muted)}.mk-panel-empty svg{width:30px;height:30px;color:var(--accent)}.mk-p-he{font-size:2rem;margin:0;color:var(--accent-strong);text-align:right;line-height:1.3}.mk-p-tr{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:0;font-family:var(--sans);font-size:.85rem;color:var(--muted);font-style:italic}.mk-pcard h3{margin:4px 0 6px}.mk-pcard p{font-size:.94rem;line-height:1.55}.mk-dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0;font-size:.9rem}.mk-dl dt{font-family:var(--sans);font-size:.74rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.06em;padding-top:2px}.mk-dl dd{margin:0}.mk-dl-full{grid-template-columns:1fr}.mk-dl-full dd{margin-bottom:10px}@media (min-width:700px){.mk-dl-full{grid-template-columns:170px 1fr}}.mk-refs{font-size:.88rem;line-height:1.7}.mk-sec{margin:14px 0;padding:16px;border-radius:var(--r-lg);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1)}.mk-sec h3{margin:0 0 8px;font-size:1.05rem}.mk-repr{font-size:.86rem;color:var(--muted)}.mk-repr-sec{border-style:dashed;background:transparent;box-shadow:none}.mk-paso{font-family:var(--sans);font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-top:14px}.mk-paso .he{font-size:1.1rem;margin-right:4px}.mk-esp-hero,.mk-ficha-hero{display:grid;gap:14px;margin:10px 0}@media (min-width:860px){.mk-esp-hero,.mk-ficha-hero{grid-template-columns:1.1fr 1fr;align-items:center}}.mk-ficha-img{padding:10px;background:linear-gradient(160deg,#F7EEDC,#EADBBE)}.mk-ficha-img .mk-det{max-height:300px;margin:0 auto}.mk-ficha-t h2{margin:4px 0}.mk-say{min-height:34px;padding:6px 12px;font-size:.8rem}.mk-tags{display:flex;gap:6px;flex-wrap:wrap}.mk-units{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}.mk-conv{display:block;font-family:var(--sans);font-size:.86rem;color:var(--text-2)}.mk-conv em,.mk-est{font-style:normal;font-size:.7rem;font-weight:700;color:var(--warn);background:var(--warn-bg);padding:1px 7px;border-radius:999px;margin-left:4px}.mk-partes{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.mk-partes>div{display:grid;gap:1px;padding:10px;border-radius:12px;background:var(--surface);border:1px solid var(--line);text-align:center}.mk-partes .he{font-size:1.25rem;color:var(--accent-strong)}.mk-partes small{font-family:var(--sans);font-size:.72rem;color:var(--muted);font-style:italic}.mk-partes b{font-size:.82rem;font-weight:600}.mk-partes a{font-size:.74rem}.mk-objs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.mk-obj{display:grid;gap:2px;padding:10px;border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1);text-decoration:none;color:var(--text);text-align:center;transition:transform var(--t-fast),box-shadow var(--t-med)}@media (hover:hover){.mk-obj:hover{transform:translateY(-2px);box-shadow:var(--sh-card)}}.mk-obj-img{display:block;height:96px;border-radius:10px;overflow:hidden;background:linear-gradient(160deg,#F7EEDC,#EADBBE);margin-bottom:4px}.mk-obj-img .mk-svg{height:100%;width:100%;object-fit:contain}.mk-obj .he{font-size:1.1rem;color:var(--accent-strong)}.mk-obj b{font-size:.86rem;line-height:1.25}.mk-obj small{font-family:var(--sans);font-size:.7rem;color:var(--muted)}@media (min-width:700px){.mk-objs{grid-template-columns:repeat(3,1fr)}}@media (min-width:1180px){.mk-objs{grid-template-columns:repeat(4,1fr)}}.mk-conc-mini{display:flex;flex-wrap:wrap;gap:8px}.mk-conc-mini a{display:grid;padding:8px 12px;border-radius:12px;background:var(--surface);border:1px solid var(--line);text-decoration:none;color:var(--text);text-align:center}.mk-conc-mini .he{font-size:1.2rem;color:var(--accent-strong)}.mk-conc-mini small{font-size:.74rem;color:var(--muted)}.mk-moreh{margin:16px 0;padding:14px 16px;border-radius:var(--r-lg);background:linear-gradient(135deg,color-mix(in srgb,var(--secondary) 10%,var(--card)),var(--card));border:1px solid var(--line)}.mk-moreh-t{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-weight:600}.mk-moreh-t svg{width:18px;height:18px;color:var(--accent)}.mk-nav{display:flex;justify-content:space-between;gap:10px;margin:18px 0}.mk-dist{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0}.mk-dist a{display:grid;gap:4px;padding:14px;border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1);text-decoration:none;color:var(--text)}.mk-dist .he{font-size:1.3rem;color:var(--accent-strong);text-align:right}.mk-dist small{font-size:.8rem;color:var(--muted)}.mk-dist .mk-src{justify-self:start}@media (min-width:860px){.mk-dist{grid-template-columns:repeat(4,1fr)}}.mk-etapas{padding-left:20px;display:grid;gap:10px;line-height:1.55}.mk-leyenda h4{margin:0 0 8px}.mk-leyenda p{display:flex;align-items:center;gap:8px;margin:4px 0;font-family:var(--sans);font-size:.84rem}.mk-leyenda i{width:22px;height:14px;border-radius:4px;flex:none}.mk-leyenda i.dot{width:10px;height:10px;border-radius:50%;background:#8C5A2E;margin:0 6px}.mk-small{font-family:var(--sans);font-size:.78rem;color:var(--muted);line-height:1.5}.mk-imgs3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.mk-imgs3 figure{margin:0;border-radius:var(--r-md);overflow:hidden;background:#F3E7D2;border:1px solid var(--line)}.mk-imgs3 figcaption{font-family:var(--sans);font-size:.72rem;font-weight:600;text-align:center;padding:4px;background:var(--card)}.mk-cmp{margin:14px 0}.mk-cmp h3{margin:0 0 8px}.mk-cmp-g{display:grid;gap:10px}@media (min-width:760px){.mk-cmp-g{grid-template-columns:repeat(3,1fr)}}.mk-cmp-c{padding:14px;border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1);animation:bh-rise .3s var(--ease-out)}.mk-cmp-c h4{margin:0 0 6px;font-family:var(--sans);font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}.mk-none{color:var(--faint);font-style:italic}.mk-table-wrap{overflow-x:auto;margin:14px 0;border-radius:var(--r-md);border:1px solid var(--line);background:var(--card)}.mk-table{width:100%;border-collapse:collapse;font-size:.86rem;min-width:620px}.mk-table th,.mk-table td{padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left}.mk-table thead th{font-family:var(--sans);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);background:var(--surface)}.mk-table tbody th{font-weight:600}.mk-intro{color:var(--text-2);margin:12px 0}.mk-intro-card{text-align:center;padding:20px;margin:14px 0;border-radius:var(--r-xl);background:var(--hero-grad);border:1px solid var(--line);box-shadow:var(--sh-card)}.mk-intro-card .he{font-size:1.5rem;color:var(--accent-strong);margin:0}.mk-intro-card h2{margin:4px 0}.mk-intro-card p{max-width:40em;margin:6px auto 0;color:var(--text-2)}.mk-conc{display:grid;gap:10px;margin:12px 0}@media (min-width:760px){.mk-conc{grid-template-columns:1fr 1fr}}@media (min-width:1180px){.mk-conc{grid-template-columns:1fr 1fr 1fr}}.mk-concepto{padding:14px 16px;border-radius:var(--r-lg);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1)}.mk-concepto.on{border-color:var(--bh-dorado);box-shadow:0 0 0 3px var(--accent-soft)}.mk-concepto header{display:flex;justify-content:space-between;align-items:center}.mk-concepto header .he{font-size:1.8rem;margin:0;color:var(--accent-strong)}.mk-c-tr{margin:0;font-family:var(--sans);font-style:italic;color:var(--muted);font-size:.84rem}.mk-concepto h4{margin:4px 0}.mk-concepto p{font-size:.9rem;line-height:1.5;margin:4px 0}.mk-kehuna{display:grid;gap:14px}@media (min-width:860px){.mk-kehuna{grid-template-columns:minmax(0,380px) 1fr;align-items:start}}.mk-kohen-st{background:radial-gradient(circle at 50% 30%,#FBF3E2,#EADBBE);margin-top:8px}.mk-kohen-st .mk-svg{max-height:440px;margin:0 auto}.mk-ves{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}.mk-ves-i{display:grid;gap:2px;padding:12px;border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);box-shadow:var(--sh-1);text-decoration:none;color:var(--text);transition:border-color var(--t-med),box-shadow var(--t-med)}.mk-ves-i .he{font-size:1.25rem;color:var(--accent-strong);text-align:right}.mk-ves-i small{font-size:.74rem;color:var(--muted)}.mk-ves-i.on{border-color:var(--bh-dorado);box-shadow:0 0 0 3px var(--accent-soft)}.mk-mats{display:grid;gap:8px}.mk-mat{border-radius:var(--r-md);background:var(--card);border:1px solid var(--line);padding:4px 14px}.mk-mat summary{display:flex;align-items:center;gap:10px;padding:10px 0;cursor:pointer;list-style:none}.mk-mat summary::-webkit-details-marker{display:none}.mk-mat summary i{width:26px;height:26px;border-radius:8px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}.mk-mat summary .he{font-size:1.1rem;color:var(--accent-strong)}.mk-mat summary b{flex:1;font-size:.92rem}.mk-mat summary small{font-family:var(--sans);font-size:.74rem;color:var(--muted)}.mk-q-img{max-width:320px;margin:0 auto 12px;border-radius:var(--r-md);overflow:hidden;background:linear-gradient(160deg,#F7EEDC,#EADBBE)}.mk-q-sm{max-width:220px}.mk-reto{font-size:1.05rem}.mk-reto .he{font-size:1.2rem;color:var(--accent-strong);margin-left:6px}.mk-build{touch-action:manipulation}.mk-fichas{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.mk-ficha{display:grid;gap:1px;padding:8px 12px;border-radius:12px;border:1px solid var(--accent);background:var(--card);font:inherit;font-size:.82rem;color:var(--text);text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}.mk-ficha .he{font-size:1.1rem;color:var(--accent-strong)}.mk-ficha.sel{background:var(--accent);color:var(--on-accent)}.mk-ficha.sel .he{color:var(--on-accent)}.mk-ficha.ghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%) rotate(-3deg);box-shadow:var(--sh-pop)}.mk-seq{min-height:40px;padding:10px 10px 10px 30px;border-radius:var(--r-md);border:2px dashed var(--line);display:grid;gap:4px}.mk-seq .he{color:var(--accent-strong);margin-left:6px}@media (max-width:759px){.mk-table-wrap{overflow:visible;border:0;background:none}.mk-table{min-width:0;font-size:.9rem}.mk-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.mk-table,.mk-table tbody,.mk-table tr,.mk-table th,.mk-table td{display:block}.mk-table tr{background:var(--card);border:1px solid var(--line);border-radius:var(--r-md);box-shadow:var(--sh-1);margin:0 0 12px;overflow:hidden}.mk-table tbody th{font-family:var(--serif);font-size:1.05rem;padding:12px 14px 8px;border-bottom:1px solid var(--line);background:var(--surface)}.mk-table td{padding:10px 14px;border-bottom:1px dashed var(--line)}.mk-table td:last-child{border-bottom:0}.mk-table td::before{content:attr(data-l);display:block;font-family:var(--sans);font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);font-weight:600;margin-bottom:3px}}.mk-vistas.mk-vistas4{grid-template-columns:repeat(4,1fr)}@media (max-width:599px){.mk-vistas.mk-vistas4{grid-template-columns:repeat(2,1fr);border-radius:18px}.mk-vistas.mk-vistas4 button{border-radius:13px;padding:9px 4px}}.mk-vistas button{white-space:nowrap}@media (max-width:379px){.mk-vistas:not(.mk-vistas4){grid-template-columns:repeat(3,1fr);border-radius:18px}.mk-vistas:not(.mk-vistas4) button{border-radius:13px}}";/*CSS-MUSEO-FIN*/
  (function () { if (document.getElementById('mk-estilos')) return; const st = document.createElement('style'); st.id = 'mk-estilos'; st.textContent = MK_CSS; document.head.appendChild(st); })();
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const A = () => EXT.mishkanArte;
  let M = null;
  const data = async () => { if (!M) { M = await B.getJSON('mishkan-museo.json'); M.by = {}; M.objetos.forEach(o => { M.by[o.id] = o; }); M.old = {}; M.objetos.forEach(o => { if (o.old) M.old[o.old] = o.id; }); } return M; };
  const tr = h => (EXT.translit ? EXT.translit(h) : '');
  const refA = r => '<a href="#' + B.refRoute(r) + '">' + esc(B.refLabel(r)) + '</a>';
  const FB = { tora: 'Torá', historicos: 'Libros históricos', brit: 'Brit Hadashá', tradicion: 'Tradición judía', historia: 'Historia antigua', arqueologia: 'Arqueología', reconstruccion: 'Reconstrucción' };
  const badge = f => '<span class="mk-src mk-src-' + f + '" title="' + esc((M && M.fuentes[f]) || '') + '">' + FB[f] + '</span>';
  const ic = n => (EXT.icon ? EXT.icon(n) : '');
  const say = h => { if (EXT.sayHe) EXT.sayHe(h.replace(/[֑-֯]/g, ''), .8); };
  const MOQ = [['significa', '¿Qué significa este concepto?'], ['donde', '¿Dónde aparece en la Torá?'], ['funcion', '¿Cuál era su función?'], ['materiales', '¿Qué materiales se utilizaban?'], ['medidas', '¿Qué medidas tenía?'], ['pronuncia', '¿Cómo se pronuncia?'], ['relacion', '¿Qué relación tiene con otros elementos?']];
  const morehBtns = o => '<div class="mk-moreh"><p class="mk-moreh-t">' + ic('chat') + 'Preguntar al Moreh</p><div class="chips">' + MOQ.map(([k, q]) => '<button class="chip" data-act="mk-moreh" data-id="' + o.id + '" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') + '</div></div>';
  const SAVE = (k, v) => B.Store.set('mishkan:' + k, v); const GET = (k, d) => B.Store.get('mishkan:' + k, d);

  /* ================= PORTADA ================= */
  async function vPortada() {
    await data();
    const card = (href, icon, t, d) => '<a class="mk-card" href="#' + href + '"><span class="mk-card-ic">' + ic(icon) + '</span><b>' + t + '</b><small>' + d + '</small></a>';
    const espacios = [['hejatzer', 'א', 'הֶחָצֵר', 'El atrio'], ['mizbeaj-haola', 'ב', 'מִזְבַּח הָעֹלָה', 'Altar de los holocaustos'], ['kiyor', 'ג', 'כִּיּוֹר', 'La fuente de bronce'], ['ohel-moed', 'ד', 'אֹהֶל מוֹעֵד', 'Tienda de Reunión'], ['kodesh', 'ה', 'הַקֹּדֶשׁ', 'El Lugar Santo'], ['kodesh-hakodashim', 'ו', 'קֹדֶשׁ הַקֳּדָשִׁים', 'El Lugar Santísimo']];
    B.view().innerHTML = B.top('Mishkán y Beit Hamikdash', { back: 'menu' }) + '<div class="wrap mk">' +
      '<section class="mk-hero"><div class="mk-hero-img" data-act="mk-go" data-go="mishkan-explorar">' + A().portada() + '</div><div class="mk-hero-t"><p class="he" lang="he">מִשְׁכָּן וּבֵית הַמִּקְדָּשׁ</p><h2>Mishkán y Beit Hamikdash</h2>' +
      '<p>El Mishkán fue el santuario transportable que Israel construyó en el desierto «conforme al modelo» mostrado a Moshé (Shemot 25:9). Siglos después, Shelomó edificó el Beit Hamikdash en Jerusalén; tras el exilio se levantó el Segundo Templo. Este museo reconstruye ambos a partir del texto bíblico y distingue siempre lo que describe la Torá de lo que es reconstrucción.</p>' +
      '<div class="btns"><a class="btn solid" href="#mishkan-explorar">' + ic('search') + 'Explorar el Mishkán</a><a class="btn" href="#mishkan-templo">' + ic('temple') + 'Explorar el Beit Hamikdash</a><a class="btn" href="#mishkan-conceptos">' + ic('book') + 'Aprender los conceptos en hebreo</a></div></div></section>' +
      '<div class="group-title"><h3>Recorrido por los espacios</h3><span class="he" lang="he">מִן הַשַּׁעַר אֶל הַקֹּדֶשׁ</span></div><div class="mk-espacios">' +
      espacios.map(([id, l, h, t]) => '<a href="#mishkan-espacio-' + id + '"><span class="mk-letra he" lang="he">' + l + '</span><span class="he" lang="he">' + h + '</span><b>' + t + '</b></a>').join('') + '</div>' +
      '<div class="group-title"><h3>Salas del museo</h3></div><div class="mk-grid">' +
      card('mishkan-planos', 'map', 'Planos arquitectónicos', 'Mishkán, Primer y Segundo Templo, con medidas y nombres hebreos') +
      card('mishkan-kehuna', 'cap', 'El sacerdocio · הַכְּהֻנָּה', 'Kohanim, Kohen Gadol y sus vestiduras') +
      card('mishkan-objetos', 'spark', 'Objetos y estructura', 'Fichas completas con hebreo, medidas y referencias') +
      card('mishkan-materiales', 'tool', 'Materiales y medidas', 'Oro, plata, bronce, acacia, telas y conversor de codos') +
      card('mishkan-comparar', 'books', 'Comparador histórico', 'Mishkán, Primer Templo y Segundo Templo') +
      card('mishkan-conceptos', 'book', 'Diccionario del santuario', M.conceptos.length + ' conceptos en hebreo') +
      card('mishkan-aprender', 'games', 'Aprende jugando', 'Siete juegos con puntuación y explicaciones') +
      card('mishkan-servicio', 'calendar', 'Servicio y festividades', 'Shabat, moedim y Yom Kipur') + '</div>' +
      '<p class="mk-nota">' + ic('pen') + 'Las imágenes del museo son reconstrucciones originales de Beit Hatzirah, dibujadas a escala a partir de las medidas del texto. Lo que la Torá no describe se indica en cada ficha como decisión de representación.</p></div>';
  }

  /* ================= EXPLORAR: reconstrucción con varias vistas ================= */
  const VISTAS = [['exterior', 'Exterior'], ['superior', 'Superior'], ['frontal', 'Frontal'], ['corte', 'Corte'], ['interior', 'Interior'], ['santisimo', 'Santísimo']];
  let EX = { v: 'exterior', a: 2, sel: null, s: 1, x: 0, y: 0 };
  function vistaSVG(v) {
    if (v === 'exterior') return A().escena({ angle: EX.a });
    if (v === 'corte') return A().escena({ angle: EX.a, corte: true });
    if (v === 'superior') return A().planoMishkan({ labels: true, he: true });
    if (v === 'frontal') return A().frontal(); if (v === 'interior') return A().interior(); return A().santisimo();
  }
  async function vExplorar(p) {
    await data(); if (p && p[2] && VISTAS.some(x => x[0] === p[2])) EX.v = p[2];
    B.view().innerHTML = B.top('Explorar el Mishkán', { back: 'mishkan' }) + '<div class="wrap mk mk-wide"><div class="mk-explora">' +
      '<div class="mk-stage-wrap"><div class="seg mk-vistas" role="tablist">' + VISTAS.map(([k, t]) => '<button role="tab" data-act="mk-vista" data-v="' + k + '" aria-pressed="' + (EX.v === k) + '">' + t + '</button>').join('') + '</div>' +
      '<div class="mk-stage" id="mk-stage"><div class="mk-pz" id="mk-pz">' + vistaSVG(EX.v) + '</div></div>' +
      '<div class="mk-ctrl"><button class="icon-btn" data-act="mk-zoom" data-d="1" aria-label="Acercar">＋</button><button class="icon-btn" data-act="mk-zoom" data-d="-1" aria-label="Alejar">－</button><button class="icon-btn" data-act="mk-zoom" data-d="0" aria-label="Vista completa">' + ic('ret') + '</button>' +
      (['exterior', 'corte'].includes(EX.v) ? '<button class="btn" data-act="mk-girar">' + ic('ret') + 'Girar 90°</button>' : '') + '<span class="mk-hint">Toca un elemento para ver su ficha. Pellizca o usa la rueda para acercar.</span></div><p class="mk-nota">' + nota(EX.v) + '</p></div>' +
      '<aside class="mk-panel" id="mk-panel">' + (EX.sel && M.by[EX.sel] ? panel(M.by[EX.sel]) : '<div class="mk-panel-empty">' + ic('search') + '<p><b>Selecciona un elemento</b></p><p>Cada objeto, espacio y cortina de la reconstrucción se puede tocar.</p><div class="chips">' + ['mizbeaj-haola', 'kiyor', 'ohel-moed', 'menora', 'aron'].map(id => '<button class="chip" data-act="mk-pick" data-id="' + id + '">' + esc(M.by[id].es) + '</button>').join('') + '</div></div>') + '</aside></div></div>';
    pz(); marcar();
  }
  const nota = v => ({ exterior: 'Vista exterior a escala (1 codo = 1 unidad). Columnas, cortinas, altar y kiyor según Shemot 27 y 30; el techo plano y la forma del kiyor son decisiones de representación.', corte: 'Corte del Ohel Moed sin el techo ni las paredes norte y oriental: tablas, barras, basas de plata, velo y objetos en su lugar (Shemot 26:35, 40:22-26).', superior: 'Plano a escala. La tienda de 30 × 10 codos y el Lugar Santísimo de 10 × 10 son la reconstrucción habitual deducida de las tablas (Shemot 26).', frontal: 'Fachada oriental del Ohel Moed: cinco columnas de acacia recubiertas de oro sobre basas de bronce, con la cortina bordada (masaj) de tejelet, argaman, tolaat shani y lino torzal (Shemot 26:36-37).', interior: 'El Lugar Santo mirando hacia el velo: la Menorá al sur (izquierda), la mesa de los panes al norte (derecha) y el altar del incienso delante del velo (Shemot 26:35; 30:6). Los colores del techo representan las cortinas de lino con tejelet, argaman y tolaat shani.', santisimo: 'El Lugar Santísimo se representa de forma sobria: el Arca con la kaporet. La Torá no describe la figura de los querubines, por eso solo se dibujan sus alas extendidas hacia arriba (Shemot 25:20).' }[v] || '');
  function panel(o) {
    return '<div class="mk-pcard"><p class="he mk-p-he" lang="he">' + esc(o.he) + '</p><p class="mk-p-tr">' + esc(tr(o.he)) + ' <button class="icon-btn" data-act="mk-say" data-h="' + esc(o.he) + '" aria-label="Escuchar">' + ic('speaker') + '</button></p><h3>' + esc(o.es) + '</h3>' + badge(o.fuente) +
      '<p>' + esc(o.desc) + '</p><dl class="mk-dl"><dt>Función</dt><dd>' + esc(o.funcion) + '</dd><dt>Medidas</dt><dd>' + esc(o.medidas) + '</dd></dl><p class="mk-refs">' + o.refs.slice(0, 3).map(refA).join(' · ') + '</p>' +
      '<div class="btns"><a class="btn solid" href="#mishkan-obj-' + o.id + '">Ficha completa</a><button class="btn" data-act="mk-moreh" data-id="' + o.id + '" data-q="¿Qué significa este concepto?">' + ic('chat') + 'Preguntar al Moreh</button></div></div>';
  }
  function marcar() { document.querySelectorAll('#mk-stage .mk-sel').forEach(g => g.classList.toggle('on', g.dataset.id === EX.sel || (EX.sel === 'ohel-moed' && ['cubiertas', 'masaj', 'tablas'].includes(g.dataset.id)) || (EX.sel === 'kodesh-hakodashim' && g.dataset.id === 'aron'))); }
  // acercar y desplazar con dedo, rueda o botones (transform CSS sobre el SVG)
  function pz() {
    const st = document.getElementById('mk-stage'), el = document.getElementById('mk-pz'); if (!st || !el) return;
    const apply = () => { el.style.transform = 'translate(' + EX.x + 'px,' + EX.y + 'px) scale(' + EX.s + ')'; };
    apply(); const pts = new Map(); let last = null, dist0 = 0, s0 = 1, moved = false;
    st.addEventListener('wheel', e => { e.preventDefault(); EX.s = Math.min(5, Math.max(1, EX.s * (e.deltaY < 0 ? 1.15 : .87))); if (EX.s === 1) { EX.x = 0; EX.y = 0; } apply(); }, { passive: false });
    st.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; dist0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = EX.s; } last = [e.clientX, e.clientY]; });
    st.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; EX.s = Math.min(5, Math.max(1, s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / dist0)); moved = true; apply(); }
      else if (EX.s > 1 && last) { const dx = e.clientX - last[0], dy = e.clientY - last[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; EX.x += dx; EX.y += dy; last = [e.clientX, e.clientY]; apply(); } });
    const up = e => { pts.delete(e.pointerId); if (!pts.size) last = null; };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('click', e => { if (moved) { moved = false; return; } const g = e.target.closest('.mk-sel'); if (g) pick(g.dataset.id); });
    st.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mk-sel')) { e.preventDefault(); pick(e.target.closest('.mk-sel').dataset.id); } });
  }
  function pick(id) {
    const map = { columnas: 'columnas-atrio', adanim: 'tablas' }; id = map[id] || id; if (!M.by[id]) return; EX.sel = id; marcar();
    const pn = document.getElementById('mk-panel'); if (pn) { pn.innerHTML = panel(M.by[id]); if (innerWidth < 900) pn.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    if (JG && JG.tipo === 'explora') juegoExplora(id);
  }

  /* ================= ESPACIOS ================= */
  const ESP = ['hejatzer', 'mizbeaj-haola', 'kiyor', 'ohel-moed', 'kodesh', 'kodesh-hakodashim'];
  const LET = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
  async function vEspacio(p) {
    await data(); const id = p.slice(2).join('-'); const o = M.by[id]; const i = ESP.indexOf(id); if (!o || i < 0) return B.go('mishkan');
    const elems = (o.rel || []).map(x => M.by[x]).filter(Boolean);
    const dib = { hejatzer: A().escena({}), 'mizbeaj-haola': A().D.altar(), kiyor: A().D.kiyor(), 'ohel-moed': A().escena({ corte: true }), kodesh: A().interior(), 'kodesh-hakodashim': A().santisimo() }[id];
    B.view().innerHTML = B.top(LET[i] + ' · ' + esc(o.es), { back: 'mishkan' }) + '<div class="wrap mk">' +
      '<div class="mk-paso"><span class="he" lang="he">' + LET[i] + '</span> Espacio ' + (i + 1) + ' de 6</div>' +
      '<section class="mk-esp-hero"><div class="mk-esp-img mk-stage-sm">' + dib + '</div><div><p class="he mk-p-he" lang="he">' + esc(o.he) + '</p><p class="mk-p-tr">' + esc(tr(o.he)) + ' <button class="icon-btn" data-act="mk-say" data-h="' + esc(o.he) + '" aria-label="Escuchar">' + ic('speaker') + '</button></p><h2>' + esc(o.es) + '</h2>' + badge(o.fuente) + '<p>' + esc(o.desc) + '</p><p>' + esc(o.funcion) + '</p></div></section>' +
      (o.ctx ? '<section class="mk-sec"><h3>En el texto</h3><p>' + esc(o.ctx) + '</p></section>' : '') +
      '<section class="mk-sec"><h3>Medidas</h3><p>' + esc(o.medidas) + '</p>' + (o.repr ? '<p class="mk-repr">' + badge('reconstruccion') + ' ' + esc(o.repr) + '</p>' : '') + '</section>' +
      (elems.length ? '<div class="group-title"><h3>Elementos que puedes explorar</h3></div><div class="mk-objs">' + elems.map(objCard).join('') + '</div>' : '') +
      '<section class="mk-sec"><h3>Referencias</h3><p class="mk-refs">' + o.refs.map(refA).join(' · ') + '</p></section>' + morehBtns(o) +
      '<div class="mk-nav">' + (i > 0 ? '<a class="btn" href="#mishkan-espacio-' + ESP[i - 1] + '">‹ ' + esc(M.by[ESP[i - 1]].es) + '</a>' : '<span></span>') + (i < 5 ? '<a class="btn solid" href="#mishkan-espacio-' + ESP[i + 1] + '">' + esc(M.by[ESP[i + 1]].es) + ' ›</a>' : '<a class="btn solid" href="#mishkan-templo">Ir al Beit Hamikdash ›</a>') + '</div></div>';
    stageClicks();
  }
  const objCard = o => '<a class="mk-obj" href="#mishkan-obj-' + o.id + '"><span class="mk-obj-img">' + miniDib(o) + '</span><span class="he" lang="he">' + esc(o.he) + '</span><b>' + esc(o.es) + '</b><small>' + esc(String(o.medidas).split(' (')[0]) + '</small></a>';
  const miniDib = o => { const D = A().D; const f = { menora: D.menora, arca: D.arca, mesa: D.mesa, 'altar-incienso': D['altar-incienso'], altar: D.altar, kiyor: D.kiyor, tablas: D.tablas, cubiertas: D.cubiertas, parojet: D.parojet, columna: D.columna, kohen: () => A().kohen({ gadol: true }), frontal: D.frontal, interior: D.interior, santisimo: D.santisimo, corte: D.corte, atrio: D.atrio, templo1: () => A().plano1({ labels: false }), templo2: () => A().templo2({ labels: false }) }[o.dib]; return f ? f() : ''; };
  function stageClicks() { document.querySelectorAll('.mk-stage-sm .mk-sel').forEach(g => g.addEventListener('click', () => { const id = g.dataset.id; if (M.by[id]) B.go('mishkan-obj-' + id); })); }

  /* ================= FICHA COMPLETA ================= */
  let UNIT = null;
  async function vObjeto(p) {
    await data(); let id = p.slice(2).join('-'); if (!M.by[id] && M.old[id]) id = M.old[id]; const o = M.by[id]; if (!o) return B.go('mishkan-objetos');
    const conc = M.conceptos.filter(c => c.obj === id); const rel = (o.rel || []).map(x => M.by[x]).filter(Boolean);
    const back = o.cat === 'vestidura' ? 'mishkan-kehuna' : /templo/.test(o.cat) ? 'mishkan-' + o.cat : 'mishkan-objetos';
    UNIT = UNIT || GET('unidad', 'codo');
    B.view().innerHTML = B.top(esc(o.es), { back }) + '<div class="wrap mk">' +
      '<section class="mk-ficha-hero"><div class="mk-ficha-img mk-stage-sm">' + miniDib(o) + '</div><div class="mk-ficha-t"><p class="he mk-p-he" lang="he">' + esc(o.he) + '</p><p class="mk-p-tr">' + esc(tr(o.he)) + '<button class="btn mk-say" data-act="mk-say" data-h="' + esc(o.he) + '">' + ic('speaker') + 'Escuchar</button></p><h2>' + esc(o.es) + '</h2><p class="mk-tags">' + badge(o.fuente) + (o.repr ? badge('reconstruccion') : '') + '</p>' +
      ((o.cat === 'objeto' || o.cat === 'estructura' || o.cat === 'espacio') && o.esp !== 'kehuna' ? '<a class="btn" href="#mishkan-explorar" data-act="mk-ver" data-id="' + o.id + '">' + ic('search') + 'Ver en la reconstrucción</a>' : '') + '</div></section>' +
      '<section class="mk-sec"><dl class="mk-dl mk-dl-full"><dt>Descripción</dt><dd>' + esc(o.desc) + '</dd><dt>Función</dt><dd>' + esc(o.funcion) + '</dd><dt>Materiales</dt><dd>' + esc(o.mat) + '</dd><dt>Medidas bíblicas</dt><dd>' + esc(o.medidas) + medidasConv(o.medidas) + '</dd></dl></section>' +
      ((o.partes || []).length ? '<section class="mk-sec"><h3>Partes y componentes</h3><div class="mk-partes">' + o.partes.map(([h, e, r]) => '<div><span class="he" lang="he">' + esc(h) + '</span><small>' + esc(tr(h)) + '</small><b>' + esc(e) + '</b>' + (r ? '<a href="#' + B.refRoute(r) + '">' + esc(B.refLabel(r)) + '</a>' : '') + '</div>').join('') + '</div></section>' : '') +
      ((o.utens || []).length ? '<section class="mk-sec"><h3>Utensilios asociados</h3><div class="mk-partes">' + o.utens.map(([h, e]) => '<div><span class="he" lang="he">' + esc(h) + '</span><small>' + esc(tr(h)) + '</small><b>' + esc(e) + '</b></div>').join('') + '</div></section>' : '') +
      (o.ctx ? '<section class="mk-sec"><h3>Explicación histórica y contextual</h3><p>' + esc(o.ctx) + '</p></section>' : '') +
      (o.repr ? '<section class="mk-sec mk-repr-sec"><h3>Lo que es representación</h3><p>' + esc(o.repr) + '</p></section>' : '') +
      '<section class="mk-sec"><h3>Referencias</h3><p class="mk-refs">' + o.refs.map(refA).join(' · ') + '</p>' + (o.k ? '<p><a href="#dic-' + o.k + '">La palabra <span class="he" lang="he">' + esc(o.he.split(' ')[0]) + '</span> en el diccionario</a></p>' : '') + '</section>' +
      (conc.length ? '<section class="mk-sec"><h3>Conceptos hebreos relacionados</h3><div class="mk-conc-mini">' + conc.map(c => '<a href="#mishkan-conceptos-' + encodeURIComponent(c.he) + '"><span class="he" lang="he">' + esc(c.he) + '</span><small>' + esc(c.es) + '</small></a>').join('') + '</div></section>' : '') +
      (rel.length ? '<div class="group-title"><h3>Elementos relacionados</h3></div><div class="mk-objs">' + rel.map(objCard).join('') + '</div>' : '') + morehBtns(o) + '</div>';
    stageClicks();
  }
  // equivalencias aproximadas del codo (el texto no las fija)
  const CODOS = { codo: [1, 'codos'], comun: [44.5, 'cm (codo común ≈ 44,5 cm)'], largo: [52.5, 'cm (codo largo ≈ 52,5 cm)'] };
  function medidasConv(t) {
    const nums = [...String(t).split('(')[0].matchAll(/(\d+(?:,\d+)?)/g)].map(m => m[1]); if (!/codo/.test(t) || !nums.length) return '';
    const u = UNIT || 'codo'; const f = CODOS[u][0];
    const conv = u === 'codo' ? '' : '<span class="mk-conv">≈ ' + nums.slice(0, 4).map(n => { const v = parseFloat(n.replace(',', '.')) * f; return v >= 100 ? (v / 100).toLocaleString('es', { maximumFractionDigits: 2 }) + ' m' : Math.round(v) + ' cm'; }).join(' · ') + ' <em>estimación</em></span>';
    return '<span class="mk-units">' + Object.entries(CODOS).map(([k, v]) => '<button class="chip' + (u === k ? ' on' : '') + '" data-act="mk-unidad" data-u="' + k + '">' + (k === 'codo' ? 'Codos' : k === 'comun' ? 'Codo común' : 'Codo largo') + '</button>').join('') + '</span>' + conv;
  }

  /* ================= OBJETOS (lista) ================= */
  async function vObjetos() {
    await data(); const G = [['Espacios', o => o.cat === 'espacio'], ['Objetos', o => o.cat === 'objeto'], ['Estructura', o => o.cat === 'estructura']];
    B.view().innerHTML = B.top('Objetos y estructura del Mishkán', { back: 'mishkan' }) + '<div class="wrap mk">' + G.map(([t, f]) => '<div class="group-title"><h3>' + t + '</h3></div><div class="mk-objs">' + M.objetos.filter(f).map(objCard).join('') + '</div>').join('') + '</div>';
  }

  /* ================= BEIT HAMIKDASH ================= */
  async function vTemplo() {
    await data();
    const dist = [['ohel-moed', 'מִשְׁכָּן', 'Mishkán', 'Santuario transportable del desierto (Shemot 25–40).', 'tora'], ['templo1', 'בֵּית הַמִּקְדָּשׁ', 'Beit Hamikdash', 'Nombre de la casa del Santuario en Jerusalén.', 'historicos'], ['templo1', 'בֵּית רִאשׁוֹן', 'Primer Templo', 'Construido por Shelomó; destruido por Babilonia.', 'historicos'], ['templo2', 'בֵּית שֵׁנִי', 'Segundo Templo', 'Reconstruido tras el exilio; ampliado por Herodes; destruido en el año 70.', 'historicos']];
    B.view().innerHTML = B.top('Beit Hamikdash', { back: 'mishkan' }) + '<div class="wrap mk"><section class="mk-hero mk-hero-t1"><div class="mk-hero-img mk-stage-sm">' + A().templo1() + '</div><div class="mk-hero-t"><p class="he" lang="he">בֵּית הַמִּקְדָּשׁ</p><h2>El Templo de Jerusalén</h2><p>El Mishkán, el Primer Templo y el Segundo Templo no fueron iguales. Aquí se distinguen sus períodos, su arquitectura y sus fuentes.</p><div class="btns"><a class="btn solid" href="#mishkan-templo1">Primer Templo</a><a class="btn" href="#mishkan-templo2">Segundo Templo</a><a class="btn" href="#mishkan-comparar">Comparar</a></div></div></section>' +
      '<div class="mk-dist">' + dist.map(([id, h, t, d, f]) => '<a href="#' + (id === 'ohel-moed' ? 'mishkan-explorar' : 'mishkan-' + id) + '"><span class="he" lang="he">' + h + '</span><b>' + t + '</b><small>' + d + '</small>' + badge(f) + '</a>').join('') + '</div></div>';
    stageClicks();
  }
  async function vTemplo1() {
    await data(); const o = M.by.templo1; const els = ['ulam', 'heijal', 'devir', 'yajin-boaz', 'yam', 'mekhonot', 'mizbeaj-shelomo'].map(x => M.by[x]);
    B.view().innerHTML = B.top('Primer Templo · בֵּית רִאשׁוֹן', { back: 'mishkan-templo' }) + '<div class="wrap mk"><div class="mk-stage mk-stage-sm mk-t1">' + A().templo1() + '</div><p class="mk-nota">Reconstrucción a escala según 1 Melajim 6–7 y 2 Divrei Hayamim 3–4: la casa de 60 × 20 × 30 codos, el pórtico, las cámaras laterales de tres pisos, las columnas Yajin y Boaz, el altar de bronce, el mar y las diez bases. Los detalles de las fachadas no se describen y se simplifican.</p>' +
      '<section class="mk-sec"><h3>Contexto histórico</h3><p>' + esc(o.ctx) + '</p><p>' + esc(o.desc) + '</p>' + badge('historicos') + '</section>' +
      '<section class="mk-sec"><h3>Planta</h3><div class="mk-stage-sm">' + A().plano1({ labels: true, he: true, med: true }) + '</div></section>' +
      '<div class="group-title"><h3>Espacios y elementos</h3></div><div class="mk-objs">' + els.map(objCard).join('') + '</div>' +
      '<section class="mk-sec"><h3>Pasajes</h3><p class="mk-refs">' + ['1KI 6:1', '1KI 6:2', '1KI 6:20', '1KI 7:15', '1KI 7:23', '1KI 7:48', '1KI 8:6', '1KI 8:10', '2CH 3:1', '2CH 4:1', '2KI 25:9', '2KI 25:13'].map(refA).join(' · ') + '</p></section>' + morehBtns(o) + '</div>';
    stageClicks();
  }
  async function vTemplo2() {
    await data(); const o = M.by.templo2; const els = o.rel.map(x => M.by[x]).filter(Boolean);
    B.view().innerHTML = B.top('Segundo Templo · בֵּית שֵׁנִי', { back: 'mishkan-templo' }) + '<div class="wrap mk"><div class="mk-stage mk-stage-sm">' + A().templo2({ labels: true, he: true }) + '</div>' +
      '<p class="mk-nota">' + badge('tradicion') + ' ' + badge('historia') + ' ' + badge('arqueologia') + ' El esquema del complejo herodiano combina la Mishná (tratado Midot), a Flavio Josefo y la arqueología. No es una descripción bíblica y no está a escala.</p>' +
      '<section class="mk-sec"><h3>Etapas</h3><ol class="mk-etapas"><li><b>Retorno y reconstrucción (538–515 a. e. c.).</b> Decreto de Koresh (Ezrá 1:2-4), altar (Ezrá 3:2-3), cimientos (3:10-12) y conclusión en el sexto año de Daryavesh (6:15). ' + badge('historicos') + '</li><li><b>Período persa y helenístico.</b> El Templo sigue en uso; los libros de Jagai y Zejaryá animan su reconstrucción (Jagai 2:3-9). ' + badge('historicos') + '</li><li><b>Ampliación de Herodes (desde c. 20 a. e. c.).</b> Explanada ampliada, nuevos pórticos y fachada monumental, según Flavio Josefo. ' + badge('historia') + '</li><li><b>Días de Yahshúa.</b> Enseñaba en el Templo (Yojanán 7:14; 10:23), el pórtico de Shelomó (Hechos 3:11) y el lugar de las ofrendas (Marcos 12:41). ' + badge('brit') + '</li><li><b>Destrucción (70 e. c.).</b> Incendiado por Roma; se conservan partes de los muros de contención y la escalinata del sur. ' + badge('arqueologia') + '</li></ol></section>' +
      '<div class="group-title"><h3>Lugares importantes</h3></div><div class="mk-objs">' + els.map(objCard).join('') + '</div>' +
      '<section class="mk-sec"><h3>Pasajes</h3><p class="mk-refs">' + o.refs.concat(['JHN 10:23', 'ACT 3:2', 'MRK 12:41', 'MAT 24:1', 'MAT 24:2', 'LUK 2:46']).map(refA).join(' · ') + '</p></section>' + morehBtns(o) + '</div>';
    stageClicks();
  }

  /* ================= PLANOS ================= */
  let PL = { e: 'mishkan', labels: true, he: false, med: true, vista: 'superior', s: 1, x: 0, y: 0 };
  async function vPlanos() {
    await data();
    const E = [['mishkan', 'Mishkán'], ['templo1', 'Primer Templo'], ['templo2', 'Segundo Templo'], ['escala', 'Comparar a escala']];
    const svg = PL.e === 'mishkan' ? (PL.vista === 'perspectiva' ? A().escena({}) : A().planoMishkan(PL)) : PL.e === 'templo1' ? (PL.vista === 'perspectiva' ? A().templo1() : A().plano1(PL)) : PL.e === 'templo2' ? A().templo2(PL) : A().escala();
    const tog = (k, t) => '<button class="chip' + (PL[k] ? ' on' : '') + '" data-act="mk-pl" data-k="' + k + '" aria-pressed="' + PL[k] + '">' + t + '</button>';
    B.view().innerHTML = B.top('Planos arquitectónicos', { back: 'mishkan' }) + '<div class="wrap mk mk-wide"><div class="seg mk-vistas mk-vistas4">' + E.map(([k, t]) => '<button data-act="mk-ple" data-e="' + k + '" aria-pressed="' + (PL.e === k) + '">' + t + '</button>').join('') + '</div>' +
      '<div class="chips">' + tog('labels', 'Etiquetas') + tog('he', 'Nombres hebreos') + tog('med', 'Medidas') + (['mishkan', 'templo1'].includes(PL.e) ? '<button class="chip" data-act="mk-plv">' + (PL.vista === 'superior' ? 'Ver en perspectiva' : 'Ver plano superior') + '</button>' : '') + '</div>' +
      '<div class="mk-explora"><div class="mk-stage-wrap"><div class="mk-stage" id="mk-stage"><div class="mk-pz" id="mk-pz">' + svg + '</div></div><div class="mk-ctrl"><button class="icon-btn" data-act="mk-zoom" data-d="1" aria-label="Acercar">＋</button><button class="icon-btn" data-act="mk-zoom" data-d="-1" aria-label="Alejar">－</button><button class="icon-btn" data-act="mk-zoom" data-d="0" aria-label="Vista completa">' + ic('ret') + '</button><span class="mk-hint">Toca una sala, una puerta o una columna.</span></div></div>' +
      '<aside class="mk-panel" id="mk-panel"><div class="mk-leyenda"><h4>Leyenda</h4><p><i style="background:linear-gradient(135deg,#FCE7A8,#B98A2E)"></i>Oro</p><p><i style="background:linear-gradient(135deg,#E0A06A,#6E3E1A)"></i>Bronce</p><p><i style="background:#3B4B86"></i>Velo con querubines</p><p><i style="background:repeating-linear-gradient(90deg,#3E4F8C 0 3px,#6B2E62 3px 6px,#A3262A 6px 9px,#F3EEE2 9px 12px)"></i>Cortina bordada</p><p><i style="background:#EADBBE;border:1px solid #B9A27A"></i>Atrio</p><p><i class="dot"></i>Columnas</p><p class="mk-small">1 cuadro = 1 codo en los planos a escala. El esquema del Segundo Templo no está a escala.</p></div></aside></div></div>';
    EX = Object.assign(EX, { s: 1, x: 0, y: 0 }); pz();
  }

  /* ================= COMPARADOR ================= */
  let CMPSEL = 0;
  async function vComparar() {
    await data(); const C = M.comparar; const row = C[CMPSEL] || C[0];
    const cell = (c, t) => '<div class="mk-cmp-c"><h4>' + t + '</h4>' + (c ? '<p>' + esc(c[0]) + '</p>' + badge(c[1]) : '<p class="mk-none">Sin equivalencia directa</p>') + '</div>';
    B.view().innerHTML = B.top('Comparador histórico', { back: 'mishkan' }) + '<div class="wrap mk"><p class="mk-intro">Mishkán, Primer Templo y Segundo Templo no fueron estructuras idénticas. Elige un elemento para ver cómo se presenta en cada período y de qué fuente proviene cada dato.</p>' +
      '<div class="mk-imgs3"><figure>' + A().escena({}) + '<figcaption>Mishkán</figcaption></figure><figure>' + A().templo1() + '<figcaption>Primer Templo</figcaption></figure><figure>' + A().templo2({ labels: false }) + '<figcaption>Segundo Templo (esquema)</figcaption></figure></div>' +
      '<div class="chips">' + C.map((r, i) => '<button class="chip' + (i === CMPSEL ? ' on' : '') + '" data-act="mk-cmp" data-i="' + i + '">' + esc(r[0]) + '</button>').join('') + '</div>' +
      '<section class="mk-cmp"><h3>' + esc(row[0]) + '</h3><div class="mk-cmp-g">' + cell(row[1], 'Mishkán') + cell(row[2], 'Primer Templo') + cell(row[3], 'Segundo Templo') + '</div></section>' +
      '<div class="mk-table-wrap"><table class="mk-table"><thead><tr><th>Elemento</th><th>Mishkán</th><th>Primer Templo</th><th>Segundo Templo</th></tr></thead><tbody>' + C.map(r => '<tr><th>' + esc(r[0]) + '</th>' + [r[1], r[2], r[3]].map((c, j) => '<td data-l="' + ['Mishkán', 'Primer Templo', 'Segundo Templo'][j] + '">' + (c ? esc(c[0]) + ' ' + badge(c[1]) : '<span class="mk-none">Sin equivalencia directa</span>') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
      '<div class="mk-stage-sm" style="margin-top:16px">' + A().escala() + '</div></div>';
  }

  /* ================= DICCIONARIO ================= */
  const CATS = [['', 'Todos'], ['espacios', 'Espacios'], ['objetos', 'Objetos'], ['utensilios', 'Utensilios'], ['estructura', 'Estructura'], ['materiales', 'Materiales'], ['sacerdocio', 'Sacerdocio y vestiduras'], ['servicio', 'Servicio'], ['medidas', 'Medidas']];
  let DQ = { q: '', cat: '' };
  async function vConceptos(p) {
    await data(); const focus = p && p.length > 2 ? decodeURIComponent(p.slice(2).join('-')) : '';
    B.view().innerHTML = B.top('Diccionario del santuario', { back: 'mishkan' }) + '<div class="wrap mk"><section class="mk-intro-card"><p class="he" lang="he">מִלּוֹן הַמִּשְׁכָּן וּבֵית הַמִּקְדָּשׁ</p><p>' + M.conceptos.length + ' conceptos con hebreo, nikud, transliteración, traducción, explicación y referencia bíblica, conectados con su objeto en la reconstrucción.</p></section>' +
      '<div class="field">' + B.ic('search') + '<input id="mk-q" type="search" placeholder="Buscar en hebreo o en español" value="' + esc(DQ.q) + '" autocomplete="off"></div>' +
      '<div class="chips">' + CATS.map(([k, t]) => '<button class="chip' + (DQ.cat === k ? ' on' : '') + '" data-act="mk-dcat" data-c="' + k + '">' + t + '</button>').join('') + '</div><div id="mk-dlist" class="mk-conc"></div></div>';
    lista(focus);
    document.getElementById('mk-q').addEventListener('input', e => { DQ.q = e.target.value; lista(); });
  }
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '');
  function lista(focus) {
    const q = N(DQ.q); const L = M.conceptos.filter(c => (!DQ.cat || c.cat === DQ.cat) && (!q || N(c.he + ' ' + c.es + ' ' + tr(c.he) + ' ' + c.exp).includes(q)));
    const el = document.getElementById('mk-dlist'); if (!el) return;
    el.innerHTML = L.length ? L.map(c => '<article class="mk-concepto' + (focus === c.he ? ' on' : '') + '" id="c-' + encodeURIComponent(c.he) + '"><header><p class="he" lang="he">' + esc(c.he) + '</p><button class="icon-btn" data-act="mk-say" data-h="' + esc(c.he) + '" aria-label="Escuchar">' + ic('speaker') + '</button></header><p class="mk-c-tr">' + esc(tr(c.he)) + '</p><h4>' + esc(c.es) + '</h4><p>' + esc(c.exp) + '</p>' +
      (c.refs.length ? '<p class="mk-refs">' + c.refs.map(refA).join(' · ') + '</p>' : '') + '<div class="chips"><a class="chip" href="#mishkan-obj-' + c.obj + '">Ver en el museo: ' + esc(M.by[c.obj].es) + '</a>' + (c.k ? '<a class="chip" href="#dic-' + c.k + '">Diccionario</a>' : '') + '<button class="chip" data-act="mk-moreh-c" data-he="' + esc(c.he) + '" data-es="' + esc(c.es) + '">Preguntar al Moreh</button></div></article>').join('') : '<p class="muted">No hay conceptos con esa búsqueda.</p>';
    if (focus) setTimeout(() => { const f = document.getElementById('c-' + encodeURIComponent(focus)); if (f) f.scrollIntoView({ block: 'center' }); }, 60);
  }

  /* ================= SACERDOCIO ================= */
  let KG = true;
  async function vKehuna() {
    await data(); const ves = M.objetos.filter(o => o.cat === 'vestidura' && (KG ? o.id !== 'migbaot' : ['ketonet', 'mijnasayim', 'avnet', 'migbaot'].includes(o.id)));
    B.view().innerHTML = B.top('El sacerdocio · הַכְּהֻנָּה', { back: 'mishkan' }) + '<div class="wrap mk"><section class="mk-intro-card"><p class="he" lang="he">הַכְּהֻנָּה</p><h2>Hakehuná, el sacerdocio</h2><p>Aharón y sus hijos fueron apartados para servir como kohanim (Shemot 28:1). Sus vestiduras debían hacerse «para gloria y para hermosura» (28:2).</p></section>' +
      '<div class="mk-kehuna"><div><div class="seg"><button data-act="mk-kg" data-v="1" aria-pressed="' + KG + '">Kohen Gadol (8 prendas)</button><button data-act="mk-kg" data-v="0" aria-pressed="' + !KG + '">Kohen (4 prendas)</button></div><div class="mk-stage mk-stage-sm mk-kohen-st" id="mk-kst">' + A().kohen({ gadol: KG }) + '</div><p class="mk-small">Toca cada prenda. Los colores siguen los materiales del texto; el tono exacto de la tejelet y la identificación de las piedras son inciertos.</p></div>' +
      '<div class="mk-ves" id="mk-ves">' + ves.map(o => '<a class="mk-ves-i" href="#mishkan-obj-' + o.id + '" data-id="' + o.id + '"><span class="he" lang="he">' + esc(o.he) + '</span><b>' + esc(o.es) + '</b><small>' + esc(o.mat) + '</small></a>').join('') + '</div></div>' +
      '<section class="mk-sec"><h3>El servicio sacerdotal</h3><p>Los kohanim ofrecían los sacrificios en el altar (Vayikrá 1:5), mantenían encendida la Menorá (Shemot 27:21), quemaban el incienso (30:7), renovaban los panes cada Shabat (Vayikrá 24:8), bendecían al pueblo (Bamidbar 6:23-27) y enseñaban la Torá (Vayikrá 10:11; Devarim 33:10). ' + badge('tora') + '</p></section>' +
      '<section class="mk-sec"><h3>El Kohen Gadol</h3><p>Llevaba sobre sus hombros y sobre su corazón los nombres de las tribus (Shemot 28:12, 28:29) y entraba en el Lugar Santísimo una vez al año, en Yom Kipur, con vestiduras de lino (Vayikrá 16:4, 16:34). ' + badge('tora') + '</p></section>' +
      '<section class="mk-sec"><h3>Los leviim</h3><p>La tribu de Leví transportaba y custodiaba el Mishkán y sus objetos (Bamidbar 3:6-8; 4:15). ' + badge('tora') + '</p></section></div>';
    document.querySelectorAll('#mk-kst .mk-sel').forEach(g => g.addEventListener('click', () => { const id = g.dataset.id; document.querySelectorAll('#mk-kst .mk-sel').forEach(x => x.classList.toggle('on', x === g)); document.querySelectorAll('.mk-ves-i').forEach(a => a.classList.toggle('on', a.dataset.id === id)); const a = document.querySelector('.mk-ves-i[data-id="' + id + '"]'); if (a) a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); B.toast(M.by[id].es + ' · toca su tarjeta para ver la ficha'); }));
  }

  /* ================= MATERIALES Y MEDIDAS ================= */
  async function vMateriales() {
    await data(); UNIT = UNIT || GET('unidad', 'codo');
    const MAT = [['זָהָב', 'Oro', '#D9AE4E', /oro/i], ['כֶּסֶף', 'Plata', '#B9BDC1', /plata/i], ['נְחֹשֶׁת', 'Bronce', '#A9662F', /bronce/i], ['עֲצֵי שִׁטִּים', 'Madera de acacia', '#9C6A3E', /acacia/i], ['שֵׁשׁ מָשְׁזָר', 'Lino', '#EDE6D6', /lino/i], ['תְּכֵלֶת', 'Lana teñida (tejelet, argamán, tolaat shani)', '#3B4B86', /tejelet|argam|tolaat/i], ['עִזִּים', 'Pelo de cabra y pieles', '#3B2E25', /cabra|piel/i], ['אַבְנֵי מִלֻּאִים', 'Piedras preciosas', '#2D5E52', /piedra/i]];
    const meds = M.objetos.filter(o => /codo|palmo/.test(o.medidas) && (o.cat === 'objeto' || o.cat === 'estructura' || o.cat === 'espacio' || o.cat === 'templo1'));
    B.view().innerHTML = B.top('Materiales y medidas', { back: 'mishkan' }) + '<div class="wrap mk"><section class="mk-intro-card"><p class="he" lang="he">מַעְבָּדַת הַבְּנִיָּה</p><h2>Laboratorio de la construcción</h2><p>Los materiales que el pueblo aportó (Shemot 25:3-7; 35:5-9) y las medidas que da el texto. Las equivalencias modernas son estimaciones.</p></section>' +
      '<div class="mk-mats">' + MAT.map(([h, t, col, rx]) => { const us = M.objetos.filter(o => rx.test(o.mat)).slice(0, 8); return '<details class="mk-mat"><summary><i style="background:' + col + '"></i><span class="he" lang="he">' + h + '</span><b>' + t + '</b><small>' + us.length + ' elementos</small></summary><div class="chips">' + us.map(o => '<a class="chip" href="#mishkan-obj-' + o.id + '">' + esc(o.es) + '</a>').join('') + '</div></details>'; }).join('') + '</div>' +
      '<div class="group-title"><h3>Medidas del texto bíblico</h3></div><p class="mk-small">El codo (amá) es la medida del codo a la punta de los dedos. El texto no fija su valor: se usan dos estimaciones habituales. Ninguna medida de esta tabla fue inventada; donde el texto no da medidas, se indica.</p>' +
      '<div class="chips"><span class="mk-small">Mostrar en:</span>' + Object.entries(CODOS).map(([k]) => '<button class="chip' + (UNIT === k ? ' on' : '') + '" data-act="mk-unidad" data-u="' + k + '">' + (k === 'codo' ? 'Codos' : k === 'comun' ? 'Codo común (≈ 44,5 cm)' : 'Codo largo (≈ 52,5 cm)') + '</button>').join('') + '</div>' +
      '<div class="mk-table-wrap"><table class="mk-table"><thead><tr><th>Elemento</th><th>Medidas según el texto</th>' + (UNIT !== 'codo' ? '<th>Equivalencia estimada</th>' : '') + '</tr></thead><tbody>' + meds.map(o => '<tr><th><a href="#mishkan-obj-' + o.id + '">' + esc(o.es) + '</a></th><td>' + esc(o.medidas) + '</td>' + (UNIT !== 'codo' ? '<td>' + conv(o.medidas) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' +
      '<section class="mk-sec"><h3>Otras unidades</h3><p><span class="he" lang="he">זֶרֶת</span> palmo (medio codo según los cálculos habituales) · <span class="he" lang="he">טֶפַח</span> palmo menor (el ancho de la mano) · <span class="he" lang="he">כִּכָּר</span> talento (unidad de peso).</p></section></div>';
  }
  const conv = t => { const f = CODOS[UNIT][0]; const ns = [...String(t).split('(')[0].matchAll(/(\d+(?:,\d+)?)/g)].map(m => parseFloat(m[1].replace(',', '.'))); return ns.slice(0, 4).map(n => { const v = n * f; return v >= 100 ? (v / 100).toLocaleString('es', { maximumFractionDigits: 2 }) + ' m' : Math.round(v) + ' cm'; }).join(' × ') + ' <em class="mk-est">estimación</em>'; };

  /* ================= JUEGOS ================= */
  const JUEGOS = [['construye', 'Construye el Mishkán', 'Ubica cada objeto en su lugar del plano.', 'map'], ['identifica', 'Identifica el objeto', 'Mira la reconstrucción y elige su nombre hebreo.', 'search'], ['explora', 'Explora el Santuario', 'Encuentra en la reconstrucción el elemento pedido.', 'target'], ['memoria', 'Memoria del Mishkán', 'Une cada concepto hebreo con su significado.', 'games'], ['kohen', 'Desafío del Kohen', 'Vestiduras, funciones y utensilios.', 'cap'], ['orden', 'El orden de los espacios', 'De la puerta del atrio al Lugar Santísimo.', 'ret'], ['materiales', '¿De qué material?', 'Relaciona cada objeto con su material.', 'tool']];
  let JG = null;
  async function vAprender() {
    await data(); const R = GET('juegos', {}) || {};
    B.view().innerHTML = B.top('Aprende jugando', { back: 'mishkan' }) + '<div class="wrap mk"><div class="mk-grid">' + JUEGOS.map(([id, t, d, i]) => '<a class="mk-card" href="#mishkan-juego-' + id + '"><span class="mk-card-ic">' + ic(i) + '</span><b>' + t + '</b><small>' + d + '</small>' + (R[id] ? '<em>Récord: ' + R[id] + ' pts</em>' : '') + '</a>').join('') + '</div></div>';
  }
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const top2 = t => B.top(t, { back: 'mishkan-aprender' });
  function finJuego(id, ok, n, extra) {
    const R = GET('juegos', {}) || {}; const pts = Math.round(ok / Math.max(n, 1) * 100); const rec = pts > (R[id] || 0); if (rec) { R[id] = pts; SAVE('juegos', R); }
    if (EXT.academiaApi && EXT.academiaApi.gain) EXT.academiaApi.gain(Math.max(5, ok * 2));
    if (EXT.moreh && ok / Math.max(n, 1) >= .8) EXT.moreh.celebrate('¡Muy bien! ' + ok + ' de ' + n + '.');
    B.view().innerHTML = top2((JUEGOS.find(j => j[0] === id) || [0, 'Juego'])[1]) + '<div class="wrap ah"><div class="ah-end"><p class="ah-score">' + ok + ' / ' + n + '</p><p>' + pts + ' puntos' + (rec ? ' · <b class="ah-rec">¡nuevo récord!</b>' : '') + '</p>' + (extra || '') + '<div class="btns"><a class="btn solid" href="#mishkan-juego-' + id + '" data-act="mk-otra" data-id="' + id + '">Jugar otra vez</a><a class="btn" href="#mishkan-aprender">Volver</a></div></div></div>';
    JG = null;
  }
  const revisa = list => list.length ? '<details class="ah-revisa" open><summary>Para repasar (' + list.length + ')</summary><ol>' + list.map(x => '<li>' + x + '</li>').join('') + '</ol></details>' : '';
  async function vJuego(p) {
    await data(); const id = p[2]; JG = { tipo: id, i: 0, ok: 0, err: [] };
    if (id === 'construye') return jConstruye(); if (id === 'identifica') return jIdentifica(); if (id === 'explora') return jExplora(); if (id === 'memoria') return jMemoria(); if (id === 'kohen') return jKohen(); if (id === 'orden') return jOrden(); if (id === 'materiales') return jMateriales();
    B.go('mishkan-aprender');
  }
  // 1. Construye el Mishkán: arrastrar (o tocar) cada objeto hasta su lugar
  const SLOTS = [['mizbeaj-haola', 20, 22.5, 5, 5], ['kiyor', 39.8, 23.8, 2.4, 2.4], ['shuljan', 70, 21.5, 2, 1], ['menora', 70.2, 27.2, 1.6, 1.6], ['mizbeaj-haketoret', 78, 24.5, 1, 1], ['parojet', 79.6, 20, .6, 10], ['aron', 84, 24.25, 2.5, 1.5]];
  function jConstruye() {
    JG.puestos = {}; JG.sel = null; JG.n = SLOTS.length; pintaConstruye();
  }
  function pintaConstruye() {
    const g = JG; const libres = shuffle(SLOTS.filter(s => !g.puestos[s[0]]));
    let svg = '<rect x="-4" y="-4" width="108" height="58" fill="#F5EAD3"/><rect x="0" y="0" width="100" height="50" fill="#EADBBE" stroke="#B9A27A" stroke-width=".5"/><rect x="60" y="20" width="30" height="10" fill="#F7EBC9" stroke="#A97E2B" stroke-width=".6"/><rect x="-.8" y="15" width="1.6" height="20" fill="#6B2E62"/><text x="50" y="47" class="mk-lbl">Entrada al oriente (izquierda)</text>';
    SLOTS.forEach(([id, x, y, w, h]) => { const done = g.puestos[id]; svg += '<rect class="mk-slot' + (done ? ' done' : '') + '" data-slot="' + id + '" x="' + (x - 1) + '" y="' + (y - 1) + '" width="' + (w + 2) + '" height="' + (h + 2) + '" rx=".6"/>' + (done ? '<text x="' + (x + w / 2) + '" y="' + (y + h + 2.6) + '" class="mk-lbl mk-sm">' + esc(M.by[id].es.split(' (')[0].replace('Altar de los holocaustos', 'Altar').replace('Mesa de los panes de la Presencia', 'Mesa')) + '</text>' : ''); });
    B.view().innerHTML = top2('Construye el Mishkán') + '<div class="wrap mk"><div class="ah-top"><b>Coloca ' + (Object.keys(g.puestos).length + 1 > g.n ? g.n : Object.keys(g.puestos).length + 1) + ' de ' + g.n + '</b><span>errores: ' + g.err.length + '</span></div><p>Arrastra cada objeto hasta su lugar en el plano, o tócalo y luego toca el recuadro. El norte está arriba.</p>' +
      '<div class="mk-stage mk-build"><svg class="mk-svg" viewBox="-4 -4 108 58" id="mk-bsvg">' + svg + '</svg></div><div class="mk-fichas">' + libres.map(([id]) => '<button class="mk-ficha' + (g.sel === id ? ' sel' : '') + '" data-act="mk-bsel" data-id="' + id + '"><span class="he" lang="he">' + esc(id === 'shuljan' ? 'שֻׁלְחָן' : M.by[id].he) + '</span>' + esc(M.by[id].es.split(' (')[0]) + '</button>').join('') + '</div><div id="ah-fb"></div></div>';
    document.querySelectorAll('.mk-slot').forEach(r => r.addEventListener('click', () => { if (JG && JG.sel) colocar(JG.sel, r.dataset.slot); }));
    document.querySelectorAll('.mk-ficha').forEach(el => el.addEventListener('pointerdown', ev => {
      const id = el.dataset.id; let moved = false; const sx = ev.clientX, sy = ev.clientY; const gh = el.cloneNode(true); gh.classList.add('ghost');
      const mv = e => { if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { moved = true; document.body.appendChild(gh); } if (moved) { gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; e.preventDefault(); } };
      const up = e => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); gh.remove(); if (!moved) return; const t = document.elementFromPoint(e.clientX, e.clientY); const s = t && t.closest && t.closest('.mk-slot'); if (s) colocar(id, s.dataset.slot); };
      window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up);
    }));
  }
  function colocar(id, slot) {
    const g = JG; if (g.puestos[slot]) return;
    if (id === slot) { g.puestos[slot] = 1; g.ok++; g.sel = null; B.toast('¡Correcto! ' + M.by[id].es + ': ' + M.by[id].medidas.split(' (')[0]); if (Object.keys(g.puestos).length >= g.n) return finJuego('construye', g.ok, g.ok + g.err.length, revisa(g.err)); }
    else { g.err.push(esc(M.by[id].es) + ' no va ahí. ' + esc(M.by[id].ctx || M.by[id].desc).slice(0, 160)); B.toast('Ese lugar corresponde a otro objeto. Inténtalo de nuevo.'); }
    pintaConstruye();
  }
  // 2. Identifica el objeto: dibujo → nombre hebreo
  const IDS = ['menora', 'shuljan', 'mizbeaj-haketoret', 'mizbeaj-haola', 'kiyor', 'aron', 'tablas', 'parojet', 'cubiertas', 'columnas-atrio'];
  function jIdentifica() { JG.n = 8; JG.lista = shuffle(IDS).slice(0, 8); qIdentifica(); }
  function qIdentifica() {
    const g = JG; if (g.i >= g.n) return finJuego('identifica', g.ok, g.n, revisa(g.err)); const o = M.by[g.lista[g.i]]; const ops = shuffle([o].concat(shuffle(IDS.filter(x => x !== o.id)).slice(0, 3).map(x => M.by[x])));
    g.q = { o, ops, ok: ops.indexOf(o) }; g.i++; g.answered = false;
    B.view().innerHTML = top2('Identifica el objeto') + '<div class="wrap mk ah"><div class="ah-top"><b>' + g.i + ' / ' + g.n + '</b><span>' + g.ok + ' aciertos</span></div><div class="ah-card-q"><p class="ah-prompt">¿Cómo se llama en hebreo?</p><div class="mk-q-img">' + miniDib(o) + '</div><div class="ah-opts he-opts">' + ops.map((x, i) => '<button class="ah-opt he" lang="he" data-act="mk-resp" data-i="' + i + '">' + esc(x.he) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }
  // 3. Explora el Santuario: tocar el elemento pedido en la reconstrucción
  const EXQ = [['mizbeaj-haola', 'exterior'], ['kiyor', 'exterior'], ['puerta', 'exterior'], ['masaj', 'exterior'], ['menora', 'corte'], ['shuljan', 'corte'], ['mizbeaj-haketoret', 'corte'], ['aron', 'corte'], ['parojet', 'corte'], ['tablas', 'corte']];
  function jExplora() { JG.n = 8; JG.lista = shuffle(EXQ).slice(0, 8); qExplora(); }
  function qExplora() {
    const g = JG; if (g.i >= g.n) return finJuego('explora', g.ok, g.n, revisa(g.err)); const [id, v] = g.lista[g.i]; g.target = id; g.i++; g.answered = false; EX = { v, a: 2, sel: null, s: 1, x: 0, y: 0 };
    B.view().innerHTML = top2('Explora el Santuario') + '<div class="wrap mk"><div class="ah-top"><b>' + g.i + ' / ' + g.n + '</b><span>' + g.ok + ' aciertos</span></div><p class="mk-reto">Toca: <b>' + esc(M.by[id].es) + '</b> <span class="he" lang="he">' + esc(M.by[id].he) + '</span></p><div class="mk-stage" id="mk-stage"><div class="mk-pz" id="mk-pz">' + vistaSVG(v) + '</div></div><div id="ah-fb"></div></div>';
    pz();
  }
  function juegoExplora(id) {
    const g = JG; if (!g || g.answered) return; g.answered = true; const ok = id === g.target || (g.target === 'tablas' && ['berijim', 'adanim'].includes(id)); if (ok) g.ok++; else g.err.push('Buscabas «' + esc(M.by[g.target].es) + '» y tocaste «' + esc((M.by[id] || {}).es || id) + '». ' + esc(M.by[g.target].desc));
    document.querySelectorAll('#mk-stage .mk-sel').forEach(x => x.classList.toggle('on', x.dataset.id === g.target));
    document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Lo encontraste!' : 'No es ese elemento.') + '</b><p>' + esc(M.by[g.target].desc) + '</p></div><div class="btns"><button class="btn solid" data-act="mk-sig">Siguiente</button></div>';
  }
  // 4. Memoria: hebreo ↔ significado
  function jMemoria() {
    const C = shuffle(M.conceptos.filter(c => ['objetos', 'espacios', 'sacerdocio'].includes(c.cat) && c.he.split(' ').length <= 2)).filter((c, i, a) => a.findIndex(x => x.es === c.es) === i).slice(0, 6);
    JG.cards = shuffle(C.flatMap((c, i) => [[c.he, i, true], [c.es, i, false]])); JG.open = []; JG.found = []; JG.tries = 0; JG.n = C.length; pintaMem();
  }
  function pintaMem() {
    const g = JG; B.view().innerHTML = top2('Memoria del Mishkán') + '<div class="wrap mk ah"><div class="ah-top"><b>' + g.found.length + ' de ' + g.n + ' parejas</b><span>intentos: ' + g.tries + '</span></div><div class="ac2-mem" style="--c:3">' + g.cards.map((c, i) => '<button class="ac2-mc' + (g.found.includes(c[1]) ? ' found' : '') + (g.open.includes(i) ? ' open' : '') + '" data-act="mk-mem" data-i="' + i + '"><span' + (c[2] ? ' class="he" lang="he"' : '') + '>' + esc(c[0]) + '</span></button>').join('') + '</div></div>';
  }
  // 5. Desafío del Kohen y preguntas verificadas
  function jKohen() { JG.lista = shuffle(M.preguntas).slice(0, 10); JG.n = JG.lista.length; qKohen(); }
  function qKohen() {
    const g = JG; if (g.i >= g.n) return finJuego('kohen', g.ok, g.n, revisa(g.err)); const [q, okA, no, ref, oid] = g.lista[g.i]; const ops = shuffle([okA].concat(no)); g.q = { ops, ok: ops.indexOf(okA), ref, oid, okA, qtext: q }; g.i++; g.answered = false;
    B.view().innerHTML = top2('Desafío del Kohen') + '<div class="wrap mk ah"><div class="ah-top"><b>' + g.i + ' / ' + g.n + '</b><span>' + g.ok + ' aciertos</span></div><div class="ah-card-q"><p class="ah-prompt">' + esc(q) + '</p><div class="ah-opts">' + ops.map((x, i) => '<button class="ah-opt" data-act="mk-resp" data-i="' + i + '">' + esc(x) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }
  // 6. Orden de los espacios
  const ORDEN = ['puerta', 'mizbeaj-haola', 'kiyor', 'masaj', 'kodesh', 'parojet', 'kodesh-hakodashim'];
  function jOrden() { JG.sel = []; JG.fichas = shuffle(ORDEN.slice()); JG.n = ORDEN.length; pintaOrden(); }
  function pintaOrden() {
    const g = JG; B.view().innerHTML = top2('El orden de los espacios') + '<div class="wrap mk ah"><p>Toca en orden lo que encontraba un kohen desde la entrada del atrio hasta el Lugar Santísimo.</p><ol class="mk-seq">' + g.sel.map(id => '<li>' + esc(M.by[id].es) + ' <span class="he" lang="he">' + esc(M.by[id].he) + '</span></li>').join('') + '</ol><div class="mk-fichas">' + g.fichas.filter(id => !g.sel.includes(id)).map(id => '<button class="mk-ficha" data-act="mk-ord" data-id="' + id + '"><span class="he" lang="he">' + esc(M.by[id].he) + '</span>' + esc(M.by[id].es) + '</button>').join('') + '</div><div class="btns"><button class="btn" data-act="mk-ord-borra">Borrar</button></div><div id="ah-fb"></div></div>';
  }
  // 7. Materiales
  const MATQ = [['aron', 'Madera de acacia recubierta de oro'], ['menora', 'Oro puro labrado a martillo'], ['mizbeaj-haola', 'Madera de acacia recubierta de bronce'], ['kiyor', 'Bronce (con los espejos de las mujeres)'], ['tablas', 'Acacia y oro, sobre basas de plata'], ['meil', 'Todo de tejelet'], ['ketonet', 'Lino fino tejido en cuadros'], ['tzitz', 'Oro puro'], ['cubiertas', 'Lino, pelo de cabra y pieles'], ['columnas-atrio', 'Basas de bronce, ganchos y varillas de plata']];
  function jMateriales() { JG.lista = shuffle(MATQ).slice(0, 8); JG.n = 8; qMat(); }
  function qMat() {
    const g = JG; if (g.i >= g.n) return finJuego('materiales', g.ok, g.n, revisa(g.err)); const [id, okA] = g.lista[g.i]; const ops = shuffle([okA].concat(shuffle(MATQ.filter(x => x[0] !== id).map(x => x[1])).slice(0, 3))); g.q = { ops, ok: ops.indexOf(okA), oid: id, okA, ref: M.by[id].refs[0], qtext: '¿De qué material era ' + M.by[id].es + '?' }; g.i++; g.answered = false;
    B.view().innerHTML = top2('¿De qué material?') + '<div class="wrap mk ah"><div class="ah-top"><b>' + g.i + ' / ' + g.n + '</b><span>' + g.ok + ' aciertos</span></div><div class="ah-card-q"><p class="ah-prompt">¿De qué material era <b>' + esc(M.by[id].es) + '</b>?</p><div class="mk-q-img mk-q-sm">' + miniDib(M.by[id]) + '</div><div class="ah-opts">' + ops.map((x, i) => '<button class="ah-opt" data-act="mk-resp" data-i="' + i + '">' + esc(x) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }
  function responder(i) {
    const g = JG; if (!g || g.answered) return; g.answered = true; const q = g.q; const ok = i === q.ok;
    document.querySelectorAll('.ah-opt').forEach((b, j) => { b.disabled = true; if (j === q.ok) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
    const o = q.o || M.by[q.oid]; const ref = q.ref || o.refs[0];
    if (ok) g.ok++; else g.err.push('<b>' + esc(q.qtext || ('¿Cómo se llama ' + o.es + '?')) + '</b> Respuesta: ' + esc(q.okA || o.he + ' (' + o.es + ')') + ' — ' + esc(B.refLabel(ref)));
    document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Correcto!' : 'No es correcto.') + '</b><p>' + (q.o ? '<span class="he" lang="he">' + esc(o.he) + '</span> (' + esc(tr(o.he)) + '): ' + esc(o.es) + '. ' : '') + esc(q.okA && !q.o ? 'Respuesta: ' + q.okA + '. ' : '') + esc(o.desc.slice(0, 180)) + '</p><a href="#' + B.refRoute(ref) + '">' + esc(B.refLabel(ref)) + '</a></div><div class="btns"><button class="btn solid" data-act="mk-sig">Siguiente</button></div>';
  }

  /* ================= MOREH ================= */
  function preguntar(id, q) { const o = M.by[id]; if (!o) return; try { sessionStorage.setItem('bh:moreh-pregunta', 'Sobre el Mishkán, ' + o.es + ': ' + q); } catch (e) { } B.go('moreh'); }
  // respuesta del Moreh con los datos del museo (la usa moreh-chat.js)
  async function responderMoreh(nombre, pregunta) {
    await data(); const n = N(nombre); const o = M.objetos.find(x => N(x.es) === n) || M.objetos.find(x => N(x.es).startsWith(n)) || M.objetos.find(x => N(x.es.split(' (')[0]) === n);
    const c = !o ? M.conceptos.find(x => N(x.es) === n || N(x.he) === N(nombre)) : null; const obj = o || (c ? M.by[c.obj] : null); if (!obj) return null;
    const p = N(pregunta); const blocks = [];
    const he = c ? c.he : obj.he; const t = tr(he); const conc = M.conceptos.find(x => x.he === he) || M.conceptos.find(x => x.obj === obj.id);
    if (/significa|concepto/.test(p)) blocks.push(['ling', '<p><b class="he" lang="he">' + esc(he) + '</b> (' + esc(t) + '): ' + esc(c ? c.es : obj.es) + '.</p>' + (conc ? '<p>' + esc(conc.exp) + '</p>' : '') + '<p>' + esc(obj.desc) + '</p>']);
    if (/donde|aparece|tora|referenc/.test(p)) blocks.push(['texto', '<p>Pasajes: ' + obj.refs.map(refA).join(', ') + '.</p>' + (obj.ctx ? '<p>' + esc(obj.ctx) + '</p>' : '')]);
    if (/funcion|servia|uso/.test(p)) blocks.push(['ctx', '<p><b>Función:</b> ' + esc(obj.funcion) + '</p>']);
    if (/material/.test(p)) blocks.push(['dato', '<p><b>Materiales:</b> ' + esc(obj.mat) + '</p>']);
    if (/medida|tamano|grande/.test(p)) blocks.push(['dato', '<p><b>Medidas según el texto:</b> ' + esc(obj.medidas) + '</p>' + (/codo/.test(obj.medidas) ? '<p class="mc-small">1 codo ≈ 44,5 a 52,5 cm: es una estimación, el texto no fija su valor.</p>' : '')]);
    if (/pronuncia/.test(p)) blocks.push(['ling', '<p><b class="he" lang="he">' + esc(he) + '</b> se translitera <b>' + esc(t) + '</b> en Beit Hatzirah. En la ficha puedes escucharla con la voz hebrea del dispositivo, que usa la pronunciación moderna; no se inventa una pronunciación antigua.</p>']);
    if (/relacion|otros/.test(p)) blocks.push(['interp', '<p>Se relaciona con: ' + (obj.rel || []).map(x => M.by[x]).filter(Boolean).map(x => '<a href="#mishkan-obj-' + x.id + '">' + esc(x.es) + '</a>').join(', ') + '.</p>']);
    if (!blocks.length) blocks.push(['dato', '<p><b>' + esc(obj.es) + '</b> (<span class="he" lang="he">' + esc(obj.he) + '</span>): ' + esc(obj.desc) + '</p><p>' + obj.refs.slice(0, 3).map(refA).join(', ') + '</p>']);
    if (obj.repr && /medida|material|funcion|significa/.test(p)) blocks.push(['interp', '<p><b>Representación:</b> ' + esc(obj.repr) + '</p>']);
    blocks.push(['dato', '<p class="mc-small">Fuente: ' + esc(M.fuentes[obj.fuente]) + '.</p>']);
    return { title: obj.es, blocks, route: 'mishkan-obj-' + obj.id, refs: obj.refs };
  }
  EXT.mishkanMuseo = { data, responderMoreh, juego: () => JG, ORDEN, SLOTS };

  /* ================= ACCIONES ================= */
  Object.assign(EXT.act, {
    'mk-go': el => B.go(el.dataset.go),
    'mk-vista': el => { EX.v = el.dataset.v; EX.s = 1; EX.x = 0; EX.y = 0; history.replaceState(null, '', '#mishkan-explorar-' + EX.v); vExplorar(); },
    'mk-girar': () => { EX.a = (EX.a + 1) % 4; vExplorar(); },
    'mk-zoom': el => { const d = +el.dataset.d; EX.s = d === 0 ? 1 : Math.min(5, Math.max(1, EX.s * (d > 0 ? 1.35 : .74))); if (EX.s === 1) { EX.x = 0; EX.y = 0; } const pzEl = document.getElementById('mk-pz'); if (pzEl) pzEl.style.transform = 'translate(' + EX.x + 'px,' + EX.y + 'px) scale(' + EX.s + ')'; },
    'mk-pick': el => pick(el.dataset.id),
    'mk-ver': (el, ev) => { if (ev) ev.preventDefault(); const o = M.by[el.dataset.id]; EX.sel = o.id; EX.v = ['menora', 'shuljan', 'mizbeaj-haketoret', 'aron', 'kaporet', 'keruvim', 'tablas', 'berijim', 'parojet'].includes(o.id) ? 'corte' : o.id === 'kodesh' ? 'interior' : o.id === 'kodesh-hakodashim' ? 'santisimo' : 'exterior'; B.go('mishkan-explorar-' + EX.v); },
    'mk-say': el => say(el.dataset.h),
    'mk-moreh': el => preguntar(el.dataset.id, el.dataset.q),
    'mk-moreh-c': el => { try { sessionStorage.setItem('bh:moreh-pregunta', 'Sobre el Mishkán, ' + el.dataset.es + ': ¿Qué significa este concepto?'); } catch (e) { } B.go('moreh'); },
    'mk-unidad': el => { UNIT = el.dataset.u; SAVE('unidad', UNIT); const h = location.hash; if (/mishkan-materiales/.test(h)) vMateriales(); else vObjeto(h.slice(1).split('-')); },
    'mk-pl': el => { PL[el.dataset.k] = !PL[el.dataset.k]; vPlanos(); },
    'mk-ple': el => { PL.e = el.dataset.e; PL.vista = 'superior'; vPlanos(); },
    'mk-plv': () => { PL.vista = PL.vista === 'superior' ? 'perspectiva' : 'superior'; vPlanos(); },
    'mk-cmp': el => { CMPSEL = +el.dataset.i; vComparar(); },
    'mk-dcat': el => { DQ.cat = el.dataset.c; document.querySelectorAll('[data-act="mk-dcat"]').forEach(b => b.classList.toggle('on', b === el)); lista(); },
    'mk-kg': el => { KG = el.dataset.v === '1'; vKehuna(); },
    'mk-otra': (el, ev) => { if (ev) ev.preventDefault(); vJuego(['mishkan', 'juego', el.dataset.id]); },
    'mk-bsel': el => { if (!JG) return; JG.sel = JG.sel === el.dataset.id ? null : el.dataset.id; document.querySelectorAll('.mk-ficha').forEach(b => b.classList.toggle('sel', b.dataset.id === JG.sel)); },
    'mk-resp': el => responder(+el.dataset.i),
    'mk-sig': () => { if (!JG) return; const t = JG.tipo; if (t === 'identifica') qIdentifica(); else if (t === 'explora') qExplora(); else if (t === 'kohen') qKohen(); else if (t === 'materiales') qMat(); },
    'mk-mem': el => { const g = JG; if (!g) return; const i = +el.dataset.i; if (g.open.length === 2 || g.open.includes(i) || g.found.includes(g.cards[i][1])) return; g.open.push(i); pintaMem(); if (g.open.length === 2) { g.tries++; const [a, b] = g.open; setTimeout(() => { if (g.cards[a][1] === g.cards[b][1]) g.found.push(g.cards[a][1]); g.open = []; if (g.found.length === g.n) return finJuego('memoria', g.n, g.tries, '<p>' + g.tries + ' intentos para ' + g.n + ' parejas.</p>'); pintaMem(); }, 750); } },
    'mk-ord': el => { const g = JG; if (!g) return; const id = el.dataset.id; const pos = g.sel.length; if (ORDEN[pos] === id) { g.sel.push(id); g.ok++; if (g.sel.length === ORDEN.length) return finJuego('orden', g.ok, g.ok + g.err.length, '<p>Del atrio al Lugar Santísimo: ' + ORDEN.map(x => esc(M.by[x].es)).join(' → ') + '.</p>' + revisa(g.err)); } else { g.err.push('Después de «' + esc(pos ? M.by[ORDEN[pos - 1]].es : 'la entrada') + '» venía «' + esc(M.by[ORDEN[pos]].es) + '», no «' + esc(M.by[id].es) + '».'); B.toast('No es el siguiente: piensa en el camino desde la puerta del atrio'); } pintaOrden(); },
    'mk-ord-borra': () => { if (JG) { JG.sel = []; JG.ok = 0; pintaOrden(); } }
  });

  /* ================= RUTAS (se conserva la ruta anterior para «servicio» y compatibilidad) ================= */
  const prevRoute = EXT.routes.mishkan;
  EXT.routes.mishkan = async p => {
    const s = p[1] || '';
    if (!s) return vPortada();
    if (s === 'explorar') return vExplorar(p);
    if (s === 'espacio') return vEspacio(p);
    if (s === 'obj') return vObjeto(p);
    if (s === 'objetos') return vObjetos();
    if (s === 'templo' || s === 'templos') return vTemplo();
    if (s === 'templo1') return vTemplo1();
    if (s === 'templo2') return vTemplo2();
    if (s === 'planos' || s === 'plano') return vPlanos();
    if (s === 'comparar') return vComparar();
    if (s === 'conceptos') return vConceptos(p);
    if (s === 'kehuna' || s === 'vestiduras') return vKehuna();
    if (s === 'materiales') return vMateriales();
    if (s === 'aprender') return vAprender();
    if (s === 'juego') return vJuego(p);
    if (s === 'e') { await data(); const id = p.slice(2).join('-'); if (M.old[id] || M.by[id]) return vObjeto(['mishkan', 'obj', M.old[id] || id]); }
    return prevRoute ? prevRoute(p) : vPortada();
  };
})();
