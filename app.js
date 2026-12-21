const $=s=>document.querySelector(s);
const views=['create','script','projects','youtube','guide'];
function showView(name){views.forEach(v=>$('#'+v+'View').classList.toggle('active',v===name));document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('#sidebar').classList.remove('open');if(name==='projects')renderProjects();}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
$('#newProject').onclick=()=>{current=null;$('#topic').value='';$('#scriptWorkspace').hidden=true;$('#emptyScript').hidden=false;showView('create')};
let current=null;
const storeKey='aps_video_projects_v2';
function allProjects(){try{return JSON.parse(localStorage.getItem(storeKey)||'[]')}catch{return[]}}
function persist(p){let list=allProjects();const i=list.findIndex(x=>x.id===p.id);if(i>=0)list[i]=p;else list.unshift(p);localStorage.setItem(storeKey,JSON.stringify(list));}
const sceneTypes=['forest','mountain','ocean','space','library'];
// Phase 12: generated scene binaries live in IndexedDB, not localStorage.
const sceneImageCache=new Map();
let sceneDbPromise=null;
function openSceneDb(){
  if(sceneDbPromise)return sceneDbPromise;
  sceneDbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('aps_scene_assets_v1',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('images'))req.result.createObjectStore('images');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('IndexedDB unavailable'));});
  return sceneDbPromise;
}
async function saveSceneBlob(id,blob){const db=await openSceneDb();return new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put(blob,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function getSceneImage(id){
  if(!id)return null;if(sceneImageCache.has(id))return sceneImageCache.get(id);
  const db=await openSceneDb(),blob=await new Promise((resolve,reject)=>{const tx=db.transaction('images','readonly'),req=tx.objectStore('images').get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});
  if(!blob)return null;const url=URL.createObjectURL(blob),img=new Image();img.src=url;await img.decode();sceneImageCache.set(id,img);return img;
}
async function deleteSceneImage(id){if(!id)return;const db=await openSceneDb();await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});const img=sceneImageCache.get(id);if(img){URL.revokeObjectURL(img.src);sceneImageCache.delete(id);}}

