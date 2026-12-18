window.genreMapData=null;window.theoryMapData=null;
let activeGenreId='neoperreo',activeEvolutionId='neoperreo',compareGenreId='latin',activeGenreTab='encyclopedia',activeCircleIndex=0,activeCircleMode='major';
const genreById=id=>window.genreMapData?.genres.find(g=>g.id===id);
function genreRelation(a,b){if(a===b)return'同一節點';const pair=x=>(x.from===a&&x.to===b)||(x.from===b&&x.to===a);if(window.genreMapData.relations.natural.some(pair))return'自然融合';if(window.genreMapData.relations.bridge.some(pair))return'需要轉譯';return'未建立明確關係'}
function relatedGenres(id,kind){return window.genreMapData.relations[kind].flatMap(x=>x.from===id?[x.to]:x.to===id?[x.from]:[])}
function genreOptions(selected){return window.genreMapData.genres.map(g=>`<option value="${escapeHtml(g.id)}" ${g.id===selected?'selected':''}>${escapeHtml(g.name)}</option>`).join('')}
function renderGenreMap(){
 const root=document.getElementById('genreMap');if(!root||!window.genreMapData)return;
 const g=genreById(activeGenreId),h=genreById(compareGenreId),rel=genreRelation(activeGenreId,compareGenreId);
 const relText=rel==='自然融合'?'兩者已有成熟或整理過的共同語法，可先決定誰主導鼓與 Bass，再保留另一方的音色或段落功能。':rel==='需要轉譯'?'兩者可以融合，但要先指定節奏主導者，並用 Half-time／Double-time、共同 Bass、配器轉譯或段落切換建立支點。':rel==='同一節點'?'請選擇第二個節點比較。':'目前沒有整理成成熟融合路徑，不代表不能混合；先比較拍感、Bass 主導者、聲音密度與段落目標。';
 const chips=(ids)=>ids.length?ids.map(id=>`<button class="chip map-chip" data-compare-genre="${escapeHtml(id)}">${escapeHtml(genreById(id)?.name||id)}</button>`).join(''):'<span class="muted">尚無</span>';
 const naturalIds=relatedGenres(activeGenreId,'natural'),bridgeIds=relatedGenres(activeGenreId,'bridge');
 const relatedGalaxy=new Set([activeGenreId,...naturalIds,...bridgeIds]);
 const familyColors=['#7dd3fc','#fbbf24','#c084fc','#34d399','#f9a8d4'];
 const galaxyFamilies=(window.genreMapData.galaxy?.families||[]).map((f,i)=>`<ellipse cx="${f.x*1000}" cy="${f.y*620}" rx="${f.rx*1000}" ry="${f.ry*620}" fill="${familyColors[i%familyColors.length]}" opacity="0.07" stroke="${familyColors[i%familyColors.length]}" stroke-opacity="0.28" stroke-dasharray="5 7"/><text x="${f.x*1000}" y="${Math.max(24,(f.y-f.ry)*620+22)}" text-anchor="middle" class="galaxy-family-label">${escapeHtml(f.name)}</text>`).join('');
 const galaxyLines=[...naturalIds.map(id=>[id,'natural']),...bridgeIds.map(id=>[id,'bridge'])].map(([id,kind])=>{const t=genreById(id);if(!t?.galaxy||!g.galaxy)return'';return `<line x1="${g.galaxy.x*1000}" y1="${g.galaxy.y*620}" x2="${t.galaxy.x*1000}" y2="${t.galaxy.y*620}" class="galaxy-line ${kind}"/>`}).join('');
 const galaxy=window.genreMapData.genres.filter(x=>x.galaxy).map(x=>`<button class="galaxy-point ${x.id===activeGenreId?'active':relatedGalaxy.has(x.id)?'related':'dim'} ${x.galaxy.system?'system':''}" style="left:${x.galaxy.x*100}%;top:${x.galaxy.y*100}%" data-select-genre="${escapeHtml(x.id)}" title="${escapeHtml(x.name)}"><span class="${x.galaxy.x>.82?'label-left':''}">${escapeHtml(x.galaxy.short)}</span></button>`).join('');
 const evo=window.genreMapData.evolution;
 const sources=evo.edges.filter(e=>e.to===activeEvolutionId),branches=evo.edges.filter(e=>e.from===activeEvolutionId);
 const evoName=id=>evo.nodes.find(n=>n.id===id)?.name||genreById(id)?.name||id;
 const relatedEvo=new Set([activeEvolutionId,...sources.map(e=>e.from),...branches.map(e=>e.to)]);
 const eraIndex=new Map(evo.eras.map((era,i)=>[era.id,i]));
 const eraCounts={};evo.nodes.forEach(n=>eraCounts[n.era]=(eraCounts[n.era]||0)+1);
 const eraSeen={};const evoPos=new Map();
 evo.nodes.forEach(n=>{const i=eraSeen[n.era]=(eraSeen[n.era]||0)+1;const count=eraCounts[n.era];evoPos.set(n.id,{x:120+eraIndex.get(n.era)*260,y:count===1?540:125+(i-1)*(900/Math.max(1,count-1))})});
 const evoLines=evo.edges.map(e=>{const a=evoPos.get(e.from),b=evoPos.get(e.to);if(!a||!b)return'';const hot=e.from===activeEvolutionId||e.to===activeEvolutionId;const bend=Math.max(45,Math.abs(b.x-a.x)*.42);return `<path d="M ${a.x+72} ${a.y} C ${a.x+72+bend} ${a.y}, ${b.x-72-bend} ${b.y}, ${b.x-72} ${b.y}" class="evolution-line ${e.type} ${hot?'hot':'dim'}" marker-end="url(#evoArrow${hot?'Hot':''})"/>`}).join('');
 const evoNodes=evo.nodes.map(n=>{const pos=evoPos.get(n.id);return `<button class="evolution-node ${n.id===activeEvolutionId?'active':relatedEvo.has(n.id)?'related':'dim'}" style="left:${pos.x/12.8}%;top:${pos.y/10.8}%" data-select-evolution="${escapeHtml(n.id)}">${escapeHtml(n.name)}</button>`}).join('');
 root.innerHTML=`
 <div class="tabs map-tabs" role="tablist">
  ${[['encyclopedia','百科與融合'],['galaxy','星系圖'],['evolution','演化網絡']].map(([id,label])=>`<button class="tab ${activeGenreTab===id?'active':''}" data-genre-tab="${id}" role="tab" aria-selected="${activeGenreTab===id}">${label}</button>`).join('')}
 </div>
 <div class="map-controls">
  <label>核心節點<select id="genreCore">${genreOptions(activeGenreId)}</select></label>
  ${activeGenreTab==='encyclopedia'?`<label>比較節點<select id="genreCompare">${genreOptions(compareGenreId)}</select></label>`:''}
  <span class="chip mint">${window.genreMapData.genres.length} 個節點 · 更新 ${escapeHtml(window.genreMapData.updatedAt)}</span>
 </div>
 ${activeGenreTab==='encyclopedia'?`<div class="grid two">
  <article class="card"><div class="chips"><span class="chip gold">${escapeHtml(g.type)}</span>${g.tags.map(t=>`<span class="chip">${escapeHtml(t)}</span>`).join('')}</div><h3>${escapeHtml(g.name)}</h3><p><strong>起源：</strong>${escapeHtml(g.origin)}</p><p><strong>風格：</strong>${escapeHtml(g.style)}</p><p><strong>重要元素：</strong>${g.elements.map(escapeHtml).join('、')}</p><div class="callout"><strong>製作優先：</strong>${escapeHtml(g.priority)}</div></article>
  <article class="card"><span class="chip mint">${rel}</span><h3>${escapeHtml(g.name)} × ${escapeHtml(h.name)}</h3><p>${relText}</p><p><strong>${escapeHtml(h.name)}：</strong>${escapeHtml(h.style)}</p><h4>自然融合</h4><div class="chips">${chips(relatedGenres(activeGenreId,'natural'))}</div><h4>需要轉譯</h4><div class="chips">${chips(relatedGenres(activeGenreId,'bridge'))}</div></article>
 </div>`:''}
 ${activeGenreTab==='galaxy'?`<div class="card map-card"><div class="map-legend"><span><i class="legend-line natural"></i>自然融合</span><span><i class="legend-line bridge"></i>需要轉譯</span><span><i class="legend-dot system"></i>媒體／文化系統</span><span>點任一節點，關係線會跟著換</span></div><div class="galaxy-plot"><svg viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true"><line x1="500" y1="28" x2="500" y2="592" class="galaxy-axis"/><line x1="28" y1="310" x2="972" y2="310" class="galaxy-axis"/>${galaxyFamilies}${galaxyLines}</svg><span class="axis-label top">旋律／敘事／和聲</span><span class="axis-label bottom">節奏／Groove／Club</span><span class="axis-label left">原聲／樂團</span><span class="axis-label right">電子／合成</span>${galaxy}</div><div class="map-summary"><div><strong>${escapeHtml(g.name)}</strong><span>${escapeHtml(g.type)}｜${escapeHtml(g.priority)}</span></div><div><small>自然融合</small><div class="chips">${chips(naturalIds)}</div></div><div><small>需要轉譯</small><div class="chips">${chips(bridgeIds)}</div></div></div><p class="text-explain">座標是個人導航用的主觀位置，不是測量結果；家族光暈只幫助看群聚，真正關係以選取節點後的連線為準。</p></div>`:''}
 ${activeGenreTab==='evolution'?`<div class="card map-card"><div class="map-legend"><span><i class="legend-line main"></i>主要演化</span><span><i class="legend-line influence"></i>跨系譜影響</span><span>點節點只亮起它的來源與後續</span></div><div class="map-summary evolution-summary"><div><strong>${escapeHtml(evoName(activeEvolutionId))}</strong><span>目前選取節點</span></div><div><small>來源</small><div class="chips">${sources.length?sources.map(e=>`<button class="chip map-chip" data-select-evolution="${escapeHtml(e.from)}">${escapeHtml(evoName(e.from))} · ${e.type==='main'?'主要':'影響'}</button>`).join(''):'<span class="muted">未整理</span>'}</div></div><div><small>後續</small><div class="chips">${branches.length?branches.map(e=>`<button class="chip map-chip" data-select-evolution="${escapeHtml(e.to)}">${escapeHtml(evoName(e.to))} · ${e.type==='main'?'主要':'影響'}</button>`).join(''):'<span class="muted">未整理</span>'}</div></div></div><div class="evolution-scroll"><div class="evolution-stage"><div class="evolution-eras">${evo.eras.map(era=>`<section><h4>${escapeHtml(era.name)}</h4><small>${escapeHtml(era.range)}</small></section>`).join('')}</div><svg viewBox="0 0 1280 1080" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="evoArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#54798c"/></marker><marker id="evoArrowHot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#71e5c5"/></marker></defs>${evoLines}</svg>${evoNodes}</div></div><p class="text-explain">簡化脈絡圖，不是完整家譜；年代帶表示形成或成熟的大致時期。Anison 與 Vocaloid 是系統節點。</p></div>`:''}`;
 root.querySelector('#genreCore').onchange=e=>{activeGenreId=e.target.value;activeEvolutionId=e.target.value;renderGenreMap()};
 const compareSelect=root.querySelector('#genreCompare');if(compareSelect)compareSelect.onchange=e=>{compareGenreId=e.target.value;renderGenreMap()};
}
function renderTheoryMap(){
 const root=document.getElementById('theoryMap');if(!root||!window.theoryMapData)return;
 const keys=window.theoryMapData.circleOfFifths.keys,d=keys[activeCircleIndex],isMajor=activeCircleMode==='major';
 const notes=isMajor?d.M:d.m,qualities=isMajor?['','m','m','','','m','°']:['m','°','','m','m','',''],romans=isMajor?['I','ii','iii','IV','V','vi','vii°']:['i','ii°','III','iv','v','VI','VII'];
 root.innerHTML=`
 <div class="grid two">${window.theoryMapData.categories.map(c=>`<article class="card"><h3>${escapeHtml(c.name)}</h3><ul class="map-list">${c.concepts.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></article>`).join('')}</div>
 <div class="section-head"><div><h2>五度圈</h2><p>${escapeHtml(window.theoryMapData.circleOfFifths.note)}</p></div></div>
 <div class="card"><div class="circle-buttons">${keys.map((k,i)=>`<button class="tab ${i===activeCircleIndex?'active':''}" data-circle-index="${i}">${escapeHtml(k.maj)} / ${escapeHtml(k.min)}m</button>`).join('')}</div>
 <div class="tabs map-tabs"><button class="tab ${isMajor?'active':''}" data-circle-mode="major">${escapeHtml(d.maj)} Major</button><button class="tab ${!isMajor?'active':''}" data-circle-mode="minor">${escapeHtml(d.min)} minor</button></div>
 <div class="grid two"><div><h3>${isMajor?escapeHtml(d.maj)+' Major':escapeHtml(d.min)+' minor'}</h3><p><strong>調號：</strong>${escapeHtml(d.sig)}（${escapeHtml(d.badge)}）</p><p><strong>關係${isMajor?'小':'大'}調：</strong>${isMajor?escapeHtml(d.min)+' minor':escapeHtml(d.maj)+' Major'}（同調號）</p><p><strong>同主音${isMajor?'小':'大'}調：</strong>${isMajor?escapeHtml(d.maj)+' minor':escapeHtml(d.min)+' Major'}（同主音、不同調號）</p><p><strong>IV／iv：</strong>${escapeHtml(notes[3])}　<strong>V／v：</strong>${escapeHtml(notes[4])}</p></div><div><h3>音階與調內和弦</h3><div class="chips">${notes.map((n,i)=>`<span class="chip ${i===0?'mint':''}">${i+1} · ${escapeHtml(n)}</span>`).join('')}</div><div class="chips" style="margin-top:12px">${notes.map((n,i)=>`<span class="chip gold">${romans[i]} · ${escapeHtml(n+qualities[i])}</span>`).join('')}</div></div></div></div>`;
}
async function loadMaps(){
 try{
  const [gr,tr]=await Promise.all([fetch('./content/genres.json',{cache:'no-store'}),fetch('./content/theory-map.json',{cache:'no-store'})]);
  if(!gr.ok||!tr.ok)throw new Error('map load failed');
  window.genreMapData=await gr.json();window.theoryMapData=await tr.json();renderGenreMap();renderTheoryMap();
 }catch(e){document.querySelectorAll('#genreMap,#theoryMap').forEach(x=>x.innerHTML='<div class="empty">地圖資料目前無法載入，請用 HTTP 伺服器開啟。</div>')}
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-genre-tab]');if(tab){activeGenreTab=tab.dataset.genreTab;renderGenreMap()}
 const sel=e.target.closest('[data-select-genre]');if(sel&&genreById(sel.dataset.selectGenre)){activeGenreId=sel.dataset.selectGenre;activeEvolutionId=sel.dataset.selectGenre;renderGenreMap()}
 const evoSel=e.target.closest('[data-select-evolution]');if(evoSel){activeEvolutionId=evoSel.dataset.selectEvolution;if(genreById(activeEvolutionId))activeGenreId=activeEvolutionId;renderGenreMap()}
 const cmp=e.target.closest('[data-compare-genre]');if(cmp){compareGenreId=cmp.dataset.compareGenre;activeGenreTab='encyclopedia';renderGenreMap()}
 const ci=e.target.closest('[data-circle-index]');if(ci){activeCircleIndex=Number(ci.dataset.circleIndex);renderTheoryMap()}
 const cm=e.target.closest('[data-circle-mode]');if(cm){activeCircleMode=cm.dataset.circleMode;renderTheoryMap()}
});
window.selectGenre=function(id){if(genreById(id)){activeGenreId=id;activeEvolutionId=id;activeGenreTab='encyclopedia';renderGenreMap();setTimeout(()=>document.getElementById('genreMap')?.scrollIntoView({behavior:'smooth',block:'start'}),80)}};
loadMaps();
