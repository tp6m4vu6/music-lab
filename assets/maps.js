window.genreMapData=null;window.theoryMapData=null;
let activeGenreId='neoperreo',compareGenreId='latin',activeGenreTab='encyclopedia',activeCircleIndex=0,activeCircleMode='major';
const genreById=id=>window.genreMapData?.genres.find(g=>g.id===id);
function genreRelation(a,b){if(a===b)return'同一節點';const pair=x=>(x.from===a&&x.to===b)||(x.from===b&&x.to===a);if(window.genreMapData.relations.natural.some(pair))return'自然融合';if(window.genreMapData.relations.bridge.some(pair))return'需要轉譯';return'未建立明確關係'}
function relatedGenres(id,kind){return window.genreMapData.relations[kind].flatMap(x=>x.from===id?[x.to]:x.to===id?[x.from]:[])}
function genreOptions(selected){return window.genreMapData.genres.map(g=>`<option value="${escapeHtml(g.id)}" ${g.id===selected?'selected':''}>${escapeHtml(g.name)}</option>`).join('')}
function renderGenreMap(){
 const root=document.getElementById('genreMap');if(!root||!window.genreMapData)return;
 const g=genreById(activeGenreId),h=genreById(compareGenreId),rel=genreRelation(activeGenreId,compareGenreId);
 const relText=rel==='自然融合'?'兩者已有成熟或整理過的共同語法，可先決定誰主導鼓與 Bass，再保留另一方的音色或段落功能。':rel==='需要轉譯'?'兩者可以融合，但要先指定節奏主導者，並用 Half-time／Double-time、共同 Bass、配器轉譯或段落切換建立支點。':rel==='同一節點'?'請選擇第二個節點比較。':'目前沒有整理成成熟融合路徑，不代表不能混合；先比較拍感、Bass 主導者、聲音密度與段落目標。';
 const chips=(ids)=>ids.length?ids.map(id=>`<button class="chip map-chip" data-compare-genre="${escapeHtml(id)}">${escapeHtml(genreById(id)?.name||id)}</button>`).join(''):'<span class="muted">尚無</span>';
 const galaxy=window.genreMapData.genres.filter(x=>x.galaxy).map(x=>`<button class="galaxy-point ${x.id===activeGenreId?'active':''} ${x.galaxy.system?'system':''}" style="left:${x.galaxy.x*100}%;top:${x.galaxy.y*100}%" data-select-genre="${escapeHtml(x.id)}" title="${escapeHtml(x.name)}"><span>${escapeHtml(x.galaxy.short)}</span></button>`).join('');
 const evo=window.genreMapData.evolution;
 const sources=evo.edges.filter(e=>e.to===activeGenreId),branches=evo.edges.filter(e=>e.from===activeGenreId);
 const evoName=id=>evo.nodes.find(n=>n.id===id)?.name||genreById(id)?.name||id;
 const relatedEvo=new Set([activeGenreId,...sources.map(e=>e.from),...branches.map(e=>e.to)]);
 root.innerHTML=`
 <div class="tabs map-tabs" role="tablist">
  ${[['encyclopedia','百科與融合'],['galaxy','星系圖'],['evolution','演化網絡']].map(([id,label])=>`<button class="tab ${activeGenreTab===id?'active':''}" data-genre-tab="${id}" role="tab" aria-selected="${activeGenreTab===id}">${label}</button>`).join('')}
 </div>
 <div class="map-controls">
  <label>核心節點<select id="genreCore">${genreOptions(activeGenreId)}</select></label>
  <label>比較節點<select id="genreCompare">${genreOptions(compareGenreId)}</select></label>
  <span class="chip mint">${window.genreMapData.genres.length} 個節點 · 更新 ${escapeHtml(window.genreMapData.updatedAt)}</span>
 </div>
 ${activeGenreTab==='encyclopedia'?`<div class="grid two">
  <article class="card"><div class="chips"><span class="chip gold">${escapeHtml(g.type)}</span>${g.tags.map(t=>`<span class="chip">${escapeHtml(t)}</span>`).join('')}</div><h3>${escapeHtml(g.name)}</h3><p><strong>起源：</strong>${escapeHtml(g.origin)}</p><p><strong>風格：</strong>${escapeHtml(g.style)}</p><p><strong>重要元素：</strong>${g.elements.map(escapeHtml).join('、')}</p><div class="callout"><strong>製作優先：</strong>${escapeHtml(g.priority)}</div></article>
  <article class="card"><span class="chip mint">${rel}</span><h3>${escapeHtml(g.name)} × ${escapeHtml(h.name)}</h3><p>${relText}</p><p><strong>${escapeHtml(h.name)}：</strong>${escapeHtml(h.style)}</p><h4>自然融合</h4><div class="chips">${chips(relatedGenres(activeGenreId,'natural'))}</div><h4>需要轉譯</h4><div class="chips">${chips(relatedGenres(activeGenreId,'bridge'))}</div></article>
 </div>`:''}
 ${activeGenreTab==='galaxy'?`<div class="card"><p class="text-explain">座標是個人導航用的主觀位置，不是測量結果；虛線圓圈是媒體／文化系統。橫軸：原聲／樂團 → 電子／合成；縱軸：旋律／敘事／和聲 → 節奏／Groove／Club。</p><div class="galaxy-plot">${galaxy}</div><div class="callout"><strong>${escapeHtml(g.name)}</strong>｜${escapeHtml(g.type)}｜${escapeHtml(g.priority)}</div></div>`:''}
 ${activeGenreTab==='evolution'?`<div class="card"><p class="text-explain">簡化脈絡圖，不是完整家譜；年代帶表示形成或成熟的大致時期。Anison 與 Vocaloid 是系統節點。</p><div class="callout"><strong>${escapeHtml(evoName(activeGenreId))}</strong><br>來源：${sources.length?sources.map(e=>`${escapeHtml(evoName(e.from))}（${e.type==='main'?'主要演化':'跨系譜影響'}）`).join('、'):'未整理'}<br>後續：${branches.length?branches.map(e=>`${escapeHtml(evoName(e.to))}（${e.type==='main'?'主要演化':'跨系譜影響'}）`).join('、'):'未整理'}</div><div class="evolution-grid">${evo.eras.map(era=>`<section><h4>${escapeHtml(era.name)}<small>${escapeHtml(era.range)}</small></h4><div class="evolution-nodes">${evo.nodes.filter(n=>n.era===era.id).map(n=>`<button class="evolution-node ${n.id===activeGenreId?'active':relatedEvo.has(n.id)?'related':''}" data-select-genre="${escapeHtml(n.id)}">${escapeHtml(n.name)}</button>`).join('')}</div></section>`).join('')}</div></div>`:''}`;
 root.querySelector('#genreCore').onchange=e=>{activeGenreId=e.target.value;renderGenreMap()};
 root.querySelector('#genreCompare').onchange=e=>{compareGenreId=e.target.value;renderGenreMap()};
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
 const sel=e.target.closest('[data-select-genre]');if(sel&&genreById(sel.dataset.selectGenre)){activeGenreId=sel.dataset.selectGenre;renderGenreMap()}
 const cmp=e.target.closest('[data-compare-genre]');if(cmp){compareGenreId=cmp.dataset.compareGenre;activeGenreTab='encyclopedia';renderGenreMap()}
 const ci=e.target.closest('[data-circle-index]');if(ci){activeCircleIndex=Number(ci.dataset.circleIndex);renderTheoryMap()}
 const cm=e.target.closest('[data-circle-mode]');if(cm){activeCircleMode=cm.dataset.circleMode;renderTheoryMap()}
});
window.selectGenre=function(id){if(genreById(id)){activeGenreId=id;activeGenreTab='encyclopedia';renderGenreMap();setTimeout(()=>document.getElementById('genreMap')?.scrollIntoView({behavior:'smooth',block:'start'}),80)}};
loadMaps();