function sceneMarkup(s,i){
  const a=document.createElement('article');a.className='scene';a.dataset.index=i;
  const art=document.createElement('div');art.className='scene-art';art.textContent=['✧','⌁','◈','☼','Ψ'][i%5];
  const fields=document.createElement('div');fields.className='scene-fields';
  const title=document.createElement('input');title.value=s.title||`Scene ${i+1}`;title.placeholder='Scene title';title.dataset.field='title';title.setAttribute('aria-label','Scene title');
  const visual=document.createElement('textarea');visual.value=s.visual||'';visual.placeholder='Describe the visual: misty forest, sunrise over mountains…';visual.dataset.field='visual';visual.setAttribute('aria-label','Visual direction');
  const caption=document.createElement('textarea');caption.value=s.caption||'';caption.placeholder='Optional subtitle / on-screen line for this scene (blank = use script text)';caption.dataset.field='caption';caption.setAttribute('aria-label','Scene subtitle caption');caption.className='scene-caption-input';
  const grid=document.createElement('div');grid.className='scene-fields-grid';
  const action=document.createElement('input');action.value=s.avatar_action||'';action.placeholder='Philosopher action';action.dataset.field='avatar_action';action.setAttribute('aria-label','Philosopher action');
  const duration=document.createElement('input');duration.type='number';duration.min='2';duration.max='60';duration.value=Number(s.duration_seconds)||10;duration.dataset.field='duration_seconds';duration.setAttribute('aria-label','Duration in seconds');
  const type=document.createElement('select');type.dataset.field='scene_type';type.setAttribute('aria-label','Scene type');
  sceneTypes.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t[0].toUpperCase()+t.slice(1);type.append(o);});
  type.value=sceneTypes.includes(s.scene_type)?s.scene_type:(['forest','mountain','ocean','space','library'][i%5]);
  const motion=document.createElement('select');motion.dataset.field='camera_motion';motion.setAttribute('aria-label','Camera movement');
  [['push-in','Slow push in'],['pull-out','Slow pull out'],['pan-left','Pan left'],['pan-right','Pan right'],['tilt-up','Tilt up'],['static','Static shot']].forEach(([value,label])=>{const o=document.createElement('option');o.value=value;o.textContent=label;motion.append(o);});
  motion.value=['push-in','pull-out','pan-left','pan-right','tilt-up','static'].includes(s.camera_motion)?s.camera_motion:'push-in';
  const tools=document.createElement('div');tools.className='scene-tools';
  [['↑','up'],['↓','down'],['Duplicate','duplicate'],['Delete','delete']].forEach(([label,act])=>{const b=document.createElement('button');b.className='small-btn';b.textContent=label;b.dataset.action=act;tools.append(b);});
  grid.append(action,duration);fields.append(title,visual,caption,grid,type,motion,tools);a.append(art,fields);return a;
}
function syncScenePreview(){
  if(!current)return;
  const select=$('#previewSceneSelect');select.innerHTML='';
  (current.scenes||[]).forEach((sc,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${i+1}. ${sc.title||'Scene'}`;select.append(o);});
  const idx=Math.min(Number(select.value)||0,Math.max(0,current.scenes.length-1));
  const sc=current.scenes[idx]||{};
  const type=sceneTypes.includes(sc.scene_type)?sc.scene_type:sceneTypes[idx%5];
  const preview=$('#scenePreview');preview.className='cinema-preview nature-'+type;preview.style.backgroundImage='';
  if(sc.generatedImageId){getSceneImage(sc.generatedImageId).then(img=>{if(img&&Number(select.value)===idx)preview.style.backgroundImage=`linear-gradient(rgba(0,0,0,.24),rgba(0,0,0,.48)),url(${img.src})`;}).catch(()=>{});}
  $('#scenePreviewCaption').textContent=(sc.visual||sc.title||'A thought begins…').slice(0,150);
  $('#scenePreviewKind').textContent=(type+' · '+String(sc.camera_motion||'push-in').replace('-',' ').toUpperCase());
}
function formatTimelineTime(seconds){const n=Math.max(0,Math.round(Number(seconds)||0));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
function renderSceneTimeline(){
  const root=$('#sceneTimeline');if(!root)return;root.innerHTML='';
  const scenes=current?.scenes||[];const durations=scenes.map(sc=>Math.max(2,Math.min(60,Number(sc.duration_seconds)||10)));const total=durations.reduce((a,b)=>a+b,0);
  scenes.forEach((sc,i)=>{const b=document.createElement('button');b.type='button';b.className='timeline-scene';b.dataset.index=i;b.style.flexGrow=String(durations[i]);b.style.flexBasis='0';b.title=`${sc.title||`Scene ${i+1}`} · ${durations[i]} sec`;const name=document.createElement('b');name.textContent=`${i+1}. ${sc.title||'Scene'}`;const time=document.createElement('span');time.textContent=`${durations[i]}s`;b.append(name,time);b.onclick=()=>{const select=$('#previewSceneSelect');if(select){select.value=String(i);select.dispatchEvent(new Event('change'));}const card=$('#sceneList')?.querySelector(`.scene[data-index="${i}"]`);card?.scrollIntoView({behavior:'smooth',block:'nearest'});};root.append(b);});
  if(!scenes.length){const empty=document.createElement('span');empty.className='timeline-empty';empty.textContent='Generate or open a storyboard to build the timeline.';root.append(empty);}
  $('#timelineTotal').textContent=`Scene runtime · ${formatTimelineTime(total)}`;$('#timelineEnd').textContent=formatTimelineTime(total);
}
function renderSceneEditor(){
  $('#sceneList').innerHTML='';
  (current?.scenes||[]).forEach((sc,i)=>$('#sceneList').append(sceneMarkup(sc,i)));
  syncScenePreview();
  renderSceneTimeline();
  window.dispatchEvent(new Event('aps:scenes-updated'));
}
function displayProject(p){
  current=p;current.scenes=(p.scenes||[]).map((sc,i)=>({...sc,duration_seconds:Number(sc.duration_seconds)||10,scene_type:sc.scene_type||sceneTypes[i%5],camera_motion:sc.camera_motion||'push-in'}));
  $('#scriptTitle').textContent=p.title;$('#scriptText').value=p.script;renderSceneEditor();if($('#thumbTitle'))$('#thumbTitle').value=p.thumbnail?.title||p.title||'';if($('#thumbSubtitle'))$('#thumbSubtitle').value=p.thumbnail?.subtitle||p.topic||'';if($('#thumbFormat'))$('#thumbFormat').value=p.thumbnail?.format||'landscape';if($('#thumbWorld'))$('#thumbWorld').value=p.thumbnail?.world||'auto';window.dispatchEvent(new Event('aps:project-opened'));setTimeout(()=>$('#updateThumbnail')?.click(),0);
  $('#emptyScript').hidden=true;$('#scriptWorkspace').hidden=false;showView('script');
}

$('#generateBtn').onclick=async()=>{const topic=$('#topic').value.trim();if(!topic){alert('Please enter a topic or philosophical question.');return;}const outputs=[];if($('#landscape').checked)outputs.push('16:9 YouTube long-form');if($('#shorts').checked)outputs.push('9:16 YouTube Shorts');if(!outputs.length){alert('Select at least one YouTube format.');return;}const btn=$('#generateBtn');btn.disabled=true;btn.textContent='Generating script and storyboard…';try{const r=await fetch('/api/create-video-plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic,language:$('#language').value,duration:$('#duration').value,outputs,visualStyle:'A single wise human Philosopher is the on-camera guide, intercut with topic-matched cinematic nature and symbolic visuals.'})});if(!r.ok)throw new Error(await r.text());const data=await r.json();current={id:crypto.randomUUID(),title:data.title||topic,topic,language:$('#language').value,duration:$('#duration').value,outputs,script:data.script||'',scenes:data.scenes||[],createdAt:Date.now()};displayProject(current);}catch(e){alert('Script generation did not complete. Check that Cloudflare Workers AI is configured and within its free allowance. No fake result was created.\\n\\n'+e.message);}finally{btn.disabled=false;btn.innerHTML='✦ Generate script & storyboard <span>↗</span>';}};
$('#saveProject').onclick=()=>{if(!current)return;current.script=$('#scriptText').value;current.thumbnail={title:$('#thumbTitle')?.value||'',subtitle:$('#thumbSubtitle')?.value||'',format:$('#thumbFormat')?.value||'landscape',world:$('#thumbWorld')?.value||'auto'};current.updatedAt=Date.now();persist(current);alert('Project and scene edits saved on this device.');};
$('#sceneList').addEventListener('input',e=>{
  const field=e.target.dataset.field,card=e.target.closest('.scene');if(!field||!card||!current)return;
  const idx=Number(card.dataset.index),scene=current.scenes[idx];if(!scene)return;
  scene[field]=field==='duration_seconds'?Math.max(2,Math.min(60,Number(e.target.value)||2)):e.target.value;
  if(field==='title'||field==='camera_motion')syncScenePreview();
  if(field==='title'||field==='duration_seconds')renderSceneTimeline();
});
$('#sceneList').addEventListener('change',e=>{
  const field=e.target.dataset.field,card=e.target.closest('.scene');if(!field||!card||!current)return;
  const idx=Number(card.dataset.index),scene=current.scenes[idx];if(!scene)return;
  scene[field]=field==='duration_seconds'?Math.max(2,Math.min(60,Number(e.target.value)||2)):e.target.value;
  if(field==='scene_type'||field==='title'||field==='visual'||field==='camera_motion')syncScenePreview();
  if(field==='title'||field==='duration_seconds')renderSceneTimeline();
});
$('#sceneList').addEventListener('click',e=>{
  const btn=e.target.closest('button[data-action]');if(!btn||!current)return;
  const card=btn.closest('.scene'),idx=Number(card.dataset.index),list=current.scenes,act=btn.dataset.action;
  if(act==='delete'){if(list.length===1){alert('Keep at least one scene in the storyboard.');return;}list.splice(idx,1);}
  if(act==='duplicate'){list.splice(idx+1,0,{...list[idx],title:(list[idx].title||'Scene')+' (copy)'});}
  if(act==='up'&&idx>0)[list[idx-1],list[idx]]=[list[idx],list[idx-1]];
  if(act==='down'&&idx<list.length-1)[list[idx+1],list[idx]]=[list[idx],list[idx+1]];
  renderSceneEditor();
});
$('#addScene').onclick=()=>{
  if(!current)return;
  current.scenes.push({title:`Scene ${current.scenes.length+1}`,visual:'Describe a cinematic nature or symbolic visual for this scene.',avatar_action:'The Philosopher reflects toward camera.',duration_seconds:10,scene_type:sceneTypes[current.scenes.length%sceneTypes.length],camera_motion:'push-in'});
  renderSceneEditor();
};

// Phase 11: local scene-director pass. It adds shot language without replacing the user's script.
$('#directScenes').onclick=()=>{
  if(!current||!current.scenes?.length){alert('Generate or open a storyboard first.');return;}
  const topic=String(current.topic||current.title||'a philosophical question');
  const shots=['Wide establishing shot with a slow lateral pan','Medium portrait shot with a gentle push-in','Symbolic close-up with a slow pull-out','Over-the-shoulder composition with a lateral pan','Wide closing composition with a gentle upward tilt'];
  const cameraMoves=['pan-right','push-in','pull-out','pan-left','tilt-up'];
  const actions=['The Philosopher enters the frame and pauses, inviting reflection.','The Philosopher speaks calmly toward camera, then looks toward the horizon.','The Philosopher considers the question in a thoughtful close-up.','The Philosopher gestures gently toward the symbolic environment.','The Philosopher holds a quiet final gaze as the scene fades.'];
  current.scenes=current.scenes.map((sc,i)=>{const kind=sceneTypes.includes(sc.scene_type)?sc.scene_type:sceneTypes[i%5];const existing=String(sc.visual||'').trim();const base=existing||`${kind} landscape inspired by: ${topic}.`;return {...sc,visual:`${base}\nDirector: ${shots[i%shots.length]}. Atmosphere: cinematic, restrained, contemplative; preserve negative space for captions.`,camera_motion:cameraMoves[i%cameraMoves.length],avatar_action:sc.avatar_action||actions[i%actions.length]};});
  renderSceneEditor();
  $('#renderStatus').textContent='Director pass applied. Review the updated scene descriptions before rendering.';
};
$('#previewSceneSelect').addEventListener('change',()=>{
  if(!current)return;
  const idx=Number($('#previewSceneSelect').value)||0,sc=current.scenes[idx]||{};
  const type=sceneTypes.includes(sc.scene_type)?sc.scene_type:sceneTypes[idx%5];
  const preview=$('#scenePreview');preview.className='cinema-preview nature-'+type;preview.style.backgroundImage='';
  if(sc.generatedImageId)getSceneImage(sc.generatedImageId).then(img=>{if(img&&Number($('#previewSceneSelect').value)===idx)preview.style.backgroundImage=`linear-gradient(rgba(0,0,0,.24),rgba(0,0,0,.48)),url(${img.src})`;}).catch(()=>{});
  $('#scenePreviewCaption').textContent=(sc.visual||sc.title||'A thought begins…').slice(0,150);
  $('#scenePreviewKind').textContent=(type+' · '+String(sc.camera_motion||'push-in').replace('-',' ').toUpperCase());
});

// Phase 12: ComfyUI local API integration. No cloud image endpoint or paid key.
(()=>{
  const $=s=>document.querySelector(s),urlInput=$('#comfyUrl'),checkpoint=$('#comfyCheckpoint'),sceneSelect=$('#comfySceneSelect'),promptInput=$('#comfyPrompt'),status=$('#aiSceneStatus'),preview=$('#aiScenePreview'),empty=$('#aiSceneEmpty');
  if(!urlInput||!sceneSelect)return;
  const base=()=>urlInput.value.trim().replace(/\/$/,'');
  const selected=()=>current?.scenes?.[Number(sceneSelect.value)]||null;
  function sync(){sceneSelect.innerHTML='';(current?.scenes||[]).forEach((sc,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${i+1}. ${sc.title||'Scene '+(i+1)}`;sceneSelect.append(o);});if(!current?.scenes?.length){const o=document.createElement('option');o.value='';o.textContent='Open a project first';sceneSelect.append(o);}const sc=selected();if(sc){promptInput.value=sc.aiPrompt||`${sc.visual||sc.title||current.topic||'philosophical cinematic scene'}, cinematic film still, ultra detailed environment, atmospheric lighting, realistic composition, subtle gold and ivory color grade, no text`;showImage(sc);}}
  async function showImage(sc){if(!sc?.generatedImageId){preview.hidden=true;preview.removeAttribute('src');empty.hidden=false;return;}try{const img=await getSceneImage(sc.generatedImageId);if(img){preview.src=img.src;preview.hidden=false;empty.hidden=true;}else{preview.hidden=true;empty.hidden=false;empty.textContent='Image asset missing in this browser. Generate it again.';}}catch{preview.hidden=true;empty.hidden=false;empty.textContent='Could not load this saved image asset.';}}
  window.addEventListener('aps:project-opened',sync);window.addEventListener('aps:scenes-updated',sync);sceneSelect.addEventListener('change',()=>{const sc=selected();if(sc){promptInput.value=sc.aiPrompt||`${sc.visual||sc.title||current.topic||'philosophical cinematic scene'}, cinematic film still, realistic, atmospheric lighting, no text`;showImage(sc);}});
  $('#testComfyConnection').onclick=async()=>{status.textContent='Checking ComfyUI…';try{const r=await fetch(base()+'/system_stats');if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();status.textContent='Connected to ComfyUI. System info received. Checkpoint must be installed in ComfyUI/models/checkpoints.';}catch(e){status.textContent='Connection failed: '+e.message+'. Check address, ComfyUI startup and --enable-cors-header.';}};
  $('#generateAiScene').onclick=async()=>{
    const sc=selected();if(!sc){status.textContent='Generate or open a storyboard first.';return;}
    const endpoint=base(),model=checkpoint.value.trim(),positive=promptInput.value.trim(),negative=$('#comfyNegative').value.trim();
    if(!endpoint||!model||!positive){status.textContent='ComfyUI address, checkpoint and prompt are required.';return;}
    const btn=$('#generateAiScene');btn.disabled=true;$('#testComfyConnection').disabled=true;status.textContent='Submitting local image-generation workflow…';
    try{
      const width=Number($('#comfyWidth').value),height=Number($('#comfyHeight').value),steps=Math.max(8,Math.min(40,Number($('#comfySteps').value)||22)),seed=Math.floor(Math.random()*2147483647);
      const workflow={
        '1':{class_type:'CheckpointLoaderSimple',inputs:{ckpt_name:model}},
        '2':{class_type:'CLIPTextEncode',inputs:{text:positive,clip:['1',1]}},
        '3':{class_type:'CLIPTextEncode',inputs:{text:negative,clip:['1',1]}},
        '4':{class_type:'EmptyLatentImage',inputs:{width,height,batch_size:1}},
        '5':{class_type:'KSampler',inputs:{seed,steps,cfg:6.5,sampler_name:'euler',scheduler:'normal',denoise:1,model:['1',0],positive:['2',0],negative:['3',0],latent_image:['4',0]}},
        '6':{class_type:'VAEDecode',inputs:{samples:['5',0],vae:['1',2]}},
        '7':{class_type:'SaveImage',inputs:{filename_prefix:'APS_Phase12',images:['6',0]}}
      };
      const queued=await fetch(endpoint+'/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:workflow,client_id:crypto.randomUUID()})});
      if(!queued.ok)throw new Error('Queue request failed (HTTP '+queued.status+'): '+(await queued.text()).slice(0,240));
      const q=await queued.json();if(!q.prompt_id)throw new Error(q.error?.message||'ComfyUI did not return a prompt_id');
      let history=null;for(let attempt=0;attempt<180;attempt++){await new Promise(r=>setTimeout(r,1000));const hr=await fetch(endpoint+'/history/'+encodeURIComponent(q.prompt_id));if(hr.ok){const h=await hr.json();history=h[q.prompt_id];if(history?.outputs?.['7']?.images?.length)break;if(history?.status?.status_str==='error')throw new Error('ComfyUI reported a generation error. Check its terminal for details.');}if(attempt%10===0)status.textContent=`Generating locally… ${attempt}s elapsed. Keep ComfyUI running.`;}
      const item=history?.outputs?.['7']?.images?.[0];if(!item)throw new Error('Timed out after 180 seconds. Check ComfyUI queue and GPU memory.');
      const imageUrl=endpoint+'/view?filename='+encodeURIComponent(item.filename)+'&subfolder='+encodeURIComponent(item.subfolder||'')+'&type='+encodeURIComponent(item.type||'output');
      const imageResponse=await fetch(imageUrl);if(!imageResponse.ok)throw new Error('Could not download generated image (HTTP '+imageResponse.status+')');
      const blob=await imageResponse.blob();if(!blob.type.startsWith('image/'))throw new Error('ComfyUI returned a non-image file');
      const assetId='scene_'+crypto.randomUUID();await saveSceneBlob(assetId,blob);sc.generatedImageId=assetId;sc.aiPrompt=positive;sceneImageCache.delete(assetId);const img=await getSceneImage(assetId);preview.src=img.src;preview.hidden=false;empty.hidden=true;
      const idx=Number(sceneSelect.value);if($('#previewSceneSelect').options[idx])$('#previewSceneSelect').value=String(idx);syncScenePreview();status.textContent=`Scene generated successfully · ${(blob.size/1048576).toFixed(1)} MB · attached to ${sc.title||'selected scene'}. Save the project to keep its scene reference.`;
    }catch(e){status.textContent='Generation failed: '+e.message+'. Verify the checkpoint filename, CORS and ComfyUI console.';}
    finally{btn.disabled=false;$('#testComfyConnection').disabled=false;}
  };
  $('#removeAiScene').onclick=async()=>{const sc=selected();if(!sc?.generatedImageId){status.textContent='No generated image is attached to this scene.';return;}const id=sc.generatedImageId;delete sc.generatedImageId;const stillUsed=current.scenes.some(other=>other!==sc&&other.generatedImageId===id);if(!stillUsed)await deleteSceneImage(id);showImage(sc);syncScenePreview();status.textContent='Generated image removed from this scene.';};
  sync();
})();

