from pathlib import Path
p=Path('/mnt/data/phase9work/public/app.js')
s=p.read_text()
start=s.index('// Phase 7: real-time browser canvas renderer.')
new=r'''// Phase 9: cinematic browser renderer with synchronized imported audio.
(()=>{
  const $=s=>document.querySelector(s);
  const renderBtn=$('#renderVideoBtn'),cancelBtn=$('#cancelRenderBtn'),status=$('#renderStatus'),bar=$('#renderProgressBar'),download=$('#downloadRenderedVideo'),video=$('#renderedVideoPreview');
  if(!renderBtn||!status)return;
  let cancelled=false,recorder=null,stream=null,previousUrl=null,audioCtx=null,audioSources=[];
  const narrationInput=$('#renderNarrationFile'),musicInput=$('#renderMusicFile'),narrationVolume=$('#narrationVolume'),musicVolume=$('#musicVolume'),subtitleToggle=$('#burnSubtitles');
  const updateVolumes=()=>{$('#narrationVolumeValue').textContent=(narrationVolume.value||100)+'%';$('#musicVolumeValue').textContent=(musicVolume.value||18)+'%';};
  narrationVolume?.addEventListener('input',updateVolumes);musicVolume?.addEventListener('input',updateVolumes);updateVolumes();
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
  function drawFrame(ctx,w,h,scene,index,total,caption,t,showSubs,title){
    const type=['forest','mountain','ocean','space','library'].includes(String(scene.scene_type).toLowerCase())?String(scene.scene_type).toLowerCase():'forest';
    ctx.save();ctx.clearRect(0,0,w,h);const zoom=1+Math.min(.045,t*.0014);ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h/2);
    drawBackground(ctx,w,h,type,t,scene);drawPhilosopher(ctx,w,h,t);
    // Filmic vignette.
    const vig=ctx.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.2,w*.5,h*.5,Math.max(w,h)*.76);vig.addColorStop(.48,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.66)');ctx.fillStyle=vig;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(7,7,7,.48)';ctx.fillRect(0,0,w,h*.105);
    ctx.textAlign='left';ctx.fillStyle='#e8cf9f';ctx.font=`600 ${Math.max(13,w*.021)}px Georgia`;ctx.fillText('AI PHILOSOPHER STUDIO',w*.055,h*.065);
    ctx.textAlign='right';ctx.fillStyle='rgba(255,244,220,.75)';ctx.font=`${Math.max(11,w*.014)}px Arial`;ctx.fillText(`CHAPTER ${String(index+1).padStart(2,'0')}  /  ${String(total).padStart(2,'0')}`,w*.945,h*.065);
    if(t<3.2){const a=clamp(t/1.2,0,1)*clamp((3.2-t)/.8,0,1);ctx.globalAlpha=a;ctx.textAlign='center';ctx.fillStyle='#f3dfbd';ctx.font=`600 ${Math.max(18,w*.038)}px Georgia`;ctx.fillText((scene.title||'A QUESTION WORTH ASKING').toUpperCase().slice(0,58),w*.5,h*.19);ctx.globalAlpha=1;}
    if(showSubs&&caption){const boxW=w*.84,boxH=Math.max(h*.105,68),x=(w-boxW)/2,y=h*.715;ctx.fillStyle='rgba(5,5,5,.76)';rounded(ctx,x,y,boxW,boxH,Math.max(8,w*.009));ctx.fill();ctx.strokeStyle='rgba(226,194,137,.55)';ctx.lineWidth=Math.max(1,w*.0015);ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#fff5e3';ctx.font=`600 ${Math.max(18,w*.031)}px Arial`;const lines=wrap(ctx,caption,boxW*.9,2);lines.forEach((line,i)=>ctx.fillText(line,w/2,y+boxH*.43+i*Math.max(24,w*.038)));}
    ctx.fillStyle='rgba(241,222,190,.72)';ctx.textAlign='center';ctx.font=`${Math.max(10,w*.013)}px Arial`;ctx.fillText((scene.title||'REFLECTION').toUpperCase().slice(0,70),w*.5,h*.965);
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
    const durations=scenes.map(s=>clamp(Number(s.duration_seconds)||8,2,60)),totalSeconds=durations.reduce((a,b)=>a+b,0),totalMs=totalSeconds*1000,chunks=splitScript(script,scenes.length);
    const narrationFile=narrationInput?.files?.[0]||null,musicFile=musicInput?.files?.[0]||null;
    if(!narrationFile&&!musicFile)status.textContent='No audio selected: this export will be silent. Add narration/music for a full film mix.';
    let mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime){status.textContent='WebM recording format unavailable on this device.';return;}
    cancelled=false;renderBtn.disabled=true;cancelBtn.disabled=false;download.hidden=true;video.hidden=true;bar.style.width='0%';
    if(previousUrl){URL.revokeObjectURL(previousUrl);previousUrl=null;}
    try{
      stream=canvas.captureStream(24);audioCtx=null;audioSources=[];
      if(narrationFile||musicFile){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Web Audio API is unavailable');audioCtx=new AC();await audioCtx.resume();const dest=audioCtx.createMediaStreamDestination();
        const nb=await decode(narrationFile,audioCtx),mb=await decode(musicFile,audioCtx);
        if(nb){const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();src.buffer=nb;gain.gain.value=Number(narrationVolume.value)/100;src.connect(gain).connect(dest);audioSources.push(src);}
        if(mb){const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();src.buffer=mb;src.loop=true;gain.gain.value=Number(musicVolume.value)/100;src.connect(gain).connect(dest);audioSources.push(src);}
        dest.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
      }
      const parts=[];recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:quality>=720?4200000:2200000,audioBitsPerSecond:128000});
      const stopped=new Promise((resolve,reject)=>{recorder.addEventListener('stop',resolve,{once:true});recorder.addEventListener('error',e=>reject(e.error||new Error('MediaRecorder failed')),{once:true});});
      recorder.addEventListener('dataavailable',e=>{if(e.data?.size)parts.push(e.data);});
      // Paint a first frame before starting capture; start audio only after recorder starts.
      drawFrame(ctx,w,h,scenes[0],0,scenes.length,chunks[0],0,!!subtitleToggle.checked,current.title);
      recorder.start(1000);await sleep(120);
      const audioStart=audioCtx?audioCtx.currentTime:0;audioSources.forEach(src=>src.start(audioStart));
      status.textContent=`Cinematic render running · ${format==='portrait'?'9:16 Shorts':'16:9 YouTube'} · ${quality}p · ${totalSeconds}s`;
      let elapsedAll=0;
      for(let i=0;i<scenes.length&&!cancelled;i++){
        const start=performance.now(),duration=durations[i]*1000;
        while(!cancelled){const elapsed=performance.now()-start;if(elapsed>=duration)break;drawFrame(ctx,w,h,scenes[i],i,scenes.length,chunks[i],elapsed/1000,!!subtitleToggle.checked,current.title);bar.style.width=Math.min(99,(elapsedAll+elapsed)/totalMs*100)+'%';await sleep(1000/24);}
        elapsedAll+=duration;
      }
      if(recorder.state!=='inactive')recorder.stop();await stopped;
      if(cancelled){status.textContent='Render cancelled. कोई video export नहीं किया गया।';bar.style.width='0%';}
      else{const blob=new Blob(parts,{type:mime});if(!blob.size)throw new Error('The browser produced an empty video file');previousUrl=URL.createObjectURL(blob);const slug=(current.title||'ai-philosopher-studio').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'ai-philosopher-studio';download.href=previousUrl;download.download=slug+'.webm';download.hidden=false;video.src=previousUrl;video.hidden=false;bar.style.width='100%';status.textContent=`Render complete · ${(blob.size/1048576).toFixed(1)} MB · ${totalSeconds}s · WebM${audioSources.length?' with audio':' (silent)'}.`;
      }
    }catch(err){status.textContent='Render failed: '+(err?.message||'unknown error')+'. Try 480p, fewer scenes or shorter duration.';if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}}
    finally{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;recorder=null;audioSources=[];if(audioCtx){try{await audioCtx.close();}catch{}audioCtx=null;}renderBtn.disabled=false;cancelBtn.disabled=true;}
  });
  cancelBtn.addEventListener('click',()=>{cancelled=true;status.textContent='Cancelling render…';if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}});
  window.addEventListener('beforeunload',()=>{if(previousUrl)URL.revokeObjectURL(previousUrl);if(stream)stream.getTracks().forEach(t=>t.stop());});
})();
'''
s=s[:start]+new
p.write_text(s)
