AI PHILOSOPHER STUDIO — VIDEO-FIRST BUILD (PHASE 2)
====================================================

यह build आपके मुख्य उद्देश्य पर केंद्रित है:
TOPIC → AI SCRIPT + CINEMATIC STORYBOARD → REVIEW/EDIT → SAVE/EXPORT → YOUTUBE PREPARATION

इसमें Login, Signup, Firebase, membership, subscription या payment system नहीं है।
Projects इसी browser/device के localStorage में save होते हैं। Project JSON export से backup ले सकते हैं।

DEPLOY ON CLOUDFLARE PAGES
--------------------------
1. ZIP extract करें और files GitHub repository में upload करें।
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Build settings:
   Framework preset: None
   Build command: (खाली)
   Build output directory: public
4. Pages project में Workers AI binding जोड़ें:
   Variable name: AI
   Binding: Workers AI
   Dashboard में जो current binding flow दिखे वही follow करें।
5. Redeploy करें।
6. Website खोलें → Create video → topic डालें → Generate script & storyboard.

ZERO-BUDGET POLICY
------------------
- किसी paid API key की जरूरत नहीं रखी गई है।
- Workers AI का free allowance/availability account और समय के अनुसार बदल सकता है।
- यदि Cloudflare payment method, paid upgrade या billing मांगे तो वहीं रुकें। भुगतान enable न करें।
- Free allowance खत्म होने पर generation रुक सकता है; कोई unlimited-free दावा नहीं है।
- Google Fonts online होने पर ही custom typography आएगी; बाकी layout local है।

इस PHASE में क्या काम करता है
-----------------------------
- Mobile-first video creation dashboard
- Topic, language, duration selection
- 16:9 long-form और 9:16 Shorts output planning
- Single Philosopher + topic-matched cinematic/nature visual direction
- Cloudflare server-side AI script + 5–9 scene storyboard endpoint
- Editable narration script
- Save projects locally, reopen and delete
- Export script TXT and project JSON
- YouTube title/description/tags copy preparation
- Honest failure handling; fake render progress नहीं

अभी क्या नहीं बना है
--------------------
- असली downloadable MP4 renderer
- असली rigged 3D human model / facial animation / lip sync
- Actual voice synthesis and voice-to-video sync
- Background music mixing and SRT export
- Direct YouTube upload
ये अगली phases में free/open-source विकल्पों के साथ बनाए जाएंगे। Current avatar screen एक
stylized placeholder है, असली interactive 3D model नहीं। Current storyboard एक production
plan है, rendered video नहीं।

IMPORTANT
---------
पुराने Phase 1 या Firebase ZIP के ऊपर files mix न करें। इस ZIP को एक complete project के
रूप में deploy करें। Firebase/login वाला phase इस video-first product के लिए आवश्यक नहीं है।


PHASE 3 — INTERACTIVE 3D PHILOSOPHER
------------------------------------
अब Home screen में Three.js का interactive 3D scene है:
- Drag करके avatar को घुमाएँ।
- Subtle idle movement और cinematic lights.
- Optional custom GLB model loader.
- अगर custom model न हो तो stylized procedural fallback दिखता है।
- यह fallback photorealistic human नहीं है और lip-sync नहीं करता।

अपना compatible, legally licensed rigged 3D model लगाने के लिए:
1. Model को GLB format में रखें।
2. File का नाम philosopher.glb रखें।
3. इसे public/assets/philosopher.glb में upload करें।
4. Cloudflare Pages redeploy करें।
5. अगर model में animation clips हैं, तो पहला clip idle के रूप में चलाया जाएगा।

NOTE: इस ZIP में कोई paid/third-party 3D model शामिल नहीं है। Three.js CDN के लिए
internet connection चाहिए। Actual face tracking, blinking, speech lip-sync और TTS
आने वाले चरण हैं; इन्हें अभी implemented नहीं बताया जा रहा।