function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
$('#downloadScript').onclick=()=>{if(current)download('philosophy-video-script.txt',$('#scriptText').value,'text/plain;charset=utf-8')};
$('#downloadProject').onclick=()=>{if(current){current.script=$('#scriptText').value;download('philosophy-video-project.json',JSON.stringify(current,null,2),'application/json')}};
function renderProjects(){const root=$('#projectList');root.innerHTML='';const list=allProjects();if(!list.length){root.textContent='No saved projects yet. Generate a script and choose Save project.';root.className='empty-state';return;}root.className='project-list';list.forEach(p=>{const card=document.createElement('article');card.className='project-card';const info=document.createElement('div'),title=document.createElement('b'),meta=document.createElement('p');title.textContent=p.title;meta.textContent=(p.language||'')+' · '+(p.duration||'')+' · '+new Date(p.updatedAt||p.createdAt).toLocaleString();info.append(title,meta);const actions=document.createElement('div'),open=document.createElement('button'),del=document.createElement('button');open.className='small-btn';open.textContent='Open';open.onclick=()=>displayProject(p);del.className='small-btn';del.textContent='Delete';del.onclick=()=>{if(confirm('Delete this saved project?')){localStorage.setItem(storeKey,JSON.stringify(allProjects().filter(x=>x.id!==p.id)));renderProjects()}};actions.append(open,del);card.append(info,actions);root.append(card);});}
$('#copyMeta').onclick=async()=>{const text=`${$('#ytTitle').value}\n\n${$('#ytDescription').value}\n\nTags: ${$('#ytTags').value}\nChannel: ${$('#channelName').value}`;try{await navigator.clipboard.writeText(text);alert('YouTube details copied.')}catch{alert(text)}};


