'use strict';
/* A Modulex reading of the original DCE–GYO manifest.
   The static catalogue remains authoritative. Its links work without this script. */
function connectModulex({index,query,apply,record,clean,one,all,showAll}){

    const sections = [
        ['LegoMorph', 'legomorph'],
        ['The Odyssey', 'odyssey odyssey-ldraw'],
        ['Butter & sets', 'film-butter production hand-butter nabugo'],
        ['Shield & Mento', 'shield mento'],
        ['Studios', 'swiss plato homer editors wag-master timber bull trubador wag-variants'],
        ['Models & tools', 'models experimental tools brick-grid hyper-grid'],
        ['Research', 'tutorials presentations playable-theory documentation taxonomy prompts status'],
        ['ONYX', 'guardians onyx']
    ];
    const lanes=sections.map(([name,ids])=>({name,ids:ids.split(' '),id:ids.split(' ')[0]}));
    const keys=['read','parts','build','stage','play','watch'];
    const title=k=>k[0].toUpperCase()+k.slice(1);
    const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=txt;return n};
    const press=(text,fn,cls='')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n};
    const chip=k=>{const n=el('i','chip');n.dataset.use=k;return n};
    const put=(n,...children)=>{n.append(...children);return n};
    const label=(text,n)=>put(el('label','',text),n);
    const pad=n=>String(n).padStart(2,'0');
    const many=(n,s,p=s+'s')=>n+' '+(n===1?s:p);
    const short=(txt,n)=>txt.length>n?txt.substring(0,n-1)+'…':txt;
    const go=(id,where='start')=>one(id).scrollIntoView({block:where});
    const pocket=one('pocket'),surface=one('surface'),heads=one('heads'),body=one('lanes');
    // A primary activity is a reading aid. A booking can assign a different action.
    function activity(s,entry,path){
        if(entry.dataset.world){
            if(entry.dataset.world==='guide')return 'read';
            return ({Build:'build',Play:'play',Studies:'parts',Odyssey:'play',Film:'stage'})[entry.dataset.family]||'play'
        }
        const u=path.toLowerCase();
        if(/\.mp4|\.webm|\.mov|youtu\.|youtube\.|odyssey\/(watch|trailers)|making\/index#|\/sheet\.jpg|shield-films/.test(u))return 'watch';
        if(/\.(mpd|ldr|dat|glb)(?:$|\?)|parts-browser|taxonomizer\.html|ldraw-visualizer|odyssey-kit\.html|\/creatures\/|scene-library|odyssey-forage/.test(u))return 'parts';
        if(/tutorial|\.md|\.yaml|\.js$|\.json|\.txt|\.poml|guide|quickstart|forensics|bibliography|log\.html|shield-experiments|\.pdf|docs\.html|film-readymades\/index|\/making\//.test(u)||entry.matches('.note'))return 'read';
        if(/\/play\/|^play\/|^chapters\/|onyx-thumb|nobody|isabela|santiago|hms-beagle|nabugo\.html/.test(u)||s==='playable-theory')return 'play';
        if(/film-butter|monkey-(butter|film)|\?scene=|\/perform\/|\/choreo\/|\/cascade\/|momento|movieator|sceneerator|shield-of-achilles\.html|wag-gold-scenes|mento-|brickfilm|grecian-urn|platos-cave\.html/.test(u))return 'stage';
        if(/(editor|wag-courage|minifigurator|master-builder|builder|kits\/|hand-butter)/.test(u))return 'build';
        if(['documentation','status','presentations','guardians','onyx','tutorials','homer','taxonomy','prompts'].includes(s))return 'read';
        if(s==='mento'||s==='production')return 'stage';
        return 'build';
    }
    // Content addresses keep saved slips attached when the world shelf is refreshed.
    function code(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36)}
    const byKey=new Map(),items=[];
    for(const [entry,terms] of index){
        const section=entry.closest('.project').id,row=Math.max(0,lanes.findIndex(x=>x.ids.includes(section)));
        const a=entry.querySelector('.launch')||entry;
        let name=(entry.querySelector('strong')||a).textContent.trim().replace(/\s+/g,' ');
        if(entry.matches('.editor-link')&&entry.previousElementSibling?.dataset.mpdPath)
            name+=' · '+entry.previousElementSibling.textContent.trim();
        const path=(a.getAttribute('href')||'').replace(/^https:\/\/hartswf0\.github\.io\/tractor-dce-gyo\//,'');
        const kind=activity(section,entry,path);
        const stem=entry.dataset.world?'world-'+entry.dataset.world:section+'-'+code(path||name);
        let k=stem,copy=1;
        while(byKey.has(k))k=stem+'-'+(++copy);
        if(!path&&!entry.id)entry.id='note-'+k;
        entry.dataset.use=kind;entry.dataset.row=row;entry.dataset.key=k;
        const ref={k,name,section,row,kind,entry,a,path,terms:terms+' '+clean(lanes[row].name+' '+kind)};
        byKey.set(k,ref);items.push(ref);
        index.set(entry,ref.terms);
    }
    const counts=lanes.map((_,i)=>items.filter(x=>x.row===i).length);
    const columns=Math.ceil((Math.max(...counts)+2)/10)*10;
    const totals=keys.map(k=>items.filter(x=>x.kind===k).length);
    const small=matchMedia('(max-width:840px)');
    let scopeRow=-1,scopeKind='',planning=false,pinning=false,highlight='';
    // LDraw Modulex base values. Palette swaps never change a project's activity.
    const palette=one('palette');
    const standards={
        plan:[['Buff',30005,'#D7BA8C'],['Pastel blue',30011,'#ABD9FF'],['Light yellow',30035,'#FFE371'],['Orange',30012,'#D86D2C'],['Foil light green',30085,'#7DB538'],['Pink',30016,'#F785B1']],
        m20:[['Buff',30005,'#D7BA8C'],['Teal blue',30008,'#467083'],['Ochre yellow',30006,'#FED557'],['Terracotta',30004,'#D27744'],['Olive green',30007,'#7C9051'],['Brown',30009,'#907450']]
    };
    function setColour(choice){
        const mode=['m20','ink'].includes(choice)?choice:'plan';
        palette.value=mode;document.documentElement.dataset.ink=mode;
        keys.forEach((k,i)=>{
            const [name,id,value]=standards[mode==='m20'?'m20':'plan'][i];
            const b=uses.children[i];
            document.documentElement.style.setProperty('--tone-'+k,mode==='ink'?'#f9f9f6':value);
            b.title=title(k)+(mode==='ink'?'':' · '+name+' / LDraw '+id)
        });
    }
    palette.onchange=()=>{setColour(palette.value);record()};
    (function swatchTable(){
        for(const [mode,set] of Object.entries(standards)){
            const line=el('div','swatches');
            line.append(el('strong','',mode==='m20'?'M20 · Models':'Planning · Signals'));
            set.forEach(([name,id,value],i)=>{
                const b=press('',()=>{setColour(mode);record();go('top')});
                b.title='Use '+(mode==='plan'?'Planning':'M20')+' colours on the board';
                const sw=el('span','sample');
                sw.style.setProperty('--tone',value);
                b.append(sw,el('b','',name),el('small','',id+' / '+title(keys[i])));line.append(b)
            });
            one('swatches').append(line);
        }
    })();
    const uses=one('uses');
    keys.forEach((k,i)=>{
        const b=press('',()=>{
            if(!planning){filter(-1,k);return}
            highlight=highlight===k?'':k;paintKey();
        });b.dataset.use=k;
        b.append(chip(k),title(k),el('small','',totals[i]));uses.append(b)
    });
    for(const item of items){
        const b=press('+',e=>{
            e.preventDefault();e.stopPropagation();
            if(!planning){switchView(true);setPins(true)}
            go('instrument');newItem(item);
        },'pin');
        b.title='Plan '+item.name;b.setAttribute('aria-label',b.title);
        if(item.entry.matches('a.brick')){
            const mount=el('div','catalogue-link');
            item.entry.replaceWith(mount);mount.append(item.entry,b)
        }else item.entry.append(b);
    }
    function paintKey(){
        Array.from(uses.children).forEach((b,i)=>{
            const k=keys[i],active=planning?highlight===k:scopeRow===-1&&scopeKind===k;
            b.setAttribute('aria-pressed',active);
            const n=planning?sheet.jobs.filter(j=>j.kind===k).length:totals[i];
            b.querySelector('small').textContent=n;
            b.setAttribute('aria-label',(planning?'Highlight ':'Browse ')+title(k)+', '+(planning?many(n,'job'):many(n,'entry','entries')))
        });
        if(planning)for(const b of all('[data-job]',body))b.classList.toggle('faded',!!highlight&&b.dataset.use!==highlight);
    }
    function scope(){return scopeRow>=0||!!scopeKind}
    function matches(entry){
        return (scopeRow===-1||scopeRow===Number(entry.dataset.row))&&(!scopeKind||scopeKind===entry.dataset.use)
    }
    function params(){
        return {palette:palette.value==='plan'?'':palette.value,view:planning?'plan':'',lane:lanes[scopeRow]?.id||'',use:scopeKind}
    }
    function clear(){scopeKind='';scopeRow=-1}
    function filter(row,kind){
        if(scopeRow===row&&scopeKind===kind)clear();
        else {scopeRow=row;scopeKind=kind}
        showAll();apply();record();go('catalogue');
    }
    function setPins(b){
        pinning=b;document.body.classList.toggle('pinning',b);
        one('pinToggle').setAttribute('aria-pressed',b);
        one('pinToggle').textContent=b?'Finish adding':'＋ Plan from catalogue';
    }
    function restore(p){
        setColour(p.get('palette'));
        scopeRow=lanes.findIndex(l=>l.id===p.get('lane'));
        scopeKind=keys.includes(p.get('use'))?p.get('use'):'';
        const want=p.get('view')==='plan';
        if(want!==planning){planning=want;selected=null;deskMode='day';setPins(false);pocket.replaceChildren()}
    }
    function switchView(plan){
        planning=plan;selected=null;deskMode='day';highlight='';setPins(false);setMessage('');pocket.replaceChildren();clear();query.value='';showAll();
        apply();record();if(plan)draw();
        if(location.hash)try{history.replaceState(null,'',location.search||location.pathname)}catch{}
    }
    function jumpAll(e){
        clear();query.value='';showAll();apply();record();if(e?.target?.id==='seeLm')go('legomorph')
    }
    one('stockView').onclick=()=>switchView(false);
    one('planView').onclick=()=>switchView(true);
    one('pinToggle').onclick=()=>setPins(!pinning);
    one('clearScope').onclick=()=>{jumpAll();go('catalogue')};
    one('seeLm').onclick=jumpAll;
    one('seeManual').onclick=()=>{one('manual').open=true};
    one('pinToggle').hidden=false;
    function showManual(){if(location.hash==='#manual')one('manual').open=true}
    window.addEventListener('hashchange',showManual);showManual();
    function afterFilter(){
        one('scope').textContent=[lanes[scopeRow]?.name,scopeKind?title(scopeKind):''].filter(Boolean).join(' / ');
        one('clearScope').hidden=!scope();
        if(!planning||!surface.classList.contains('plan'))draw();
    }
    function caption(top,sub=''){
        one('lineInfo').textContent=top;one('lineHint').textContent=sub;
    }
    function band(i){
        const l=lanes[i],line=el('div','band'),mar=el('div','margin'),track=el('div','track');
        const b=press('',()=>planning?pick(i,cursor):filter(i,''));
        b.append(el('span','',l.name),el('b','',planning?'+':counts[i]));
        b.title=planning?'Add to '+l.name:'All '+l.name+' entries';
        b.setAttribute('aria-pressed',!planning&&scopeRow===i&&!scopeKind);
        mar.append(b,el('span','number',pad(i+1)));
        track.dataset.lane=i;line.append(mar,track);body.append(line);return track;
    }
    const pct=n=>n*100+'%';
    function place(n,start,len,slots){
        n.style.left=pct(start/slots);n.style.width=pct(len/slots)
    }
    function hint(){
        if(planning){
            caption('Drag a bar to move it. Pull the right end to resize.','Tap a gap to book it. Slide the red cord to read a day.');
        }else{
            caption('Select a name, colour or bar to open its entries.',small.matches?'Counts by activity':'One stud column per entry · Notes and repeated links included');
        }
    }
    function inventory(ruler){
        if(small.matches){
            for(const k of keys){
                const b=press(title(k),()=>filter(-1,k),'column');b.dataset.use=k;
                ruler.append(b);
            }
        }else{
            for(let i=0;i<columns;i+=10){
                const t=el('span','tag tick',pad(i));t.style.left=pct(i/columns);ruler.append(t);
            }
        }
        const words=clean(query.value).split(' ').filter(Boolean);
        lanes.forEach((l,i)=>{
            const track=band(i);
            let at=0;
            keys.forEach((k,col)=>{
                const batch=items.filter(it=>it.row===i&&it.kind===k);
                const n=batch.length,found=batch.filter(it=>words.every(w=>it.terms.includes(w))).length;
                if(!n)return;
                const text=title(k)+' · '+n;
                const b=press('',()=>filter(i,k),'strip');
                b.title=l.name+' / '+text;b.dataset.use=k;
                b.setAttribute('aria-label',l.name+', '+title(k)+', '+many(n,'entry','entries'));
                b.setAttribute('aria-pressed',scopeRow===i&&scopeKind===k);
                if(!found||!matches(batch[0].entry))b.classList.add('faded');
                if(small.matches){
                    b.style.gridColumn=col+1;b.append(el('span','sticker',found));
                }else{
                    place(b,at,n,columns);
                    const w=pitch*n;
                    if(w>=35){
                        const plate=el('span','sticker',w>=88?title(k):'');
                        plate.append(w>=88?el('b','',found):String(found));b.append(plate)
                    }
                }
                const explain=()=>caption(l.name+'  /  '+title(k)+'  ·  '+found+(n!==found?' of '+n:''),short(batch.map(x=>x.name).join('   ·   '),76));
                b.onmouseenter=b.onfocus=explain;b.onmouseleave=b.onblur=hint;
                at+=n;track.append(b)
            })
        })
    }

    // Store dates as civil day numbers. DST must never change a bar's length.
    const dayMs=86400000;
    function today(){const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs}
    const monday=d=>d-((d+3)%7+7)%7;
    const dayFrom=s=>Date.parse(s+'T00:00:00Z')/dayMs;
    const iso=d=>new Date(d*dayMs).toISOString().slice(0,10);
    const minDay=dayFrom('1900-01-01'),maxDay=dayFrom('2199-12-31');
    const validDay=d=>Number.isInteger(d)&&d>=minDay&&d<=maxDay;
    const limit=d=>Math.max(minDay,Math.min(maxDay,d));
    const fmt=(d,opts={day:'numeric',month:'short'})=>new Date(d*dayMs).toLocaleDateString('en-GB',{...opts,timeZone:'UTC'});
    const range=(a,b)=>fmt(a)+(a===b?'':' – '+fmt(b));
    const signed=n=>n>0?'+'+n:String(n);
    const slotKey='tractor-dc.planning.v1';
    const narrow=matchMedia('(max-width:630px)');
    let horizon=28,origin,pitch,cursor=today(),selected=null,uid=0,viewBase=null;
    let historyStack=[],storeOK=true,deskMode='day',drag=null,skipClick=false,lastWidth=-1;
    function sample(){
        const base=monday(today())-7;
        const sequence=[
            [0,0,5,'world-beacon','Beacon Island'],[0,6,5,'world-slip-yard','Yard'],[0,12,7,'world-harbour','Harbour'],[0,21,5,'world-post','Post'],
            [1,2,4,'odyssey-forage.html','Forage'],[1,6,6,'odyssey/kits/index.html','Odyssey kits'],[1,14,5,'odyssey/perform/index.html','Perform'],[1,19,8,'odyssey/watch/index.html','The Odyssey'],
            [2,1,6,'WAG-HAND-BUTTER-26.HTML','Hand Butter'],[2,8,8,'film-readymades/production/Film-Butter-Readymades.html','Film Butter'],[2,18,5,'film-readymades/production/Film-Butter-Final.mp4','Playthrough'],
            [3,0,4,'shield-experiments.html','Shield log'],[3,5,6,'odyssey/cards/set.shield-diorama-agora.mpd','Agora'],[3,12,5,'shield-of-achilles.html','Shield'],[3,20,7,'shield-films.html','Nine films'],
            [4,3,6,'timber-studio.html','Timber'],[4,10,7,'bull-assembly-studio.html','Bull assembly'],[4,19,6,'grecian-urn.html','Grecian urn'],
            [5,1,5,'taxonomizer.html','Taxonomizer'],[5,9,6,'brick-grid-family.html','Brick Grid'],[5,16,4,'ldraw-visualizer.html','LDraw'],[5,21,6,'hyper-grid-builder.html','Hyper Grid'],
            [6,0,7,'studio-tutorial.html','Studio guide'],[6,12,5,'thousand-tetrad.html','Tetrad'],[6,18,6,'pattern-glossary.html','Glossary'],
            [7,3,4,'onyx-abs.html','Abstract'],[7,9,7,'onyx-thumb.html','ONYX'],[7,17,8,'onyx-bibliography.html','Bibliography']
        ];
        const jobs=[];
        for(const [row,offset,days,ref,name] of sequence){
            const it=byKey.get(ref)||items.find(x=>x.path===ref&&x.row===row)||items.find(x=>x.path===ref);
            if(!it)continue;
            jobs.push({id:++uid,row,start:base+offset,days,ref:it.k,name,kind:it.kind,memo:'',work:null})
        }
        return {version:1,demo:true,jobs}
    }
    function collides(job,jobs){
        return jobs.find(x=>x.id!==job.id&&x.row===job.row&&x.start<job.start+job.days&&job.start<x.start+x.days)
    }
    function check(j){
        if(!Number.isSafeInteger(j.id)||j.id<1||j.id>1e9||!Number.isInteger(j.row)||!lanes[j.row]||!keys.includes(j.kind)
            ||typeof j.name!=='string'||!j.name.trim()||j.name.length>125||typeof j.ref!=='string'||j.ref.length>220
            ||typeof j.memo!=='string'||j.memo.length>420||!validDay(j.start)||!Number.isInteger(j.days)||j.days<1||j.days>366
            ||!validDay(j.start+j.days-1)||!(j.work===null||Array.isArray(j.work)&&j.work.length===2&&j.work.every(validDay)&&j.work[1]>=j.work[0]))
            throw Error('Check the title, dates and duration. A booking can run for 1–366 days.');
    }
    function validate(x){
        if(!x||x.version!==1||!Array.isArray(x.jobs)||x.jobs.length>4000)throw Error('Choose a Tractor DC plan file.');
        const ids=new Set(),jobs=[];
        for(const j of x.jobs){
            check(j);
            if(ids.has(j.id)||collides(j,jobs))throw Error('This plan has duplicate or overlapping bookings.');
            ids.add(j.id);jobs.push(j)
        }
        return {version:1,demo:x.demo===true,jobs}
    }
    let sheet;
    try{
        const saved=localStorage.getItem(slotKey);
        if(saved){sheet=validate(JSON.parse(saved))}
    }catch{storeOK=false}
    if(!sheet)sheet=sample();
    function advanceUID(){uid=Math.max(uid,0,...sheet.jobs.map(j=>j.id))}
    advanceUID();
    function setMessage(s){one('attention').textContent=s}
    function persist(){
        if(storeOK)try{localStorage.setItem(slotKey,JSON.stringify(sheet))}catch{storeOK=false}
    }
    function edit(next,id=null,date=cursor){
        if(sheet.jobs.length>=4000&&next.jobs.length>sheet.jobs.length){setMessage('This sheet is full. Save a plan file and start another sheet.');return}
        historyStack.push({sheet,cursor,selected,viewBase});if(historyStack.length>60)historyStack.shift();
        sheet=next;advanceUID();persist();selected=id;cursor=date;deskMode='day';
        setMessage('');draw();
    }
    function saveJob(j){
        try{check(j)}catch(e){setMessage(e.message);return false}
        const conflict=collides(j,sheet.jobs);
        if(conflict){
            setMessage('Already booked for '+conflict.name+' · '+range(conflict.start,conflict.start+conflict.days-1)+'. Choose a free date or another row.');
            return false
        }
        edit({version:1,demo:false,jobs:[...sheet.jobs.filter(x=>x.id!==j.id),j]},j.id,j.start);
        return true
    }
    function showDay(d){
        if(!validDay(d)){setMessage('Choose a date between 1900 and 2199.');return}
        cursor=d;viewBase=null;selected=null;deskMode='day';setMessage('');draw();
    }
    const getJob=id=>sheet.jobs.find(j=>j.id===id);
    const ordered=()=>[...sheet.jobs].sort((a,b)=>a.start-b.start||a.row-b.row);
    const ends=j=>j.start+j.days-1;
    const seen=(a,b)=>b>=origin&&a<origin+horizon;
    const delta=j=>j.work?'Start '+signed(j.work[0]-j.start)+' d · Finish '+signed(j.work[1]-ends(j))+' d':'';
    const slot=(a,b)=>[Math.max(0,a-origin),Math.min(horizon,1+b-origin)-Math.max(0,a-origin)];
    function draw(){
        if(!one('wall'))return;
        one('wall').hidden=false;
        surface.classList.toggle('plan',planning);
        one('stockView').setAttribute('aria-pressed',!planning);
        one('planView').setAttribute('aria-pressed',planning);
        one('wallTitle').textContent=planning?'Work plan':'Project manifest';
        one('calendar').hidden=one('cordRail').hidden=one('desk').hidden=!planning;
        if(!planning){one('filing').hidden=true;one('sheets').setAttribute('aria-expanded','false')}
        one('undoJob').disabled=!historyStack.length;
        one('storage').textContent=storeOK?'Saved in this browser after edits.':'Session only. Save a plan file before leaving.';
        uses.setAttribute('aria-label',planning?'Highlight scheduled jobs':'Browse the catalogue by activity');
        one('totals').textContent=planning?
            (sheet.demo?'Example plan':storeOK?'Local plan':'Unsaved plan')+' · '+many(sheet.jobs.length,'job')+' · '+sheet.jobs.filter(j=>j.work).length+' logged':
            many(items.length,'entry','entries')+' · '+many(all('.project').length,'section')+' · '+many(all('.world').length,'world');
        one('units').textContent=planning?'1 division = 1 day':'1 column = 1 entry';
        const corner=el('div','margin'),ruler=el('div','ruler');
        heads.replaceChildren(corner,ruler);body.replaceChildren();
        const field=ruler.getBoundingClientRect().width;
        horizon=narrow.matches?7:field<790?14:28;
        if(viewBase==null||cursor<viewBase||cursor>=viewBase+horizon)viewBase=monday(cursor)-(horizon===28?7:0);
        origin=viewBase;
        const day=field/horizon;
        const ticks=Math.max(2,Math.round(day/12));
        pitch=planning?day/ticks:small.matches?field/(6*Math.max(2,Math.round(field/66))):field/columns;
        surface.style.setProperty('--pitch',pitch+'px');surface.style.setProperty('--day',day+'px');
        surface.style.setProperty('--repeat',planning?day*14+'px':pitch*20+'px');
        surface.style.setProperty('--row',(planning?(small.matches?46:Math.max(45,Math.min(59,day*1.1))):small.matches?42:Math.max(41,Math.min(60,pitch*4)))+'px');
        corner.append(el('span','tag corner',planning?fmt(cursor,{month:'short',year:'numeric'}):'Projects'));
        hint();
        if(planning){schedule(ruler);if(deskMode==='day')showSlip()}
        else inventory(ruler);
        paintKey();
    }
    function cord(){
        one('cord').style.left=pct((cursor+.5-origin)/horizon);
        one('datePick').value=iso(cursor);
        for(const month of all('.month',heads)){
            const i=Number(month.dataset.week);
            // The arrow and week label share a rail, never the same space.
            const active=cursor-origin-i;
            month.style.left=pct((i+(active<0||active>=7?3.5:active<3?5:2))/horizon)
        }
        all('.date',heads).forEach(x=>x.setAttribute('aria-pressed',Number(x.dataset.date)===cursor));
    }
    function schedule(ruler){
        for(let i=0;i<horizon;i++){
            const d=origin+i;
            const b=press('',()=>{if(!skipClick)scan(d)},'date');
            b.dataset.date=d;b.title=fmt(d,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
            b.setAttribute('aria-label',b.title);
            b.append(el('i','','MTWTFSS'[i%7]),String(new Date(d*dayMs).getUTCDate()));
            ruler.append(b);
            if(i%7===0){
                const first=fmt(d,{month:'short'}).toUpperCase(),last=fmt(d+6,{month:'short'}).toUpperCase();
                const t=el('span','tag month',first+' '+Number(iso(d).slice(-2))+'–'+(first===last?'':last+' ')+Number(iso(d+6).slice(-2)));
                t.style.left=pct((i+3.5)/horizon);t.dataset.week=i;ruler.append(t)
            }
        }
        lanes.forEach((l,i)=>{
            const track=band(i);
            track.onclick=e=>{
                if(e.target!==track||skipClick)return;
                pick(i,dayAt(e.clientX))
            };
            for(const j of sheet.jobs){
                if(j.row!==i)continue;
                if(j.work&&seen(...j.work)){
                    for(const [a,b,over] of [[j.work[0],Math.min(j.start-1,j.work[1]),true],[Math.max(j.start,j.work[0]),Math.min(ends(j),j.work[1]),false],[Math.max(ends(j)+1,j.work[0]),j.work[1],true]]){
                        if(b<a||!seen(a,b))continue;
                        const mark=el('span','logged'+(over?' over':''));place(mark,...slot(a,b),horizon);
                        mark.title=j.name+' · Worked '+range(...j.work);track.append(mark)
                    }
                }
                if(!seen(j.start,ends(j)))continue;
                const [at,span]=slot(j.start,ends(j)),px=span*track.clientWidth/horizon;
                const b=press('',e=>{if(skipClick||e.defaultPrevented)return;selectJob(j)},'strip');
                b.dataset.job=j.id;b.dataset.use=j.kind;
                b.title=j.name+' · '+range(j.start,ends(j))+' · '+title(j.kind)+(j.work?' · Worked '+range(...j.work):'');
                b.setAttribute('aria-label',l.name+' · '+b.title);b.setAttribute('aria-pressed',selected===j.id);
                const sticker=el('span','sticker label',px>56?j.name:j.name.substring(0,1));
                if(px>22)b.append(sticker);if(px<56)b.classList.add('one-day');
                if(px>33&&ends(j)<origin+horizon)b.append(el('i','grip'));
                b.onkeydown=e=>keysMove(e,j);
                b.onmouseenter=()=>caption(b.title,j.work?delta(j):many(j.days,'day'));
                b.onmouseleave=hint;place(b,at,span,horizon);track.append(b)
            }
        });
        cord()
    }
    function scan(day){
        cursor=limit(day);selected=null;deskMode='day';setMessage('');
        all('[data-job]',body).forEach(x=>x.setAttribute('aria-pressed','false'));
        cord();showSlip()
    }
    function selectJob(j){
        selected=j.id;deskMode='day';setMessage('');
        all('[data-job]',body).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.job)===j.id));
        showSlip();go('pocket','nearest')
    }
    function dayAt(x){
        const r=one('cordRail').getBoundingClientRect();
        return origin+Math.max(0,Math.min(horizon-1,Math.floor((x-r.left)/r.width*horizon)))
    }
    function keysMove(e,j){
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
        const job={...j};
        if(e.shiftKey&&dx)job.days=Math.max(1,job.days+dx);
        else if(dx)job.start+=dx;
        else job.row=Math.min(lanes.length-1,Math.max(0,j.row+(e.key==='ArrowUp'?-1:1)));
        if(saveJob(job))body.querySelector('[data-job="'+j.id+'"]')?.focus({preventScroll:true})
    }
    surface.addEventListener('pointerdown',e=>{
        if(!planning||!e.isPrimary||e.button!==0)return;
        const b=e.target.closest('[data-job],.date,#cord b');if(!b)return;
        const job=getJob(Number(b.dataset.job));skipClick=false;
        drag={job,b,grip:e.target.matches('.grip'),x:e.clientX,y:e.clientY,d:dayAt(e.clientX),id:e.pointerId};
        b.setPointerCapture(e.pointerId);
        if(!job)scan(drag.d)
    });
    surface.addEventListener('pointermove',e=>{
        const a=drag;if(!a||a.id!==e.pointerId)return;
        const d=dayAt(e.clientX);
        if(!a.job){if(cursor!==d){a.moved=true;skipClick=true;scan(d)}return}
        if(!a.moved&&Math.hypot(a.x-e.clientX,a.y-e.clientY)<4)return;
        a.moved=true;skipClick=true;
        a.ghost?.remove();
        const r=body.getBoundingClientRect();
        const row=Math.max(0,Math.min(lanes.length-1,Math.floor((e.clientY-r.top)/r.height*lanes.length)));
        a.candidate=a.grip?{...a.job,days:Math.max(1,d-a.job.start+1)}:{...a.job,row,start:a.job.start+d-a.d};
        const j=a.candidate;
        const bar=el('div','drop');a.ghost=bar;bar.dataset.use=j.kind;
        a.block=collides(j,sheet.jobs);bar.classList.toggle('block',!!a.block);
        place(bar,...slot(j.start,ends(j)),horizon);body.children[j.row].lastElementChild.append(bar);
        caption(j.name+' · '+range(j.start,ends(j)),a.block?'Occupied by '+a.block.name:lanes[j.row].name+' · '+many(j.days,'day'))
    });
    function drop(e){
        const a=drag;if(!a||a.id!==e.pointerId)return;
        drag=null;a.ghost?.remove();hint();
        if(a.candidate&&e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#surface'))saveJob(a.candidate);
        setTimeout(()=>{skipClick=false},0)
    }
    for(const ev of ['pointercancel','pointerup','lostpointercapture'])surface.addEventListener(ev,drop);

    function field(type,value,aria){
        const t=el('input');t.type=type;t.value=value;t.setAttribute('aria-label',aria);
        if(type==='date'){t.min=iso(minDay);t.max=iso(maxDay)}
        return t
    }
    function menu(values,selected,aria){
        const t=el('select');t.setAttribute('aria-label',aria);values.forEach(([v,name])=>t.add(new Option(name,v)));t.value=String(selected);return t
    }
    function dismiss(){scan(cursor)}
    function openRef(item){
        if(!item)return null;
        const a=el('a','mx-btn',item.path?'Open →':'Read ↓');
        if(item.path){a.href=item.a.href;a.target='_blank';a.rel='noopener'}
        else{
            a.href='#'+item.entry.id;
            a.onclick=()=>{jumpAll();go(item.entry.id)}
        }
        return a;
    }
    function showSlip(){
        pocket.replaceChildren();
        const j=getJob(selected);
        if(j){form(j,true);return}
        const planned=x=>x.start<=cursor&&ends(x)>=cursor;
        const worked=x=>x.work&&x.work[0]<=cursor&&x.work[1]>=cursor;
        const onDay=sheet.jobs.filter(x=>planned(x)||worked(x)).sort((a,b)=>a.row-b.row);
        const tools=el('div','job-list');
        for(const job of onDay){
            const btn=press('',()=>selectJob(job),'mini');
            btn.title=job.name+' · '+lanes[job.row].name;
            btn.append(chip(job.kind),short(job.name,28));
            if(worked(job))btn.append(el('small','',planned(job)?'Worked':'Extra day'));
            tools.append(btn)
        }
        const q=put(el('div','queue'),el('h3','',fmt(cursor,{weekday:'short',day:'numeric',month:'short'})),
            el('span','',many(onDay.length,'job')),tools,press('All jobs',ledger));
        if(!onDay.length){
            const next=ordered().find(x=>x.start>cursor);
            tools.append(next?press('Next · '+fmt(next.start),()=>showDay(next.start)):'Tap a gap to add a booking.')
        }
        pocket.append(q)
    }
    function ledger(){
        deskMode='ledger';setMessage('');pocket.replaceChildren();
        const list=el('div','ledger');
        for(const j of ordered()){
            const b=press('',()=>{cursor=j.start;deskMode='day';selected=j.id;draw();go('instrument')},'ledger-row');
            b.append(chip(j.kind),el('strong','',j.name),el('span','',lanes[j.row].name),
                el('span','',iso(j.start)+' — '+iso(ends(j))),el('small','',j.work?'Worked '+iso(j.work[0])+' — '+iso(j.work[1])+' · '+delta(j):'No work logged'));
            list.append(b)
        }
        const node=put(el('div','pick'),put(el('div','clue'),el('h3','',many(sheet.jobs.length,'booking')+' · All dates'),press('Close',dismiss)),list);
        pocket.append(node);go('pocket','nearest')
    }
    function free(row,start,days=1){
        let d=start;
        for(const j of ordered())if(j.row===row&&j.start<=d+days-1&&ends(j)>=d)d=ends(j)+1;
        return d
    }
    function newItem(item,row=item?.row??0,start=cursor,name=''){
        const dest=free(row,start);
        if(!validDay(dest)){setMessage('Choose an earlier free day.');return}
        deskMode='new';selected=null;setMessage('');
        const draft={id:++uid,row,start:dest,days:1,kind:item?.kind||'build',name:short(item?.name||name,120),ref:item?.k||'',memo:'',work:null};
        pocket.replaceChildren();form(draft,false);
        if(dest!==start)setMessage('First free day on '+lanes[row].name+' is '+fmt(dest)+'. You can change the row and date below.');
        go('pocket','nearest')
    }
    function pick(row,start){
        row=row??0;start=limit(start);
        scan(start);deskMode='pick';pocket.replaceChildren();const item=el('div','pick');
        const search=field('search','','Find an entry or write a new job');
        search.placeholder='Search the catalogue or name a new job';
        const custom=press('Write a job',()=>newItem(null,row,start,search.value.trim()));
        const info=el('p'),results=el('div','job-list');results.id='options';
        function display(){
            const words=clean(search.value).split(' ').filter(Boolean);
            const list=items.filter(it=>words.every(w=>it.terms.includes(w))).sort((a,b)=>(b.row===row)-(a.row===row));
            results.replaceChildren();
            info.textContent=list.length?many(list.length,'match','matches')+' · '+lanes[row].name+' first':'No match. Write a job or change the search.';
            for(const it of list){
                const b=press('',()=>newItem(it,row,start));
                b.title=it.name+' · '+it.path;
                b.append(chip(it.kind),put(el('span','choice'),el('span','',it.name),el('small','',lanes[it.row].name+' / '+title(it.kind))));
                results.append(b)
            }
            results.scrollTop=0
        }
        search.oninput=display;
        search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(results.firstChild)results.firstChild.click();else custom.click()}};
        item.append(put(el('div','clue'),el('h3','',lanes[row].name+' · '+fmt(start)),press('Cancel',dismiss)),
            put(el('div','actionbar'),search,custom),info,results);
        pocket.append(item);display();go('pocket','nearest');search.focus({preventScroll:true})
    }
    function form(j,saved){
        const ref=byKey.get(j.ref),item=el('form','slip'),topic=el('div','topic');
        const image=ref?.entry.querySelector('img');
        if(image)topic.append(image.cloneNode());
        topic.append(chip(j.kind),el('h3','',saved?j.name:'New booking'));
        const controls=el('div','t-controls');
        if(ref)controls.append(openRef(ref));
        if(saved)controls.append(press('Copy',()=>{
            const date=free(j.row,ends(j)+1,j.days);
            if(!validDay(date+j.days-1)){setMessage('There is no free date in this range.');return}
            saveJob({...j,id:++uid,start:date,work:null})
        }),press('Remove',()=>edit({...sheet,demo:false,jobs:sheet.jobs.filter(x=>x.id!==j.id)}),'remove'));
        controls.append(press(saved?'Close':'Cancel',dismiss));
        item.append(put(el('div','twist'),topic,controls));
        if(ref)item.append(el('p','',short((ref.name.toLowerCase()!==j.name.toLowerCase()?ref.name+' · ':'')+(ref.a.title||ref.section),165)));
        else if(j.ref)item.append(el('p','','This entry is missing from the current catalogue. The dates and notes are still available.'));
        const name=field('text',j.name,'Job title');name.maxLength=120;name.required=true;name.placeholder='Describe the job';
        const start=field('date',iso(j.start),'Planned start');start.required=true;
        const days=field('number',j.days,'Days');days.min=1;days.max=366;days.required=true;
        const lane=menu(lanes.map((x,i)=>[i,x.name]),j.row,'Project row'),kind=menu(keys.map(k=>[k,title(k)]),j.kind,'Activity');
        const memo=field('text',j.memo,'Work note');memo.maxLength=420;memo.placeholder='What needs doing?';
        const doLog=field('checkbox','','Log actual work');doLog.checked=!!j.work;
        const begin=field('date',iso(j.work?.[0]??j.start),'Actual start'),finish=field('date',iso(j.work?.[1]??ends(j)),'Actual finish');
        const actual=put(el('div','fieldline'),label('Worked from',begin),label('to',finish));
        const meta=el('span');meta.id='bookingMeta';
        function refresh(){
            const d=dayFrom(start.value),e=d+days.valueAsNumber-1;
            actual.hidden=!doLog.checked;
            if(!validDay(d)||!validDay(e)){meta.textContent='Check the planned dates.';return}
            if(!doLog.checked){begin.value=iso(d);finish.value=iso(e)}
            begin.required=finish.required=doLog.checked;begin.disabled=finish.disabled=!doLog.checked;
            const a=dayFrom(begin.value),b=dayFrom(finish.value);
            meta.textContent='Plan ends '+fmt(e)+(doLog.checked&&validDay(a)&&validDay(b)?' · '+delta({start:d,days:days.valueAsNumber,work:[a,b]}):'');
        }
        const fields=put(el('div','fieldline'),label('Title',name),label('Row',lane),label('Action',kind),label('Start',start),label('Days',days));
        const log=put(el('div','fieldline'),put(el('label'),doLog,'Log actual work'),actual,meta);
        const save=el('button','primary',saved?'Save changes':'Place on board');save.type='submit';
        const bottom=put(el('div','fieldline'),put(el('label','note-input'),'Note',memo),save);
        item.append(fields,log,bottom);item.oninput=refresh;
        item.onsubmit=e=>{
            e.preventDefault();
            if(doLog.checked&&finish.value<begin.value){setMessage('The actual finish must be on or after the start.');return}
            const ok=saveJob({...j,start:dayFrom(start.value),days:days.valueAsNumber,name:name.value.trim(),row:Number(lane.value),kind:kind.value,
                memo:memo.value.trim(),work:doLog.checked?[dayFrom(begin.value),dayFrom(finish.value)]:null});
            if(ok){setMessage('');caption('Saved · '+name.value.trim(),meta.textContent);go('instrument','nearest')}
        };
        pocket.append(item);refresh();if(!saved&&!name.value)name.focus({preventScroll:true});
        
    }
    one('prior').onclick=()=>showDay(limit(cursor-7));
    one('after').onclick=()=>showDay(limit(cursor+7));
    one('now').onclick=()=>showDay(today());
    one('datePick').onchange=e=>showDay(dayFrom(e.target.value));
    one('addJob').onclick=()=>pick(Math.max(0,lanes.findIndex((_,i)=>free(i,cursor)===cursor)),cursor);
    one('undoJob').onclick=()=>{
        const prev=historyStack.pop();if(!prev)return;
        sheet=prev.sheet;cursor=prev.cursor;viewBase=prev.viewBase;selected=prev.selected;deskMode='day';persist();setMessage('');draw()
    };
    one('sheets').onclick=()=>{
        one('filing').hidden=!one('filing').hidden;one('sheets').setAttribute('aria-expanded',!one('filing').hidden)
    };
    one('savePlan').onclick=()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}));
        const link=el('a');link.href=url;link.download='Tractor-DC-'+iso(cursor)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
    };
    function replace(next,date){
        if(sheet.jobs.length&&!sheet.demo&&!confirm('Replace the current sheet? Undo brings it back until you close the page.'))return;
        edit(next,null,date)
    }
    one('blankPlan').onclick=()=>replace({version:1,jobs:[],demo:false},today());
    one('demoPlan').onclick=()=>replace(sample(),today());
    one('readPlan').onclick=()=>one('planFile').click();
    one('planFile').onchange=async e=>{
        const f=e.target.files[0];if(!f)return;
        try{
            if(f.size>8000000)throw Error('That file is too large.');
            const data=validate(JSON.parse(await f.text()));
            replace(data,data.jobs.length?Math.min(...data.jobs.map(j=>j.start)):today());
        }catch(err){setMessage('Could not load this plan. '+(err instanceof SyntaxError?'Choose a JSON plan file.':err.message))}
        e.target.value=''
    };
    document.addEventListener('keydown',e=>{
        if(!planning||!e.target.closest('#wall'))return;
        if(e.key==='Escape'){dismiss();one('planView').focus({preventScroll:true})}
    });

    // A copy has to carry the full key even on a monochrome printer.
    function printSheet(){
        if(!planning)return;
        const out=one('copySheet'),start=origin,allJobs=ordered();
        out.replaceChildren(el('h1','','Tractor DC  /  '+(sheet.demo?'Example plan':'Work plan')),
            el('p','',iso(start)+' — '+iso(start+horizon-1)+'     /     Date marker '+iso(cursor)));
        const matrix=el('table','copygrid'),list=el('table','copylist');
        const heading=put(el('tr'),el('th','','Project'));
        for(let i=0;i<horizon;i++)heading.append(el('th','',pad(new Date((start+i)*dayMs).getUTCDate())));
        matrix.append(heading);
        lanes.forEach((l,row)=>{
            const tr=put(el('tr'),el('th','',l.name));
            for(let d=start;d<start+horizon;d++){
                const idx=allJobs.findIndex(j=>j.row===row&&d>=j.start&&d<=ends(j));
                const td=el('td',d===cursor?'today':'',idx<0?'':pad(idx+1));
                if(allJobs.some(j=>j.row===row&&j.work&&d>=j.work[0]&&d<=j.work[1]))td.classList.add('worked');
                tr.append(td)
            }
            matrix.append(tr)
        });
        const th=el('tr');for(const t of ['No.','Project / Activity','Booking & source','Planned','Worked','Note'])th.append(el('th','',t));
        list.append(put(el('thead'),th));const tb=el('tbody');
        allJobs.forEach((j,i)=>{
            const r=byKey.get(j.ref),desc=put(el('td'),el('strong','',j.name));
            if(r?.path){const link=el('a','',r.a.href);link.href=r.a.href;desc.append(link)}
            else if(r)desc.append(el('small','',r.name));
            tb.append(put(el('tr'),el('td','',pad(i+1)),el('td','',lanes[j.row].name+' / '+title(j.kind)),desc,
                el('td','',iso(j.start)+' — '+iso(ends(j))),el('td','',j.work?iso(j.work[0])+' — '+iso(j.work[1])+' · '+delta(j):'—'),el('td','',j.memo)))
        });
        list.append(tb);
        out.append(matrix,el('p','','Numbers refer to the bookings below. Heavy underlines show days worked. Double rules mark the selected date.'),el('h2','','All bookings'),list);
        document.body.classList.add('printing')
    }
    one('printPlan').onclick=()=>{printSheet();window.print()};
    addEventListener('beforeprint',printSheet);
    addEventListener('afterprint',()=>document.body.classList.remove('printing'));
    one('wall').hidden=false;
    function resize(){
        const width=surface.clientWidth;
        if(lastWidth===width)return;lastWidth=width;
        if(!drag)draw()
    }
    if('ResizeObserver'in window)new ResizeObserver(resize).observe(surface);
    else addEventListener('resize',resize);
    return {matches,scope,clear,restore,params,afterFilter}
}