PHASE 4 — FREE BROWSER VOICE NARRATION
--------------------------------------
Script & storyboard screen में Narration Studio जोड़ा गया है:
- Browser/device में उपलब्ध Hindi और English voices की सूची।
- Voice selection और speaking speed control (0.7× से 1.3×)।
- Play, Pause/Resume और Stop.
- बोलते समय procedural 3D avatar के mouth में approximate movement.
- Compatible custom GLB में jaw/mouth morph targets मिले तो simple approximate mouth movement की कोशिश।

इस्तेमाल:
1. Website खोलें और script generate करें या script editor में text लिखें।
2. Script & storyboard → Narration Studio.
3. उपलब्ध voice चुनें और Play narration दबाएँ।
4. Pause/Resume या Stop इस्तेमाल करें।

सीमाएँ साफ़ तौर पर:
- यह browser/device का built-in SpeechSynthesis API है; internet/API key/payment नहीं चाहिए।
- Voice names, Hindi support और pronunciation Android/browser/device के अनुसार बदल सकते हैं।
- Hinglish के लिए Hindi voice चुनी जा सकती है, लेकिन pronunciation perfect होने की guarantee नहीं।
- Avatar movement approximate है, real phoneme/viseme lip-sync नहीं।
- अभी MP3/WAV download, voice file export, subtitles timing और final MP4 rendering शामिल नहीं हैं।
- कुछ browsers background/tab change पर playback रोक सकते हैं। Page खुला रखें।
- अगर voice list खाली हो, थोड़ी देर बाद page reload करें या दूसरे updated browser में कोशिश करें।


PHASE 5 — LIVE SUBTITLES + SRT EXPORT
-------------------------------------
Script & storyboard screen में Subtitle Studio जोड़ा गया है:
- Narration के दौरान current sentence/line का live caption preview.
- Browser speech engine word-boundary events दे तो unke timestamps collect होते हैं.
- Browser word timing न दे तो script के sentence length से estimated SRT timings बनती हैं.
- Download subtitles (.srt) और Copy subtitle text विकल्प.
- Script edit करने पर पुराने captured timings clear हो जाते हैं; नया narration play करें.

इस्तेमाल:
1. Project खोलें और narration script check करें.
2. Play narration दबाएँ; caption preview में lines दिखेंगी.
3. Narration चलने के बाद Download subtitles (.srt) दबाएँ.
4. SRT को YouTube Studio में अलग subtitle file के रूप में upload किया जा सकता है.

सीमाएँ:
- Browser/device support अलग-अलग है. कुछ browsers word-boundary timestamps नहीं देते.
- Fallback SRT timings अनुमानित हैं; YouTube पर upload करने से पहले SRT review/edit करें.
- Captions अभी video में burn-in नहीं होते.
- Final MP4 rendering अभी शामिल नहीं है.


PHASE 6 — CINEMATIC SCENE EDITOR
--------------------------------
Script & storyboard में हर scene को edit करने का interface:
- Scene title और visual direction edit करें.
- Philosopher action text edit करें.
- Scene duration seconds में set करें (1–600).
- Scene type चुनें: Forest, Mountain, Ocean, Space, Library.
- Scene ऊपर/नीचे move, duplicate, delete और नया scene add करें.
- Selected scene का CSS-based concept preview देखें.
- Save project / Export project JSON में scene edits शामिल रहते हैं.

इस्तेमाल:
1. Project खोलें → Script & storyboard.
2. Scene card में title, visual, action, duration और type edit करें.
3. Preview scene dropdown से अलग scene preview करें.
4. Save project दबाएँ या Export project JSON से backup लें.

सीमाएँ:
- Preview अभी CSS illustration/mockup है; real video footage, stock clips या generated images नहीं.
- Scene duration केवल storyboard planning metadata है; actual rendered video timeline अभी नहीं बनती.
- MP4 rendering और video file export अभी अगला development task है.


PHASE 7 — BROWSER VIDEO RENDERER (WEBM)
---------------------------------------
अब Script & storyboard के नीचे Video Render Studio उपलब्ध है:
- Browser canvas पर cinematic scene composition draw होती है।
- Forest, Mountain, Ocean, Space और Library के लिए अलग stylized environments.
- Scene list और हर scene की duration से video sequence बनता है।
- Script को scene chunks में बाँटकर captions के रूप में दिखाया जाता है।
- 16:9 landscape और 9:16 Shorts.
- 720p और 480p quality options.
- Browser MediaRecorder से playable .webm export और page पर preview.
- Cancel render control और progress indicator.