// Phase 4: browser-native speech narration. No external voice API or billing.
(()=>{
  const voiceSelect=document.querySelector('#voiceSelect');
  const speakBtn=document.querySelector('#speakBtn');
  const pauseBtn=document.querySelector('#pauseVoiceBtn');
  const stopBtn=document.querySelector('#stopVoiceBtn');
  const status=document.querySelector('#voiceStatus');
  const rate=document.querySelector('#voiceRate');
  const rateLabel=document.querySelector('#voiceRateLabel');
  if(!voiceSelect || !speakBtn) return;
  const supported=('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  let voices=[], utterance=null, speaking=false;
  const langCode=()=> {
    const lang=(current?.language || document.querySelector('#language')?.value || 'Hindi').toLowerCase();
    return lang==='english'?'en':lang==='hinglish'?'hi':'hi';
  };
  function refreshVoices(){
    if(!supported){voiceSelect.innerHTML='<option value="">Speech synthesis not supported in this browser</option>';status.textContent='This browser does not support built-in speech. Try an updated Chrome browser.';speakBtn.disabled=true;return;}
    voices=window.speechSynthesis.getVoices()||[];
    const preferred=langCode();
    voiceSelect.innerHTML='';
    if(!voices.length){const op=document.createElement('option');op.value='';op.textContent='No voices reported yet — try again in a moment';voiceSelect.append(op);return;}
    voices.forEach((v,i)=>{const op=document.createElement('option');op.value=String(i);op.textContent=`${v.name} · ${v.lang}${v.default?' · default':''}`;voiceSelect.append(op);});
    const match=voices.findIndex(v=>v.lang.toLowerCase().startsWith(preferred));
    voiceSelect.value=String(match>=0?match:Math.max(0,voices.findIndex(v=>v.default)));
  }
  if(supported){refreshVoices();window.speechSynthesis.onvoiceschanged=refreshVoices;}
  rate.addEventListener('input',()=>rateLabel.textContent=Number(rate.value).toFixed(1)+'×');
  function setControls(active,paused=false){
    pauseBtn.disabled=!active;
    stopBtn.disabled=!active;
    pauseBtn.textContent=paused?'▶ Resume':'Ⅱ Pause';
    speakBtn.disabled=active;
    speakBtn.textContent=active?'Narration playing…':'▶ Play narration';
  }
  function speakingEvent(active){window.dispatchEvent(new CustomEvent('aps:speaking',{detail:{active}}));}
  function stop(){
    if(supported) window.speechSynthesis.cancel();
    speaking=false;utterance=null;setControls(false);speakingEvent(false);
    status.textContent='Narration stopped.';
  }
  speakBtn.addEventListener('click',()=>{
    if(!supported){status.textContent='Speech synthesis is unavailable in this browser.';return;}
    const text=document.querySelector('#scriptText').value.trim();
    if(!text){status.textContent='First generate or write a narration script.';return;}
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    const chosen=voices[Number(voiceSelect.value)];
    if(chosen) u.voice=chosen;
    u.rate=Number(rate.value);
    u.pitch=0.92;
    u.onstart=()=>{speaking=true;setControls(true);speakingEvent(true);status.textContent='Narration is playing. The 3D avatar has an approximate speaking animation.';};
    u.onboundary=(event)=>{if(event.name==='word')window.dispatchEvent(new CustomEvent('aps:speech-boundary',{detail:{charIndex:event.charIndex,elapsedTime:Number(event.elapsedTime)||0}}));};
    u.onend=()=>{speaking=false;setControls(false);speakingEvent(false);status.textContent='Narration finished.';};
    u.onerror=(event)=>{speaking=false;setControls(false);speakingEvent(false);status.textContent='Voice playback error: '+(event.error||'unknown error')+'. Try another voice.';};
    utterance=u;
    try{window.speechSynthesis.speak(u);}catch(e){status.textContent='Could not start voice playback: '+e.message;}
  });
  pauseBtn.addEventListener('click',()=>{
    if(!supported)return;
    if(window.speechSynthesis.paused){window.speechSynthesis.resume();pauseBtn.textContent='Ⅱ Pause';status.textContent='Narration resumed.';}
    else if(window.speechSynthesis.speaking){window.speechSynthesis.pause();pauseBtn.textContent='▶ Resume';status.textContent='Narration paused.';speakingEvent(false);}
  });
  stopBtn.addEventListener('click',stop);
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view!=='script'&&supported&&window.speechSynthesis.speaking)stop();}));
  window.addEventListener('beforeunload',()=>{if(supported)window.speechSynthesis.cancel();});
})();


