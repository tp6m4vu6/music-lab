/* Studio One visual walkthroughs. Diagram coordinates are normalized to a 760 × 380 viewBox.
   For verified screenshots, add image: './assets/daw/filename.png', marks: [[x,y,w,h]] to a step;
   screenshot marks use percentages (0–100) of the actual image. All original diagrams are illustrative. */
(() => {
'use strict';
const root=document.getElementById('dawVisualGuide'); if(!root)return;
const S=(title,detail,screen,mark,menu='',items=[])=>({title,detail,screen,mark,menu,items});
const topics=[
{title:'歌曲資料夾與置頂',steps:[
S('開啟 Songs 分頁','在 Start Page 選 Songs，先找出需要分類的歌曲文件。','start',[143,79,70,27]),
S('新增分類資料夾','使用文件清單上方新增資料夾控制項（示意為 +），輸入 02_WIP 或 03_Practice。','start',[618,79,35,27]),
S('移動歌曲','右鍵歌曲文件，選 Move to Folder，或依手冊拖曳文件圖示至目標資料夾。','start',[293,184,211,28],'start',['Open','Move to Folder','Show in Explorer']),
S('置頂本週作品','將滑鼠移到文件名稱左側，按 Pin 圖示。','start',[142,176,28,27])]},
{title:'Browser 自訂素材庫',steps:[
S('開啟 Browser','Song 頁按 F5（預設快捷鍵），或使用右下角 Browse 按鈕。','song',[668,347,80,25]),
S('切換 Files','在右側 Browser 選 Files，找到已在 Windows 建立的 Music Library。','song',[632,59,45,25]),
S('新增自訂分頁','右鍵 Music Library 資料夾，選 New Tab From Here。','song',[481,184,235,27],'browser',['Open','New Tab From Here','Refresh']),
S('使用素材庫分頁','之後在 Files 分頁列選 Music Library，即可直接進入自訂資料夾。','library',[600,91,135,25])]},
{title:'Musicloop 演奏素材',steps:[
S('選取 Instrument Part','在編曲區選一段已完成的 MIDI 樂器片段，例如 4 小節 Rhodes。','library',[164,124,220,53]),
S('拖到素材資料夾','將 Instrument Part 拖曳到 Browser 的目標資料夾，確認匯出格式為 Musicloop。','drag',[527,156,211,27]),
S('預聽已存素材','點選 .musicloop 文件，使用 Browser 下方預聽控制確認聲音。','saved',[523,295,211,37]),
S('拖回新歌曲','把 .musicloop 從 Browser 拖到空白編曲區，確認原插件可用，再修改 MIDI 或音色。','reuse',[160,184,230,50])]},
{title:'Track Preset',steps:[
S('選取已調好的音軌','先設定樂器、效果器及音軌；點選 Track Header。','song',[15,124,140,52]),
S('儲存 Track Preset','右鍵音軌標頭，選 Store Track Preset。','song',[164,213,219,27],'track',['Rename','Load Track Preset…','Store Track Preset…']),
S('輸入名稱與分類','在儲存視窗命名，例如 Acid Jazz Rhodes，再選分類。','dialog',[252,125,295,43],'preset'),
S('在新 Song 載入','右鍵目標音軌選 Load Track Preset，或由 Browser 載入；檢查效果及外部路由。','song',[164,186,219,27],'track',['Rename','Load Track Preset…','Store Track Preset…'])]},
{title:'Song Notes',steps:[
S('開啟 Song 選單','在頂部選單列選 Song。','song',[91,8,48,24]),
S('開啟 Song Information','從 Song 選單選 Song Information。','song',[91,62,225,28],'song',['Song Setup…','Song Information']),
S('記錄學習心得','在 Song Information 的 Song Notes 輸入曲風、觀察、實作結果及未來應用。','notes',[181,113,399,186])]},
{title:'Song Template',steps:[
S('建立通用音軌','建立空白 Song，加入 Drum、Bass、Keys、Lead 等常用音軌。','song',[15,124,140,162]),
S('儲存為模板','開啟 File 選單，選 Save as Template。','song',[9,142,235,27],'file',['Save','Save As…','Save New Version…','Save as Template…']),
S('使用自己的模板','建立新 Song 時選自己的 User 模板，避免重複配置音軌。','dialog',[233,115,321,60],'template')]},
{title:'版本管理與備份',steps:[
S('儲存新版本','大幅修改前選 File → Save New Version，輸入版本名稱。','song',[9,115,235,27],'file',['Save','Save As…','Save New Version…','Save as Template…']),
S('回顧先前版本','從 File 選單找 Restore Version；版本仍共用工作資料夾，不是獨立備份。','song',[9,169,235,27],'file',['Save','Save As…','Save New Version…','Save as Template…','Restore Version…']),
S('建立獨立工作副本','使用 File → Save to New Folder，重新開啟並檢查媒體與插件。','song',[9,196,235,27],'file',['Save','Save As…','Save New Version…','Save as Template…','Restore Version…','Save to New Folder…'])]},
{title:'Folder Track 與段落',steps:[
S('選取相關音軌','選取想一起管理的音軌，例如 Drum、Bass、Keys。','song',[15,124,140,162]),
S('建立 Folder Track','右鍵選取的音軌，使用 Pack Folder（或先建立 Folder Track，再移入音軌）。','song',[164,159,219,27],'track',['Rename','Pack Folder','Load Track Preset…']),
S('標記歌曲段落','開啟 Arranger Track，建立 Intro、Verse、Chorus 等段落；示意區位於編曲時間軸上方。','arranger',[163,84,352,34])]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rect=(x,y,w,h,fill='#252b36',stroke='#444e60',rx=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const txt=(x,y,t,size=13,fill='#e2e8f0')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'">'+esc(t)+'</text>';
const button=(x,y,w,t,on=false)=>rect(x,y,w,24,on?'#315569':'#2b3340')+txt(x+8,y+16,t,12);
const rows=(x,y,w,items)=>items.map((t,i)=>rect(x,y+i*27,w,25,i%2?'#242b36':'#202631','none',2)+txt(x+10,y+i*27+17,t,12)).join('');
const menu=(x,y,w,items)=>rect(x,y,w,items.length*27+8,'#171d27','#8590a0',3)+rows(x+2,y+4,w-4,items);
function draw(step,index){
let d=rect(1,1,758,378,'#161b24','#515d70',8);
if(step.screen==='start'){
 d+=txt(18,35,'STUDIO ONE PRO · Start',20)+rect(15,56,110,293,'#222936')+txt(27,87,'New…')+txt(27,118,'Open…')+txt(27,165,'Setup',12);
 d+=rect(134,56,538,293,'#202631')+txt(145,72,'DOCUMENTS',10,'#a0aec0')+button(143,79,70,'Songs',true)+button(218,79,75,'Projects')+button(298,79,65,'Shows')+button(528,79,85,'Search')+button(618,79,35,'+');
 d+=rows(142,121,514,['▸  02_WIP','▸  03_Practice','♧     Weekly_Song_01.song','♧     Funk_Study_01.song','▸  04_Finished']);
 if(step.menu==='start')d+=menu(293,153,211,step.items);
}else if(['dialog','notes'].includes(step.screen)){
 d+=txt(17,27,'File     Edit     Song     Track     Event     View',13)+rect(15,48,730,282,'#202631')+rect(173,55,414,280,'#303845','#728094',6);
 if(step.screen==='notes'){
 d+=txt(189,82,'Song Information',18)+button(190,91,111,'Song Notes',true)+rect(181,118,399,181,'#1e2530')+txt(195,143,'Genre: Funk / Acid Jazz')+txt(195,172,'Observation: Bass & Kick')+txt(195,201,'Experiment: compare A / B')+txt(195,230,'Apply to weekly song');
 }else if(step.menu==='template'){
 d+=txt(190,84,'New Song · User Templates',18)+rect(233,115,321,60,'#234957','#5a94a1')+txt(249,143,'Weekly Music Production',16)+txt(249,164,'Drum / Bass / Keys / Lead',12)+button(484,294,83,'OK',true);
 }else{
 d+=txt(190,84,'Store Track Preset',18)+txt(190,113,'Name',12)+rect(252,125,295,43,'#151b25')+txt(263,150,'Acid Jazz Rhodes',15)+txt(190,195,'Folder: Keys')+button(484,294,83,'OK',true);
 }
}else{
 const library=['library','drag','saved','reuse'].includes(step.screen);
 d+=rect(8,7,744,27,'#252d39')+txt(15,25,'File',12)+txt(52,25,'Edit',12)+txt(96,25,'Song',12)+txt(145,25,'Track',12)+txt(194,25,'Event',12)+txt(246,25,'View',12);
 d+=rect(10,45,505,286,'#212833')+rect(520,45,229,286,'#232b37')+txt(529,55,'BROWSER',9,'#a0aec0');
 d+=button(525,59,55,'Instr.')+button(582,59,48,'FX')+button(632,59,45,'Files',true)+button(680,59,64,'Pool');
 d+=button(525,91,72,'Files',!library)+(library?button(600,91,135,'Music Library',true):button(600,91,135,'Studio One'));
 d+=rows(524,129,215,library?['▸  01_Drum','▸  03_Harmony','     AcidJazz_Rhodes.musicloop','▸  04_Melody']:['▸  This PC','▸  Music Library','▸  Songs','▸  Presets']);
 d+=rect(523,295,211,37,'#1c2530')+txt(534,317,'▶     ■     Preview',13);
 ['Rhodes','Bass','Drum','Lead'].forEach((t,i)=>{d+=rect(15,124+i*54,140,52,'#2c3745')+txt(24,144+i*54,t,13)+txt(24,163+i*54,'M  S    ●',11,'#a3b3c5')});
 for(let i=0;i<7;i++){d+='<line x1="'+(164+i*50)+'" y1="83" x2="'+(164+i*50)+'" y2="330" stroke="#3c4757"/>'+txt(170+i*50,79,String(i+1),11,'#aab7c7')}
 d+=rect(164,124,220,53,'#395e70','#6699ad')+txt(174,140,'Rhodes · Instrument Part',12);
 for(let i=0;i<8;i++)d+=rect(171+i*24,148+(i%3)*5,18,3,'#91c7d7','none',0);
 d+=rect(164,181,145,48,'#45544b')+txt(171,202,'Bass',12)+rect(164,235,251,49,'#5b5142')+txt(171,256,'Drums',12);
 d+=rect(10,345,739,28,'#28323e')+txt(23,363,'■   ▶   ●         100 BPM         4/4',12)+button(668,347,80,'Browse',true);
 if(step.screen==='arranger'){d+=rect(163,84,115,34,'#3a5869')+txt(174,106,'Intro',12)+rect(279,84,115,34,'#4c675b')+txt(290,106,'Verse',12)+rect(395,84,120,34,'#725f45')+txt(406,106,'Chorus',12)}
 if(step.screen==='drag'||step.screen==='reuse'){
 const rev=step.screen==='reuse',p=rev?'M 635 190 C 570 225 410 202 300 209':'M 300 150 C 390 100 490 165 610 169';
 d+='<path d="'+p+'" stroke="#fbbf24" stroke-width="3" stroke-dasharray="7 5" fill="none" marker-end="url(#dawArrow)"/>';
 }
 if(step.menu==='browser')d+=menu(481,153,235,step.items);
 if(step.menu==='track')d+=menu(164,155,219,step.items);
 if(step.menu==='song')d+=menu(91,31,225,step.items);
 if(step.menu==='file')d+=menu(9,30,235,step.items);
}
const [x,y,w,h]=step.mark;
d+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="none" stroke="#ffb64c" stroke-width="3.5"/><circle cx="'+Math.max(15,x-6)+'" cy="'+Math.max(15,y-6)+'" r="12" fill="#ffb64c" stroke="#171d27" stroke-width="2"/>'+txt(Math.max(15,x-6)-4,Math.max(15,y-6)+4,String(index+1),12,'#171d27');
return '<svg viewBox="0 0 760 380" role="img" aria-label="'+esc('操作示意：'+step.title)+'" xmlns="http://www.w3.org/2000/svg"><defs><marker id="dawArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#fbbf24"/></marker></defs>'+d+'</svg>';
}
let topic=0,stepIndex=0;
function render(){
 const t=topics[topic],s=t.steps[stepIndex];
 let visual=draw(s,stepIndex);
 if(s.image){
  const marks=(s.marks||[]).map(([x,y,w,h],i)=>'<span class="daw-mark" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><b>'+ (i+1)+'</b></span>').join('');
  visual='<div class="daw-photo"><img alt="'+esc(s.title)+'" src="'+esc(s.image)+'">'+marks+'</div>';
 }
 root.innerHTML='<div class="chips"><span class="chip mint">VISUAL WALKTHROUGH</span><span class="chip">Studio One Pro 7</span></div><h3>跟著圖片一步步操作</h3><p>選擇功能，依照橙色框、箭頭與編號定位。所有現有圖為簡化介面示意，非實機截圖；選單名稱可依英文版對照。</p><div class="daw-topic-list" role="group" aria-label="選擇教學">'+topics.map((item,i)=>'<button type="button" class="button '+(i===topic?'':'ghost')+' small" data-daw-topic="'+i+'" aria-pressed="'+(i===topic)+'">'+esc(item.title)+'</button>').join('')+'</div><div class="daw-walk-layout"><div class="daw-visual"><div class="daw-frame">'+visual+'</div><p class="daw-legend">橙色框：操作目標 · 虛線箭頭：拖曳方向 · 圖片可點擊放大</p><button class="button ghost small" type="button" data-daw-zoom>放大圖片 ↗</button></div><div class="daw-step-panel"><div class="small-label">STEP '+(stepIndex+1)+' / '+t.steps.length+'</div><h3>'+esc(s.title)+'</h3><p aria-live="polite">'+esc(s.detail)+'</p><div class="daw-progress" role="group" aria-label="步驟選擇">'+t.steps.map((st,i)=>'<button type="button" class="button '+(i===stepIndex?'':'ghost')+' small" data-daw-step="'+i+'" aria-label="'+esc('步驟 '+(i+1)+' '+st.title)+'" aria-pressed="'+(i===stepIndex)+'">'+(i+1)+'</button>').join('')+'</div><div class="pills"><button class="button ghost small" type="button" data-daw-prev '+(stepIndex===0?'disabled':'')+'>← 上一步</button><button class="button small" type="button" data-daw-next '+(stepIndex===t.steps.length-1?'disabled':'')+'>下一步 →</button></div><ol class="reclist daw-step-list">'+t.steps.map((st,i)=>'<li'+(i===stepIndex?' class="daw-current" aria-current="step"':'')+'>'+esc(st.title)+'</li>').join('')+'</ol></div></div>';
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button'); if(b?.dataset.dawTopic!==undefined){topic=Number(b.dataset.dawTopic);stepIndex=0;render();root.querySelector('[data-daw-topic="'+topic+'"]')?.focus();return}
 if(b?.dataset.dawStep!==undefined){stepIndex=Number(b.dataset.dawStep);render();root.querySelector('[data-daw-step="'+stepIndex+'"]')?.focus();return}
 if(b?.hasAttribute('data-daw-prev')&&stepIndex>0){stepIndex--;render();root.querySelector('[data-daw-step="'+stepIndex+'"]')?.focus();return}
 if(b?.hasAttribute('data-daw-next')&&stepIndex<topics[topic].steps.length-1){stepIndex++;render();root.querySelector('[data-daw-step="'+stepIndex+'"]')?.focus();return}
 if(b?.hasAttribute('data-daw-zoom')||e.target.closest('.daw-frame')){
  const dialog=document.createElement('dialog');dialog.className='daw-zoom-dialog';dialog.innerHTML='<button type="button" class="button ghost small" autofocus>關閉 ✕</button><div class="daw-frame">'+root.querySelector('.daw-frame').innerHTML+'</div>';document.body.append(dialog);dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();root.querySelector('[data-daw-zoom]')?.focus()});dialog.showModal();
 }
});
render();
})();