इस्तेमाल:
1. Script & storyboard खोलें और project generate/open करें.
2. Script तथा Cinematic Scene Editor में scenes/durations review करें.
3. Video Render Studio में format और quality चुनें.
4. Render video दबाएँ; tab/page खुला रखें.
5. Render पूरा होने पर Download video (.webm) दबाएँ.

महत्वपूर्ण सीमाएँ:
- यह शुरुआती वास्तविक browser video export है, लेकिन output WebM है, MP4 नहीं.
- Video में अभी audio track नहीं है. Browser SpeechSynthesis की आवाज़ को canvas recording में mix नहीं किया गया.
- Scene visuals canvas से बनाए गए stylized illustrations हैं; real stock footage, AI generated cinematic clips या 3D avatar recording नहीं.
- Script captions scene-wise display होते हैं; exact word-level subtitle timing अभी video में burn-in नहीं होती.
- Mobile browser memory/performance limits के कारण लंबे videos render न हो पाएं. पहले short duration और 480p test करें.
- MediaRecorder/WebM support browser के अनुसार अलग हो सकता है.
- किसी paid API, account, subscription या billing की जरूरत नहीं है.
- MP4 conversion, narration audio mixing, precise subtitle burn-in और real cinematic footage आगे के phases हैं.


PHASE 8 — AUDIO MIXING + BURNED-IN CAPTIONS
------------------------------------------
Video Render Studio में अब:
- Narration audio file import (MP3/WAV/M4A आदि, browser decoder support के अनुसार).
- Background music file import.
- Narration और music के अलग volume controls.
- Music video की पूरी अवधि में loop होती है.
- Scene-wise script captions को video में burn-in करने का checkbox.
- Canvas video और imported audio को browser Web Audio + MediaRecorder से एक WebM file में mix किया जाता है.

कैसे इस्तेमाल करें:
1. पहले narration audio file तैयार करें और उसे Narration audio file में चुनें.
2. वैकल्पिक background music file चुनें.
3. दोनों volumes सेट करें.
4. Captions चाहिए तो checkbox checked रखें.
5. Render video दबाएँ और पूरा होने पर WebM डाउनलोड करें.

महत्वपूर्ण:
- Browser का Narration Studio Play Voice output को web page से सीधे audio file की तरह capture नहीं किया जा सकता. इसलिए narration audio file अलग से import करनी होगी.
- कोई audio file नहीं चुनी तो video silent रहेगा.
- Imported narration file का सही duration और scene duration आपस में मिलाएँ; renderer audio को video की total duration पर काट देगा.
- Captions अभी scene-wise estimated script chunks हैं, exact word-level synchronized subtitles नहीं.
- Output अभी WebM है, MP4 नहीं.
- Audio format support Android/browser के अनुसार अलग हो सकता है. MP3 या WAV अधिक compatible रहते हैं.
- Background music का उपयोग तभी करें जब उसके इस्तेमाल का अधिकार आपके पास हो. Free music के license/attribution terms जांचें.
- कोई paid API, subscription, login या billing नहीं.


PHASE 9 — CINEMATIC VIDEO ENGINE
--------------------------------
इस Phase में Phase 8 के मौजूदा project editor, projects, script generation, 3D preview, narration और SRT workflow को बरकरार रखते हुए browser renderer upgrade किया गया है।

नए सुधार:
- Cinematic Canvas composition: scene-specific forest, mountain, ocean, space और library environments.
- Slow camera push-in, subtle atmospheric motion, layered silhouettes, glow, haze, vignette और subtle film grain.
- Consistent Philosopher silhouette और branded chapter/title treatment.
- 16:9 landscape और 9:16 portrait output.
- 480p, 720p और 1080p export choices (browser/device capacity पर निर्भर).
- Imported narration + looping background music का Web Audio mix.
- Narration/music volume controls.
- Burned-in scene captions.
- Recorder start के बाद audio sources start होते हैं ताकि opening audio कटने की समस्या कम हो.
- Audio source cleanup, empty-file check, cancellation और object URL cleanup.
- Export WebM है; MP4 conversion इस Phase में शामिल नहीं.