// Phase 5: live captions and downloadable SRT subtitle file.
(()=>{
  const preview=document.querySelector('#captionPreview');
  const downloadBtn=document.querySelector('#downloadSrt');
  const copyBtn=document.querySelector('#copySubtitles');
  const subStatus=document.querySelector('#subtitleStatus');
  const scriptBox=document.querySelector('#scriptText');
  if(!preview||!downloadBtn||!scriptBox)return;
  let sourceText='', boundaries=[], startedAt=0, hasWordEvents=false, lastCaption='';
  const pad=n=>String(n).padStart(2,'0');
  const timecode=ms=>{
    ms=Math.max(0,Math.round(ms));
    const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),z=ms%1000;
    return `${pad(h)}:${pad(m)}:${pad(s)},${String(z).padStart(3,'0')}`;
  };
  function reset(){
    sourceText=scriptBox.value.trim();boundaries=[];startedAt=0;hasWordEvents=false;lastCaption='';
    preview.textContent='Waiting for narration…';
    downloadBtn.disabled=!sourceText;copyBtn.disabled=!sourceText;
    subStatus.textContent='Timing will be collected during voice playback.';
  }
  function sentenceCaption(text,index){
    let start=index;
    while(start>0&&!/[.!?।\n]/.test(text[start-1]))start--;
    let end=index;
    while(end<text.length&&!/[.!?।\n]/.test(text[end]))end++;
    if(end<text.length)end++;
    return text.slice(start,end).trim()||text.slice(Math.max(0,index-45),Math.min(text.length,index+100)).trim();
  }
  window.addEventListener('aps:speaking',e=>{
    if(e.detail?.active){reset();startedAt=performance.now();subStatus.textContent='Narration is playing. Capturing available word timing…';}
    else if(sourceText&&boundaries.length){subStatus.textContent='Narration paused or finished. Subtitle timing captured.';}
  });
  window.addEventListener('aps:speech-boundary',e=>{
    const d=e.detail||{},idx=Math.max(0,Math.min(sourceText.length,Number(d.charIndex)||0));
    if(!sourceText)return;
    hasWordEvents=true;
    const elapsed=Number(d.elapsedTime)>0?Number(d.elapsedTime):Math.max(0,performance.now()-startedAt);
    if(!boundaries.length||idx>boundaries[boundaries.length-1].index){
      boundaries.push({index:idx,time:elapsed});
    }
    const caption=sentenceCaption(sourceText,idx);
    if(caption&&caption!==lastCaption){preview.textContent=caption;lastCaption=caption;}
    subStatus.textContent='Capturing word timing from the browser voice engine…';
  });
  function makeCues(){
    const text=sourceText||scriptBox.value.trim();
    if(!text)return [];
    if(boundaries.length>=2){
      const cues=[];
      for(let i=0;i<boundaries.length;i+=6){
        const first=boundaries[i],next=boundaries[Math.min(i+6,boundaries.length-1)];
        const endIndex=(i+6<boundaries.length)?next.index:text.length;
        const chunk=text.slice(first.index,endIndex).trim();
        if(!chunk)continue;
        const start=first.time;
        let end=(i+6<boundaries.length)?next.time:start+Math.max(1100,chunk.length*48);
        if(end<=start)end=start+1000;
        cues.push({start,end,text:chunk});
      }
      if(cues.length)return cues;
    }
    // Honest fallback: estimated timing from text length, not recorded voice timestamps.
    const parts=text.match(/[^.!?।\n]+[.!?।]?/g)||[text];
    const rate=Number(document.querySelector('#voiceRate')?.value||1);
    let cursor=0;
    return parts.map(part=>{
      const clean=part.trim();if(!clean)return null;
      const duration=Math.max(1400,clean.length/(11*rate)*1000);
      const cue={start:cursor,end:cursor+duration,text:clean};cursor+=duration+180;return cue;
    }).filter(Boolean);
  }
  function srt(){
    return makeCues().map((c,i)=>`${i+1}\n${timecode(c.start)} --> ${timecode(c.end)}\n${c.text}`).join('\n\n')+'\n';
  }
  downloadBtn.addEventListener('click',()=>{
    if(!sourceText)sourceText=scriptBox.value.trim();
    if(!sourceText){subStatus.textContent='No script available.';return;}
    const blob=new Blob([srt()],{type:'application/x-subrip;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='philosopher-subtitles.srt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    subStatus.textContent=hasWordEvents?'SRT exported using browser word-boundary timing.':'SRT exported with estimated timing because this browser did not provide word-boundary events.';
  });
  copyBtn.addEventListener('click',async()=>{
    if(!sourceText)sourceText=scriptBox.value.trim();
    const value=srt();
    try{await navigator.clipboard.writeText(value);subStatus.textContent='SRT subtitle text copied.';}
    catch{subStatus.textContent='Clipboard permission unavailable. Use Download subtitles instead.';}
  });
  scriptBox.addEventListener('input',()=>{
    sourceText=scriptBox.value.trim();boundaries=[];
    downloadBtn.disabled=!sourceText;copyBtn.disabled=!sourceText;
    preview.textContent='Script updated. Play narration to refresh live captions and timing.';
    subStatus.textContent='Previous timing cleared because the script changed.';
  });
  downloadBtn.disabled=!scriptBox.value.trim();copyBtn.disabled=!scriptBox.value.trim();
})();


// Phase 11: deterministic thumbnail designer and PNG export (no external image service).
(()=>{
  const canvas=$('#thumbnailCanvas');if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const title=$('#thumbTitle'),subtitle=$('#thumbSubtitle'),format=$('#thumbFormat'),world=$('#thumbWorld');
  const palettes={forest:['#081b18','#45634c','#d5b477'],mountain:['#111c2c','#8b6658','#e8c58c'],ocean:['#071d2b','#397184','#e6c48b'],space:['#090b20','#4e3c68','#e7c98c'],library:['#1b100b','#80552d','#e2bd7b']};
  function wrap(text,maxWidth,font){ctx.font=font;const words=String(text||'').split(/\s+/);const lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);return lines;}
  function draw(){
    const portrait=format.value==='shorts';canvas.width=portrait?1080:1280;canvas.height=portrait?1920:720;
    const selected=world.value==='auto'?(current?.scenes?.[0]?.scene_type||'forest'):world.value;const pal=palettes[selected]||palettes.forest;const w=canvas.width,h=canvas.height;
    const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,pal[0]);grad.addColorStop(.58,pal[1]);grad.addColorStop(1,'#080a0d');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w*.72,h*.32,10,w*.72,h*.32,w*.48);glow.addColorStop(0,pal[2]+'88');glow.addColorStop(1,pal[2]+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    // Layered abstract horizon silhouettes.
    for(let layer=0;layer<3;layer++){ctx.beginPath();const y=h*(portrait?.69:.72)+layer*h*.07;ctx.moveTo(0,h);ctx.lineTo(0,y);for(let x=0;x<=w;x+=w/8){ctx.lineTo(x,y-Math.sin((x/w*Math.PI*2)+layer)*h*(portrait?.045:.09)-layer*h*.025);}ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=['#0b1717cc','#101b20dd','#070b10'][layer];ctx.fill();}
    // Subtle golden frame and central philosopher mark.
    ctx.strokeStyle=pal[2]+'aa';ctx.lineWidth=Math.max(2,w*.002);ctx.strokeRect(w*.045,h*.055,w*.91,h*.89);
    const cx=portrait?w*.5:w*.78,cy=portrait?h*.55:h*.57;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#000';ctx.shadowBlur=w*.025;ctx.fillStyle=pal[2];ctx.font=`${Math.round(w*(portrait?.20:.17))}px Georgia`;ctx.fillText('Ψ',cx,cy);ctx.shadowBlur=0;
    const headline=(title.value||current?.title||'A QUESTION WORTH ASKING').toUpperCase();const maxW=portrait?w*.82:w*.67;let fs=Math.round(w*(portrait?.105:.09));let lines=wrap(headline,maxW,`700 ${fs}px Georgia`);while(lines.length>(portrait?4:3)&&fs>36){fs-=5;lines=wrap(headline,maxW,`700 ${fs}px Georgia`);}const lineH=fs*1.08;const titleY=portrait?h*.17:h*.48-(lines.length*lineH)/2;ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=`700 ${fs}px Georgia`;ctx.fillStyle='#f7ecd5';ctx.shadowColor='#000';ctx.shadowBlur=18;lines.slice(0,portrait?4:3).forEach((line,i)=>ctx.fillText(line,w*.085,titleY+i*lineH,maxW));ctx.shadowBlur=0;
    const sub=(subtitle.value||current?.topic||'THOUGHTS THAT STAY WITH YOU').trim();ctx.font=`500 ${Math.round(w*.024)}px Arial`;ctx.fillStyle=pal[2];ctx.fillText(sub.slice(0,100),w*.09,portrait?h*.80:h*.84,maxW);
    ctx.font=`600 ${Math.round(w*.014)}px Arial`;ctx.fillStyle='#f0dfc0aa';ctx.fillText('AI PHILOSOPHER STUDIO',w*.09,portrait?h*.91:h*.93);
  }
  $('#updateThumbnail').addEventListener('click',draw);
  $('#downloadThumbnail').addEventListener('click',()=>{draw();canvas.toBlob(blob=>{if(!blob){alert('PNG export failed in this browser.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='philosopher-thumbnail.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);},'image/png');});
  [title,subtitle,format,world].forEach(el=>el.addEventListener('input',draw));
  window.addEventListener('aps:project-opened',draw);draw();
})();