इस्तेमाल:
1. Project open/generate करें और script तथा scene durations review करें.
2. Narration MP3/WAV और optional music file चुनें. Music का license/permission सुनिश्चित करें.
3. Music volume कम रखें (सामान्यतः 10–20%) ताकि narration साफ सुनाई दे.
4. Format चुनें: 16:9 YouTube या 9:16 Shorts.
5. Desktop पर 1080p, सामान्य उपयोग में 720p और Android/mobile पर 480p या 720p चुनें.
6. Render दबाएँ और tab खुला रखें.
7. Preview सुनें/देखें; फिर WebM download करें.

FREE-TECH LIMITS:
- कोई paid video API या paid stock footage आवश्यक नहीं.
- Cloudflare Workers AI allowance बदल सकता है; unlimited-free guarantee नहीं.
- Canvas scenes stylized procedural visuals हैं, वास्तविक filmed footage या AI-generated video clips नहीं.
- Philosopher render silhouette है; Phase 3 का interactive Three.js avatar अभी recorded video में composited नहीं होता.
- Browser SpeechSynthesis voice को सीधे file/recording में capture नहीं किया जाता; narration audio file import करनी होगी.
- Word-perfect phoneme lip-sync, MP4 export, automatic AI footage generation और direct YouTube upload अभी शामिल नहीं हैं.
- 1080p और लंबे renders mobile memory/thermal limits से fail हो सकते हैं. पहले short project पर test करें.
- Rendered video output browser MediaRecorder support और codec availability पर निर्भर है.

TEST STATUS
-----------
JavaScript syntax validation और ZIP integrity validation किए गए. इस environment में Android Chrome पर वास्तविक end-to-end playback/render test उपलब्ध नहीं था; इसलिए पहली बार 480p पर 10–20 सेकंड का test render करें.


PHASE 10 — 3D AVATAR COMPOSITING + AUDIO-DRIVEN MOUTH MOVEMENT
------------------------------------------------------------
Phase 10, Phase 9 के cinematic renderer को आगे बढ़ाता है:
- Interactive Three.js Philosopher canvas अब final WebM frame में composite होता है.
- User अपना licensed rigged .GLB model upload कर सकता है; अधिकतम 80 MB.
- Project के public/assets/philosopher.glb path पर bundled model भी auto-load हो सकता है.
- Compatible morph targets (jawOpen, mouthOpen, visemeAA/AH/OH/OU, mouthFunnel, mouthWide आदि) detect किए जाते हैं.
- Imported narration audio से Web Audio analyser RMS energy पढ़ता है और mouth morph targets को drive करता है.
- Procedural fallback bust में भी audio-energy आधारित approximate mouth movement है.
- 3D avatar canvas transparent render होता है ताकि cinematic background के ऊपर compositing हो सके.
- Existing audio mixing, music volume, subtitles, scene transitions, 16:9/9:16 और WebM download बने रहते हैं.

इस्तेमाल:
1. Create video page के Philosopher stage के नीचे अपना .GLB upload करें. यह optional है.
2. सबसे अच्छे परिणाम के लिए rigged model चुनें जिसमें facial blendshapes / visemes मौजूद हों.
3. Script & storyboard में जाएँ; narration MP3/WAV और optional music upload करें.
4. 16:9 या 9:16 और supported quality चुनें, फिर Render video दबाएँ.
5. Render preview में 3D avatar और narration-driven mouth movement जांचें.

मॉडल की आवश्यकताएँ और सीमाएँ:
- केवल .GLB file upload supported है; .gltf + external texture folders इस upload control से नहीं.
- Model asset user को स्वयं उपलब्ध कराना होगा. ZIP में कोई paid/proprietary/photorealistic avatar model शामिल नहीं.
- GLB में compatible facial morph targets न हों तो audio-driven facial lip movement नहीं हो सकती; model फिर भी render होगा.
- Mouth movement audio amplitude/RMS पर आधारित approximation है, Hindi/English phoneme-perfect viseme synchronization नहीं.
- Eye blink, emotion, gesture, hand animation और body mocap automatic नहीं हैं; उपलब्ध model animation clip हो तो idle animation चल सकती है.
- Avatar compositing browser GPU पर निर्भर है. बहुत बड़े GLB या 1080p render में memory/performance समस्या आ सकती है.
- WebGL canvas capture में transparency और model framing browser/device के अनुसार जांचें.
- Output अभी WebM है, MP4 नहीं. कोई paid API आवश्यक नहीं.

TEST STATUS
-----------
JavaScript syntax checks, HTML ID uniqueness check, ZIP integrity check और source-level static checks किए गए. इस environment में real Android Chrome, WebGL GPU, custom GLB asset, audio playback तथा final WebM end-to-end test उपलब्ध नहीं था. पहले 480p पर 10–20 सेकंड का test render करें.

PHASE 11 — CINEMATIC THUMBNAIL STUDIO + SCENE DIRECTOR
======================================================
- Storyboard mein “AI-style director pass” button har scene ke visual description mein camera-shot language, lighting/atmosphere aur caption-safe negative space add karta hai. Yeh local rule-based helper hai; is button ke liye AI API call nahi hoti aur aapke original script ko replace nahi kiya jata.
- Thumbnail Studio 16:9 YouTube (1280x720) aur 9:16 Shorts (1080x1920) ke liye canvas-based thumbnail banata hai.
- Headline, supporting line aur visual world (forest/mountain/ocean/space/library) edit karke PNG download karein.
- Thumbnail design browser mein locally render hota hai; koi paid image API, upload, ya remote image generation nahi hoti.
- Thumbnail settings project save karte waqt JSON project ke saath save hoti hain. PNG ko alag se download karna hota hai.
- Thumbnail ek stylized graphic/title card hai, photorealistic AI image nahi. Final result ko publishing se pehle phone par check karein.


PHASE 12 — LOCAL AI CINEMATIC SCENE GENERATOR (COMFYUI)
======================================================
Phase 12 ek optional local ComfyUI integration add karta hai. Yeh cloud image API use nahi karta: image aapke apne computer par installed open-source model se generate hoti hai.

FEATURES
- ComfyUI `/system_stats`, `/prompt`, `/history/{prompt_id}` aur `/view` endpoints se local workflow run hota hai.
- Checkpoint filename, positive/negative prompt, width, height aur sampling steps configurable hain.
- Generated image selected storyboard scene se attach hoti hai.
- Image binary IndexedDB mein save hoti hai; localStorage project record mein sirf asset ID rehta hai.
- Generated image selected-scene preview aur final Canvas/WebM renderer ke background mein use hoti hai.
- Image ko scene se remove karke procedural background par wapas ja sakte hain.
- Existing Phase 8–11 script, storyboard, thumbnail, avatar, narration, subtitles aur video features preserve kiye gaye hain.

SETUP (DESKTOP RECOMMENDED)
1. Computer par ComfyUI install/run karein aur ek compatible SD 1.5 ya SDXL checkpoint `ComfyUI/models/checkpoints/` mein rakhein.
2. ComfyUI ko browser CORS allow karke start karein, example: `python main.py --enable-cors-header`. Agar aapke ComfyUI build mein flag alag ho to us build ki official documentation dekhein.
3. AI Philosopher Studio ko usi computer ke browser mein kholein.
4. Script & storyboard > AI cinematic scene generator mein ComfyUI address set karein (default `http://127.0.0.1:8188`).
5. Checkpoint filename ko ComfyUI ke actual installed filename se exactly match karein.
6. “Test local connection” dabayein. Connected message aane ke baad scene select karke prompt review karein aur “Generate selected scene” dabayein.
7. Generation complete hone par project ko “Save project” se save karein. Generated image same browser profile/device ke IndexedDB mein rahegi.
8. Video render karte waqt generated images automatically backgrounds ke roop mein load hongi.