// Phase 9: cinematic browser renderer with synchronized imported audio.
(()=>{
  const $=s=>document.querySelector(s);
  const renderBtn=$('#renderVideoBtn'),cancelBtn=$('#cancelRenderBtn'),status=$('#renderStatus'),bar=$('#renderProgressBar'),download=$('#downloadRenderedVideo'),video=$('#renderedVideoPreview');
  if(!renderBtn||!status)return;
  let cancelled=false,recorder=null,stream=null,previousUrl=null,audioCtx=null,audioSources=[],audioAnalyser=null,audioSamples=null;
  const narrationInput=$('#renderNarrationFile'),musicInput=$('#renderMusicFile'),sfxInput=$('#renderSfxFile'),narrationVolume=$('#narrationVolume'),musicVolume=$('#musicVolume'),sfxVolume=$('#sfxVolume'),subtitleToggle=$('#burnSubtitles');
  const avatarInput=$('#avatarModelFile'),avatarStatus=$('#avatarModelStatus');
  avatarInput?.addEventListener('change',async()=>{const file=avatarInput.files?.[0];if(!file)return;if(!window.APSAvatar?.setModelFile){avatarStatus.textContent='3D avatar module is not ready. Reload the page and try again.';return;}avatarStatus.textContent='Loading model…';try{await window.APSAvatar.setModelFile(file);avatarStatus.textContent='Custom model loaded. Preview and video export will use this model.';}catch(error){avatarStatus.textContent='Model could not be loaded: '+error.message;avatarInput.value='';}});
  const updateVolumes=()=>{$('#narrationVolumeValue').textContent=(narrationVolume.value||100)+'%';$('#musicVolumeValue').textContent=(musicVolume.value||18)+'%';$('#sfxVolumeValue').textContent=(sfxVolume?.value||12)+'%';};
  narrationVolume?.addEventListener('input',updateVolumes);musicVolume?.addEventListener('input',updateVolumes);sfxVolume?.addEventListener('input',updateVolumes);updateVolumes();
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  async function decode(file,ctx){if(!file)return null;return ctx.decodeAudioData(await file.arrayBuffer());}
  function wrap(ctx,text,maxWidth,maxLines=3){
    const words=String(text||'').split(/\s+/),lines=[];let line='';
    for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
    if(line)lines.push(line);
    if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/[.,;:]?$/,'…');}
    return lines;
  }
  function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):(ctx.rect(x,y,w,h));}
  function drawBackground(ctx,w,h,type,t,scene){
    const generated=scene?.generatedImageId?sceneImageCache.get(scene.generatedImageId):null;
    if(generated){const scale=Math.max(w/generated.width,h/generated.height),dw=generated.width*scale,dh=generated.height*scale;ctx.drawImage(generated,(w-dw)/2,(h-dh)/2,dw,dh);const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'rgba(4,5,7,.16)');shade.addColorStop(.62,'rgba(4,5,7,.08)');shade.addColorStop(1,'rgba(4,5,7,.55)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);return;}
    const palettes={forest:['#081511','#405d4b','#111e19'],mountain:['#101b30','#9b7666','#26313b'],ocean:['#0b1b30','#6d9295','#092b3c'],space:['#070918','#3b315e','#11152d'],library:['#160e0b','#77502e','#21170f']};
    const c=palettes[type]||palettes.forest,g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,c[0]);g.addColorStop(.53,c[1]);g.addColorStop(1,c[2]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const drift=Math.sin(t*.12)*w*.018;
    const sx=w*(.76+Math.sin(t*.07)*.018),sy=h*.25,sr=Math.min(w,h)*.07;
    const glow=ctx.createRadialGradient(sx,sy,2,sx,sy,sr*3.4);glow.addColorStop(0,'rgba(255,222,170,.55)');glow.addColorStop(1,'rgba(255,222,170,0)');ctx.fillStyle=glow;ctx.fillRect(sx-sr*4,sy-sr*4,sr*8,sr*8);
    ctx.fillStyle='#f3d5a4';ctx.globalAlpha=.78;ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    if(type==='space'){
      for(let i=0;i<130;i++){const x=(i*97%w),y=(i*173%Math.floor(h*.76));ctx.globalAlpha=.35+.45*(.5+.5*Math.sin(t*1.4+i));ctx.fillStyle='#fff';ctx.fillRect(x,y,Math.max(1,w*.0015),Math.max(1,w*.0015));}ctx.globalAlpha=1;
      ctx.fillStyle='#52456e';ctx.beginPath();ctx.arc(w*.22+drift,h*.38,Math.min(w,h)*.14,0,Math.PI*2);ctx.fill();
    }else if(type==='ocean'){
      ctx.fillStyle='#103747';ctx.fillRect(0,h*.57,w,h*.43);
      for(let k=0;k<12;k++){ctx.strokeStyle=`rgba(220,230,218,${.08+k*.009})`;ctx.lineWidth=Math.max(1,w*.0018);ctx.beginPath();const y=h*(.61+k*.034);ctx.moveTo(0,y);ctx.quadraticCurveTo(w*.5,y+Math.sin(t*.8+k)*h*.014,w,y);ctx.stroke();}
    }else if(type==='library'){
      for(let x=w*.06;x<w*.96;x+=w*.145){ctx.fillStyle='rgba(28,15,9,.82)';ctx.fillRect(x,h*.13,w*.105,h*.61);for(let y=h*.2;y<h*.69;y+=h*.12){ctx.fillStyle='rgba(221,174,108,.43)';ctx.fillRect(x+w*.012,y,w*.08,h*.006);}}
      ctx.fillStyle='#352216';ctx.fillRect(0,h*.76,w,h*.24);
    }else{
      const mountain=type==='mountain';
      ctx.fillStyle=mountain?'#344653':'#1a3325';ctx.beginPath();ctx.moveTo(0,h*.76);ctx.lineTo(w*.18+drift,h*.4);ctx.lineTo(w*.38,h*.73);ctx.lineTo(w*.65-drift,h*.3);ctx.lineTo(w,h*.76);ctx.closePath();ctx.fill();
      ctx.fillStyle=mountain?'#1a2935':'#0d2118';ctx.beginPath();ctx.moveTo(0,h*.84);ctx.lineTo(w*.28-drift,h*.56);ctx.lineTo(w*.52,h*.82);ctx.lineTo(w*.81+drift,h*.49);ctx.lineTo(w,h*.8);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
      if(mountain){ctx.fillStyle='rgba(238,226,209,.52)';ctx.beginPath();ctx.moveTo(w*.65-drift,h*.3);ctx.lineTo(w*.59,h*.4);ctx.lineTo(w*.68,h*.38);ctx.closePath();ctx.fill();}
      else{for(let i=0;i<18;i++){const x=(i*137%w),y=h*(.53+(i%4)*.055);ctx.fillStyle='rgba(5,15,10,.7)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-w*.018,y+h*.12);ctx.lineTo(x+w*.018,y+h*.12);ctx.fill();}}
    }
    // Atmospheric haze and subtle film texture.
    const haze=ctx.createLinearGradient(0,h*.42,0,h);haze.addColorStop(0,'rgba(255,225,180,0)');haze.addColorStop(1,'rgba(7,8,8,.34)');ctx.fillStyle=haze;ctx.fillRect(0,h*.4,w,h*.6);
    ctx.save();ctx.globalAlpha=.035;for(let i=0;i<900;i++){ctx.fillStyle=i%2?'#fff':'#000';ctx.fillRect((i*71+t*13)%w,(i*137)%h,1.5,1.5);}ctx.restore();
  }
  function drawPhilosopher(ctx,w,h,t){
    const cx=w*.5,base=h*.89,s=Math.min(w,h)*.18,bob=Math.sin(t*1.2)*s*.009;
    ctx.save();ctx.translate(0,bob);
    const halo=ctx.createRadialGradient(cx,base-s*1.55,2,cx,base-s*1.55,s*1.65);halo.addColorStop(0,'rgba(211,171,111,.18)');halo.addColorStop(1,'rgba(211,171,111,0)');ctx.fillStyle=halo;ctx.fillRect(cx-s*1.8,base-s*3.3,s*3.6,s*3.6);
    ctx.strokeStyle='rgba(226,194,137,.45)';ctx.lineWidth=Math.max(2,s*.018);ctx.beginPath();ctx.arc(cx,base-s*1.65,s*.98,0,Math.PI*2);ctx.stroke();
    const body=ctx.createLinearGradient(cx-s,0,cx+s,0);body.addColorStop(0,'#171918');body.addColorStop(.5,'#3d352b');body.addColorStop(1,'#121514');ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(cx-s*.95,base);ctx.quadraticCurveTo(cx-s*.82,base-s*1.1,cx-s*.45,base-s*1.15);ctx.lineTo(cx+s*.45,base-s*1.15);ctx.quadraticCurveTo(cx+s*.82,base-s*1.1,cx+s*.95,base);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b58b66';ctx.beginPath();ctx.ellipse(cx,base-s*1.43,s*.39,s*.48,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#33271f';ctx.beginPath();ctx.ellipse(cx,base-s*1.66,s*.4,s*.26,0,Math.PI,Math.PI*2);ctx.fill();
    ctx.fillStyle='#4a3729';ctx.beginPath();ctx.moveTo(cx-s*.36,base-s*1.3);ctx.quadraticCurveTo(cx,base-s*.9,cx+s*.36,base-s*1.3);ctx.lineTo(cx+s*.25,base-s*.99);ctx.lineTo(cx,base-s*.88);ctx.lineTo(cx-s*.25,base-s*.99);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  function drawFrame(ctx,w,h,scene,index,total,caption,t,showSubs,title,avatarCanvas,look){
    const type=['forest','mountain','ocean','space','library'].includes(String(scene.scene_type).toLowerCase())?String(scene.scene_type).toLowerCase():'forest';
    ctx.save();ctx.clearRect(0,0,w,h);
    const motion=scene?.camera_motion||'push-in',progress=clamp(t/Math.max(1,Number(scene?.duration_seconds)||10),0,1);
    let zoom=1,panX=0,panY=0;
    if(motion==='push-in')zoom=1+0.075*progress;
    else if(motion==='pull-out')zoom=1.075-0.075*progress;
    else if(motion==='pan-left'){zoom=1.075;panX=w*.035*progress;}
    else if(motion==='pan-right'){zoom=1.075;panX=-w*.035*progress;}
    else if(motion==='tilt-up'){zoom=1.075;panY=h*.035*progress;}
    ctx.translate(w/2+panX,h/2+panY);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h/2);
    drawBackground(ctx,w,h,type,t,scene);
    if(avatarCanvas&&avatarCanvas.width>0){
      const portrait=h>w,aw=portrait?w*.78:w*.48,ah=portrait?h*.47:h*.48,ax=(w-aw)/2,ay=h*(portrait?.30:.29);
      ctx.save();ctx.globalAlpha=.98;ctx.drawImage(avatarCanvas,ax,ay,aw,ah);ctx.restore();
    }else drawPhilosopher(ctx,w,h,t);
    // Filmic vignette.
    const vig=ctx.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.2,w*.5,h*.5,Math.max(w,h)*.76);vig.addColorStop(.48,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.66)');ctx.fillStyle=vig;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(7,7,7,.48)';ctx.fillRect(0,0,w,h*.105);
    ctx.textAlign='left';ctx.fillStyle='#e8cf9f';ctx.font=`600 ${Math.max(13,w*.021)}px Georgia`;ctx.fillText('AI PHILOSOPHER STUDIO',w*.055,h*.065);
    ctx.textAlign='right';ctx.fillStyle='rgba(255,244,220,.75)';ctx.font=`${Math.max(11,w*.014)}px Arial`;ctx.fillText(`CHAPTER ${String(index+1).padStart(2,'0')}  /  ${String(total).padStart(2,'0')}`,w*.945,h*.065);
    if(t<3.2){const a=clamp(t/1.2,0,1)*clamp((3.2-t)/.8,0,1);ctx.globalAlpha=a;ctx.textAlign='center';ctx.fillStyle='#f3dfbd';ctx.font=`600 ${Math.max(18,w*.038)}px Georgia`;ctx.fillText((scene.title||'A QUESTION WORTH ASKING').toUpperCase().slice(0,58),w*.5,h*.19);ctx.globalAlpha=1;}
    if(showSubs&&caption){const boxW=w*.84,boxH=Math.max(h*.105,68),x=(w-boxW)/2,y=h*.715;ctx.fillStyle='rgba(5,5,5,.76)';rounded(ctx,x,y,boxW,boxH,Math.max(8,w*.009));ctx.fill();ctx.strokeStyle='rgba(226,194,137,.55)';ctx.lineWidth=Math.max(1,w*.0015);ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#fff5e3';ctx.font=`600 ${Math.max(18,w*.031)}px Arial`;const lines=wrap(ctx,caption,boxW*.9,2);lines.forEach((line,i)=>ctx.fillText(line,w/2,y+boxH*.43+i*Math.max(24,w*.038)));}
    ctx.fillStyle='rgba(241,222,190,.72)';ctx.textAlign='center';ctx.font=`${Math.max(10,w*.013)}px Arial`;ctx.fillText((scene.title||'REFLECTION').toUpperCase().slice(0,70),w*.5,h*.965);
    // Phase 14: restrained, full-frame color grading.
    const grades={gold:'rgba(190,132,62,.105)',teal:'rgba(22,112,125,.12)',vintage:'rgba(150,103,55,.16)',moonlight:'rgba(75,105,160,.13)',clean:null};
    const grade=grades[look||'gold'];if(grade){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=grade;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
    if(look==='vintage'){ctx.globalAlpha=.10;ctx.fillStyle='#d9c49b';for(let k=0;k<18;k++){const x=(k*193+t*7)%w,y=(k*317)%h;ctx.fillRect(x,y,Math.max(1,w*.0012),Math.max(1,h*.0012));}ctx.globalAlpha=1;}
    ctx.restore();
  }
  function splitScript(script,count){
    const sentences=(String(script).match(/[^.!?।\n]+[.!?।]?/g)||[script]).map(x=>x.trim()).filter(Boolean);
    const groups=Array.from({length:count},()=>[]);sentences.forEach((line,i)=>groups[Math.min(count-1,Math.floor(i*count/Math.max(1,sentences.length)))].push(line));return groups.map(a=>a.join(' ')||'');
  }
  renderBtn.addEventListener('click',async()=>{
    if(!current){status.textContent='पहले project generate या open करें।';return;}
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){status.textContent='इस browser में video recording supported नहीं है। Updated Chrome try करें।';return;}
    const scenes=Array.isArray(current.scenes)&&current.scenes.length?current.scenes:[{title:'Reflection',scene_type:'forest',duration_seconds:8}];
    const script=$('#scriptText').value.trim();if(!script){status.textContent='पहले narration script लिखें या generate करें।';return;}
    const format=$('#renderFormat').value,quality=Number($('#renderQuality').value),w=format==='portrait'?Math.round(quality*9/16):Math.round(quality*16/9),h=quality;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx){status.textContent='Canvas initialize नहीं हो पाया।';return;}
    const durations=scenes.map(s=>clamp(Number(s.duration_seconds)||8,2,60)),transitionMode=$('#sceneTransition')?.value||'crossfade',transitionSeconds=clamp(Number($('#transitionDuration')?.value)||.8,.3,2),look=$('#cinemaLook')?.value||'gold',transitionMs=transitionMode==='cut'?0:transitionSeconds*1000,totalSeconds=durations.reduce((a,b)=>a+b,0)+Math.max(0,scenes.length-1)*transitionMs/1000,totalMs=totalSeconds*1000,scriptChunks=splitScript(script,scenes.length),chunks=scenes.map((scene,i)=>String(scene.caption||'').trim()||scriptChunks[i]);
    const transitionA=document.createElement('canvas'),transitionB=document.createElement('canvas');transitionA.width=transitionB.width=w;transitionA.height=transitionB.height=h;const transitionCtxA=transitionA.getContext('2d'),transitionCtxB=transitionB.getContext('2d');
    try{for(const sc of scenes)if(sc.generatedImageId)await getSceneImage(sc.generatedImageId);}catch(e){status.textContent='Could not load a generated scene image: '+e.message;return;}
    const narrationFile=narrationInput?.files?.[0]||null,musicFile=musicInput?.files?.[0]||null,sfxFile=sfxInput?.files?.[0]||null;
    if(!narrationFile&&!musicFile&&!sfxFile)status.textContent='No audio selected: this export will be silent. Add narration/music/ambience for a full film mix.';
    let mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime){status.textContent='WebM recording format unavailable on this device.';return;}
    cancelled=false;renderBtn.disabled=true;cancelBtn.disabled=false;download.hidden=true;video.hidden=true;bar.style.width='0%';
    if(previousUrl){URL.revokeObjectURL(previousUrl);previousUrl=null;}
    try{
      stream=canvas.captureStream(24);audioCtx=null;audioSources=[];let musicGain=null,narrationGain=null,sfxGain=null;
      if(narrationFile||musicFile||sfxFile){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Web Audio API is unavailable');audioCtx=new AC();await audioCtx.resume();const dest=audioCtx.createMediaStreamDestination();
        const nb=await decode(narrationFile,audioCtx),mb=await decode(musicFile,audioCtx),sb=await decode(sfxFile,audioCtx);
        const fadeIn=clamp(Number($('#audioFadeIn')?.value)||0,0,10),fadeOut=clamp(Number($('#audioFadeOut')?.value)||0,0,10),fadeOutStart=Math.max(fadeIn,totalSeconds-fadeOut),scheduleFade=(gain,level)=>{const now=audioCtx.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(fadeIn>0?0:level,now);if(fadeIn>0)gain.gain.linearRampToValueAtTime(level,now+Math.min(fadeIn,totalSeconds));if(fadeOut>0&&totalSeconds>fadeOut){gain.gain.setValueAtTime(level,now+fadeOutStart);gain.gain.linearRampToValueAtTime(0,now+totalSeconds);}};
        if(nb){const src=audioCtx.createBufferSource();narrationGain=audioCtx.createGain();src.buffer=nb;const level=Number(narrationVolume.value)/100;scheduleFade(narrationGain,level);audioAnalyser=audioCtx.createAnalyser();audioAnalyser.fftSize=512;audioSamples=new Uint8Array(audioAnalyser.fftSize);src.connect(narrationGain);narrationGain.connect(dest);narrationGain.connect(audioAnalyser);audioSources.push(src);}
        if(mb){const src=audioCtx.createBufferSource();musicGain=audioCtx.createGain();src.buffer=mb;src.loop=true;const level=Number(musicVolume.value)/100;scheduleFade(musicGain,level);src.connect(musicGain).connect(dest);audioSources.push(src);}
        if(sb){const src=audioCtx.createBufferSource();sfxGain=audioCtx.createGain();src.buffer=sb;src.loop=true;const level=Number(sfxVolume?.value||12)/100;scheduleFade(sfxGain,level);src.connect(sfxGain).connect(dest);audioSources.push(src);}
        dest.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
      }
      const parts=[];recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:quality>=1080?8000000:(quality>=720?4200000:2200000),audioBitsPerSecond:128000});
      const stopped=new Promise((resolve,reject)=>{recorder.addEventListener('stop',resolve,{once:true});recorder.addEventListener('error',e=>reject(e.error||new Error('MediaRecorder failed')),{once:true});});
      recorder.addEventListener('dataavailable',e=>{if(e.data?.size)parts.push(e.data);});
      // Paint a first frame before starting capture; start audio only after recorder starts.
      drawFrame(ctx,w,h,scenes[0],0,scenes.length,chunks[0],0,!!subtitleToggle.checked,current.title,window.APSAvatar?.getCanvas?.(),look);
      recorder.start(1000);await sleep(120);
      const audioStart=audioCtx?audioCtx.currentTime:0;audioSources.forEach(src=>src.start(audioStart));
      status.textContent=`Cinematic render running · ${format==='portrait'?'9:16 Shorts':'16:9 YouTube'} · ${quality}p · ${totalSeconds}s`;
      let elapsedAll=0;
      for(let i=0;i<scenes.length&&!cancelled;i++){
        const start=performance.now(),duration=durations[i]*1000;
        while(!cancelled){const elapsed=performance.now()-start;if(elapsed>=duration)break;
          if(audioAnalyser&&audioSamples){audioAnalyser.getByteTimeDomainData(audioSamples);let sum=0;for(let k=0;k<audioSamples.length;k++){const v=(audioSamples[k]-128)/128;sum+=v*v;}const rms=Math.sqrt(sum/audioSamples.length),level=Math.min(1,rms*4.2);window.dispatchEvent(new CustomEvent('aps:viseme',{detail:{level}}));if(musicGain&&$('#duckMusic')?.checked){const base=Number(musicVolume.value)/100,target=base*(rms>.018?.34:1);musicGain.gain.setTargetAtTime(target,audioCtx.currentTime,.16);}}
          drawFrame(ctx,w,h,scenes[i],i,scenes.length,chunks[i],elapsed/1000,!!subtitleToggle.checked,current.title,window.APSAvatar?.getCanvas?.(),look);bar.style.width=Math.min(99,(elapsedAll+elapsed)/totalMs*100)+'%';await sleep(1000/24);}
        elapsedAll+=duration;
        if(i<scenes.length-1&&!cancelled&&transitionMs>0){
          const next=scenes[i+1],nextCaption=chunks[i+1]||'';
          const avatarNow=window.APSAvatar?.getCanvas?.();
          const transStart=performance.now();
          while(!cancelled){const e=performance.now()-transStart;if(e>=transitionMs)break;const p=clamp(e/transitionMs,0,1);
            drawFrame(transitionCtxA,w,h,scenes[i],i,scenes.length,chunks[i],durations[i],!!subtitleToggle.checked,current.title,avatarNow,look);
            drawFrame(transitionCtxB,w,h,next,i+1,scenes.length,nextCaption,0,!!subtitleToggle.checked,current.title,avatarNow,look);
            ctx.clearRect(0,0,w,h);
            if(transitionMode==='dip-black'){if(p<.5){ctx.globalAlpha=1-p*2;ctx.drawImage(transitionA,0,0);ctx.globalAlpha=1;}else{ctx.globalAlpha=(p-.5)*2;ctx.drawImage(transitionB,0,0);ctx.globalAlpha=1;}}
            else if(transitionMode==='wipe'){ctx.drawImage(transitionA,0,0);ctx.save();ctx.beginPath();ctx.rect(0,0,w*p,h);ctx.clip();ctx.drawImage(transitionB,0,0);ctx.restore();}
            else{ctx.drawImage(transitionA,0,0);ctx.globalAlpha=p;ctx.drawImage(transitionB,0,0);ctx.globalAlpha=1;}
            bar.style.width=Math.min(99,(elapsedAll+e)/totalMs*100)+'%';await sleep(1000/24);
          }
          elapsedAll+=transitionMs;
        }
      }
      if(recorder.state!=='inactive')recorder.stop();await stopped;
      if(cancelled){status.textContent='Render cancelled. कोई video export नहीं किया गया।';bar.style.width='0%';}
      else{const blob=new Blob(parts,{type:mime});if(!blob.size)throw new Error('The browser produced an empty video file');previousUrl=URL.createObjectURL(blob);const slug=(current.title||'ai-philosopher-studio').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'ai-philosopher-studio';download.href=previousUrl;download.download=slug+'.webm';download.hidden=false;video.src=previousUrl;video.hidden=false;bar.style.width='100%';status.textContent=`Render complete · ${(blob.size/1048576).toFixed(1)} MB · ${totalSeconds}s · WebM${audioSources.length?' with audio mix':' (silent)'}.`;
      }
    }catch(err){status.textContent='Render failed: '+(err?.message||'unknown error')+'. Try 480p, fewer scenes or shorter duration.';if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}}
    finally{window.dispatchEvent(new CustomEvent('aps:viseme',{detail:{level:0}}));if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;recorder=null;audioSources=[];audioAnalyser=null;audioSamples=null;if(audioCtx){try{await audioCtx.close();}catch{}audioCtx=null;}renderBtn.disabled=false;cancelBtn.disabled=true;}
  });
  cancelBtn.addEventListener('click',()=>{cancelled=true;status.textContent='Cancelling render…';if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}});
  window.addEventListener('beforeunload',()=>{if(previousUrl)URL.revokeObjectURL(previousUrl);if(stream)stream.getTracks().forEach(t=>t.stop());});
})();