IMPORTANT LIMITS / COST
- ComfyUI aur model weights open-source/free options ke saath locally chal sakte hain; koi paid image API key nahi chahiye.
- Yeh unlimited free cloud compute nahi hai. Aapke computer ki electricity, GPU/VRAM, disk space aur download bandwidth use hogi. GPU na ho to generation bahut slow ya fail ho sakti hai.
- Studio mein ComfyUI ko browser se access karne ke liye CORS/network permission chahiye. Hosted HTTPS page se local endpoint ko browser security block kar sakti hai; same computer par local development/server origin recommended hai.
- Android phone par ComfyUI/SDXL generation run karna is feature ka supported setup nahi. Mobile browser existing storyboard/render workflow use kar sakta hai, lekin local AI image generation ke liye desktop ComfyUI host chahiye.
- Checkpoint filename exact hona chahiye. SDXL model ke liye 1024-class generation heavy ho sakti hai; 768 width / fewer steps se shuru karein.
- Generated images browser ke IndexedDB mein store hoti hain. Project JSON export image binaries include nahi karta; browser data clear karne se image assets delete ho sakti hain. Image assets ka separate backup/export abhi included nahi.
- ComfyUI workflow default node IDs / standard CheckpointLoaderSimple, CLIPTextEncode, EmptyLatentImage, KSampler, VAEDecode aur SaveImage nodes expect karta hai. Custom node packs ki zarurat nahi.
- Image generation test is build environment mein local ComfyUI server/GPU ke bina end-to-end nahi chalaya ja saka.

TEST STATUS
-----------
JavaScript syntax checks, HTML duplicate-ID check, key DOM selector check, ZIP integrity aur source-level workflow checks run kiye. Actual ComfyUI generation, CORS, model compatibility, GPU memory aur Android/desktop video playback ko user ke machine par verify karna hoga. Pehla test ek selected scene, 768 width aur 8–12 steps se karein.


PHASE 13 — CINEMATIC CAMERA MOTION DIRECTOR
===========================================
Ab har storyboard scene ke liye alag camera movement select kar sakte hain:
- Slow push-in: frame dheere-dheere subject ki taraf zoom karta hai.
- Slow pull-out: frame dheere-dheere wide hota hai.
- Pan left / pan right: frame horizontal direction mein move karta hai.
- Tilt up: frame vertical direction mein upar move karta hai.
- Static shot: camera movement band rehti hai.

HOW TO USE
1. Project open karein aur Script & storyboard mein Cinematic scene editor par jaayein.
2. Har scene ke neeche Camera movement dropdown se motion select karein.
3. AI-style director pass button scene sequence ke hisaab se ek varied camera-move pattern apply karta hai. Isse manual camera choices replace hongi; zarurat ho to dropdown se badal dein.
4. Save project karein, phir Video Render Studio se WebM render karein.

TECHNICAL NOTES
- Motion browser Canvas renderer mein locally apply hoti hai; koi paid API ya cloud render service nahi.
- Camera move subtle framing/zoom/pan transform hai, real 3D camera path ya optical parallax nahi.
- Motion text/captions ke saath poore composed frame par apply hoti hai.
- Existing projects mein camera_motion field na ho to default slow push-in use hota hai.
- Render quality aur performance device/browser ke MediaRecorder aur Canvas support par depend karti hai.

TEST STATUS
-----------
Phase 13 ke liye JavaScript syntax, HTML ID uniqueness, required selector presence aur ZIP integrity checks chalaye gaye. Actual visual motion playback aur WebM export ko desktop/mobile browser par test karna abhi baaki hai.


PHASE 14 — CINEMATIC TRANSITIONS & COLOR GRADING
================================================
Video Render Studio mein ab scene-to-scene editing controls add kiye gaye hain:
- Soft crossfade: pehla scene dheere-dheere agle scene mein blend hota hai.
- Fade through black: pehla scene black mein fade hota hai, phir agla scene appear hota hai.
- Cinematic wipe: agla scene left-to-right reveal hota hai.
- Hard cut: bina transition ke seedha next scene.
- Transition duration: 0.5, 0.8, 1.2 ya 1.6 seconds.
- Color grade: Warm gold film, Teal & amber, Vintage film, Cool moonlight aur Clean natural.

HOW TO USE
1. Script & storyboard mein project open karein.
2. Cinematic video studio ke Scene transition dropdown se transition choose karein.
3. Transition duration aur Color grade set karein.
4. Render video dabayein. Effects final WebM frames mein bake hote hain; alag editing software zaroori nahi.

TECHNICAL NOTES / LIMITS
- Transitions Canvas 2D par locally render hote hain; paid API ya cloud renderer nahi.
- Transition duration scene durations ke upar add hoti hai, isliye final runtime thoda lamba hota hai.
- Crossfade aur wipe ke dauran do temporary frame buffers use hote hain; 1080p par memory use badh sakta hai. Mobile par 480p/720p recommend hai.
- Color grades subtle overlays hain, professional RAW color-grading pipeline ya LUT editor nahi.
- Export format ab bhi browser-supported WebM hai; MP4 conversion is phase mein nahi hai.

TEST STATUS
-----------
Phase 14 mein JavaScript syntax, duplicate HTML IDs, required UI selectors, render-loop transition integration aur ZIP integrity check kiye gaye. Actual visual quality, memory use aur WebM playback ko target desktop/Android browser par test karna baaki hai.

============================================================
PHASE 15 – ADVANCED AUDIO MIXER
============================================================

नए फीचर:
- अलग narration, background music और ambient / sound-effects audio file inputs.
- तीनों tracks के लिए अलग volume sliders.
- Export की शुरुआत और अंत के लिए audio fade-in / fade-out.
- Narration बोलते समय background music को अपने-आप कम करने वाला optional ducking.
- Ambient / sound-effects file पूरे render में loop होती है; इसे कम volume पर रखें.
- Audio mix final WebM export के audio track में जोड़ा जाता है.

कैसे इस्तेमाल करें:
1. Narration MP3/WAV चुनें.
2. Background music और optional ambience / sound-effects file चुनें.
3. तीनों volume sliders और fade durations सेट करें.
4. Auto-duck चालू रखें ताकि narration के दौरान music पीछे रहे.
5. Render video दबाएँ और पेज खुला रखें.

सीमाएँ / ईमानदार जानकारी:
- यह browser Web Audio API आधारित mixer है; अलग-अलग scene पर अलग audio clip timeline / waveform editor अभी शामिल नहीं है.
- Ambient/SFX file loop होती है; यह precise per-scene one-shot placement नहीं है.
- Auto-ducking narration के audio level (RMS) पर आधारित है, speech recognition नहीं.
- Export अभी WebM है, MP4 नहीं.
- Browser/device audio codec support बदल सकता है. मोबाइल पर 480p या 720p और छोटी duration से शुरुआत करें.
- सभी music / sound effects के उपयोग के अधिकार आपके पास होने चाहिए.


PHASE 16 — PROFESSIONAL TIMELINE EDITOR
--------------------------------------
- Storyboard ke upar visual scene timeline dikhai deti hai. Har block ki width us scene ki duration ke hisaab se hoti hai.
- Kisi timeline block par tap/click karne se us scene ka preview select hota hai aur scene editor tak scroll hota hai.
- Har scene mein optional custom subtitle/caption field hai. Is field ko blank chhodne par renderer script se automatically divided scene text use karta hai.
- Scene duration editor 2–60 seconds ki render-supported range ke saath aligned hai. Total scene runtime timeline par dikhaya jata hai; transitions final video mein extra time add karte hain.
- Scene title, duration aur caption project ke saath save hote hain jab Save project dabaya jata hai.
- Per-scene audio clip timeline, multi-track waveform editing aur keyframe-level audio automation is phase mein included nahi hain. Existing Phase 15 narration/music/ambience mixer unchanged hai.
