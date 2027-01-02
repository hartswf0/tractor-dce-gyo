/* Tractor DC. The original, linkable HTML catalogue is the only index to maintain. */
(() => {
    'use strict';
    const one=id=>document.getElementById(id);
    const all=(s,p=document)=>Array.from(p.querySelectorAll(s));
    const app=one('app'),wall=one('wall'),line=one('line'),message=one('message'),query=one('manifestSearch');
    const projects=all('.project',one('source')),index=new Map();
    const clean=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const compact=s=>s.replace(/\s+/g,' ').trim();
    for(const p of projects){
        let name=p.querySelector('h2').textContent;
        for(const entry of all('.brick,.world',p)){
            const row=entry.closest('.brick-row'),label=row?.closest('.stack')?.previousElementSibling||row?.previousElementSibling;
            const a=entry.querySelector('.launch')||entry;
            index.set(entry,clean([name,label?.matches('.row-label')?label.textContent:'',entry.textContent,a.title,a.getAttribute('href'),
                entry.dataset.world,entry.dataset.keyPath,entry.dataset.terms,entry.dataset.family,entry.dataset.mpdPath,p.id].join(' ')));
        }
    }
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
    // A primary activity is a reading aid. A booking can assign a different action.
    function activity(s,entry,path){
        if(keys.includes(entry.dataset.activity))return entry.dataset.activity;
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
        const stem=entry.dataset.world?'world-'+entry.dataset.world:section+'-'+code(entry.dataset.keyPath||path||name);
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

    const standards={
        plan:[['Buff',30005,'#D7BA8C'],['Pastel blue',30011,'#ABD9FF'],['Light yellow',30035,'#FFE371'],['Orange',30012,'#D86D2C'],['Foil light green',30085,'#7DB538'],['Pink',30016,'#F785B1']],
        m20:[['Buff',30005,'#D7BA8C'],['Teal blue',30008,'#467083'],['Ochre yellow',30006,'#FED557'],['Terracotta',30004,'#D27744'],['Olive green',30007,'#7C9051'],['Brown',30009,'#907450']]
    };

    // The earlier launch names remain searchable.
    const aliases=[[["Harbour","world-harbour"],["Beacon Island","world-beacon"],["Beacon Post","world-post"]],
        [["Kits","odyssey/kits/index.html"],["Watch in order","odyssey/watch/index.html"],["Nobody’s Hands","play/odyssey-game.html"]],
        [["Film Butter","film-readymades/production/Film-Butter-Readymades.html"],["Hand Butter","butter-versions.html"],["Nabugo","nabugo.html"]],
        [["Shield studio","shield-of-achilles.html"],["Nine films","shield-films.html"],["Mento","mento-369.html"]],
        [["Gold","wag-viewer-prime-integration-20251112-055341 copy/wag-gold-editor.html"],["Courage","wag-viewer-prime-integration-20251112-055341 copy/wag-courage.html"],["Timber","timber-studio.html"]],
        [["Taxonomizer","taxonomizer.html"],["LDraw viewer","ldraw-visualizer.html"]],
        [["Patterns","pattern-glossary.html"],["Quickstart","studio-tutorial.html"]],
        [["ONYX reader","onyx-thumb.html"],["Bibliography","onyx-bibliography.html"]]];
    aliases.forEach((list,i)=>list.forEach(([name,path])=>{
        const it=items.find(v=>v.row===i&&(v.path===path||v.k===path));
        if(it){it.alias=name;it.terms+=' '+clean(name)}
    }));
    const find=(k)=>byKey.get(k);
    const blocks=['home','browse'],palNames={plan:'Planning',m20:'M20',ink:'Black & white'};
    const icons={
        plan:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h2m-8 3h3',
        book:'M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5c-3-1-8-1-10 1v14',
        dots:'M5 12h.2m6.7 0h.2m6.7 0h.2',down:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',arrow:'M5 12h14m-6-6 6 6-6 6',
        pin:'M8 3h8l-1 7 4 4v1H5v-1l4-4z M12 15v6',
        more:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M6 18 18 6',
        back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
        counts:'M3 5h12v2H3zm0 6h18v2H3zm0 6h8v2H3z',
        add:'M12 5v14M5 12h14',play:'M7 4l12 8-12 8z',undo:'M9 5 4 10l5 5M5 10h9a6 6 0 0 1 0 12',
        copy:'M9 8h11v13H9zM5 16H4V3h11v1',folder:'M2 6h8l2 2h10v12H2z'
    };
    const icon=n=>{
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');
        path.setAttribute('d',icons[n]);svg.append(path);return svg
    };
    function button(text,fn,glyph,cls=''){
        const b=press('',fn,cls);
        if(glyph)b.append(icon(glyph));
        if(text)b.append(el('span','',text));return b
    }
    function tool(text,fn,glyph,cls=''){
        const b=button('',fn,glyph,'tool '+cls);b.title=text;b.setAttribute('aria-label',text);return b
    }
    function aLink(txt,url,cls=''){
        const out=txt.endsWith(' ↗︎');
        const a=el('a',cls,out?txt.slice(0,-3):txt);a.href=url;
        if(out)a.classList.add('out-link');
        return a
    }
    function menu(name,options,value,change){
        const sel=el('select');sel.setAttribute('aria-label',name);
        for(const [v,n] of options)sel.add(new Option(n,v));
        sel.value=value;sel.onchange=()=>change?.(sel.value);return sel
    }
    const home=()=>({page:'home',q:'',row:-1,kind:'',section:'',family:''});
    let ui=home(),palette='plan',pins={},lastY=0,at=0,activeRow=0,scrollTimer;
    const small=matchMedia('(max-width:700px)');
    function read(key){try{return localStorage.getItem('tractor-dc.'+key)}catch{return null}}
    function keep(key,val){try{localStorage.setItem('tractor-dc.'+key,val);return true}catch{return false}}
    try{const p=JSON.parse(read('pins.v2'));if(p&&typeof p==='object'&&!Array.isArray(p))pins=p}catch{}
    function applyColour(mode,persist=false){
        palette=Object.hasOwn(palNames,mode)?mode:'plan';
        document.documentElement.dataset.ink=palette;
        keys.forEach((k,i)=>document.documentElement.style.setProperty('--'+k,palette==='ink'?'#fffdf5':standards[palette][i][2]));
        if(persist){const ok=keep('ink.v2',palette);sync();say(palNames[mode]+' colours'+(ok?'':' · This tab only.'))}
    }
    function urlState(){
        const p=new URLSearchParams(location.search),hash=location.hash.slice(1),u=home();
        if(archive&&storyStage(p.get('encounter')))u.encounter=p.get('encounter');
        const study=trial(p.get('study'));
        if(study&&labs&&!u.encounter){
            u.study=study.id;u.pose=p.get('pose')==='b'?'b':'a';
            if(u.pose==='b')studyResults.add(study.id);else studyResults.delete(study.id)
        }
        if(archive&&p.get('view')==='history')return {...u,...traceState(p)};
        u.row=lanes.findIndex(l=>l.id===p.get('lane'));u.q=p.get('q')||'';
        u.kind=keys.includes(p.get('use'))?p.get('use'):'';
        const family=p.get('worlds');
        if(['old','new'].includes(p.get('order')))u.order=p.get('order');
        u.family=family&&family!=='All'&&(family==='picks'||items.some(it=>it.entry.dataset.family===family))?family:'';
        if(u.family)u.row=0;
        const s=projects.find(t=>t.id===hash||t.id===p.get('section'));
        if(s){
            if(!u.q&&!u.kind&&(!u.family||s.id==='legomorph'&&families.includes(u.family))){
                u.expanded=s.id;u.jump=s.id;u.group=u.family;u.family='';u.row=-1
            }
            else{u.section=s.id;u.row=lanes.findIndex(l=>l.ids.includes(s.id))}
        }
        if(u.row!==-1||u.kind||u.q||hash==='catalogue'||u.family)u.page='browse';
        else if(p.get('view')==='plan')u.page='plan';
        else if(p.get('view')==='counts')u.page='measure';
        if(hash==='manual')u.page='manual';
        if(hash==='guide'&&one('guide-copy')&&archive)u.page='field';
        if(hash==='top')return home();
        return u
    }
    const inPlan=()=>['plan','edit','pick','sheets','ledger'].includes(ui.page);
    function route(){
        const u=new URL(location.href),p=u.searchParams;
        for(const key of ['q','lane','worlds','view','use','section','palette','month','system','file','scope','sort','encounter','study','pose'])p.delete(key);
        if(ui.page==='home'&&!ui.expanded&&ui.encounter)p.set('encounter',ui.encounter);
        if(ui.page==='home'&&!ui.expanded&&!ui.encounter&&ui.study){
            p.set('study',ui.study);if(studyResults.has(ui.study))p.set('pose','b')
        }
        u.hash='';
        if(ui.page==='history'){
            p.set('view','history');
            for(const k of ['scope','file','month','system','sort','q'])if(ui[k])p.set(k,ui[k])
        }
        if(inPlan())p.set('view','plan');
        if(ui.page==='measure')p.set('view','counts');
        if(ui.page==='manual')u.hash='manual';
        if(ui.page==='field')u.hash='guide';
        if(['browse','detail','preview'].includes(ui.page)){
            if(ui.q)p.set('q',ui.q);
            if(ui.row>=0)p.set('lane',lanes[ui.row].id);
            if(ui.kind)p.set('use',ui.kind);
            if(ui.family)p.set('worlds',ui.family);
            if(ui.section)p.set('section',ui.section);
            if(!ui.q&&!ui.kind&&!ui.section&&ui.row<0)u.hash='catalogue';
        }
        if(ui.expanded&&ui.page==='home'){
            p.set('section',ui.expanded);
            if(ui.group)p.set('worlds',ui.group)
        }
        p.delete('order');if(ui.order&&ui.order!=='shelf')p.set('order',ui.order);
        if(palette!=='plan')p.set('palette',palette);
        return u
    }
    function sync(push=false){
        const method=push?'pushState':'replaceState',state={tractor:ui,at,cursor,viewBase};
        try{history[method](state,'',route())}
        catch{try{history[method](state,'')}catch{}}
    }
    const region=()=>wall.querySelector('.scrollarea');
    function remember(){
        ui.y=region()?.scrollTop||0;
        if(wall.querySelector('.register')){
            ui.navY=wall.querySelector('.register').scrollTop;
            bookmark(region())
        }
        const focus=document.activeElement?.closest('[data-focus]');
        ui.focus=focus?.dataset.focus||'';sync()
    }
    function enter(next,preserveFocus=false){
        remember();at++;ui={...home(),...next,y:0,focus:''};sync(true);render(preserveFocus)
    }
    function back(){
        if(at>0&&history.state?.tractor){history.back();return}
        ui=home();at=0;sync();render()
    }
    let returning=false,keepSearch=false;
    function reset(){
        if(ui.page==='edit'&&!canLeave())return;
        if(!at){ui=home();sync();render();return}
        if(history.state?.tractor){returning=true;history.go(-at)}else {at=0;ui=home();render()}
    }
    const savePosition=()=>{
        const s=region();if(!s||s.scrollTop===lastY)return;
        lastY=s.scrollTop;ui.y=lastY;clearTimeout(scrollTimer);
        scrollTimer=setTimeout(()=>{if(s===region()) {bookmark(s);sync()}},120)
    };
    function restore(){
        const h=history.state;
        if(returning){returning=false;ui=home();at=0;sync();render();return}
        ui=h?.tractor||urlState();at=h?.at||0;
        if(h?.tractor&&ui.study&&trial(ui.study)){
            if(ui.pose==='b')studyResults.add(ui.study);else studyResults.delete(ui.study)
        }
        if(validDay(h?.cursor)){cursor=h.cursor;viewBase=h.viewBase}
        if(ui.page==='edit'&&!draft)ui.page='plan';
        render();if(keepSearch){keepSearch=false;query.focus({preventScroll:true})}
    }
    function say(s){one('speak').textContent=s}
    function feedback(s,action,fn,warning=false){
        message.replaceChildren(el('span','',s));message.classList.toggle('warning',warning);
        if(action)message.append(press(action,fn,'text-act'));
        message.append(tool('Dismiss',()=>message.replaceChildren(),'close'));
    }
    function mast(t,buttons=[],search=false){
        one('finder').hidden=!search;
        const heading=one('title');heading.hidden=search;heading.textContent=t;
        one('actions').replaceChildren(...buttons);
        one('brand').disabled=false;
        one('brand').onclick=()=>{if(ui.page==='home'){ui=home();sync();render(true)}else reset()};
        if(search){
            if(query.value!==ui.q)query.value=ui.q;
            query.placeholder=ui.page==='pick'?'Find a project or name a job':ui.page==='browse'&&ui.row>=0?'Search '+lanes[ui.row].name:'Find a world, film or tool';
            one('clearSearch').hidden=!ui.q;one('slash').hidden=!!ui.q;
        }
        document.title='Tractor DC · '+(t||'Project index')
    }
    const closeBtn=(label='Back')=>button(label,back,'back','return');
    function render(stay=false){
        clearTimeout(scrollTimer);closeTools(false);stopFilm();message.replaceChildren();wall.replaceChildren();line.replaceChildren();app.dataset.page=ui.page;
        query.setAttribute('aria-label','Search the project index');
        if(ui.page==='history'&&!archive)ui=home();
        if(ui.page==='history')traceView();
        else if(blocks.includes(ui.page)){
            manifest()
        }else if(ui.page==='measure'){
            mast('Counts',[closeBtn()]);board()
        }else if(['preview','detail'].includes(ui.page))detail();
        else if(ui.page==='manual')guide();
        else if(ui.page==='field')fieldGuide();
        else planView();
        const s=region();
        if(s){
            s.scrollTop=lastY=ui.y||0;
            if(blocks.includes(ui.page))mountRegister(s);
            s.onscroll=()=>{if(!s.isConnected||s!==region())return;savePosition();if(blocks.includes(ui.page)&&s.closest(".catalog"))readPosition(s)}
        }
        if(!stay){
            const target=ui.focus&&all('[data-focus]',app).find(b=>b.dataset.focus===ui.focus);
            const fallback=wall.querySelector('[data-start]')||(!one('title').hidden?one('title'):wall);
            (target||fallback).focus({preventScroll:true});
        }
    }
    function nameplate(i,n,action,active=false){
        const l=lanes[i];
        const b=button('',action,null,'label');
        b.dataset.focus='row-'+i;b.append(el('span','',l.name),el('b','',n));
        b.title=l.name+' · '+n;b.setAttribute('aria-label','Browse '+l.name+', '+n+' entries');
        if(active)b.setAttribute('aria-pressed','true');
        return b
    }
    const legends=()=>{
        const set=el('div','key');set.setAttribute('role','group');set.setAttribute('aria-label','By activity');
        keys.forEach((k,i)=>{
            const b=press('',()=>browse({kind:k}));
            b.append(chip(k),el('span','',title(k)));b.dataset.focus='use-'+k;
            b.append(el('b','',totals[i]));
            b.title=title(k)+' · '+totals[i];set.append(b);
        });
        return set
    };
    function board(){
        const rack=el('div','frame rack counts');
        rack.style.setProperty('--total',columns);wall.append(rack);
        const head=el('div','rail');
        head.append(el('span','',!small.matches?items.length+' entries':'Collections'));
        const header=el('div','rule');
        if(small.matches){for(const k of keys)header.append(el('span','',title(k)))}
        else for(let i=0;i<columns;i+=10){const n=el('span','tick',i);n.style.left=i*100/columns+'%';header.append(n)}
        head.append(header);rack.append(head);
        lanes.forEach((l,i)=>{
            const band=el('div','band'),t=el('div','track');
            band.append(nameplate(i,counts[i],()=>browse({row:i})),t);
            let at=0;
            keys.forEach((k,col)=>{
                const n=items.filter(it=>it.row===i&&it.kind===k).length;
                if(!n)return;
                const b=press('',()=>browse({row:i,kind:k}),'run block');
                b.dataset.use=k;b.dataset.focus='count-'+i+k;b.style.gridColumn=col+1;b.style.setProperty('--start',at*100/columns+'%');b.style.setProperty('--size',n*100/columns+'%');
                b.title=l.name+' · '+title(k)+' · '+n;b.setAttribute('aria-label',b.title);
                if(n>=11)b.append(el('span','more-text',title(k)));
                b.append(el('strong','',n));
                t.append(b);at+=n
            })
            rack.append(band)
        });
        const totalsKey=legends();totalsKey.classList.add('totals');
        line.append(small.matches?el('span','unit','Entries by activity'):totalsKey,button('Index',reset,'back','text-act'));
        say('Entries by activity')
    }

    // Keep archive keys and duplicate contexts stable, with compact names on the board.
    const names={'film-butter':'Film Butter',legomorph:'LegoMorph',odyssey:'Odyssey','odyssey-ldraw':'Odyssey in LDraw',production:'Production','hand-butter':'Hand Butter',nabugo:'Nabugo',shield:'Shield of Achilles',swiss:'Swiss, Frank & Grace',tutorials:'Tutorials',plato:'Plato’s Cave',homer:'Homer',editors:'Gold, Grace & Courage','wag-master':'WAG Master',timber:'Timber',bull:'Bull assembly',trubador:'Trubador','brick-grid':'Brick Grid',models:'Models',experimental:'Experiments','hyper-grid':'Hyper Grid',presentations:'Presentations','playable-theory':'Playable theory',guardians:'Guardian debates','wag-variants':'WAG variants',documentation:'Documentation',taxonomy:'Taxonomy',prompts:'Prompts',tools:'Tools',status:'Status',mento:'Mento',onyx:'ONYX archive'};
    const humanize=v=>v===v.toUpperCase()?v.toLowerCase().replace(/(^|\s|\/)\w/g,t=>t.toUpperCase()).replace(/\b(onyx|mpd|dce|gyo|wag|glb|ui|wav|html|js|pdf|mp4|json|yaml|gpt)\b/gi,w=>w.toUpperCase()).replace(/ldraw/ig,'LDraw'):v;
    for(const it of items){
        const sub=it.entry.querySelector('small');
        it.label=humanize(compact(it.name.replace(/^[◆▶📚🧬📖🛡️💚✅•\s]+/u,'').replace(/([a-z0-9A-Z)])\(/g,'$1 (').replace(/✅/g,'')));
        it.series=sub?.textContent||names[it.section]||lanes[it.row].name;
        if(it.entry.matches('.world'))it.label=it.name;
        else if(!it.path&&!it.entry.querySelector('strong')){
            const copy=it.entry.cloneNode(true);
            for(const br of all('br',copy))br.replaceWith(' ');
            it.label=humanize(compact(copy.textContent))
        }
        if(it.entry.classList.contains('editor-link'))it.label=it.label.replace(/^G ·/,'Gold ·');
        it.terms+=' '+clean(it.label+' '+it.series);
        it.titleKey=clean(it.label);it.aliasKey=clean(it.alias);
    }
    function matches(it){
        if(ui.row>=0&&it.row!==ui.row||ui.section&&it.section!==ui.section||ui.kind&&it.kind!==ui.kind)return false;
        return !ui.family||(ui.family==='picks'?it.entry.hasAttribute('data-pick'):it.entry.dataset.family===ui.family)
    }
    function browse(filter){enter({page:'browse',...filter})}
    function update(opts,focus=''){
        Object.assign(ui,opts,{y:0,active:0,focus,mark:null});render(true);sync();
        if(focus)wall.querySelector('[data-focus="'+focus+'"]')?.focus({preventScroll:true})
    }
    function actionFor(it,cls=''){
        const a=it.path?aLink('',it.a.href,cls):press('',()=>inspect(it),cls);
        if(it.path)a.addEventListener('click',()=>remember());
        return a
    }
    function inspect(it){
        enter({...ui,page:'detail',key:it.k})
    }
    // The section inventory and the planner share the original catalogue and its stable keys.
    // Only shelf order and front-row captions are editorial. No second URL list to maintain.
    const sequence=['legomorph','odyssey','film-butter',...projects.map(p=>p.id).filter(id=>!['legomorph','odyssey','film-butter'].includes(id))];
    const front={
        swiss:[13,15,14,18],editors:[1,0,2,3],
        legomorph:['harbour','beacon','post','slip-yard'],
        odyssey:[0,1,3,6],
        'film-butter':[0,1,2],
        'odyssey-ldraw':[0,1,2,3],
        shield:[0,1,2,35],onyx:[9,10,11,12],mento:[0,13,19,20],
        'hyper-grid':[3,4,0,1]
    };
    const worldHome=one('source').querySelector('.visit').href;
    const printNames={...names,odyssey:'The Odyssey',production:'Monkey Business',mento:'Mento cameras',swiss:'Swiss, Frank & Grace'};
    const edition={
        'cerebro/mental/':['Cerebro Mental','Open all editions of Cerebro, Mano Guía and Hand Butter.'],
        'cerebro/?take=keeper':['The Keeper','Light the tower. Become the keeper and wave a boat home.','cerebro/mental/keeper.png'],
        'cerebro/':['Cerebro','Build on the 40 × 40 plate. Try the numbered fist ring.'],
        'mano-guia-master/':['Mano Guía','Control the claws and move your head to see inside the cottage.'],
        'head-butter/':['Brain Butter','Reach for a brick, pinch to catch it and leave a stack loose on any edge.','head-butter/preview.webp','head-butter/preview.mp4'],
        'legomorph-butter/':['LegoMorph Butter Headtrack','Lean to see behind the lighthouse. Pinch or drag a brick to move it.','legomorph-butter/preview.webp','legomorph-butter/preview.mp4'],
        'odyssey/watch/index.html':['Watch in order','Books 1 to 24','films/odyssey/OD-B01-S03-performed.jpg','films/odyssey/OD-B01-S03-performed.mp4'],
        'odyssey/kits/index.html':['The Odyssey kits','Browse sets and models','odyssey/kits/wooden-horse/hero.jpg'],
        'play/odyssey-game.html':['Nobody’s Hands','Play with gestures','play/odyssey-game/shots/02-raft-hand-built.png'],
        'play/odyssey-mobile.html':['Nobody’s Hands','Play on a phone','play/odyssey-game/shots/01-opening-hand-guide.png'],
        'films/odyssey/OD-B12-S03-acted.mp4':['The Sirens','Watch the acted scene'],
        'odyssey/creatures/index.html':['The creatures','Inspect the animal rigs','odyssey/creatures/media/argos.jpg'],
        'film-readymades/production/Film-Butter-Readymades.html':['Shopper & Detective','Stage a scene','film-readymades/production/exterior.png'],
        'film-readymades/production/Film-Butter-Final.mp4':['The playthrough','Watch the finished film','film-readymades/production/interior.png'],
        'film-readymades/index.html':['Behind the scenes','Read the experiment','film-readymades/performance/poster.jpg'],
        'odyssey-forage.html':['The forage','Trace the source material','odyssey/kits/landscape/hero.jpg'],
        'odyssey-kit.html':['The LDraw kit','Explore the parts','odyssey/kits/the-opening/hero.jpg'],
        'film-readymades/production/Film-Butter-Odyssey.html':['Odyssey Film Butter','Stage the action','odyssey/kits/sirens/hero.jpg'],
        'odyssey/keyframes/OD-B09-S09/sheet.jpg':['The Blinding','Inspect the keyframes'],
        'odyssey-production/films/NIGHT-SHIFT.mp4':['Night Shift','Watch Monkey Business','odyssey-production/evidence/monkey-workstation.jpg'],
        'shield-experiments.html':['Building the shield','Follow the experiments','achilles/kits/achilles-forge/hero.jpg'],
        'odyssey/kits/shield-of-achilles/index.html':['Shield of Achilles','Explore the kit','odyssey/kits/shield-of-achilles/hero.jpg'],
        'achilles/kits/index.html':['The rotunda','Inspect the builds','achilles/kits/achilles-rotunda/hero.jpg'],
        'shield-films.html':['Nine films','Watch the series','achilles/kits/achilles-shield/hero.jpg']
    };
    const verbs={
        harbour:'Fly a floatplane',beacon:'Light the lighthouse',post:'Type a letter',typewriter:'Use the original typewriter',
        'slip-yard':'Assemble a digger','up-back':'Drive the tractor',breakwater:'Crash through a wall',landing:'Dress a visitor',
        'isle-scaean-gate':'Inspect the wooden horse','film-butter':'Stage a shot',desk:'Spread the parts',routes:'Follow a courier',
        'port-islands':'Travel between islands','table-build':'Build on the table'
    };
    const named={post:'mint green typewriter keyboard writer letter mail jo alba stationery',beacon:'lighthouse red white keeper cabin cottage',harbour:'airport airplane plane tractor helicopter runway', 'slip-yard':'yellow digger excavator parts yard crane bucket'};
    const formatType=it=>{
        if(!it.path)return 'Note';
        const fmt=it.path.split(/[?#]/)[0].match(/\.(mp4|mpd|ldr|md|pdf|png|jpeg|jpg|json|js|txt|py|yaml|yml|glb|poml)$/i)?.[1];
        return fmt?fmt.toUpperCase():title(it.kind)
    };
    function normalTitle(it){
        if(it.entry.querySelector('strong')||it.entry.classList.contains('editor-link'))return it.label.replace(/\.$/,'').replace(/:$/,'');
        const n=it.entry.cloneNode(true);
        for(const br of all('br',n))br.replaceWith(' ');
        const t=humanize(compact(n.textContent.replace(/[◆▶📚🧬📖🛡️💚✅•]/gu,'')));
        if(!it.path&&t.length>58)return short(t.split(/[.?!]\s|\s—\s/)[0],58);
        return t
    }
    // Contact sheets of existing chapter art, project screens, film posters and keyframes.
    // Coordinates are derived from filename order. Links always use the original source.
    const prints=new Map();
    function plate(name,columns,files){
        files.forEach((f,i)=>prints.set(f,{sheet:'manifest-'+name+'.webp',x:i%columns,y:Math.floor(i/columns),columns,rows:Math.ceil(files.length/columns)}))
    }
    plate('tools',6,[
        "butter-versions.html",
        "nabugo-gallery.html",
        "studio-tutorial.html",
        "LEGOS-tutorial-prime.html",
        "LEGOS-GPT.html",
        "platos-cave.html",
        "PLATOS-CAVE-tutorial.html",
        "20q-tutorial.html",
        "homer-quickstart.html",
        "homer-step1-swiss-frank-courage.html",
        "timber-docs.html",
        "TIMBER-tutorial-prime.html",
        "bull-assembly-studio.html",
        "wag-viewer-prime-integration-20251112-055341 copy/assembly-line.html",
        "line-grid-viewer.html",
        "brick-grid-family.html",
        "brick-grid-fam-00.html",
        "brick-grid-fam-01.html",
        "brick-branch.html",
        "hyper-grid-builder.html",
        "words-become-worlds.html",
        "wag-pres.html",
        "wag-prot.html",
        "wag-work.html",
        "thousand-tetrad.html",
        "holo-project.html",
        "mac-01.html",
        "onyx-core-index.html",
        "onyx-bibliography.html",
        "research-index.html",
        "pattern-glossary.html",
        "project-genome-dce-gyo.html",
        "trubador-suite.html",
        "minifigurator.html",
        "ldraw-color-geometry-guide.html"
    ]);
    plate('onyx',6,[
        "onyx-thumb.html?chapter=M-12",
        "onyx-thumb.html?chapter=M-13",
        "onyx-thumb.html?chapter=M-14",
        "onyx-thumb.html?chapter=M-15",
        "onyx-thumb.html?chapter=M-16",
        "onyx-thumb.html?chapter=M-17",
        "onyx-thumb.html?chapter=M-19",
        "onyx-thumb.html?chapter=M-20",
        "onyx-thumb.html?chapter=M-21",
        "onyx-thumb.html?chapter=M-22",
        "onyx-thumb.html?chapter=M-23",
        "onyx-thumb.html?chapter=M-24",
        "onyx-thumb.html?chapter=M-26",
        "onyx-thumb.html?chapter=M-27",
        "onyx-thumb.html?chapter=M-28",
        "onyx-thumb.html?chapter=M-29",
        "onyx-thumb.html?chapter=M-30",
        "onyx-thumb.html?chapter=M-31",
        "onyx-thumb.html?chapter=M-32",
        "onyx-thumb.html?chapter=M-33",
        "onyx-thumb.html?chapter=M-34",
        "onyx-thumb.html?chapter=M-35",
        "onyx-thumb.html?chapter=M-36",
        "onyx-thumb.html?chapter=M-37",
        "onyx-thumb.html?chapter=M-39",
        "onyx-thumb.html?chapter=M-40",
        "onyx-thumb.html?chapter=M-42",
        "onyx-thumb.html?chapter=M-43",
        "onyx-thumb.html?chapter=M-44",
        "onyx-thumb.html?chapter=M-46",
        "onyx-thumb.html?chapter=M-47",
        "onyx-thumb.html?chapter=M-48",
        "onyx-thumb.html?chapter=M-49"
    ]);
    plate('films',8,[
        "films/odyssey/OD-B01-S03-performed.jpg",
        "films/odyssey/OD-B22-S01-acted.jpg",
        "films/odyssey/OD-B12-S03-acted.jpg",
        "films/odyssey/making-of.jpg",
        "films/odyssey/OD-B09-S09-performed-shot.jpg",
        "films/odyssey/OD-B05-S05-performed.jpg",
        "films/odyssey/OD-B10-S02-performed.jpg",
        "films/odyssey/OD-B21-S07-performed.jpg",
        "films/odyssey/OD-B23-S04-performed.jpg",
        "films/odyssey/OD-B19-S04-performed.jpg",
        "films/odyssey/OD-B17-S03-performed.jpg",
        "films/odyssey/OD-B16-S03-performed.jpg",
        "films/odyssey/OD-B12-S06-performed.jpg",
        "films/odyssey/OD-B04-S05-performed.jpg",
        "films/odyssey/OD-B10-S01-performed.jpg",
        "films/odyssey/OD-B11-S01-performed.jpg",
        "films/odyssey/OD-B14-S01-performed.jpg",
        "films/odyssey/OD-B04-S04-performed.jpg",
        "films/odyssey/OD-B06-S03-performed.jpg",
        "films/odyssey/OD-B09-S03-performed.jpg",
        "films/odyssey/OD-B05-S04-performed.jpg",
        "films/odyssey/OD-B10-S05-performed.jpg",
        "films/odyssey/OD-B01-S01-performed.jpg",
        "films/odyssey/OD-B13-S01-performed.jpg",
        "films/odyssey/OD-B02-S02-performed.jpg",
        "films/odyssey/OD-B01-S02-performed.jpg",
        "films/odyssey/OD-B08-S05-performed.jpg",
        "films/odyssey/OD-B24-S03-performed.jpg",
        "films/odyssey/OD-B24-S05-performed.jpg",
        "films/odyssey/OD-B22-S06-performed.jpg",
        "films/odyssey/OD-B22-S02-performed.jpg",
        "films/odyssey/OD-B13-S03-performed.jpg",
        "films/odyssey/OD-B19-S03-performed.jpg",
        "films/odyssey/OD-B18-S02-performed.jpg",
        "films/odyssey/OD-B09-S06-performed.jpg",
        "films/odyssey/OD-B11-S04-performed.jpg",
        "films/odyssey/OD-B21-S03-performed.jpg",
        "films/odyssey/OD-B17-S05-performed.jpg",
        "films/odyssey/OD-B11-S07-performed.jpg",
        "films/odyssey/OD-B12-S07-performed.jpg",
        "films/odyssey/OD-B09-S11-performed.jpg",
        "films/odyssey/OD-B10-S04-performed.jpg",
        "films/odyssey/OD-B12-S04-performed.jpg",
        "films/odyssey/OD-B09-S08-performed.jpg",
        "films/odyssey/OD-B09-S10-performed.jpg",
        "films/odyssey/OD-B22-S01-performed.jpg",
        "films/odyssey/OD-B12-S03-performed.jpg",
        "films/trailers/teaser.jpg",
        "films/trailers/a-long-way-home.jpg",
        "films/trailers/b-nobody.jpg",
        "films/trailers/c-gods-watching.jpg",
        "films/motion/motion-storm.jpg",
        "films/motion/motion-row.jpg",
        "films/motion/motion-combat.jpg",
        "films/motion/motion-circe.jpg",
        "films/motion/motion-scar.jpg"
    ]);
    plate('frames',6,[
        "odyssey/keyframes/OD-B09-S09/sheet.jpg",
        "odyssey/keyframes/OD-B12-S03/sheet.jpg",
        "odyssey/keyframes/OD-B10-S04/sheet.jpg",
        "odyssey/keyframes/OD-B12-S04/sheet.jpg",
        "odyssey/keyframes/OD-B09-S11/sheet.jpg",
        "odyssey/keyframes/OD-B17-S03/sheet.jpg",
        "odyssey/keyframes/OD-B21-S07/sheet.jpg",
        "odyssey/keyframes/OD-B05-S04/sheet.jpg",
        "odyssey/keyframes/OD-B09-S03/sheet.jpg",
        "odyssey/keyframes/OD-B12-S06/sheet.jpg",
        "odyssey/keyframes/OD-B05-S05/sheet.jpg",
        "odyssey/keyframes/OD-B06-S03/sheet.jpg",
        "odyssey/keyframes/OD-B11-S01/sheet.jpg",
        "odyssey/keyframes/OD-B19-S04/sheet.jpg",
        "odyssey/keyframes/OD-B22-S01/sheet.jpg",
        "odyssey/keyframes/OD-B23-S04/sheet.jpg",
        "odyssey/keyframes/OD-B10-S02/sheet.jpg",
        "odyssey/keyframes/OD-B10-S01/sheet.jpg",
        "odyssey/keyframes/OD-B12-S07/sheet.jpg",
        "odyssey/keyframes/OD-B13-S01/sheet.jpg",
        "odyssey/keyframes/OD-B10-S05/sheet.jpg",
        "odyssey/keyframes/OD-B02-S02/sheet.jpg",
        "odyssey/keyframes/OD-B24-S03/sheet.jpg",
        "odyssey/keyframes/OD-B24-S05/sheet.jpg",
        "odyssey/keyframes/OD-B04-S04/sheet.jpg",
        "odyssey/keyframes/OD-B04-S05/sheet.jpg",
        "odyssey/keyframes/OD-B14-S01/sheet.jpg",
        "odyssey/keyframes/OD-B16-S03/sheet.jpg"
    ]);
    plate('origins',5,[
        "halfworld.html",
        "odyssey/forensics/origins.html",
        "odyssey/perform/camera.html",
        "worldtext.html",
        "word-to-momento.html",
        "cinerium.html",
        "word-to-world-time-machine.html",
        "from-homer-to-homer.html",
        "movieator-production-v3.html",
        "WAG-HAND-BUTTER.HTML",
        "play/hand-butter-scenes.html",
        "ldraw-affordance/bench/index.html",
        "ldraw-affordance/beaver/index.html",
        "ldraw-affordance/bench/world.html",
        "assembly-arena.html",
        "slipcase/index.html",
        "odyssey-production/monkey-iron.html",
        "wag-viewer-prime-integration-20251112-055341 copy/wag-courage.html",
        "wag-viewer-prime-integration-20251112-055341 copy/wag-gold-editor.html",
        "taxonomizer.html",
        "word-to-world.html",
        "word-to-iron.html",
        "odyssey/perform/index.html",
        "nabugo.html",
        "swiss-frank-grace-studio.html",
        "homer.html",
        "mento-369.html",
        "onyx-thumb.html",
        "odyssey/cascade/index.html",
        "play/odyssey-game.html",
        "odyssey-forage.html",
        "film-readymades/production/Film-Butter-Odyssey.html",
        "odyssey/kits/index.html",
        "odyssey/making/index.html",
        "odyssey/watch/index.html",
        "shield-films.html"
]);
    Object.assign(edition,{
        "halfworld.html": [
                "Halfworld",
                "Play 152 drawn scenes"
        ],
        "odyssey/forensics/origins.html": [
                "Origins and assembly",
                "Trace the film to its sources"
        ],
        "odyssey/perform/camera.html": [
                "The Cinematographer",
                "Compare the camera cuts"
        ],
        "worldtext.html": [
                "Worldtext",
                "Watch the words build the shield"
        ],
        "word-to-momento.html": [
                "Word to Momento",
                "Direct a shot in the world"
        ],
        "cinerium.html": [
                "Cinerium",
                "Direct a speaking character"
        ],
        "word-to-world-time-machine.html": [
                "World time machine",
                "Compare earlier versions"
        ],
        "from-homer-to-homer.html": [
                "From Homer to Homer",
                "Explore the theatre cast"
        ],
        "movieator-production-v3.html": [
                "Movieator Magnet",
                "Pose the cast"
        ],
        "WAG-HAND-BUTTER.HTML": [
                "Hand Butter 07",
                "Place bricks by hand"
        ],
        "play/hand-butter-scenes.html": [
                "Hand Butter scenes",
                "Build on a scene"
        ],
        "ldraw-affordance/bench/index.html": [
                "LDraw connections",
                "Test how two parts meet"
        ],
        "ldraw-affordance/beaver/index.html": [
                "Build Like a Beaver",
                "Watch the builder test each fit"
        ],
        "ldraw-affordance/bench/world.html": [
                "World Chunk Bench",
                "Test assemblies in context"
        ],
        "assembly-arena.html": [
                "Assembly Arena",
                "Inspect a model step by step"
        ],
        "slipcase/index.html": [
                "Slipcase",
                "Trace the assembly research"
        ],
        "odyssey-production/monkey-iron.html": [
                "Monkey Iron",
                "Direct the river sequence"
        ]
});
    // A date is a file's first appearance in this repository. The questions are our reading.
    // Each example is a separately reversible experiment, never a replay of an author's actions.
    const labs=window.TRACTOR_STUDIES;
    // Demonstration edits stay in this tab. The MPD, Gold link and brief all read this list.
    const kit=labs?.kit;
    const firstBuild={lines:[kit?.initial],index:0,undo:[],change:''};
    function firstBrief(){
        const {lines,index,change}=firstBuild;
        const c=kit.parseLine(lines[index]).c;
        return [
            'Tractor DC / One brick / Example editing brief',
            'On line '+(index+7)+' change colour '+c+' to '+(c===1?'4 (red)':'1 (blue)')+'. Keep the part, its position and rotation. Leave every other line alone.',
            'Return the old and new line numbers and text, then the whole MPD as plain text. Count placements and state what should change in the picture. I will check it in Gold before keeping it.',
            change?'Previous edit: '+change:'',
            kit.linesToModel(lines)
        ].filter(Boolean).join('\n\n')
    }
    function primerUI({launch,ref,save,brief,cleanState,receipt,request}){
        const build=firstBuild;
        const holder=el('div','first-view'),display=el('div','first-stage'),tools=el('div','first-tools');
        const fields=el('div','first-code'),line=el('input'),lineLabel=el('span'),select=el('select');
        const code=el('div','first-raw'),syntax=el('div','first-syntax');
        syntax.setAttribute('aria-hidden','true');
        const feedback=el('div','first-report'),report=el('span'),restore=press('Restore',()=>{refresh();line.focus()},'restore');
        report.setAttribute('role','status');feedback.append(report,restore);
        select.setAttribute('aria-label','Select the brick to edit by line number');
        select.onchange=()=>selectLine(+select.value);
        lineLabel.onclick=()=>line.focus();line.type='text';line.autocomplete='off';line.spellcheck=false;line.autocapitalize='off';
        line.setAttribute('aria-label','Edit the LDraw placement. Press Enter to apply or Escape to restore.');
        line.setAttribute('enterkeyhint','done');
        const hint=el('span','study-pose','Drag to orbit');
        const paint=press('Make blue',()=>edit('paint'),'study-do');
        const shift=press('Move',()=>edit('shift')),rotate=press('Turn',()=>edit('rotate')),stack=press('Stack',()=>edit('stack'));
        const undo=press('Undo',()=>{
            const previous=build.undo.pop();if(!previous)return;
            Object.assign(build,previous);cleanState();refresh('Undid '+previous.did)
        });
        shift.title='Move the selected brick one stud to the right';
        rotate.title='Rotate the selected brick a quarter turn';
        stack.title='Copy a brick to the top of this model';
        tools.append(paint,shift,rotate,stack,undo);
        code.append(line,syntax);fields.append(lineLabel,select,code);
        display.append(hint);
        holder.append(display,fields,feedback);
        let view=null,grip=null;
        display.tabIndex=0;display.setAttribute('role','group');
        function target(){
            launch.href=editors.gold+'?study=brick#build='+encodeURIComponent(build.lines.join('~'));
        }
        function pending(message){
            const bad=!!message;
            line.setAttribute('aria-invalid',String(bad));
            restore.hidden=!bad;
            if(bad){
                for(const item of [save,brief,select,...tools.children])item.disabled=true;
                launch.removeAttribute('href');launch.setAttribute('aria-disabled','true');
                report.textContent=message+' Your model is unchanged.'
            }else{
                for(const item of [save,brief,select,...tools.children])item.disabled=false;
                undo.hidden=!build.undo.length;
                stack.disabled=build.lines.length>=6||build.lines.some(s=>kit.parseLine(s).y< -144);
                if(stack.disabled)stack.title='This example fits up to six layers. Continue in Gold.';
                else stack.title='Copy the selected brick to the top of this model';
                launch.removeAttribute('aria-disabled');target()
            }
        }
        function selectLine(i){
            if(i<0||i>=build.lines.length||!restore.hidden)return;
            build.index=i;cleanState();refresh('Editing line '+(i+7))
        }
        function refresh(message){
            const {lines,index,change}=build;
            const records=lines.map(kit.parseLine),p=records[index],other=p.c===1?4:1;
            lineLabel.textContent='Line '+(index+7);lineLabel.title='Edit line '+(index+7)+' of the model';lineLabel.hidden=lines.length>1;
            select.hidden=lines.length===1;select.replaceChildren();
            for(let i=0;i<lines.length;i++)select.append(new Option('Line '+(7+i),String(i)));
            select.value=String(index);
            line.value=lines[index];line.scrollLeft=0;
            const groups=['1',String(p.c),[p.x,p.y,p.z].join(' '),kit.angles[p.turn],p.name+'.dat'];
            syntax.replaceChildren(...groups.map((v,i)=>el('span','',v+(i<4?' ':''))));
            code.classList.remove('draft');
            code.style.setProperty('--fit',((lines.length>1?128:135)/lines[index].length)+'cqw');
            line.setAttribute('aria-label','Edit LDraw line '+(index+7)+'. Press Enter to apply or Escape to restore.');
            line.title='Edit line '+(index+7)+' · Press Enter to apply';
            request.replaceChildren(el('b','','Line '+(index+7)+' '),'Edit the line or use the buttons. 1 means “place”. ',el('strong','tone',p.c+' = '+kit.tones[p.c].toLowerCase()),'. ',el('strong','xyz',groups[2]),' gives the position. Nine numbers set the rotation. ',el('strong','part-name',groups[4]),' names the shape.');
            receipt.replaceChildren(el('b','','Example prompt '),'“On line '+(index+7)+', change '+kit.tones[p.c].toLowerCase()+' to '+kit.tones[other].toLowerCase()+'. Leave every other part alone.”');
            ref.href=fileURL('ldraw/parts/'+p.name+'.dat');
            ref.title='LDraw source for '+p.name+'.dat';
            save.textContent='Save model (.mpd)';
            paint.textContent='Make '+kit.tones[other].toLowerCase();
            paint.dataset.colour=other;
            shift.textContent=p.x>=60?'Move ←':'Move →';
            shift.title=p.x>=60?'Move back one stud':'Move one stud to the right';
            pending('');
            const description=kit.tones[p.c]+' '+kit.partSizes[p.name].slice().reverse().join(' × ')+' brick';
            const summary=description+' · '+p.c+' = '+kit.tones[p.c].toLowerCase()+' · '+p.name+'.dat';
            report.textContent=(message||change)?(message||change)+' · '+description:summary;
            display.setAttribute('aria-label',description+'. '+lines.length+' on the plate. Drag or use the arrow keys to orbit. Home resets the view.');
            save.title='Save the plate and '+lines.length+' brick'+(lines.length===1?'':'s')+' as one editable LDraw model';
            if(!view){
                try{
                    view=window.tractorView();display.prepend(view.canvas);
                    display.onpointerdown=e=>{
                        if(e.button)return;
                        grip={x:e.clientX,y:e.clientY,moved:false};display.setPointerCapture(e.pointerId)
                    };
                    display.onpointermove=e=>{
                        if(!grip)return;
                        const dx=e.clientX-grip.x,dy=e.clientY-grip.y;
                        if(!grip.moved&&Math.abs(dx)+Math.abs(dy)<4)return;
                        grip.moved=true;grip.x=e.clientX;grip.y=e.clientY;
                        view.orbit(-dx*.012,dy*.007)
                    };
                    display.onpointerup=e=>{
                        if(grip&&!grip.moved){
                            const rect=display.getBoundingClientRect();
                            selectLine(view.hit(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height))
                        }
                        grip=null
                    };
                    display.onpointercancel=()=>{grip=null};
                    display.onkeydown=e=>{
                        const move={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
                        if(move)view.orbit(...move);else if(e.key==='Home')view.reset();else return;
                        e.preventDefault();e.stopPropagation()
                    }
                }catch{hint.textContent='3D unavailable · Edit the line or open it in Gold'}
            }
            if(view)view.update(records,index);
        }
        function apply(next,index,did){
            build.undo.push({lines:build.lines,index:build.index,change:build.change,did});
            if(build.undo.length>100)build.undo.shift();
            Object.assign(build,{lines:next,index,change:did});
            cleanState();refresh()
        }
        function commit(){
            const {index,lines}=build;
            const p=kit.parseLine(line.value);
            if(p.error){pending(p.error);return}
            if(p.line===lines[index]){refresh();return}
            const next=lines.slice();next[index]=p.line;
            const prev=lines[index].split(' '),keys=['Type','Colour','X','Y','Z'];
            const diff=p.line.split(' ').flatMap((v,i)=>v===prev[i]?[]:[(keys[i]|| (i===14?'Part':'Rotation'))+' '+prev[i]+' → '+v]);
            apply(next,index,diff.length===1?diff[0]:'Changed '+diff.length+' fields on line '+(7+index))
        }
        line.onchange=commit;
        line.onblur=()=>{if(line.value!==build.lines[build.index])commit()};
        line.oninput=()=>{
            code.classList.add('draft');
            if(!restore.hidden)pending('');
            report.textContent='Press Enter to apply or Escape to restore.'
        };
        line.onkeydown=e=>{
            e.stopPropagation();
            if(e.key==='Enter'){e.preventDefault();commit()}
            if(e.key==='Escape'){e.preventDefault();refresh('Restored line '+(7+build.index));line.blur()}
        };
        function edit(op){
            const next=build.lines.slice();let index=build.index;
            const p=kit.parseLine(next[index]);let did;
            if(op==='paint'){
                const old=p.c;p.c=p.c===1?4:1;did='Colour '+old+' → '+p.c
            }else if(op==='shift'){
                const old=p.x;p.x+=p.x>=60?-20:20;did='X '+old+' → '+p.x+' · 1 stud'
            }else if(op==='rotate'){
                p.turn=(p.turn+1)%4;did='Turned 90° · Now '+(p.turn*90)+'°'
            }else{
                if(stack.disabled)return;
                const top=next.map(kit.parseLine).reduce((a,b)=>a.y<b.y?a:b);
                p.x=top.x;p.y=top.y-24;p.z=top.z;
                index=next.length;did='Added line '+(index+7)+' · Y = '+p.y
            }
            next[index]=[1,p.c,p.x,p.y,p.z,kit.angles[p.turn],p.name+'.dat'].join(' ');
            apply(next,index,did)
        }
        function show(enabled){
            holder.hidden=tools.hidden=!enabled;
            if(enabled){
                refresh();launch.textContent='Open in Gold ↗︎';
                ref.textContent='Part file ↗︎'
            }else{
                save.disabled=brief.disabled=false;launch.removeAttribute('aria-disabled')
            }
        }
        return {holder,tools,show,line}
    }

    const viewerDir='wag-viewer-prime-integration-20251112-055341 copy/';
    const editors={gold:viewerDir+'wag-gold-editor.html',grace:viewerDir+'wag-grace-editor.html',courage:viewerDir+'wag-courage.html'};
    const experiments=[
        {
            "id": "brick",
            "name": "LDraw · a model in plain text",
            "label": "Brick",
            "verb": "Start",
            "headline": "One line places one brick.",
            "why": "Build a digital LEGO model by writing a list of parts. LDraw is the format. Gold is the editor. The browser finds the shapes in a library and Three.js draws them in 3D.",
            "path": "ldraw/parts/3001.dat",
            "i": 0,
            "frame": 32,
            "terms": "LDraw three.js brick build hello text model first",
            "caption": "Edit one LDraw instruction"
        },
        {
            "id": "hello",
            "label": "Hello",
            "name": "Hello World",
            "sha": "d0f08c8",
            "path": "hello-world.mpd",
            "why": "One line can place a whole assembly. In this tutorial, line 285 loads a torso that already includes arms and hands. Lines 287 and 288 add arms again. The same mistake appears on three people.",
            "act": "Remove six arms",
            "a": "138 placements · The six extra arms, lifted out",
            "b": "132 placements · Arms and hands still attached",
            "task": "Check what 973c01.dat contains before editing. Remove only the six extra 3818/3819 references on the three people. Keep the torsos, hands, tiles, comments and all other placements. Confirm 132 top-level part references and list the removed source lines.",
            "terms": "hello world first assembly four arms tutorial robot prompt template AI builder",
            "caption": "Three figures, six extra arms",
            "i": 1,
            "frame": 0,
            "headline": "Remove the duplicate arms.",
            "request": "Keep the hands. Remove only the six duplicate arms.",
            "record": "The repair leaves 132 placements. The hands stay attached.",
            "verb": "Repair"
        },
        {
            "id": "gold",
            "label": "Gold",
            "name": "Gold",
            "sha": "d0f08c8",
            "path": "wag-viewer-prime-integration-20251112-055341 copy/wag-gold-editor.html",
            "why": "Gold puts the LDraw text beside its 3D model. Edit the colour on line 8, then rebuild the picture. The sleeves inherit the jacket colour. The hands keep their own yellow.",
            "act": "Change line 8",
            "a": "8  /  973c01.dat  ·  Colour 4, red",
            "b": "8  /  973c01.dat  ·  Colour 14, yellow",
            "task": "Make only the red jacket yellow by changing the colour field on the 973c01 placement at X = −80 to 14. Check that positions, head, hands and every other placement stay fixed.",
            "terms": "golden editor line precision paint change code",
            "caption": "Change one line, follow the sleeves",
            "i": 2,
            "frame": 2,
            "headline": "Edit a part by changing its line.",
            "request": "Change just the red jacket to yellow.",
            "record": "An edited model file (.mpd). Line 8 changes from 4 to 14.",
            "verb": "Edit"
        },
        {
            "id": "grace",
            "label": "Grace",
            "name": "Grace",
            "sha": "08833d6",
            "path": "wag-viewer-prime-integration-20251112-055341 copy/wag-grace-editor.html",
            "why": "Grace is an editor for incomplete scenes. Its design calls for a marker where a part cannot load. This example uses a pink brick as that marker. Replace its part name and the neighbours stay put.",
            "act": "Restore the torso",
            "a": "Missing torso · The pink block marks its position",
            "b": "973c01.dat restored · Two neighbours unchanged",
            "task": "Locate the pink stand-in for the missing torso. Restore green 973c01.dat at 0 -60 0 with the same orientation. Report any other unresolved references instead of silently deleting them.",
            "terms": "grace editor missing part pink batch errors tolerance",
            "caption": "Keep building around a missing part",
            "i": 3,
            "frame": 4,
            "headline": "Keep building around a missing part.",
            "request": "Restore the torso at the marker. Keep its position.",
            "record": "One part reference changes. The rest of the file survives.",
            "verb": "Recover"
        },
        {
            "id": "cast",
            "label": "Cast",
            "name": "Minifigurator",
            "sha": "6bf6280",
            "path": "minifigurator-02.html",
            "why": "Minifigurator lets you choose a head, torso, legs and accessories by slot. It writes the placements for a figure. That group of parts can travel together as a subassembly.",
            "act": "Fit the helmets",
            "a": "Two figures · Red and blue uniforms",
            "b": "White helmet on red · Yellow helmet on blue",
            "task": "Assign a white 2446 helmet to red and a yellow one to blue. Preserve faces, spacing and uniforms. Distinguish the visual cue from the role you infer. Return both figures as one cast.",
            "terms": "characterator character generator person minifig cast minifigurator 02 characterator ators ater aters people subassembly",
            "caption": "Cast a character by body part",
            "i": 4,
            "frame": 6,
            "headline": "Build a person from parts.",
            "request": "Give the red worker a white helmet and the blue worker a yellow one.",
            "record": "Two equipped figures ready to add to a scene.",
            "verb": "Dress"
        },
        {
            "id": "frank",
            "label": "Frank",
            "name": "Swiss, Frank & Grace",
            "sha": "afb25f4",
            "path": "swiss-frank-grace-studio.html",
            "why": "Swiss lets you pick models from a collection. Frank joins their lists of parts. Grace previews the result. Add appends the newcomers. Replace would remove the actor already on the floor.",
            "act": "Add the cast",
            "a": "One figure on the receiving plate",
            "b": "Three figures · The original stays in the centre",
            "task": "Merge the two helmeted actors into the existing scene, red on the left and blue on the right. Keep the centre actor and a single base. Check positions for overlaps. Explain which edits belong to selection, merging and validation.",
            "terms": "swiss frank grace protocol bag bus merge studio broadcast handoff",
            "caption": "Choose, combine, inspect",
            "i": 5,
            "frame": 8,
            "headline": "Combine two builds on one floor.",
            "request": "Add both workers. Leave the green figure in place.",
            "record": "One scene containing all three people.",
            "verb": "Join"
        },
        {
            "id": "vehicle",
            "label": "Wheels",
            "name": "Vehiculator",
            "sha": "afb25f4",
            "path": "vehiculator.html",
            "why": "Vehiculator offers different parts for cars, boats and planes. Choose a chassis, then fit parts into slots. The wheel positions belong to the vehicle, so the whole cart can move together.",
            "act": "Fit four wheels",
            "a": "Chassis · The steering wheel is already in place",
            "b": "Four tyres and four rims · Two sides, two axles",
            "task": "Give the chassis four 6015 tyres and four matching 6014 rims at X = ±50, centred on Y = −13. Mirror left and right. Check symmetry and clearance. Report any missing axle connections before calling it drivable.",
            "terms": "vehiculator vehicle generator car plane train boat wheels chassis fleet",
            "caption": "Build a fleet from compatible parts",
            "i": 6,
            "frame": 10,
            "headline": "Build a vehicle around a chassis.",
            "request": "Fit four wheels in pairs on opposite sides.",
            "record": "Four tyres and four rims added to the model.",
            "verb": "Assemble"
        },
        {
            "id": "place",
            "label": "Place",
            "name": "Locationator",
            "sha": "afb25f4",
            "path": "locationator.html",
            "why": "Locationator assembles a setting from a floor, walls, doors, windows and props. Add a second landmark and the same actor now stands between two trees.",
            "act": "Add a tree",
            "a": "One tree · An open left edge",
            "b": "Two trees · The figure now stands between them",
            "task": "Put a 3470 tree to the left of the blue actor. Keep the figure and first tree in place. Check if the whole tree base is supported. Suggest a wider plate separately if necessary.",
            "terms": "locationator location set garden prop floor environment tree",
            "caption": "Give a figure a setting",
            "i": 7,
            "frame": 12,
            "headline": "Give the actors a place to stand.",
            "request": "Put another tree on the open edge. Leave the actor still.",
            "record": "A reusable setting with two landmarks.",
            "verb": "Locate"
        },
        {
            "id": "scene",
            "label": "Set",
            "name": "Sceneerator",
            "sha": "afb25f4",
            "path": "sceneerator.html",
            "why": "Sceneerator chooses the space other builds must fit into, such as a baseplate or a ship’s hull. Its dimensions guide placement. Add a rear wall here and a camera behind the set loses its view.",
            "act": "Build the back wall",
            "a": "Open stage · Accessible from four sides",
            "b": "Nine bricks · The rear sightline is blocked",
            "task": "Add a back wall three 3010 bricks wide and three high, with a teal centre. Stay within the plate. Preserve the two actors. Give the camera operator a clear side to shoot from.",
            "terms": "sceneerator scenarator plate hull scene shell context space",
            "caption": "Set the boundary before adding props",
            "i": 8,
            "frame": 14,
            "headline": "Set the limits of the stage.",
            "request": "Close the back of the set with nine bricks.",
            "record": "A shared boundary for the scenery and cast.",
            "verb": "Size"
        },
        {
            "id": "world",
            "label": "World",
            "name": "Worldinator",
            "sha": "afb25f4",
            "path": "worldinator.html",
            "why": "Worldinator searches names in existing files. A note can mention a world without containing a model. Pick the actual build and collect it with other finds. Here a stored figure and tree join the floor.",
            "act": "Add the saved pair",
            "a": "One actor · A tree and a figure in reserve",
            "b": "The pair joins the actor · One shared floor",
            "task": "Search ip-index.json for existing work. Distinguish documentary mentions from loadable scenes and verify the referenced path. For this study, recover the red actor and tree from the supplied pair. Keep the receiving floor and the blue actor.",
            "terms": "worldinator world generator ip scene bag find search retrieval reuse",
            "caption": "Find existing scenes by name",
            "i": 9,
            "frame": 16,
            "headline": "Find a build you can reuse.",
            "request": "Find the saved pair and add it alongside the actor.",
            "record": "A collection of source files to bring into a scene.",
            "verb": "Find"
        },
        {
            "id": "movie",
            "label": "Shot",
            "name": "Movieator",
            "sha": "afb25f4",
            "path": "movieator.html",
            "why": "Movieator starts with a sequence and works backwards. It connects a time in the film to a shot and its model. Both views here use the same parts. A cut can remove someone from view.",
            "act": "Cut to blue",
            "a": "Shot A · A wide view of the three",
            "b": "Shot B · Red is outside the frame",
            "task": "Write an inverse storyboard for two shots of this MPD. Map a wide view at 0 seconds and blue’s close-up at 3 seconds to the same model. Name the character that disappears from the frame. Do not delete that actor.",
            "terms": "movieator timed shots sequence inverse storyboard camera cut",
            "caption": "Match a moment to its model",
            "i": 10,
            "frame": 18,
            "headline": "Match a shot to its model.",
            "request": "At three seconds, cut from the group to blue.",
            "record": "Two timed shots that point to one build.",
            "verb": "Cut"
        },
        {
            "id": "courage",
            "label": "Courage",
            "name": "Courage",
            "sha": "f08ee67",
            "path": "wag-viewer-prime-integration-20251112-055341 copy/wag-courage.html",
            "why": "Courage links studs, the bumps on top of a brick, to the line that put them there. Line 18 is legal but leaves a gap. Change its height. Courage can export the text and point locations together as GOLD.",
            "act": "Seat the brick",
            "a": "Line 18 · Y = −48 · Four studs in midair",
            "b": "Line 18 · Y = −12 · The brick rests on the plate",
            "task": "Trace all four studs on the red 3003 to their single placement. Find the gap above the plate and correct only the brick’s Y coordinate from −48 to −12. Recheck support and leave the figures untouched.",
            "terms": "courage editor stud skeleton trace geometry code support ground floating gold json trace stud_skeleton",
            "caption": "Trace a stud to its source line",
            "i": 11,
            "frame": 20,
            "headline": "Trace a floating brick to its line.",
            "request": "Lower this brick onto the plate. Leave the plate alone.",
            "record": "In one real export, 2,168 points refer back to 259 lines of text.",
            "verb": "Inspect"
        },
        {
            "id": "homer",
            "label": "Homer",
            "name": "Homer",
            "sha": "16c90b0",
            "path": "homer.html",
            "why": "Homer puts editors and checkers in one workspace. Courage sends the model and stud positions out. A second tool changes the selected group and sends the model back. Here the cart moves as one unit.",
            "act": "Move the cart",
            "a": "Driver fixed · Cart centre at X = 92",
            "b": "Cart centre at X = 58 · Every wheel moved with it",
            "task": "Identify every cart component, translate that group by −34 on X, and return the changed placements. Compare before and after. Verify equal wheel offsets, unchanged driver and no collision. Explain the difference between the GOLD snapshot and the Gold editor.",
            "terms": "homer study round trip master were validation gold json",
            "caption": "Follow a proposed edit back to the model",
            "i": 12,
            "frame": 24,
            "headline": "Pass an edit between tools.",
            "request": "Move the cart closer to the driver. Keep all four wheels attached.",
            "record": "The cart centre moves from 92 to 58. The driver stays put.",
            "verb": "Transfer"
        },
        {
            "id": "weaver",
            "label": "Weaver",
            "name": "Weaver",
            "sha": "22c0872",
            "path": "homer-step3-weaver-assembly-gold-bus.html",
            "why": "Weaver groups the points saved by Courage by source line. A tool can now pick a plate from its points and send its identity to another editor. Rotate the view and the twelve marks stay attached.",
            "act": "View from the left",
            "a": "Front edge · Twelve points on one plate",
            "b": "Twelve points, same plate · Only the view moved",
            "task": "Trace the twelve front-edge studs of the 3029 plate to their common source line. Report model-space coordinates before and after the camera turn. Explain why pixel positions change but the stud IDs must not.",
            "terms": "weaver line map geometry source coordinates identity",
            "caption": "Keep a stud’s identity across views",
            "i": 13,
            "frame": 22,
            "headline": "Map a line to its studs.",
            "request": "Find the line that owns all twelve marked studs.",
            "record": "The link between a source line and positions in 3D.",
            "verb": "Map"
        },
        {
            "id": "mento",
            "label": "Mento",
            "name": "Mento",
            "sha": "80d678a",
            "path": "mento-369.html",
            "why": "Mento frames a model and records where the camera sits, where it points and how much it sees. Save several views to plan camera motion. The model file stays the same.",
            "act": "Reframe on green",
            "a": "Wide shot · Feet and floor visible",
            "b": "Close shot · The cast is unchanged",
            "task": "Specify a wide establishing view and a tighter view centred on green. Propose camera position, target and field of view for each. Name what the close view conceals. Change no part positions.",
            "terms": "minto momento mento 369 camera shot frame lens field of view minto shot camera",
            "caption": "Compose a shot without moving the cast",
            "i": 14,
            "frame": 26,
            "headline": "Save the camera position.",
            "request": "Start wide. Move in until green fills the frame.",
            "record": "Camera settings for each view. The brick positions stay fixed.",
            "verb": "Frame"
        },
        {
            "id": "jar",
            "label": "Jar",
            "name": "Ball Jar",
            "sha": "ec2e4a4",
            "path": "ball-jar.html",
            "why": "Ball Jar puts Courage and Mento 373 side by side. Send the edited scene to the camera and check the shot. Here a person hides behind a neighbour until you look from the side.",
            "act": "Look from the side",
            "a": "Front · Two figures and a sliver of helmet",
            "b": "Side · The hidden person comes into view",
            "task": "Compare an editor’s inventory with the front camera view. State the count you can defend from the picture alone. Test it from the side, preserving all positions. Keep the model and camera records separate.",
            "terms": "ball jar courage mento 373 relay framing sightline camera two windows baljar balljar bal jar",
            "caption": "Compare the build with the camera view",
            "i": 15,
            "frame": 28,
            "headline": "See an edit through a camera.",
            "request": "Count the people from the front. Check again from the side.",
            "record": "Three people in the model. Two easy to see from the front.",
            "verb": "Pair"
        },
        {
            "id": "nabugo",
            "label": "Nabugo",
            "name": "Nabugo",
            "sha": "fe4b828",
            "path": "nabugo.html",
            "why": "Nabugo repeats a build and scores the result. One method changes the parts. Another rewrites the instructions. Here the distance between the figures falls by 33 units. That score misses any overlap.",
            "act": "Try builder B",
            "a": "Builder A · 136 units between the figures",
            "b": "Builder B · 103 units apart, 33 closer",
            "task": "Compare the two proposed placements using horizontal distance between the actors. Check for overlaps separately. Explain what this rule rewards, and what it cannot say about whether the actors look like friends.",
            "terms": "nabugo ai agent arena comparison scoring builders judge criteria loop traces run replay",
            "caption": "Test two builders against the same rule",
            "i": 16,
            "frame": 30,
            "headline": "Compare builders by one rule.",
            "request": "Keep the figures close. Check separately for overlap.",
            "record": "An agent log records three undos, six new pieces and a 17-piece assembly named tower.",
            "verb": "Score"
        }
    ];
    if(!kit){experiments.shift();experiments.forEach((s,i)=>s.i=i)}
    const trial=id=>experiments.find(v=>v.id===id&&(kit||id!=='brick'));
    const byPath=new Map(experiments.map(v=>[v.path,v]));
    for(const [path,id] of [[viewerDir+'swiss-designator.html','frank'],['wag-frank.html','frank'],['minifigurator.html','cast'],['mento-373.html','jar'],['mento-368.html','mento'],['mento-372.html','mento'],['homer-step1-swiss-frank-courage.html','homer'],['homer-quickstart.html','homer']])byPath.set(path,trial(id));
    function frameOf(n){
        if(n>=32)return {sheet:'brick.webp',x:0,y:0,columns:1,rows:1}
        return {sheet:'hello-'+Math.floor(n/16)+'.webp',x:n%4,y:Math.floor(n/4)%4,columns:4,rows:4}
    }
    const studyResults=new Set();
    const stageFrame=(s,after=studyResults.has(s.id))=>frameOf(s.frame+Number(after));
    const featuredPose=s=>stageFrame(s,['cast','frank','vehicle','place','scene','world','movie','weaver','mento','nabugo'].includes(s.id));
    const trialFor=path=>labs&&byPath.get(path);

    // Keep every item's stable ID and search context. Give Grace one physical
    // place beside the other two editors in the register.
    const partner=items.find(it=>it.path===editors.grace&&it.section==='swiss');
    if(partner)partner.section='editors';
    // Read each shelf as a problem and a consequence. Keep the file list underneath it.
    const shelfNotes={
        legomorph:"LegoMorph turns a model into a place you can rearrange and play in. Pull a piece from the edge onto Beacon Island.",
        odyssey:"A crew brings a sleeping man home. An AI shown only the image saw treasure. Changing the staging changed what it saw.",
        'film-butter':'A shopper and a detective share a set. Compare the gestures that staged the action with the cut that a viewer gets to see.',
        'odyssey-ldraw':"Convert a passage from the Odyssey into a list of parts, a kit and a staged frame.",
        production:"Build one cast of monkeys, pose their limbs and reuse them across scenes of a night shift.",
        'hand-butter':"A finger moves in two dimensions. A brick moves in three. These trials separate reaching into the scene from dropping the brick onto a stud.",
        nabugo:"Give two builders the same parts, record their choices and compare the results with the same test.",
        shield:"Rebuild the city described on the shield of Achilles. One version adds bricks as the words are spoken. Another moves a camera over a finished model.",
        swiss:'Choose a person, a vehicle or a place. Swiss finds the material, Frank puts it together and Grace shows what survived the trip.',
        tutorials:"Step through a sample build, then give an AI the same model and check its proposed changes.",
        plato:"Rotate a solid and compare its shadows. Different shapes can produce the same picture from one point of view.",
        homer:"Homer passes a selected part and its coordinates between editors. A proposed change goes back to the original scene for inspection.",
        editors:"Gold edits the list of parts. Grace keeps an incomplete model visible. Courage traces a misplaced stud back to its line.",
        'wag-master':"WERE changes the position or rotation of a part. MASTER checks the revised file before sending it back to the editor.",
        timber:"Timber lets tools exchange a model’s stud positions so each can work on the same structure.",
        bull:"Step through the placements in order to see which parts depend on earlier ones.",
        trubador:'A scene crosses several tools. Watch what each one needs to know about the line, the part and the position selected in the previous tool.',
        'brick-grid':'An arch and a branch can use the same grid. Try changing the rule that places the next brick and compare the shapes it permits.',
        models:"These are editable lists of parts. Open one in two viewers and compare the colours, positions and missing pieces.",
        experimental:"These tests isolate places where the part you see differs from the instruction you wrote.",
        'hyper-grid':"These grids give categories and scores a position, so related items sit beside each other.",
        presentations:"The walkthroughs show the steps between describing a scene, building it in parts and recording a shot.",
        'playable-theory':"These games turn an argument into rules. Change one condition and see how the result changes.",
        guardians:'The same question goes before different judges. Follow which evidence changes a verdict and which commitments survive the exchange.',
        'wag-variants':'Bronze could show a box where a person belonged. The variants preserve the struggle between immediate feedback and a faithful part library.',
        documentation:'The December index mapped the workshops. The Genome traced their relationships. The Glossary explained what the builders meant by the names.',
        taxonomy:'A catalogue decides what you can find together. Follow a branch from a category name to a selection of parts that another tool can load.',
        prompts:"LEGOS-GPT turns a description into a scene outline. The Grace Master Builder prompt turns that outline into LDraw text. An editor shows the result.",
        tools:'A connection can look right and still fail. Inspect the catalogue, check the joints and compare different builders on one assignment.',
        status:'The repair notes record what the demos leave out. Follow a blank viewport back to a path, a missing library or a lost selection.',
        mento:'Mento saves a point of view. Ball Jar couples that view to an editor. A figure may still be present in the file after it disappears from the shot.',
        onyx:"Compare how two speakers answer the same problem, then inspect the evidence and verdict for each exchange."
    };
    const shelfStudy={editors:'gold',swiss:'cast',mento:'mento',homer:'homer',models:'hello',nabugo:'nabugo','wag-master':'courage',timber:'weaver',taxonomy:'world',bull:'weaver',prompts:'hello'};

    const bins=sequence.map((id,i)=>{
        const records=items.filter(it=>it.section===id);
        const label=printNames[id]||one(id).querySelector('h2').textContent;
        const featured=(front[id]||[]).map(key=>typeof key==='number'?records[key]:records.find(it=>it.entry.dataset.world===key)).filter(Boolean);
        for(const it of records){
            const world=it.entry.dataset.world,clip=it.entry.dataset.clip;
            const row=it.entry.closest('.brick-row'),prev=row?.closest('.stack')?.previousElementSibling||row?.previousElementSibling;
            const context=prev?.classList.contains('row-label')?humanize(compact(prev.textContent)).replace(/\b[ivx]+\b/gi,s=>s.toUpperCase()):'';
            const [name,caption,photo,movie]=world?[]:(edition[it.path]||[]);
            const number=it.path.match(/chapter=(M-\d+)/)?.[1];
            const mp4=it.path.endsWith('.mp4'),jpg=it.path.endsWith('.jpg');
            it.picture=photo||it.entry.querySelector('img')?.src||(mp4&&id==='odyssey'?it.path.slice(0,-4)+'.jpg':jpg?it.path:'');
            if(it.path.includes('set.shield-diorama-')&&it.path.endsWith('.mpd'))it.picture='films/shield-of-achilles/01-huashu-motion/assets/'+it.path.split('/').pop().replace('.mpd','.jpg');
            it.print=prints.get(it.picture||it.path);
            const demo=!it.entry.matches('.editor-link')&&trialFor(it.path);
            if(demo){
                it.study=demo;

                it.print=featuredPose(demo)
            }
            if(number&&!it.print)it.chapter=number;
            it.movie=movie||(clip?new URL('reels/'+clip+'.mp4',worldHome).href:mp4?it.a.href:'');
            it.shortName=(name||normalTitle(it).replace(/^(Film|Keyframes) · /,'')).replace(/\b[ivx]+(?= ·)/gi,s=>s.toUpperCase()).replace(/( Pc)\)/g,' pcs)');
            if(number)it.shortName=humanize(it.shortName.toUpperCase()).replace(/\bVs\b/,'vs');
            if(id==='odyssey'&&mp4&&!name){
                it.shortName=it.shortName.replace(/^Watch The Film · /,'').replace(/, Performed$/,'');
            }
            const date=(it.entry.dataset.terms||'').match(/\d{4}-\d\d-\d\d/)?.[0];
            it.date=date||'';
            it.caption=caption||verbs[world]||(world?(it.series===it.label?it.entry.dataset.family:it.series):number?[number,it.a.title.split(' — ')[1]].filter(Boolean).join(' · '):[context!==it.shortName?context:'',formatType(it)].filter(Boolean).join(' · '));
            const scene=it.path.match(/OD-B(\d+)-S(\d+)/);
            if(scene&&!name)it.caption='Book '+Number(scene[1])+' · Scene '+Number(scene[2])+(jpg?' · Stills':it.path.includes('acted')?' · Acted':'');
            if(demo){
                if(demo.path===it.path){
                    it.shortName=demo.name;it.caption=demo.caption;
                    it.titleKey=clean(it.shortName)
                }
                it.terms+=' '+clean([demo.terms,demo.name,demo.caption,demo.headline].join(' '))
            }
            it.terms+=' '+clean([it.shortName,label,it.caption,named[world],it.date].join(' '));
            it.titleKey=clean(it.shortName)
        }
        return {id,label,number:pad(i+1),records,featured}
    });
    const maxCount=Math.ceil(Math.max(...bins.map(b=>b.records.length))/10)*10;
    const navFor=id=>wall.querySelector('[data-nav="'+id+'"]');
    const shelfFor=id=>wall.querySelector('[data-shelf="'+id+'"]');
    let currentShelf='',keyIndex=-1,detailsOpen=null,filmNow=null,focusPlayer=null;
    const mobileIndex=matchMedia('(max-width:840px)');
    mobileIndex.addEventListener('change',()=>wall.querySelector('.map-open')&&toggleRegister(false));
    const control=(name,fn,id,cls='')=>{
        const b=press(name,fn,cls);b.dataset.focus=id;return b
    };
    const keepers=()=>[...new Set(Object.values(pins))].map(find).filter(Boolean);
    const isPinned=it=>Object.values(pins).includes(it.k);
    function pinItem(it){
        const before={...pins},remove=isPinned(it);
        if(remove){for(const k in pins)if(pins[k]===it.k)delete pins[k]}
        else pins[it.k]=it.k;
        function flush(){
            const saved=keep('pins.v2',JSON.stringify(pins));
            const scroller=region(),target=wall.querySelector('[data-focus="'+it.k+'"]');
            const y=target?.getBoundingClientRect().top;
            ui.y=scroller.scrollTop;ui.navY=wall.querySelector('.register').scrollTop;bookmark(scroller);
            render(true);
            const after=wall.querySelector('[data-focus="'+it.k+'"]');
            if(after&&y!=null){region().scrollTop+=after.getBoundingClientRect().top-y;after.focus({preventScroll:true})}
            remember();
            return saved?'':' · This tab only'
        }
        const msg=it.shortName+(remove?' unpinned':' pinned')+flush();
        feedback(msg,'Undo',()=>{pins=before;feedback(it.shortName+(remove?' pinned':' unpinned')+flush())})
    }
    function closeTools(focus=true){
        if(!detailsOpen)return;
        const {box,trigger}=detailsOpen;detailsOpen=null;
        box.remove();trigger.setAttribute('aria-expanded','false');
        if(focus&&trigger.isConnected)trigger.focus({preventScroll:true})
    }
    function itemTools(it,trigger){
        if(detailsOpen?.trigger===trigger){closeTools();return}
        closeTools(false);
        const box=el('aside','item-tools');
        box.setAttribute('role','dialog');box.setAttribute('aria-label',it.shortName);
        const close=tool('Close',()=>closeTools(),'close');
        const head=put(el('div','slip-top'),el('strong','',it.shortName),close);
        box.append(head);
        if(it.a.title&&it.a.title!==it.shortName)box.append(el('p','',it.a.title));
        if(it.date)box.append(el('small','',it.date));
        const file=pathFor(it);
        if(file)box.append(recordLink('History · '+many(file.cids.length,'commit'),{file:file.path}));
        else if(it.path==='halfworld.html'&&archive)box.append(recordLink('Renderer & history',{system:'halfworld'}));
        const option=(txt,glyph,fn)=>button(txt,()=>{closeTools();fn()},glyph);
        if(it.movie&&it.entry.querySelector('.watch'))box.append(aLink('Full preview',it.entry.querySelector('.watch').href));
        if(it.entry.dataset.mpdPath)box.append(option('Copy model path','copy',()=>copyPath(it.entry.dataset.mpdPath)));
        box.append(option(isPinned(it)?'Unpin':'Pin to index','pin',()=>pinItem(it)),
            option('Add to plan','plan',()=>startJob(it,it.row,cursor)));
        trigger.setAttribute('aria-expanded','true');detailsOpen={box,trigger};
        app.append(box);
        const {right,top,bottom}=trigger.getBoundingClientRect(),r=box.getBoundingClientRect();
        box.style.left=Math.max(8,Math.min(innerWidth-r.width-8,right-r.width))+'px';
        box.style.top=Math.max(8,Math.min(innerHeight-r.height-8,bottom+r.height+8<=innerHeight?bottom+4:top-r.height-4))+'px';
        close.focus({preventScroll:true})
    }
    document.addEventListener('pointerdown',e=>{
        if(detailsOpen&&!detailsOpen.box.contains(e.target)&&!detailsOpen.trigger.contains(e.target))closeTools(false)
    });
    document.addEventListener('focusin',e=>{
        if(detailsOpen&&!detailsOpen.box.contains(e.target)&&!detailsOpen.trigger.contains(e.target))closeTools(false)
    });
    addEventListener('resize',()=>closeTools(false));
    function stopScreening(refocus=false){
        if(!filmNow)return;
        const {v,frame,toggle,it}=filmNow;filmNow=null;
        v.onerror=null;v.pause();v.removeAttribute('src');v.load();v.remove();frame.classList.remove('running');
        toggle.replaceChildren(icon('play'));toggle.title='Preview '+it.shortName;
        toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed','false');
        if(refocus)toggle.focus({preventScroll:true});
        focusPlayer?.disconnect()
    }
    function screen(it,frame,toggle){
        if(filmNow?.frame===frame){stopScreening(true);return}
        stopScreening();wall.querySelector('.paired-video')?.pause();
        const v=el('video');v.muted=true;v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label',it.shortName);
        if(it.picture)v.poster=it.picture;
        v.onerror=()=>{
            if(filmNow?.v!==v)return;
            stopScreening();
            feedback('Could not load “'+it.shortName+'”. The project link is still available.','Retry',()=>{message.replaceChildren();screen(it,frame,toggle)},true)
        };
        filmNow={v,frame,toggle,it};
        toggle.replaceChildren(icon('close'));toggle.title='Close preview of '+it.shortName;
        toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed','true');
        frame.classList.add('running');frame.append(v);
        v.src=it.movie;v.play().catch(()=>{if(filmNow?.v===v&&!v.error)v.focus({preventScroll:true})});
        if('IntersectionObserver' in window){
            focusPlayer=new IntersectionObserver(rows=>{if(filmNow?.v===v&&rows[0].intersectionRatio===0)v.pause()});
            focusPlayer.observe(v)
        }
        say('Previewing '+it.shortName)
    }
    function tile(it){
        const tile=el('article','sample'+(it.picture||it.print||it.chapter?' pictured':''));
        tile.dataset.use=it.kind;tile.dataset.item=it.k;
        const frame=el('div','sample-view'),a=actionFor(it,'sample-link');
        a.title=it.a.title||it.label;a.dataset.focus=it.k;
        if(it.picture||it.print){
            const img=el('img');img.width=704;img.height=440;img.alt='';img.decoding='async';img.loading='lazy';
            img.onerror=()=>{img.remove();frame.classList.add('lost')};
            if(it.print){
                const {x,y,columns,rows,sheet}=it.print;
                img.style.cssText='position:absolute;left:'+(-100*x)+'%;top:'+(-100*y)+'%;width:'+100*columns+'%;height:'+100*rows+'%;max-width:none;object-fit:fill';
                img.src=sheet
            }else img.src=it.picture;
            frame.append(img)
        }
        if(it.chapter){
            frame.classList.add('chapter');
            frame.append(el('span','','ONYX'),el('b','',it.chapter));
            frame.setAttribute('aria-hidden','true')
        }
        const tag=el('span','tag');
        tag.append(el('strong','',it.shortName),el('small','',it.caption));
        a.setAttribute('aria-label',it.shortName+' · '+it.caption);
        a.setAttribute('aria-description',title(it.kind));
        a.append(tag);
        if(it.entry.matches('.editor-link')&&it.entry.previousElementSibling?.dataset.mpdPath==='hello-world.mpd'&&labs){
            a.href=editorAddress(trial('hello'))
        }
        if(it.study){
            const s=it.study,thumb=frame.querySelector('img');
            tile.classList.add('study-sample');
            if(editors[s.id]&&it.path===s.path){
                a.href=editorAddress(s);a.title='Open '+s.name+' with the study loaded';
                a.addEventListener('click',()=>{a.href=editorAddress(s)})
            }
            const actual=['gold','grace','courage'].indexOf(s.id);
            const alt=actual>=0?{sheet:'hello-editors.webp',x:0,y:actual,columns:1,rows:3}:stageFrame(s,featuredPose(s).x===s.frame%4);
            const show=on=>{if(thumb&&thumb.isConnected)positionFrame(thumb,on?alt:featuredPose(s))};
            tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(true)});
            tile.addEventListener('pointerleave',()=>show(false));
            a.addEventListener('focus',()=>show(true));a.addEventListener('blur',()=>show(false))
        }
        tile.append(frame,a);
        if(it.movie){
            const play=tool('Preview '+it.shortName,()=>screen(it,frame,play),'play','show-film');
            play.dataset.focus='film-'+it.k;play.setAttribute('aria-pressed','false');
            tile.append(play)
        }
        const more=tool('Options for '+it.shortName,()=>itemTools(it,more),'dots','options');
        more.setAttribute('aria-expanded','false');more.setAttribute('aria-haspopup','dialog');more.dataset.focus='options-'+it.k;
        if(isPinned(it))more.replaceChildren(icon('pin'));
        tile.append(more);
        return tile
    }
    function registerButton(bin,list){
        const id=bin.id;
        const b=control('',()=>jump(id),'to-'+id,'name-slip');
        b.dataset.nav=id;
        b.setAttribute('aria-label',bin.label+', '+many(list.length,'entry','entries'));
        const strip=el('span','marker'),legend=[];
        for(const k of keys){
            const n=list.filter(i=>i.kind===k).length;
            if(!n)continue;
            const bit=el('i');bit.dataset.use=k;bit.style.width=n*100/maxCount+'%';strip.append(bit);
            legend.push(title(k)+' '+n)
        }
        b.append(el('span','ordinal',bin.number),el('strong','',bin.label),strip,el('span','amount',list.length));
        b.title=bin.label+'  /  '+legend.join('  ');
        if(legend.length)b.setAttribute('aria-description',legend.join(', '));
        b.disabled=!list.length;
        return b
    }
    const families=[...new Set(bins[0].records.map(i=>i.entry.dataset.family))];
    function shelf(bin,records,filtered){
        const {id,label,number}=bin,div=el('section','shelf');
        div.dataset.shelf=id;div.setAttribute('aria-labelledby','shelf-'+id);
        const expanded=ui.expanded===id,full=expanded||filtered;
        if(full&&records.length>8)div.classList.add('long');
        const head=el('div','shelf-cap');
        const titleTag=el('h2','',label);titleTag.id='shelf-'+id;titleTag.tabIndex=-1;
        head.append(el('span','folio',number),titleTag);
        if(id==='odyssey'&&!filtered){
            const passage=aLink('The Sirens →','odyssey/passage/index.html','fold');
            passage.style.cssText='display:inline-flex;align-items:center;color:var(--red)';
            head.append(passage);
        }
        if(id==='legomorph'&&!filtered){
            const bar=el('div','family-links');bar.setAttribute('role','group');bar.setAttribute('aria-label','LegoMorph series');
            for(const family of families){
                const btn=control(family,()=>chooseFamily(family),'series-'+family);
                btn.title=family+' · '+records.filter(it=>it.entry.dataset.family===family).length;
                btn.setAttribute('aria-pressed',ui.group===family);bar.append(btn)
            }
            head.append(bar)
        }
        const group=id==='legomorph'&&!filtered?ui.group:'';
        const showing=group?records.filter(it=>it.entry.dataset.family===group):records;
        const limit=id==='film-butter'?3:4;
        if(!filtered&&records.length>limit){
            const btn=control(expanded&&!group?'Show less':'All '+records.length,()=>expanded&&!group?collapse():jump(id),'fold-'+id,'fold');
            btn.append(icon(expanded&&!group?'up':'down'));
            btn.setAttribute('aria-expanded',!!(expanded&&!group));btn.setAttribute('aria-controls','set-'+id);head.append(btn)
        }else if(filtered||records.length<=limit)head.append(el('span','count-label',many(showing.length,'entry','entries')));
        const grid=el('div','specimens');grid.id='set-'+id;
        const heroes=bin.featured.length?bin.featured:records.filter(it=>it.path);
        const order=full||records.length<=limit?(id==='editors'&&!filtered?[...new Set([...heroes,...showing])]:showing):[...new Set([...heroes,...records])].slice(0,limit);
        if(order.length===3&&order.every(it=>it.picture||it.print))grid.classList.add('three');
        // Keep pictures and their labels together. Put shorter file links on their own row.
        const pictured=order.filter(it=>it.picture||it.print||it.chapter),plain=order.filter(it=>!it.picture&&!it.print&&!it.chapter);
        if(pictured.length&&plain.length&&id!=='pins'&&!ui.q){
            const pictures=el('div','specimens');
            if(pictured.length===3)pictures.classList.add('three');
            pictures.append(...pictured.map(tile));
            const text=el('div','specimens');
            text.append(...plain.map(tile));
            grid.className='mixed';
            if(pictured.length<3&&plain.length<=6)grid.classList.add('short');
            grid.append(pictures,text)
        }else for(const it of order)grid.append(tile(it));
        if(full&&id==='legomorph'){
            const sort=menu('World order',[['shelf','Series order'],['new','Newest first'],['old','Oldest first']],ui.order||'shelf',v=>{
                ui.order=v;sync();sortWorlds(grid,order,v)
            });
            div.append(head);
            if(showing.length>1){
                const more=put(el('div','shelf-more'),el('span','',many(showing.length,'world')),sort,aLink('World index',worldHome));
                div.append(more)
            }
            if(ui.order)sortWorlds(grid,order,ui.order)
        }else div.append(head);
        const k=shelfTurns[id],t=k&&archive&&turningPoint(k);
        if(!filtered&&shelfNotes[id]){
            const text=put(el('p','shelf-change'),el('span','',shelfNotes[id]));
            if(shelfStudy[id]&&labs&&archive)text.append(studyJump(shelfStudy[id],'Try it here →'));
            if(t)text.append(changeLink(t));
            if(id==='odyssey'&&archive)text.append(storyJump('Compare frames →','reader'));
            div.append(text)
        }
        div.append(grid);return div
    }
    function sortWorlds(grid,order,value){
        const children=new Map([...grid.children].map(c=>[c.dataset.item,c]));
        const sorted=order.slice();
        if(value!=='shelf')sorted.sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date)*(value==='new'?-1:1):+!!b.date-+!!a.date);
        stopScreening();
        for(const it of sorted){
            const child=children.get(it.k);grid.append(child);
            const tag=child.querySelector('.tag');
            tag.querySelector('time')?.remove();
            if(value!=='shelf'&&it.date)tag.append(el('time','',it.date))
        }
    }
    let boardAt=null;
    function returnToWall(){
        if(boardAt!=null&&boardAt<at&&history.state?.tractor){history.go(boardAt-at);return}
        reset()
    }
    function setView(next,stay=false){
        const navY=wall.querySelector('.register')?.scrollTop||0;
        enter({...next,navY},stay)
    }
    function jump(id){
        if(wall.querySelector('.map-open'))toggleRegister(false);
        if(ui.page==='home'&&id!=='pins'&&(ui.expanded!==id||ui.group)){
            const navY=wall.querySelector('.register').scrollTop;
            ui.expanded=id;ui.group='';ui.jump=id;ui.navY=navY;ui.focus='';ui.y=0;
            sync();render(true)
        }else positionShelf(id);
        shelfFor(id)?.querySelector('h2')?.focus({preventScroll:true})
    }
    function collapse(){
        const id=ui.expanded;
        ui.expanded='';ui.group='';ui.jump=id;ui.y=0;ui.focus='';
        ui.navY=wall.querySelector('.register').scrollTop;sync();render(true);
        wall.querySelector('[data-focus="fold-'+id+'"]')?.focus({preventScroll:true})
    }
    function chooseFamily(fam){
        if(ui.group===fam){collapse();return}
        ui.expanded='legomorph';ui.group=fam;ui.jump='legomorph';ui.focus='';ui.y=0;
        sync();render(true);
        wall.querySelector('[data-focus="series-'+fam+'"]')?.focus({preventScroll:true})
    }
    function positionShelf(id){
        const s=region(),t=shelfFor(id);if(!s||!t)return;
        const y=t.getBoundingClientRect().top-s.getBoundingClientRect().top+s.scrollTop;
        s.scrollTop=Math.round(y);ui.y=lastY=s.scrollTop;
        readPosition(s,id);bookmark(s);sync()
    }
    function readPosition(s,select){
        const top=s.getBoundingClientRect().top+8;
        let id=select;
        const intro=s.querySelector('.study,.encounter');
        const onStory=intro&&intro.getBoundingClientRect().bottom>top;
        s.closest('.catalog').classList.toggle('in-story',!!onStory);
        if(!id&&onStory){navFor(currentShelf)?.removeAttribute('aria-current');currentShelf='';return}
        if(!id){
            const list=all('.shelf',s);
            if(!list.length)return;
            const last=s.scrollHeight-s.scrollTop-s.clientHeight;
            id=list[0].dataset.shelf;
            for(const block of list){
                if(block.getBoundingClientRect().top<=top)id=block.dataset.shelf;
                else break
            }
            if(last<2&&s.scrollTop>0)id=list[list.length-1].dataset.shelf
        }
        if(id===currentShelf)return;
        navFor(currentShelf)?.removeAttribute('aria-current');
        currentShelf=id;
        const b=navFor(id);
        if(!b)return;
        b.setAttribute('aria-current','location');
        const n=b.parentElement,bounds=n.getBoundingClientRect(),r=b.getBoundingClientRect();
        if(r.top<bounds.top)n.scrollTop-=bounds.top-r.top;
        else if(r.bottom>bounds.bottom)n.scrollTop+=r.bottom-bounds.bottom;
        ui.navY=n.scrollTop
    }
    function toggleRegister(force){
        const board=wall.querySelector('.cabinet');if(!board)return;
        const open=force??!board.classList.contains('map-open');
        board.classList.toggle('map-open',open);
        const btn=wall.querySelector('.show-map'),reg=wall.querySelector('.register');
        btn.setAttribute('aria-expanded',open);
        btn.firstChild.textContent=open?'Close':'Sections';
        if(open){
            currentShelf='';readPosition(region());
            (reg.querySelector('[aria-current]')||reg.querySelector('button:enabled'))?.focus({preventScroll:true})
        }else btn.focus({preventScroll:true})
    }
    // Pinning and viewport changes can shift every following shelf. Remember the actual item in view.
    function bookmark(s){
        if(!s?.classList.contains('folio-roll'))return;
        if(!s.scrollTop){delete ui.mark;return}
        const top=s.getBoundingClientRect().top;
        const first=all('.sample',s).find(tile=>tile.getBoundingClientRect().bottom>top+4);
        if(!first){delete ui.mark;return}
        ui.mark={section:first.closest('.shelf').dataset.shelf,item:first.dataset.item,offset:first.getBoundingClientRect().top-top}
    }
    function mountRegister(s){
        const n=wall.querySelector('.register');n.scrollTop=ui.navY||0;currentShelf='';
        n.onscroll=()=>{ui.navY=n.scrollTop};
        if(ui.jump){const id=ui.jump;delete ui.jump;delete ui.mark;positionShelf(id)}
        else{
            if(ui.mark){
                const {section,item,offset}=ui.mark;
                const target=all('.shelf',s).find(t=>t.dataset.shelf===section);
                const tile=target&&all('.sample',target).find(t=>t.dataset.item===item);
                if(tile){s.scrollTop+=tile.getBoundingClientRect().top-s.getBoundingClientRect().top-offset;ui.y=lastY=s.scrollTop}
            }
            readPosition(s)
        }
    }
    function showActivity(kind){
        if(ui.kind===kind){
            if(!ui.q&&ui.row<0){clearFind();return}
            update({kind:''});return
        }
        if(ui.page==='home')setView({page:'browse',kind},true);
        else update({kind});
        wall.querySelector('[data-focus="activity-'+kind+'"]')?.focus({preventScroll:true})
    }
    function clearFind(){
        if(ui.page==='browse'&&at>0&&history.state?.tractor){keepSearch=document.activeElement===query;back()}
        else {ui=home();sync();render(true);query.focus({preventScroll:true})}
    }
    function searchBoard(q){
        if(!q.trim()&&ui.q){clearFind();return}
        if(!q.trim())return;
        if(ui.page==='home'){setView({page:'browse',q,typed:true},true);return}
        update({q,typed:true,row:-1,section:'',family:''})
    }
    function keyChoice(key){
        const list=all('.sample-link',wall);
        if(key==='Enter'&&wall.querySelector('.story-result')&&keyIndex<0){wall.querySelector('.story-result').click();return}
        if(!list.length){if(key==='Enter')(wall.querySelector('.story-result,.hit-record')||wall.querySelector('.record-matches a'))?.click();return}
        if(key==='Enter'){
            if(ui.q||keyIndex>=0)(list[keyIndex<0?0:keyIndex])?.click();
            else list[0]?.focus();
            return
        }
        list[keyIndex]?.parentElement.classList.remove('chosen');
        keyIndex=Math.min(list.length-1,Math.max(0,keyIndex+(key==='ArrowDown'?1:-1)));
        const target=list[keyIndex];target.parentElement.classList.add('chosen');
        target.parentElement.scrollIntoView({block:'nearest'});say(target.getAttribute('aria-label'))
    }
    // A revision is evidence about one path at a time. Keep the planning inventory separate.
    const archive=window.TRACTOR_HISTORY;
    const fmtCount=n=>n.toLocaleString('en-US');
    const gh='https://github.com/hartswf0/tractor-dce-gyo/';
    const fileURL=f=>gh+'blob/'+archive.sha+'/'+f.split('/').map(encodeURIComponent).join('/');
    const monthName=d=>new Date(d.slice(0,7)+'-01T12:00Z').toLocaleString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
    const dateLabel=d=>new Date(d+'T12:00Z').toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    const entries=(archive?.commits||[]).map(([sha,date,msg],id)=>({sha,date,msg,id,files:[],terms:clean(sha+' '+date+' '+msg)}));
    const files=(archive?.files||[]).map(([path,lines,raw,cids,type,content,refs],id)=>{
        for(const c of cids)entries[c].files.push(id);
        return {id,path,lines,raw,cids,type,content,refs,date:entries[cids[0]].date,last:entries[cids.at(-1)].date,terms:clean(path+' '+type)}
    });
    const fileIndex=new Map(files.map(f=>[f.path,f]));
    // The change cited for a system can fall later than its first appearance.
    // Keep the human account separate from the generated file and commit statistics.
    const turns={
        prime:['8bbb21a','Open a second world and the first tab gives up its graphics. Resume takes them back.'],
        gold:['08833d6','Gold put the model text beside the bricks. Grace carried the editor into a second workspace.'],
        taxonomy:['ff5bb84','A collection had to fit on a phone. The same parts gained a picture grid and a list.'],
        swiss:['0c112ca','Three tools shared a desk. Pick a scene in Swiss, arrange it in Frank and pass it to Grace.'],
        courage:['8b4e97c','A stud below the floor could look fine from above. Courage traced each stud back to the line that placed it.'],
        homer:['9e4bb0a','Homer let a second editor work on the part you selected in the first.'],
        mento:['88d51f6','Mento shipped with a Grace scene. You could frame your first shot before importing a model.'],
        onyx:['1dab64d','Chapter links had been landing at the reader’s front door. An ID now opens the chapter itself.'],
        nabugo:['e866212','Nabugo could vary the instructions and build the offspring.'],
        ports:['a18dadd','Two pieces could look joined. The click now waits for the stud to meet a matching socket.'],
        beaver:['3c54ee9','Placing a new piece could disturb an old joint. Beaver began rechecking every connection after each move.'],
        checks:['7a703cd','A change to Beaver now triggers a test of whether the parts still connect.'],
        slipcase:['24f0b95','Eighty-seven research notes became a portable reader. The same compiler made a paper and seven prompts.'],
        arena:['a5eacd9','Seven AI builders made castles. The next version put their logged actions and costs beside their builds.'],
        world:['369f4ac','The city became breakable. A collision could leave pieces behind in the world.'],
        word:['5b1d9a0','Words built a model. Looking at the bricks and choosing Read turned them back into editable instructions.'],
        momento:['f8bb6d2','The place you could walk through became a film set. A sequence of shots could now replay there.'],
        theatre:['d5379f1','The cast of From Homer to Homer returned as actors assembled from parts.'],
        movieator:['d2c65fd','Movieator borrowed Beaver’s connection test to snap props into the hands of actors.'],
        cinerium:['a8cd99b','A line of dialogue had to show on a face. Cinerium gave the actors drawn mouths that speak.'],
        butter:['44da1b4','A flat screen leaves one direction out. Hand Butter gave depth its own gesture and showed where the brick would land.'],
        versions:['5bac89b','The time machine kept 24 versions so a visitor could run any two side by side and see what changed.'],
        halfworld:['7c4c791','The drawings came from an earlier repository. The engine applies one halftone screen to the whole cast.'],
        atlas:['7c4c791','One import brought in all 152 scene programs. Their separate histories began over in Odyssey Halfworld.'],
        game:['f2d5882','On a phone, aiming at a character could miss the face. The game began framing both speaker and listener.'],
        tools:['ed3301a','A script hid filenames and shuffled the stills so new AI readers had to infer each action from the picture.'],
        forage:['5203095','The Odyssey’s drawn cast became brick models. The builder found parts in donor models and checked each assembly.'],
        readymades:['4847664','The first Film Butter experiment put a door under hand control and kept a film of the result.'],
        kitlib:['691349c','The kits share placement rules. Each build could now carry its own inspection results.'],
        kitpages:['691349c','The generator put the kits in the order of the poem, with the film beside them.'],
        performance:['d08c3e2','In the homecoming, two bearers had to step together. A shared clock kept them in stride while the sleeper stayed still.'],
        camera:['2054b56','In 89 camera samples, the old shots caught the giant’s eye 12 times. The revised shots caught it 69 times.'],
        cascade:['05ac3f9','One control changed how twelve figures at the gate responded to each other.'],
        making:['0821cda','Reshoots had erased the earlier cuts from view. The first takes archive recovered 17 of them from Git.'],
        sea:['d739517','Freeze the ocean and the swell was hard to read. Darker troughs and lighter faces made it show up in a still.'],
        metis:['0e4222a','An audit caught bodies passing through scenery or other objects in 33 of 49 published films.'],
        shield:['da883d5','Nine films shared one 3D renderer. The same shield could now be seen across different passages.'],
        worldtext:['0c880a6','Reading the shield aloud became a building instruction. Spoken words cue the appearance of 7,538 bricks.'],
        morph:['e7e0e8d','The importer brought 92 LegoMorph destinations into the manifest. Each world now opens at its own address.']
    };
    const shelfTurns={legomorph:'morph','film-butter':'readymades',odyssey:'making','odyssey-ldraw':'forage','hand-butter':'butter',nabugo:'nabugo',shield:'worldtext',swiss:'swiss',homer:'homer',editors:'courage',taxonomy:'taxonomy',mento:'mento',onyx:'onyx'};
    function turningPoint(key){
        const turn=turns[key];if(!turn)return null;
        const c=revision(turn[0]);return c?{line:turn[1],c}:null
    }
    function changeLink(t){
        const a=aLink('Change · '+dateLabel(t.c.date)+' ↗︎',gh+'commit/'+t.c.sha,'change-date');
        a.title=t.c.msg;a.setAttribute('aria-label','View change on '+dateLabel(t.c.date)+' · '+t.c.msg);
        a.addEventListener('click',remember);return a
    }
    const systems=(archive?.systems||[]).map(([key,name,why,demo,subject,ids])=>{
        const rows=ids.map(i=>files[i]),main=files[subject];
        const cids=[...new Set(rows.flatMap(f=>f.cids))].sort((a,b)=>entries[a].date.localeCompare(entries[b].date)||a-b);
        const lines=[...new Set(rows.map(r=>r.content))].reduce((n,i)=>n+files[i].lines,0);
        const refs=[...new Set(rows.flatMap(f=>f.refs))].filter(i=>!ids.includes(i));
        return {key,name,why,demo,main,ids,cids,lines,refs,date:entries[cids[0]].date,last:entries[cids.at(-1)].date,
            terms:clean([key,name,why,demo,main.path,...(turns[key]||[])].join(' ')),paths:clean(rows.map(r=>r.path).join(' '))}
    });
    const systemFor=k=>systems.find(s=>s.key===k);
    const activityMonths=[...new Set(entries.map(c=>c.date.slice(0,7)))].sort();
    const monthCounts=activityMonths.map(m=>entries.filter(c=>c.date.startsWith(m)).length);
    const pathFor=it=>fileIndex.get(it.path.split(/[?#]/)[0]);
    const only=(q,records)=>{const terms=clean(q).split(' ').filter(Boolean);return terms.length?records.filter(r=>terms.every(w=>r.terms.includes(w))):records};
    function recordLink(label,state,cls=''){
        const u=new URL(location.href);u.search='';u.hash='';
        for(const [k,v] of Object.entries({view:'history',...state}))if(v)u.searchParams.set(k,v);
        const a=aLink(label,u.href,cls);
        a.onclick=e=>{
            if(e.button||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
            e.preventDefault();closeTools(false);enter({page:'history',...state})
        };
        a.dataset.focus='log-'+(state.file||state.system||state.scope||'all');
        return a
    }
    const launchPath=s=>['atlas','halfworld'].includes(s.key)?'halfworld.html':s.demo;
    function printThumb(path){
        const study=trialFor(path),ref=study?featuredPose(study):prints.get(path);if(!ref)return null;
        const box=el('span','record-img'),img=el('img');
        img.alt='';img.src=ref.sheet;img.loading='lazy';img.onerror=()=>box.remove();
        img.style.cssText='width:'+100*ref.columns+'%;height:'+100*ref.rows+'%;left:'+(-ref.x*100)+'%;top:'+(-ref.y*100)+'%';
        return put(box,img)
    }
    // Each plate compares two actual frames of OD-B13-S01. Links pin the evidence to
    // that revision. In particular, take2 is the old cut and the published film is newer.
    const homecoming='films/odyssey/OD-B13-S01-performed.mp4';
    const takes='films/odyssey/takes/OD-B13-S01/';
    const playDrawing='halfworld.html?scene=OD-B13-S01';
    const blindPath='odyssey/keyframes/blind/';
    const ithacaSteps=[
        {
            key:'drawing',rev:'7c4c791',short:'Drawing',title:'The king disappears',
            captions:['22 s · The king stands alone','29 s · The crew carries him'],
            alt:'In the halftone harbour, the single standing figure on the right disappears as the crew changes formation.',
            note:'At 24 seconds Odysseus vanishes. Halfworld switches from a drawing of a standing man to a drawing of the crew carrying him. Can you pick him out?',
            links:[['Play Halfworld',playDrawing],['Scene code','odyssey-production/halfworld/scenes/OD-B13-S01.mjs#L95-L121']]
        },{
            key:'bricks',rev:'f36b753',short:'Bricks',title:'Five frames pass inspection',
            captions:['On the ship · Frame 3','On the beach · Frame 5'],
            alt:'The man in pink lies on deck. On shore he is partly hidden by a sailor, a chest and the dark foreground.',
            note:'The brick version had to show a man going home without waking up. All five stills passed the checks that day. The software could locate him in the picture. Could a stranger?',
            links:[['Five frames','odyssey/keyframes/OD-B13-S01/sheet.jpg'],['Test results','odyssey/keyframes/OD-B13-S01/report.json']]
        },{
            key:'reader',rev:'ed3301a',short:'Reader',title:'A reader sees treasure',
            captions:['“Sailors discovering or considering a treasure”','“A sleeper left on a shore with treasure beside him”'],
            alt:'First, a sailor and the chest block the man in pink. In the revision his full body lies under the tree alongside the chest.',
            note:'The sailors are bringing Odysseus home asleep. Without titles, AI readers missed the action in all five stills. The team moved a sailor and laid out a rug. The next reader named Ithaca.',
            links:[['First reading',blindPath+'round-1.md?plain=1#L272-L274'],['Second reading',blindPath+'round-2-OD-B13-S01.json#L56-L66']]
        },{
            key:'camera',rev:'bd1f5e2',short:'Camera',title:'The camera hits a rock',
            captions:['Take 1 · Inside the rock','Take 2 · A clear path'],
            alt:'At 35 seconds a wall of grey studs hides the crew on the left. In the second take we can see both sailors.',
            note:'Follow the sailor from the deck to the shore. The first camera went straight into a rock. The new camera code checked the route every 1.25 seconds and chose a different shot.',
            clip:true,links:[['Take 1',takes+'take1.mp4#t=31'],['Take 2',takes+'take2.mp4#t=31']]
        },{
            key:'shore',rev:'ceb1358',short:'Reshoot',title:'The sleeper sinks into the set',
            captions:['Take 2 · Only the feet show','Reshoot · Above the rug'],
            alt:'In the first frame a pair of feet sticks out of the pink rug. In the revision the body is visible from the foot of the bed.',
            note:'His legs sank into the dock and his body into the rug. Raising him brought visible clipping down from 10.5 seconds to zero. Can you tell he’s asleep?',
            clip:true,links:[['Take 2',takes+'take2.mp4#t=37'],['Reshoot',homecoming+'#t=37'],['Audit','odyssey/metis/clip/OD-B13-S01.json']]
        }
    ];
    const revision=h=>entries.find(c=>c.sha.startsWith(h));
    const storyStage=k=>ithacaSteps.find(s=>s.key===k);
    function findStory(query){
        const q=clean(query);
        if(q.length<3)return '';
        const common='home to ithaca odysseus homer odyssey convoy b13 s01 film dev story development the encounter of the encounter making';
        const hits=ithacaSteps.filter(s=>q.split(' ').every(t=>clean([common,s.rev,s.title,s.note,s.key,...s.captions].join(' ')).includes(t)));
        return (hits.includes(ithacaSteps[2])?ithacaSteps[2]:hits[0])?.key||''
    }
    function storyAddress(key){
        const u=new URL(location.href);u.search='';u.hash='';
        u.searchParams.set('encounter',key);
        if(palette!=='plan')u.searchParams.set('palette',palette);
        return u.href
    }
    function storyJump(label,key,cls=''){
        const a=aLink(label,storyAddress(key),cls);
        a.onclick=e=>{
            if(e.button||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
            e.preventDefault();closeTools(false);enter({page:'home',encounter:key,focus:''});
            wall.querySelector('[aria-current=step]')?.focus({preventScroll:true})
        };
        return a
    }
    function lessonAddress(id){
        const url=new URL(location.href);url.search='';url.hash='';
        url.searchParams.set('study',id);
        if(studyResults.has(id))url.searchParams.set('pose','b');
        return url.href
    }
    function studyJump(id,label){
        const link=aLink(label,lessonAddress(id),'study-jump');
        link.onclick=e=>{
            if(e.button||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
            e.preventDefault();closeTools(false);enter({page:'home',study:id});
            wall.querySelector('.study-key[aria-current]')?.focus({preventScroll:true})
        };
        return link
    }
    function editorAddress(s){
        const key=s.id==='hello'?'gold':s.id;
        return editors[key]?editors[key]+'?study='+s.id+(studyResults.has(s.id)?'&pose=b':''):s.path
    }
    function positionFrame(img,ref){
        const {x,y,columns,rows,sheet}=ref;
        Object.assign(img.style,{position:'absolute',left:(-100*x)+'%',top:(-100*y)+'%',width:(100*columns)+'%',height:(100*rows)+'%',maxWidth:'none',objectFit:'fill'});
        if(img.dataset.sheet!==sheet){img.dataset.sheet=sheet;img.src=sheet}
    }
    function modelImage(n){
        const img=el('img');img.alt='';img.draggable=false;
        positionFrame(img,frameOf(n));return img
    }
    function download(name,text){
        const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
        const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000)
    }
    function briefing(s){
        if(s.id==='brick')return firstBrief();
        const done=studyResults.has(s.id),both=done||s.id==='nabugo'||s.id==='world';
        return ['Tractor DC / '+s.name+' / '+s.headline,
            done?'Review the proposed change against the original. Explain what you would keep or undo.':'Work on a copy. Return a short, checkable proposal before any edits.',
            s.task,
            'Distinguish observations from inferences. Cite the exact placements you used. Flag any uncertainty about parts you cannot resolve.',
            'Original tool: '+new URL(s.path,'https://hartswf0.github.io/tractor-dce-gyo/').href,
            s.id==='hello'?'The torso shortcut: https://github.com/hartswf0/tractor-dce-gyo/blob/'+archive.sha+'/ldraw/parts/973c01.dat\n'+torsoSource:'',
            'INPUT A',labs.model(s.id,false),both?'COMPARISON B\n'+labs.model(s.id,true):''].filter(Boolean).join('\n\n')
    }
    // Shortcuts count as one placement even when the library supplies several components.
    const torsoSource="0 Minifig Torso with Arms and Yellow Hands\n0 Name: 973c01.dat\n0 Author: Magnus Forsberg [MagFors]\n0 !LDRAW_ORG Shortcut UPDATE 2020-02\n0 !LICENSE Licensed under CC BY 4.0 : see CAreadme.txt\n\n0 BFC CERTIFY CCW\n\n0 !KEYWORDS ldd partnumber 76382\n\n0 !HISTORY 2020-09-05 [PTadmin] Official Update 2020-02\n\n\n1 16 0 0 0 1 0 0 0 1 0 0 0 1 973.dat\n1 16 -15.552 9 0 0.985 -0.17 0 0.17 0.985 0 0 0 1 3818.dat\n1 16 15.552 9 0 0.985 0.17 0 -0.17 0.985 0 0 0 1 3819.dat\n1 14 -23.6904 26.774 -9.8982 0.985 -0.1202 0.1202 0.17 0.6964 -0.6964 0 0.707 0.707 3820.dat\n1 14 23.6904 26.774 -9.8982 0.985 0.1202 -0.1202 -0.17 0.6964 -0.6964 0 0.707 0.707 3820.dat\n";
    const evidence={
        hello:'hello-world.mpd#L282-L293',gold:viewerDir+'GOLD-PHILOSOPHY.md',grace:'GRACE-EDITOR-PHILOSOPHY.md',
        courage:'COURAGE-SKELETON-PIPELINE.md',frank:'pattern-glossary.html#L1050-L1072',
        homer:'HOMER-STUDIO-OLOG.md',mento:'MENTO-HOMER-OLOG.md',weaver:'WAG-UNIFIED-WEAVER-OLOG.md',nabugo:'NABUGO.md'
    };
    function devBridge(){
        const lead=el('p','through-line study-line');
        lead.append(el('strong','','Tools  '),'The “-ators” assemble people, vehicles and places. Gold edits text. Grace previews incomplete builds. Courage checks positions. Homer connects the tools. Mento frames shots. Ball Jar pairs editor and camera.');
        const loop=el('span','work-loop');
        loop.append(el('strong','','AI loop  '),aLink('One prompt',fileURL('prompt-library/LEGOS-GPT_Grace-Master-Builder.poml')),' outlines a scene. A second writes the model. After you check the build, a fresh reader sees only the image. ',storyJump('See what it missed →','reader'));
        lead.append(loop);
        return lead
    }
    function searchStudy(q){
        q=clean(q);if(!labs||!q)return;
        const alt={baljar:'jar',balljar:'jar','bal jar':'jar',ator:'cast',ators:'cast',aters:'cast',subassembly:'cast',trace:'courage',traces:'nabugo',loop:'nabugo',loops:'nabugo',prompt:'hello',prompts:'hello',ldraw:'brick',threejs:'brick','three js':'brick',vehicle:'vehicle',vehiculator:'vehicle',minifigurator:'cast',sceneerator:'scene',movieator:'movie',locationator:'place',worldinator:'world',minto:'mento',golden:'gold',characterator:'cast',minifig:'cast','ball jar':'jar','four arms':'hello','hello world':'hello',swiss:'frank',frank:'frank','grace editor':'grace','courage editor':'courage','gold editor':'gold'};
        return trial(alt[q])||experiments.find(s=>[s.id,clean(s.name),clean(s.path.split('/').pop().replace(/.html$/,''))].includes(q))
    }
    function workingExample(first,filtered=false){
        const box=el('article','study'),main=el('div','study-body'),visual=el('div','study-visual');
        box.setAttribute('aria-label','Build one brick, then explore the development of the tools');
        const strip=el('nav','study-strip'),rail=el('div','study-rail');
        strip.setAttribute('aria-label','Studies by first commit. Use arrow keys or move along the pictures.');
        const note=el('div','study-note'),top=el('div','study-top'),name=el('strong'),date=el('a'),title=el('h2'),why=el('p');
        const status=el('figcaption'),figure=el('figure'),photo=el('button','study-photo'),large=modelImage(0);
        const pins=el('span','study-dots'),pose=el('span','study-pose');
        pins.setAttribute('aria-hidden','true');
        const action=press('',toggle,'study-do'),save=press('',()=>active.id==='brick'?download('first-build.mpd',kit.linesToModel(firstBuild.lines)):download(active.id+'-'+(isB()?'b':'a')+'.mpd',labs.model(active.id,isB())),'study-save');
        const brief=press('Copy AI brief',copyBrief,'study-brief');
        brief.title='Copy the task, checks and model text to your clipboard. Nothing is sent.';
        const launch=el('a'),ref=el('a'),tools=el('div','study-links'),actions=el('div','study-actions');
        const meter=el('span','study-meter'),live=el('span','study-live');live.setAttribute('role','status');
        const choices=[];
        const receipt=el('div','study-record'),request=el('div','study-request');
        const primer=primerUI({launch,ref,save,brief,cleanState,receipt,request});
        const film=el('img','study-motion');
        film.alt='';film.draggable=false;film.hidden=true;
        let anim=0;
        function showFrame(s,n){
            n+=(s.id==='jar'?12:0);
            positionFrame(film,{sheet:'hello-camera.webp',x:n%4,y:Math.floor(n/4),rows:6,columns:4});
            film.hidden=false
        }
        function rotate(s,b){
            if(!['jar','mento'].includes(s.id)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
            const start=performance.now();
            function draw(now){
                if(!box.isConnected||active!==s)return;
                const n=Math.floor((now-start)/48);
                if(n>=12){film.hidden=true;return}
                showFrame(s,b?n:11-n);
                anim=requestAnimationFrame(draw)
            }
            anim=requestAnimationFrame(draw)
        }
        let active=first,timer=0,drag=null,copied=0,blockUntil=0;
        function isB(){return studyResults.has(active.id)}
        function cleanState(){
            clearTimeout(copied);brief.textContent='Copy AI brief';live.textContent=''
        }
        function keepStep(){
            if(!filtered){
                ui.study=active.id;ui.pose=isB()?'b':'a';
                if(ui.encounter)delete ui.encounter;
                sync();
            }
        }
        function updateView(){
            cancelAnimationFrame(anim);film.hidden=true;
            const s=active,b=isB(),n=s.frame+Number(b),row=s.sha?revision(s.sha):null;
            if(['mento','jar'].includes(s.id)&&!film.src)film.src='hello-camera.webp';
            box.dataset.study=s.id;box.dataset.pose=b?'b':'a';
            name.textContent=s.name;
            const start=s.id==='brick';
            photo.hidden=status.hidden=action.hidden=date.hidden=start;
            title.textContent=s.headline;why.textContent=s.why;save.textContent='Save MPD';
            request.replaceChildren();receipt.replaceChildren();
            primer.show(start);
            if(!start){
            request.append(el('b','','Example prompt '),'“'+s.request+'”');
            receipt.append(el('b','','Record '),s.record);
            if(s.id==='courage')receipt.append(' ',aLink('See the JSON ↗︎',fileURL('test-wag_gold_scene_1_2025-11-21_16-25-59.json')));
            if(s.id==='nabugo')receipt.append(' ',aLink('Seven real runs ↗︎',fileURL('arena-traces.json')));
            if(s.id==='hello')receipt.append(' ',aLink('Builder prompts ↗︎',fileURL('prompt-library/LEGOS-GPT_Grace-Master-Builder.poml')));
            date.textContent=dateLabel(row.date)+' ↗︎';date.href=gh+'commit/'+row.sha;
            date.title='First record of '+({cast:'Minifigurator v1',frank:'Swiss and Frank'}[s.id]||s.name)+' · '+s.sha+' · '+row.msg;
            date.setAttribute('aria-label',date.title+' · '+dateLabel(row.date));
            photo.setAttribute('aria-label',(b?'Undo · ':'')+s.act);
            photo.title=b?'Undo this study change':s.act;
            large.alt=s.name+' · '+(b?s.b:s.a);positionFrame(large,frameOf(n));
            status.textContent=b?s.b:s.a;
            action.textContent=b?'Undo':s.act;
            action.setAttribute('aria-label',b?'Undo · '+s.act:s.act);
            save.title='Download the current LDraw file · '+labs.pose(s.id,b).m.length+' placements';
            if(s.id==='hello')save.title=b?'Save the tutorial with six lines removed':'Save the original Hello World tutorial';
            launch.href=editorAddress(s);
            launch.textContent=(s.id==='hello'?'Open in Gold':s.id==='cast'?'Open Minifigurator 2':editors[s.id]?'Edit in '+s.name:'Open '+s.name)+' ↗︎';
            const file=(evidence[s.id]||s.path).split('#');
            ref.textContent='Source ↗︎';ref.href=fileURL(file[0])+(file[1]?'#'+file[1]:'');
            ref.title=file.join('#');
            pins.replaceChildren();
            for(const [x,y] of labs.pose(s.id,b).points){
                const dot=el('i');dot.style.left=x+'%';dot.style.top=y+'%';pins.append(dot)
            }
            pose.textContent=s.id==='hello'&&!b?'Cast · exploded view':s.id==='grace'&&!b?'Missing part':s.id==='jar'?(b?'Mento · side':'Mento · front'):'Study '+pad(s.i+1);
            }
            meter.textContent=pad(s.i+1)+' / '+experiments.length;
            for(const [i,key] of choices.entries()){
                const k=experiments[i],dist=Math.abs(s.i-i);
                key.dataset.size=Math.min(3,dist);
                key.tabIndex=dist===0?0:-1;
                if(dist===0)key.setAttribute('aria-current','step');else key.removeAttribute('aria-current');
                key.classList.toggle('revised',studyResults.has(k.id));
                positionFrame(key.querySelector('img'),dist===0||studyResults.has(k.id)?stageFrame(k):featuredPose(k));
                key.href=lessonAddress(k.id);
            }
        }
        function centre(i){
            const q=choices[i];
            const x=q.offsetLeft-rail.clientWidth/2+q.offsetWidth/2;
            rail.scrollLeft=Math.min(rail.scrollWidth-rail.clientWidth,Math.max(0,x))
        }
        function switchTo(i,how){
            clearTimeout(timer);i=Math.min(choices.length-1,Math.max(0,i));
            if(choices[i]&&active!==experiments[i]){
                active=experiments[i];cleanState();updateView();
                if(how!=='hover')say(active.name+' · '+active.headline)
            }
            if(how==='keys'||how==='swipe'||how==='step'||how==='tap')centre(i);
            if(how==='keys')choices[i].focus({preventScroll:true});
            keepStep()
        }
        function toggle(){
            if(active.id==='brick')return;
            clearTimeout(timer);
            if(isB())studyResults.delete(active.id);else studyResults.add(active.id);
            cleanState();updateView();keepStep();rotate(active,isB());say(status.textContent)
        }
        async function copyBrief(){
            const which=active,text=briefing(which);
            let ready=false;
            try{await navigator.clipboard.writeText(text);ready=true}catch{
                const area=el('textarea');area.value=text;area.readOnly=true;
                area.style.cssText='position:fixed;top:0;left:-200vw;opacity:0';
                document.body.append(area);area.select();
                try{ready=document.execCommand('copy')}catch{}
                area.remove();brief.focus({preventScroll:true})
            }
            if(!ready)download(which.id+'-brief.txt',text);
            if(active!==which)return;
            clearTimeout(copied);brief.textContent=ready?'Brief copied':'Brief saved';
            live.textContent=which.name+' · '+brief.textContent;
            copied=setTimeout(cleanState,2600)
        }
        for(const e of [launch,ref,date])e.addEventListener('click',remember);
        photo.type='button';photo.append(large,film,pins,pose);
        photo.onclick=()=>{if(performance.now()>blockUntil)toggle()};
        photo.onpointerdown=e=>{
            if(e.button!==0)return;
            drag=[e.clientX,e.clientY,active.i];photo.setPointerCapture(e.pointerId)
        };
        photo.onpointermove=e=>{
            if(!drag)return;
            const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
            if(Math.abs(dx)<24||Math.abs(dx)<Math.abs(dy))return;
            blockUntil=performance.now()+600;
            const delta=Math.sign(dx)*(1+Math.floor((Math.abs(dx)-24)/Math.max(52,photo.clientWidth/5)));
            switchTo(drag[2]-delta,'swipe')
        };
        photo.onpointerup=()=>{if(drag&&active.i!==drag[2])blockUntil=performance.now()+500;drag=null};
        photo.onpointercancel=()=>{drag=null};
        // A finger on the rail scrubs the surrounding examples without opening a tool.
        let scrub=null;
        rail.onpointerdown=e=>{
            if(e.button!==0)return;
            clearTimeout(timer);scrub={x:e.clientX,left:rail.scrollLeft,index:active.i,moved:false}
        };
        rail.onpointermove=e=>{
            if(!scrub||(!scrub.moved&&Math.abs(e.clientX-scrub.x)<8))return;
            scrub.moved=true;rail.setPointerCapture(e.pointerId);
            const step=choices[1].offsetLeft-choices[0].offsetLeft;
            if(rail.scrollWidth>rail.clientWidth+1){
                const shift=scrub.x-e.clientX;
                rail.scrollLeft=scrub.left+shift;
                switchTo(scrub.index+Math.round(shift/step),'scrub')
            }else{
                const rect=rail.getBoundingClientRect();
                switchTo(Math.floor((e.clientX-rect.left)/step),'scrub')
            }
        };
        rail.onpointerup=()=>{if(scrub?.moved)centre(active.i);scrub=null};
        rail.onpointercancel=()=>{scrub=null};
        for(const s of experiments){
            const key=aLink('',lessonAddress(s.id),'study-key');
            key.title=s.name+' · '+s.headline;key.setAttribute('aria-label',key.title);
            key.dataset.focus='study-'+s.id;
            key.draggable=false;
            key.append(put(el('span','study-mini'),modelImage(s.frame)),el('span','study-label',s.label),el('small','study-verb',s.verb));
            key.onpointermove=e=>{
                if(e.pointerType!=='mouse'||drag||scrub||e.buttons||active===s||document.activeElement===primer.line)return;
                clearTimeout(timer);timer=setTimeout(()=>{if(key.isConnected&&key.matches(':hover'))switchTo(s.i,'hover')},140)
            };
            key.onpointerleave=()=>clearTimeout(timer);
            key.onclick=e=>{
                if(e.button||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey)return;
                e.preventDefault();switchTo(s.i,'tap')
            };
            key.onkeydown=e=>{
                const i={ArrowRight:s.i+1,ArrowLeft:s.i-1,Home:0,End:experiments.length-1}[e.key];
                if(i!=null){e.preventDefault();e.stopPropagation();switchTo(i,'keys')}
                if(e.key===' '){e.preventDefault();toggle()}
            };
            choices.push(key);rail.append(key)
        }
        const prev=press('‹',()=>switchTo((active.i+choices.length-1)%choices.length,'step'),'study-nav');
        prev.setAttribute('aria-label','Previous study');
        const next=press('›',()=>switchTo((active.i+1)%choices.length,'step'),'study-nav');
        next.setAttribute('aria-label','Next study');
        strip.append(prev,rail,next);
        top.append(name,date);
        actions.append(action,save,brief);
        tools.append(launch,ref,live);
        figure.append(primer.holder,photo,status);visual.append(figure,receipt);
        note.append(top,title,why,request,primer.tools,actions,tools);
        main.append(visual,note);
        const label=el('div','study-heading');
        label.append(el('span','','Digital LEGO workshop'),meter,el('small','wide-hint','Edit a brick, assemble a cast, film a scene. Tools in order of first commit.'),el('small','touch-hint','Swipe to compare'),aLink('Field guide ↗︎',gh+'blob/main/hello-world-notes.md'));
        if(one('guide-copy')){
            const read=label.querySelector('a'),url=new URL(location.href);
            url.search='';url.hash='guide';read.href=url.href;
            read.textContent='Field guide';read.classList.remove('out-link');read.dataset.focus='field-guide';
            read.onclick=e=>{
                if(e.button||e.shiftKey||e.metaKey||e.ctrlKey||e.altKey)return;
                e.preventDefault();enter({page:'field'})
            };
        }
        box.append(label,strip,main);
        updateView();
        if(window.ResizeObserver){
            const fit=new ResizeObserver(()=>{if(rail.isConnected)centre(active.i);else fit.disconnect()});
            fit.observe(rail)
        }
        requestAnimationFrame(()=>{if(rail.isConnected)centre(active.i)});
        return box
    }

    function throughLine(){
        const p=el('p','through-line');
        const link=(key,label)=>{const a=aLink(label,launchPath(systemFor(key)));a.addEventListener('click',remember);return a};
        if(labs)p.append(studyJump('hello','Hello World'), ' tests what a part name brings with it. ');
        p.append(link('courage','Courage'),' traces bricks to code. ',link('word','Word to World'),' reads a model back as text. ',link('halfworld','Halfworld'),' stages Homer. In ',link('worldtext','Worldtext'),', speech builds a shield.');
        return p
    }
    function historyStrip(){
        const area=el('article','encounter'),intro=el('div','story-index'),stage=el('div','story-stage');
        area.setAttribute('aria-label','Development story · The making of Home to Ithaca');
        const top=el('div','story-title'),title=el('h2','','Home to Ithaca');
        const film=aLink('Watch 44 s',homecoming,'story-film');film.prepend(icon('play'));film.title='Watch the finished film with sound';film.addEventListener('click',remember);
        top.append(el('small','','The Odyssey  /  XIII  ·  2026'),title,film);
        const path=el('nav','story-path');path.setAttribute('aria-label','Five moments in development');
        intro.append(top,path);
        const buttons=[],body=el('div','story-copy');
        let player=null,watch=null;
        const shut=()=>{
            watch?.disconnect();watch=null;
            if(player){player.onplaying=player.onended=player.onpause=player.onerror=null;player.pause();player.removeAttribute('src');player.load();player.remove();player=null}
        };
        function display(s,move=false){
            shut();stage.replaceChildren();body.replaceChildren();
            const i=ithacaSteps.indexOf(s),c=revision(s.rev);
            if(move){
                ui.encounter=s.key;
                if(ui.expanded){ui.expanded='';ui.group='';ui.y=0;ui.focus='step-'+s.key;delete ui.mark;sync();render(true);return}
                delete ui.mark;
                if(ui.page==='home'){ui.focus='step-'+s.key;ui.y=0;region().scrollTop=0}
                sync()
            }
            buttons.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
            const image=el('img'),pair=s.clip?press('',compare,'story-pair has-clip'):el('div','story-pair');
            const media='ithaca/'+s.key;
            image.width=1216;image.height=342;image.alt=s.alt;image.src=media+'.webp';
            const label=el('span','story-replay','Play both · 6 s');
            image.onerror=()=>{image.hidden=true;pair.append(el('span','frame-alt',s.alt))};
            const state=(text,on)=>{
                label.textContent=text;pair.setAttribute('aria-label',text+' · '+s.title);
                pair.setAttribute('aria-pressed',String(on))
            };
            function compare(){
                stopScreening();
                if(!player){
                    const v=player=el('video','paired-video');
                    v.muted=true;v.playsInline=true;v.setAttribute('aria-hidden','true');v.hidden=true;
                    v.onplaying=()=>{if(player===v){v.hidden=false;state('Pause',true)}};
                    v.onpause=()=>{if(player===v)state(v.ended?'Replay both':'Resume',false)};
                    v.onended=()=>{if(player===v)state('Replay both',false)};
                    v.onerror=()=>{if(player!==v)return;shut();state('Retry both',false);feedback('Comparison unavailable. Both cuts are linked below.')};
                    pair.insertBefore(v,label);v.src=media+'.webm';
                    if('IntersectionObserver' in window){
                        watch=new IntersectionObserver(rows=>{if(!pair.isConnected){watch?.disconnect();return}if(!rows[0].isIntersecting)v.pause()});
                        watch.observe(pair)
                    }
                }
                if(!player.paused){player.pause();return}
                const current=player;state('Stop',true);
                current.play().catch(()=>{if(player===current&&!current.error)state('Play both · 6 s',false)})
            }
            pair.append(image);
            if(s.clip){pair.append(label);state(label.textContent,false)}
            const caps=put(el('div','story-caps'),...s.captions.map(t=>el('span','',t)));
            const note=el('p','',s.note);
            const links=el('div','story-links');
            for(const [name,file] of s.links){
                const url=file.startsWith('films/')||file===playDrawing?file:gh+'blob/'+c.sha+'/'+file;
                const a=aLink(name+' ↗︎',url);a.addEventListener('click',remember);links.append(a)
            }
            const proof=aLink(s.rev+' ↗︎',gh+'commit/'+c.sha,'story-commit');
            proof.title=c.msg;proof.setAttribute('aria-label','View commit '+s.rev+' · '+s.title);proof.addEventListener('click',remember);
            links.append(proof);
            body.append(caps,note,links);stage.append(pair,body);
            if(move)say(s.title+'. '+s.note)
        }
        ithacaSteps.forEach((s,i)=>{
            const day=dateLabel(revision(s.rev).date).replace(/ 2026$/,'').replace('Sept','Sep');
            const a=aLink('',storyAddress(s.key),'story-step');
            a.dataset.focus='step-'+s.key;
            a.setAttribute('aria-label',day+' 2026 · '+s.title);
            a.append(el('time','',day),el('span','long-name',s.title),el('span','short-name',s.short));
            a.onclick=e=>{
                if(e.button||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
                e.preventDefault();display(s,true)
            };
            a.onkeydown=e=>{
                if(e.altKey||e.metaKey||e.ctrlKey)return;
                const n=buttons.length;
                const j=({ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1})[e.key];
                if(j===undefined)return;
                e.preventDefault();buttons[j].focus({preventScroll:true});display(ithacaSteps[j],true)
            };
            buttons.push(a);path.append(a)
        });
        display(storyStage(ui.encounter)||storyStage('reader'));
        area.append(intro,stage);
        return area
    }
    function historyMatches(q){
        const matches=only(q,systems),found=only(q,files),n=found.length;
        if(['history','commit history','code','infrastructure','technical infrastructure','technical systems','history code'].includes(clean(q))){
            return put(el('div','record-matches'),recordLink('History & code · '+systems.length+' systems →',clean(q)==='commit history'?{scope:'changes'}:{}))
        }
        if(!matches.length&&!n){
            if(clean(q).length<4)return null;
            const changes=only(q,entries);
            if(!changes.length)return null;
            const hit=el('div','record-matches');
            if(changes.length===1){
                const c=changes[0];
                return put(hit,aLink(c.sha.slice(0,7)+' · '+c.msg+' ↗︎',gh+'commit/'+c.sha,'hit-record'))
            }
            hit.append(recordLink(many(changes.length,'commit')+' in History & code →',{q,scope:'changes'}));
            return hit
        }
        const row=el('div','record-matches');
        const text=[matches.length?many(matches.length,'system'):'',n?many(n,'file'):''].filter(Boolean).join(' · ');
        const a=recordLink('',{q,scope:matches.length?'systems':'files'});
        a.append(el('strong','','History & code'),el('span','',text),icon('arrow'));row.append(a);
        if(!matchList().some(matchesProject=>matchesProject.path)){
            row.classList.add('code-only');
            for(const s of matches.slice(0,3)){
                const link=recordLink('',{system:s.key},'hit-record');
                const img=printThumb(launchPath(s));if(img)link.append(img);
                link.append(put(el('div'),el('strong','',s.name),el('small','',turningPoint(s.key)?.line||s.why)));row.append(link)
            }
            for(const f of found.sort((a,b)=>b.cids.length-a.cids.length).slice(0,5)){
                const link=recordLink('',{file:f.path},'hit-record');
                link.append(put(el('div'),el('strong','',f.path),el('small','',many(f.cids.length,'commit')+' · '+fmtCount(f.lines)+' lines')));row.append(link)
            }
        }
        return row
    }
    function traceState(p){
        const state={page:'history',q:p.get('q')||''};
        for(const k of ['file','system','scope','month','sort'])if(p.has(k))state[k]=p.get(k);
        if(!fileIndex.has(state.file))delete state.file;
        if(!systemFor(state.system))delete state.system;
        if(!activityMonths.includes(state.month))delete state.month;
        return state
    }
    function exportTable(mode,rows){
        const csv=[mode==='changes'?['revision','date','subject','link']:
            ['name','first_seen','last_changed','commits','nonblank_lines','direct_references','source','type','physical_lines','path_count',...(mode==='systems'?['development_note','change_date','change_url']:[])]];
        for(const r of rows){
            if(mode==='changes'){csv.push([r.sha,r.date,r.msg,gh+'commit/'+r.sha]);continue}
            const t=r.name&&turningPoint(r.key);
            csv.push([r.name||r.path,r.date,r.last,r.cids.length,r.lines,r.refs.length,fileURL(r.main?.path||r.path),r.type||'System',r.raw??'',r.ids?.length||1,...(mode==='systems'?[t?.line||'',t?.c.date||'',t?gh+'commit/'+t.c.sha:'']:[])])
        }
        const escape=x=>'"'+String(x).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
        const data=csv.map(row=>row.map(escape).join(',')).join('\r\n');
        const url=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'})),link=aLink('',url);
        link.download='Tractor-DC-'+mode+'-'+archive.sha.slice(0,7)+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
    }
    function traceView(){
        const sys=systemFor(ui.system),file=fileIndex.get(ui.file),scope=file||sys;
        const filesHere=sys?sys.ids.map(i=>files[i]):files;
        const modes=file?['changes','uses']:sys?['files','changes','uses']:['systems','files','changes'];
        const mode=modes.includes(ui.scope)&&(ui.scope!=='uses'||scope?.refs.length)?ui.scope:modes[0];
        const names={systems:'Systems',files:'Files',changes:'Commits',uses:'Used by'};
        const change=(opts,focus)=>update({...opts,limit:0},focus);
        const homeBtn=button('Index',reset,'folder','return');
        const prev=closeBtn();prev.dataset.focus='record-back';
        mast('History & code',at?[prev,homeBtn]:[homeBtn],true);
        query.placeholder=mode==='changes'?'Find a commit, date or file':mode==='systems'?'Find a system, tool or project':'Find a file or folder';
        query.setAttribute('aria-label',query.placeholder);
        const surface=el('div','trace'),rail=el('aside','trace-rail'),area=el('div','trace-work'),scroller=el('div','trace-roll scrollarea');
        rail.setAttribute('aria-label','Repository activity');
        const homeLink=recordLink('History & code',{},'trace-home');
        rail.append(homeLink);
        const intro=el('div','trace-meta');
        intro.append(aLink(fmtCount(archive.total)+' commits ↗︎',gh+'commits/'+archive.sha+'/'),el('span','',fmtCount(files.length)+' files'));
        rail.append(intro);
        const months=put(el('nav','trace-months'),el('span','rail-label','Active months'));
        months.setAttribute('aria-label','Filter by commit month');
        const monthOption=(m,n)=>{
            const b=press('',()=>change({month:ui.month===m?'':m},'m'+m),'stamp');
            b.setAttribute('aria-pressed',(ui.month||'')===m);b.dataset.focus='m'+m;
            b.append(el('span','',m?monthName(m):'All dates'));
            if(m){
                const bar=el('i');bar.style.setProperty('--span',100*n/Math.max(...monthCounts)+'%');
                b.append(bar,el('span','',fmtCount(n)));b.title=n+' non-merge commits across the repository'
            }
            return b
        };
        months.append(monthOption('',0));activityMonths.forEach((m,i)=>months.append(monthOption(m,monthCounts[i])));rail.append(months);
        const method=put(el('details','trace-key'),el('summary','','How to read the counts'));
        const note='This snapshot covers the main branch through '+archive.sha.slice(0,7)+'. The total includes merges. Dates and change counts use the '+fmtCount(entries.length)+' non-merge commits and their committer dates. A month filters records by activity. The totals on each row cover its full history here.';
        const note2='The date beneath each development note links to that specific change. First seen means the earliest change at this path, including imports. A move begins a new path. Systems are selected groups of files and may overlap. A commit counts once per group. Open a system to inspect its exact scope.';
        const note3='Lines count nonblank physical lines, including markup, comments and embedded data. Identical files count once per system. Files include HTML, JS, TS, CSS, Python, shell and workflows, including snapshots and libraries. Art, models, agent folders and the generated index are outside the count.';
        const note4='Used by counts other files with matching local script, stylesheet, JavaScript or Python import references. Literal paths can miss generated loads or match inactive code. The count measures references, not visits.';
        for(const t of [note,note2,note3,note4])method.append(el('p','',t));
        method.append(aLink('See the counting script ↗︎',gh+'blob/main/tools/manifest_history.py'));
        rail.append(method);
        const controls=el('div','trace-tools');
        const tabs=el('div','trace-modes');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','History view');
        for(const k of modes){
            if(k==='uses'&&!scope.refs.length)continue;
            const b=press(names[k],()=>change({scope:k,sort:'',q:''},'scope-'+k));
            b.dataset.focus='scope-'+k;b.setAttribute('aria-pressed',mode===k);tabs.append(b)
        }
        controls.append(tabs);
        const pool=mode==='systems'?systems:mode==='files'?filesHere:mode==='uses'?scope.refs.map(i=>files[i]):scope?scope.cids.map(i=>entries[i]):entries;
        const wordList=clean(ui.q).split(' ').filter(Boolean);
        let list=pool.filter(r=>{
            if(ui.month&&!(mode==='changes'?r.date.startsWith(ui.month):r.cids.some(i=>entries[i].date.startsWith(ui.month))))return false;
            return wordList.every(w=>r.terms.includes(w)||(mode==='changes'&&r.files.some(i=>files[i].terms.includes(w)))||r.paths?.includes(w))
        });
        const options=mode==='changes'?[['last','Latest first'],['first','Earliest first']]:
            [...(mode==='systems'?[['turn','Change date']]:[]),['first','First seen'],['last','Last change'],['commits','Most commits'],['refs','Most references'],['lines','Most lines'],['az','Name']];
        const sort=options.some(v=>v[0]===ui.sort)?ui.sort:mode==='files'||mode==='uses'?'commits':options[0][0];
        list.sort((a,b)=>{
            const main=sort==='turn'?(turningPoint(a.key)?.c.date||a.date).localeCompare(turningPoint(b.key)?.c.date||b.date):sort==='first'?a.date.localeCompare(b.date):sort==='last'?(b.last||b.date).localeCompare(a.last||a.date):
                sort==='commits'?b.cids.length-a.cids.length:sort==='lines'?b.lines-a.lines:sort==='refs'?b.refs.length-a.refs.length:
                (a.name||a.path).localeCompare(b.name||b.path);
            if(main)return main;
            if(mode==='changes')return sort==='first'?a.id-b.id:b.id-a.id;
            if(sys&&sort==='commits')return Number(b===sys.main)-Number(a===sys.main);
            return 0
        });
        const orders=menu('Sort history',options,sort,v=>change({sort:v},'order'));orders.dataset.focus='order';
        const chooseMonth=menu('Commit month',[['','All dates'],...activityMonths.map(m=>[m,monthName(m)])],ui.month||'',v=>change({month:v},'month'));
        chooseMonth.className='trace-dates';chooseMonth.dataset.focus='month';
        controls.append(chooseMonth,orders);
        const info=el('div','trace-title');
        const name=file?file.path:sys?sys.name:mode==='systems'?'What changed in Tractor DC':mode==='files'?'Source files':'Commit history';
        const head=el('h2','',name);head.tabIndex=-1;head.setAttribute('data-start','');
        if(scope){info.append(recordLink('All systems',{},'trace-parent'))}
        info.append(head);
        if(mode==='systems'&&!ui.q&&!ui.month){
            if(labs){
                const thread=el('p','through-line');
                thread.append('In November 2025, ',studyJump('gold','Gold'),' asked what one line could change. ',
                    studyJump('grace','Grace'),' kept missing pieces visible. ',studyJump('courage','Courage'),' traced a misplaced stud back to its authoring line. In 2026, the test moved to ',
                    studyJump('nabugo','a second builder'),' and then ',storyJump('a reader who never saw the instructions','reader'),'.');
                info.append(thread)
            }else info.append(throughLine())
        }
        const links=el('div','trace-links');
        if(scope){
            const path=file?file.path:sys.main.path;
            let demo=file?file.path:launchPath(sys);
            if(file&&(!/\.html?$/i.test(demo)||!file.lines||file.type==='Library'||file.type==='Snapshot'||file.path.includes('/.')||file.path.endsWith('.template.html')))demo='';
            if(sys){
                info.append(el('p','',sys.why));
                const t=turningPoint(sys.key);
                if(t)info.append(put(el('p','trace-turn'),el('span','',t.line),changeLink(t)));
            }
            if(file&&/\/halfworld\/scenes\/OD-B\d+-S\d+\.mjs$/.test(path)){
                links.append(aLink('Play scene','halfworld.html?scene='+path.split('/').at(-1).slice(0,-4),'trace-visit'))
            }
            if(demo)links.append(aLink(file?'Open page ↗︎':systemButton(sys),demo,'trace-visit'));
            links.append(aLink(file?'Source ↗︎':sys.main.path.split('/').at(-1)+' ↗︎',fileURL(path)));
            if(file)links.append(aLink('Git log ↗︎',gh+'commits/'+archive.sha+'/'+path.split('/').map(encodeURIComponent).join('/')));
            if(sys&&['atlas','halfworld'].includes(sys.key))links.append(aLink('Origins ↗︎',sys.demo));
            info.append(el('div','trace-span',dateLabel(scope.date)+(scope.last!==scope.date?' – '+dateLabel(scope.last):'')+' · '+fmtCount(scope.cids.length)+' '+(scope.cids.length===1?'commit':'commits')+' · '+fmtCount(scope.lines)+' lines'+(file?' ('+fmtCount(file.raw)+' with blanks)':' · '+many(scope.ids.length,'file'))+' · '+fmtCount(scope.refs.length)+' references'));
            if(file){
                const related=systems.filter(r=>r.ids.includes(file.id)||r.demo===file.path);
                for(const s of related)links.append(recordLink(s.name,{system:s.key}))
            }
            info.append(links)
        }
        const summary=el('div','trace-summary');
        summary.append(el('span','',fmtCount(list.length)+' '+(mode==='uses'?'referring files':names[mode].toLowerCase())+(ui.month?' · '+monthName(ui.month):'')));
        if(!scope)summary.append(el('span','trace-date','Through '+dateLabel(entries.at(-1).date)));
        if(list.length)summary.append(press('CSV ↓',()=>exportTable(mode,list),'trace-csv'));
        if(ui.month||ui.q)summary.append(press('Clear',()=>change({q:'',month:''}),'text-act'));
        info.append(summary);scroller.append(info);
        if(!list.length){
            const blank=el('div','trace-empty');
            blank.append(el('strong','','No matches here.'));
            if(ui.q&&mode!=='files')blank.append(recordLink('Search all files',{scope:'files',q:ui.q}));
            if(scope)blank.append(recordLink('Browse all systems',{}));
            scroller.append(blank)
        }
        const rows=el('div','trace-list');
        if(mode!=='changes'&&list.length){
            const h=el('div','trace-grid trace-labels');
            h.append(el('span','',mode==='systems'?'System':'File'));
            for(const [key,name] of [[sort==='last'?'last':'first',sort==='last'?'Last change':'First seen'],['commits','Commits'],['lines','Lines'],['refs','Used by']]){
                const b=press(name,()=>change({sort:key},'sort-'+key));b.dataset.focus='sort-'+key;
                b.setAttribute('aria-pressed',key===sort);h.append(b)
            }
            rows.append(h)
        }
        const limit=ui.limit||75;
        for(const r of list.slice(0,limit)){
            if(mode==='changes'){
                const a=aLink('',gh+'commit/'+r.sha,'trace-change');
                a.append(el('span','',dateLabel(r.date)),el('code','',r.sha.slice(0,7)),el('span','',r.msg||'See commit on GitHub'));
                rows.append(a);continue
            }
            const line=el('div','trace-grid trace-item');
            const detail=r.name?{system:r.key}:{file:r.path};
            const a=recordLink('',detail,'trace-record'),text=el('span');
            const path=r.path||r.main.path;
            if(r.name){
                const thumbnail=printThumb(launchPath(r));
                if(thumbnail)a.append(thumbnail);
                else if(!r.demo)a.append(el('span','record-code',r.key==='checks'?'YML':r.key==='metis'?'JS':r.key==='tools'?'JS / PY':'PY'))
            }
            text.append(el('strong','',r.name||path.split('/').at(-1)));
            const parent=path.slice(0,path.lastIndexOf('/')+1);
            const point=r.name&&turningPoint(r.key);
            text.append(el('span','trace-why',point?.line||r.why||[r.type,parent].filter(Boolean).join(' · ')));
            a.append(text);
            const subject=put(el('div','trace-subject'),a);
            const more=el('div','trace-direct');
            if(point)more.append(changeLink(point));
            const src=aLink('Source ↗︎',fileURL(path),'direct-source');
            src.setAttribute('aria-label','Source · '+path);src.addEventListener('click',remember);
            more.append(src);
            const step={halfworld:'drawing',atlas:'drawing',forage:'bricks',tools:'reader',performance:'reader',camera:'camera',making:'camera',metis:'shore'}[r.key];
            if(step)more.append(storyJump('See frames →',step));
            subject.append(more);line.append(subject);
            const d=el('span','trace-first',dateLabel(sort==='last'?r.last:r.date));d.dataset.heading=sort==='last'?'Last change':'First seen';d.title='First seen '+r.date+' · Last change '+r.last;
            line.append(d);
            for(const [n,tab,unit] of [[r.cids.length,'changes','commits'],[r.lines,r.name?'files':'changes','lines'],[r.refs.length,'uses','refs']]){
                const number=n?recordLink(fmtCount(n),{...detail,scope:tab},'trace-number'):el('span','trace-number','0');
                number.dataset.unit=unit;
                if(n){number.setAttribute('aria-label',(r.name||r.path)+' · '+fmtCount(n)+' '+unit);number.dataset.focus+='-'+unit}
                line.append(number)
            }
            let direct=r.name?launchPath(r):'';
            if(!r.name&&/\/halfworld\/scenes\/OD-B\d+-S\d+\.mjs$/.test(path))direct='halfworld.html?scene='+path.split('/').at(-1).slice(0,-4);
            if(direct){
                const label=r.name?systemButton(r):'Play ↗︎';
                const visit=aLink(label,direct,'trace-open');visit.setAttribute('aria-label',label+' · '+(r.name||r.path));
                visit.addEventListener('click',remember);line.append(visit)
            }
            rows.append(line)
        }
        scroller.append(rows);
        if(list.length>limit){
            const more=press('Show next '+Math.min(list.length-limit,75),()=>{
                const y=scroller.scrollTop;update({limit:limit+75},'');
                region().scrollTop=y;wall.querySelectorAll('.trace-item .trace-record,.trace-change')[limit]?.focus({preventScroll:true})
            },'trace-more');scroller.append(more)
        }
        const mobileNote=method.cloneNode(true);mobileNote.classList.add('small-key');scroller.append(mobileNote);
        area.append(controls,scroller);surface.append(rail,area);wall.append(surface);
        say(name+' · '+fmtCount(list.length)+' '+(mode==='uses'?'referring files':names[mode].toLowerCase()))
    }
    function systemButton(r){return r.key==='atlas'||r.key==='halfworld'?'Play ↗︎':'Open ↗︎'}

    function manifest(){
        const filtered=ui.page==='browse';
        boardAt=at;keyIndex=-1;
        mast('Project manifest',[
            button('Plan',()=>enter({page:'plan'}),'plan','to-plan'),
            tool('Guide and colours',()=>enter({page:'manual'}),'book','guide')
        ],true);
        query.placeholder='Find a project, place or action';
        const board=el('div','cabinet'),spine=el('div','spine'),right=el('div','catalog');
        const rail=el('nav','register'),field=el('div','folio-roll scrollarea');
        rail.setAttribute('aria-label','Sections');rail.id='register';
        field.setAttribute('aria-label','Project shelves');field.tabIndex=-1;
        const candidates=filtered?matchList():items;
        const found=filtered?candidates.filter(matches):items;
        const ledger=put(el('div','register-title'),el('span','',many(bins.length,'section')),el('span','',many(found.length,'entry','entries')));
        const indexButton=control('Sections',()=>toggleRegister(),'map','show-map');
        indexButton.append(icon('down'));indexButton.setAttribute('aria-expanded','false');indexButton.setAttribute('aria-controls','register');
        const top=el('div','filters');top.append(indexButton);
        const types=el('div','types');types.setAttribute('role','group');types.setAttribute('aria-label','Filter by activity');
        if(!filtered){
            if(archive){
                const nav=el('div','story-shortcuts');
                const toStory=press('Workshop',()=>{
                    if(ui.encounter&&labs){enter({page:'home'});return}
                    if(board.classList.contains('map-open'))toggleRegister(false);
                    if(ui.expanded){ui.expanded='';ui.group='';ui.y=ui.navY=0;ui.focus='';delete ui.mark;sync();render(true)}
                    else {field.scrollTop=0;ui.y=0;delete ui.mark;sync()}
                    wall.querySelector('[aria-current=step]')?.focus({preventScroll:true})
                });
                toStory.title='Return to the development studies';toStory.dataset.focus='return-story';
                const history=recordLink('History & code',{},'open-records');
                history.title=fmtCount(archive.total)+' commits · '+systems.length+' systems';history.append(icon('arrow'));
                const butter=aLink('Cerebro','cerebro/mental/','cerebro-shortcut');
                butter.title='Cerebro Mental · Hand Butter, Mano Guía and The Keeper';
                history.setAttribute('aria-label','History and code');
                nav.append(toStory,butter,history);types.append(nav)
            }else types.append(el('span','filter-name','Activity'))
        }
        else{
            const activeName=[ui.section?printNames[ui.section]:ui.row>=0?lanes[ui.row].name:'',ui.family,ui.kind?title(ui.kind):''].filter(Boolean).join(' / ');
            const reset=control('',clearFind,'all','end-search');
            reset.append(icon('back'),el('span','','Index'));
            types.append(reset,el('strong','hit-count',(activeName?activeName+' · ':'')+many(found.length,'project')))
        }
        const baseHits=filtered?candidates.filter(it=>(ui.row<0||it.row===ui.row)&&(!ui.section||ui.section===it.section)&&(!ui.family||(ui.family==='picks'?it.entry.hasAttribute('data-pick'):it.entry.dataset.family===ui.family))):items;
        for(const k of keys){
            const count=baseHits.filter(it=>it.kind===k).length;
            if(!count&&ui.kind!==k)continue;
            const btn=control('',()=>showActivity(k),'activity-'+k,'type-key');
            btn.append(el('i'),el('span','',title(k)));btn.dataset.use=k;
            btn.title=title(k)+' · '+count;btn.setAttribute('aria-pressed',ui.kind===k);types.append(btn)
        }
        const mobileChoices=menu('Activity',[['',filtered?'All activities':'Activity'],...keys.filter(k=>baseHits.some(i=>i.kind===k)||ui.kind===k).map(k=>[k,title(k)])],ui.kind,v=>v?showActivity(v):showActivity(ui.kind));
        mobileChoices.className='activity-menu';
        top.append(types,mobileChoices);
        const traceMatches=archive&&ui.q.trim()&&historyMatches(ui.q);
        const storyMatch=archive&&filtered&&findStory(ui.q);
        if(storyMatch)field.append(storyJump('Home to Ithaca  /  '+storyStage(storyMatch).title+' →',storyMatch,'story-result'));
        const lesson=filtered&&archive&&!ui.kind&&searchStudy(ui.q);
        if(archive&&!filtered){
            if(labs&&!ui.encounter)field.append(workingExample(trial(ui.study)||trial('brick')||trial('hello')),devBridge());
            else field.append(historyStrip(),throughLine())
        }else{
            if(lesson)field.append(workingExample(lesson,true));
            if(traceMatches)field.append(traceMatches)
        }
        const pinned=keepers();
        if(pinned.length&&!filtered){
            const bin={id:'pins',label:'Pinned',number:'✳',featured:pinned};
            rail.append(registerButton(bin,pinned));field.append(shelf(bin,pinned,true))
        }
        const groups=bins.map(bin=>[bin,filtered?found.filter(i=>i.section===bin.id):bin.records]);
        for(const [bin,list] of groups)rail.append(registerButton(bin,list));
        if(ui.q)groups.sort((a,b)=>(a[1].length?found.indexOf(a[1][0]):Infinity)-(b[1].length?found.indexOf(b[1][0]):Infinity));
        for(const [bin,list] of groups)if(list.length)field.append(shelf(bin,list,filtered));
        if(!found.length&&!traceMatches&&!storyMatch&&!lesson){
            const empty=el('div','no-match');
            empty.append(el('h2','',ui.q?'No matches for “'+short(ui.q,64)+'”':'No matches'),
                ui.kind&&baseHits.length?press('Show all activities',()=>showActivity(ui.kind),'secondary'):press('Clear search',clearFind,'secondary'));
            field.append(empty)
        }
        if(!filtered){
            const end=el('footer','tail');
            const links=all('#source .top-links a,#source footer a:not([href^="#"])');
            end.append(aLink('World index',worldHome));
            links.forEach((a,i)=>end.append(aLink(['Manifolds','Shield log','Shield films','3D Worm & Office','Monkey Iron'][i]||a.textContent,a.href)));
            end.append(press('Top ↑',()=>{field.scrollTop=0;query.focus({preventScroll:true})}));field.append(end)
        }
        const skip=press('Skip to projects',()=>{(field.querySelector('.sample-link')||field).focus()},'pass-rail');
        spine.append(ledger,rail);right.append(top,field);board.append(spine,right);wall.append(skip,board);
        say(filtered?many(found.length,'match','matches'):many(bins.length,'section')+' · '+many(items.length,'entry','entries'))
    }

    function matchList(){
        const q=clean(ui.q),words=q.split(' ').filter(Boolean);
        const score=it=>{
            if(!q)return it.entry.hasAttribute('data-pick')||it.alias?1:0;
            if(it.titleKey===q||it.aliasKey===q)return 100;
            if(it.titleKey.startsWith(q+' '))return 80;
            if(it.titleKey.startsWith(q)||it.aliasKey.startsWith(q))return 72;
            if(it.titleKey.includes(q))return 65;
            if(words.every(k=>it.titleKey.includes(k)))return 52;
            if(clean(it.path).includes(q))return 40;
            return it.terms.includes(q)?20:0
        };
        return items.filter(it=>words.every(w=>it.terms.includes(w))).map(it=>({it,rank:score(it)})).sort((a,b)=>b.rank-a.rank).map(o=>o.it)
    }
    function results(){
        const found=matchList(),hits=found.filter(matches);
        const frame=el('div','frame browsing'),side=el('div','side'),pane=el('div','pane');
        wall.append(frame);frame.append(side,pane);
        lanes.forEach((l,i)=>{
            const n=found.filter(it=>it.row===i).length;
            const btn=nameplate(i,n,()=>update({row:ui.row===i?-1:i,section:'',family:'',kind:''},'row-'+i),ui.row===i);
            btn.disabled=!n&&ui.row!==i;side.append(put(el('div','band'),btn))
        });
        const head=el('div','tools');
        const groupOptions=[['*','All projects']];
        for(const [i,l] of lanes.entries()){
            groupOptions.push(['r'+i,l.name]);
            if(l.ids.length>1)for(const sec of l.ids)groupOptions.push([sec,'   · '+(names[sec]||sec)])
        }
        const active=ui.section&&lanes[ui.row]?.ids.length>1?ui.section:ui.row>=0?'r'+ui.row:'*';
        const group=menu('Collection or section',groupOptions,active,v=>{
            const row=v==='*'?-1:/^r\d+$/.test(v)?+v.slice(1):lanes.findIndex(l=>l.ids.includes(v));
            update({row,section:projects.some(p=>p.id===v)?v:'',family:'',kind:''},'group')
        });group.dataset.focus='group';
        const options=[['','All activities'],...keys.filter(k=>k===ui.kind||items.some(it=>it.kind===k&&(ui.row<0||it.row===ui.row)&&(!ui.section||it.section===ui.section))).map(k=>[k,title(k)])];
        if(ui.row===0)for(const fam of ['picks',...new Set(items.filter(it=>it.row===0).map(it=>it.entry.dataset.family))])options.push(['@'+fam,fam==='picks'?'Featured':'Series · '+fam]);
        const filter=menu('Activity or series',options,ui.family?'@'+ui.family:ui.kind,v=>update({family:v[0]==='@'?v.slice(1):'',kind:v[0]==='@'?'':v},'filter'));
        filter.dataset.focus='filter';
        const close=tool('Cancel',back,'close','exit');
        close.dataset.start='';
        head.append(group,filter,el('span','number',hits.length),close);
        const list=el('div','scrollarea matches');list.setAttribute('role','list');list.setAttribute('aria-label','Matches');
        pane.append(head,list);
        const isFree=ui.row>=0||ui.kind||ui.section||ui.family;
        if(!hits){
            const blank=el('div','empty');
            blank.append(el('h2','',ui.q?'No matches for “'+short(ui.q,48)+'”':'No entries here'));
            if(isFree&&found.length)blank.append(press('Search all projects',()=>update({row:-1,kind:'',section:'',family:''}),'go'));
            else blank.append(press('Clear search',()=>{query.value='';searchInput();query.focus()},'text-act'));
            list.append(blank)
        }
        activeRow=0;
        const fragment=document.createDocumentFragment();
        for(const it of hits){
            const row=el('div','match');row.dataset.use=it.kind;row.setAttribute('role','listitem');
            const main=press('',()=>startJob(it,ui.dest??it.row,ui.when??cursor),'main-link');
            main.dataset.focus=it.k;main.title=it.a.title||it.path||it.label;
            if(it.path&&it.entry.classList.contains('mpd-brick'))main.title='Open model · '+it.path;
            const context=[clean(it.series)===it.titleKey?lanes[it.row].name:it.series,title(it.kind)];
            if(!it.path)context.push('Note');
            else if(it.entry.dataset.mpdPath)context.push('Model');
            else if(it.path.match(/\.(?:mp4|md|json|pdf|mpd|jpg|png|yaml|py|txt|glb)(?:$|\?)/i))context.push(it.path.split('.').pop().toUpperCase().slice(0,5));
            const t=el('strong','',it.label);
            main.append(t,el('small','',context.join('  /  ')));
            row.append(chip(it.kind),main);
            fragment.append(row)
        }
        list.append(fragment);
        line.append(el('span','',fmt(ui.when??cursor)+(ui.dest!=null?' · '+lanes[ui.dest].name:'')),press(ui.q.trim()?'Use “'+short(ui.q.trim(),26)+'”':'Write a job',()=>startJob(null,ui.dest??(ui.row>=0?ui.row:0),ui.when??cursor,ui.q.trim()),'go'))
        say(many(hits.length,'match','matches'));
        showActive(ui.active||0,false)
    }
    function showActive(i,move=true){
        const rows=all('.match',wall);if(!rows.length)return;
        activeRow=Math.max(0,Math.min(rows.length-1,i));
        wall.querySelector('.match.current')?.classList.remove('current');
        const current=rows[activeRow];current.classList.add('current');ui.active=activeRow;
        if(move){current.scrollIntoView({block:'nearest'});say(current.querySelector('strong').textContent)}
    }
    function searchInput(){
        const q=query.value;
        if(ui.page==='history'){update({q,limit:0});return}
        if(blocks.includes(ui.page)){searchBoard(q);return}
        update({q})
    }
    one('clearSearch').onclick=()=>{
        if(blocks.includes(ui.page)){clearFind();return}
        query.value='';searchInput();query.focus()
    };
    query.oninput=searchInput;
    query.dataset.focus='query';
    query.onkeydown=e=>{
        if(e.isComposing)return;
        if(ui.page==='history'){
            if(e.key==='Enter'||e.key==='ArrowDown'){
                e.preventDefault();
                const row=wall.querySelector('.trace-record,.trace-change');
                if(e.key==='Enter')row?.click();else row?.focus()
            }
            return
        }
        if(blocks.includes(ui.page)){
            if(['Enter','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();keyChoice(e.key)}
            return
        }
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
            e.preventDefault();showActive(activeRow+(e.key==='ArrowDown'?1:-1))
        }
        if(e.key==='Enter'){
            e.preventDefault();
            const best=wall.querySelector('.current .main-link');
            if(best)best.click();else if(ui.page==='pick'&&ui.q.trim())line.querySelector('button')?.click()
        }
    };
    async function copyPath(value){
        try{await navigator.clipboard.writeText(value);feedback('Copied '+value)}
        catch{feedback('Select and copy this path');const input=el('input');input.readOnly=true;input.value=value;input.setAttribute('aria-label','Model path');message.prepend(input);input.select()}
    }
    function stopFilm(){
        const paired=wall.querySelector('.paired-video');
        if(paired)paired.onplaying=paired.onpause=paired.onended=paired.onerror=null;
        stopScreening();const film=wall.querySelector('video');if(film){film.pause();film.removeAttribute('src');film.load()}
    }
    function detail(){
        const it=find(ui.key);if(!it){back();return}
        const preview=ui.page==='preview',area=el('article','card scrollarea reading');
        mast(preview?'Preview':'Note',[closeBtn()]);
        const h=el('h2','',it.label);area.append(h);
        if(preview){
            const v=el('video');v.controls=true;v.playsInline=true;v.muted=true;
            v.poster=it.entry.querySelector('img').src;
            v.src=new URL('reels/'+it.entry.dataset.clip+'.mp4',document.querySelector('#source .visit').href).href;
            v.setAttribute('aria-label','Preview '+it.label);
            const fallback=el('div','fault');
            v.onerror=()=>{if(!wall.contains(v))return;v.hidden=true;fallback.replaceChildren(el('span','','The film could not load.'),press('Retry',()=>{v.hidden=false;fallback.replaceChildren();v.load();v.play().catch(()=>{})},'text-act'))};
            area.append(v,fallback,el('p','',it.a.title));
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{});
            line.append(aLink('Full preview',it.entry.querySelector('.watch').href,'text-act'),aLink('Open '+it.label,it.a.href,'go'))
        }else{
            const txt=it.entry.cloneNode(true);txt.removeAttribute('id');txt.removeAttribute('class');
            if(txt.querySelector('strong')){txt.querySelector('strong').remove();area.append(txt)}
            else area.append(el('p','',it.a.title||it.name));
            line.append(button('Schedule',()=>startJob(it,it.row,cursor),'plan','go'))
        }
        wall.append(area)
    }

    /* Existing plan files and the browser's original saved work use these same keys and day numbers. */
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

    let cursor=today(),viewBase=null,uid=0,origin,horizon,drag=null,skipClick=false;
    let sheet={version:1,jobs:[],demo:false},draft=null,dirty=false,editing=false,bookChanged=false,storeOK=true,storageFault='';
    const historyStack=[];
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

    try{
        const local=localStorage.getItem(slotKey);
        if(local)sheet=validate(JSON.parse(local))
    }catch{storeOK=false;storageFault='Saved plan unreadable. It has been left intact.'}
    function ids(){uid=Math.max(uid,0,...sheet.jobs.map(j=>j.id))}
    ids();
    const getJob=id=>sheet.jobs.find(j=>j.id===id);
    const ordered=()=>[...sheet.jobs].sort((a,b)=>a.start-b.start||a.row-b.row);
    const ends=j=>j.start+j.days-1;
    const seen=(a,b)=>b>=origin&&a<origin+horizon;
    const slot=(a,b)=>[Math.max(0,a-origin),Math.min(horizon,1+b-origin)-Math.max(0,a-origin)];
    const delta=j=>j.work?'Start '+signed(j.work[0]-j.start)+' d · Finish '+signed(j.work[1]-ends(j))+' d':'';
    const hasWork=(j,d)=>j.work&&j.work[0]<=d&&d<=j.work[1];
    function free(row,date,days=1){
        for(const j of ordered())if(j.row===row&&ends(j)>=date&&j.start<=date+days-1)date=ends(j)+1;
        return date
    }
    function persist(){
        if(!storeOK)return;
        try{localStorage.setItem(slotKey,JSON.stringify(sheet))}
        catch{storeOK=false;storageFault='Browser storage is full or unavailable.'}
    }
    function planReturn(){
        draft=null;dirty=false;editing=false;ui={...home(),page:'plan'};sync();render()
    }
    function edit(next,reason,date=cursor,hold=false){
        historyStack.push({sheet,cursor,viewBase,reason});
        if(historyStack.length>60)historyStack.shift();
        sheet=next;ids();persist();cursor=date;if(!hold)viewBase=null;
        planReturn();feedback(reason,'Undo',undo)
    }
    function undo(){
        const prev=historyStack.pop();if(!prev)return;
        sheet=prev.sheet;cursor=prev.cursor;viewBase=prev.viewBase;persist();planReturn();
        feedback('Restored previous plan · '+many(sheet.jobs.length,'job'))
    }
    function conflict(j){
        try{check(j)}catch(e){return e.message}
        if(sheet.jobs.length>=4000&&!getJob(j.id))return 'Sheet full. Save your plan and start a new sheet.';
        const other=collides(j,sheet.jobs);
        if(other)return other.name+' occupies '+range(other.start,ends(other))+' in '+lanes[j.row].name+'. Choose another date or row.';
        return ''
    }
    function saveJob(j,hold=false){
        const problem=conflict(j);
        if(problem){feedback(problem,null,null,true);return false}
        const prior=getJob(j.id);
        if(prior&&JSON.stringify(j)===JSON.stringify(prior)){if(!hold)planReturn();return true}
        const worked=j.work?' · Worked '+range(...j.work):'';
        const diff=prior&&(prior.start!==j.start||prior.days!==j.days)?range(prior.start,ends(prior))+' to ':'';
        const text=j.name+' · '+lanes[j.row].name+' · '+diff+range(j.start,ends(j))+worked;
        const date=hold&&seen(j.start,ends(j))&&j.start<origin?origin:j.start;
        edit({version:1,demo:false,jobs:[...sheet.jobs.filter(x=>x.id!==j.id),j]},text,date,hold);
        return true
    }
    function rehearsal(){
        const first=monday(today())+1,day=first+4;
        const jobs=[
            {id:++uid,row:0,start:first,days:4,name:'Beacon Island',kind:'stage',ref:'world-beacon',memo:'The last take ran into Saturday.',work:[first,day]},
            {id:++uid,row:0,start:day,days:2,name:'Harbour',kind:'play',ref:'world-harbour',memo:'Check the handoff after the Beacon Island shoot.',work:null}
        ];
        edit({version:1,demo:true,jobs},'Beacon Island ran one day into Harbour’s booking.',day)
    }
    function planView(){
        if(ui.page==='pick'){
            mast('Choose a job',[closeBtn('Cancel')],true);results();return
        }
        if(ui.page==='edit'&&draft){form();return}
        if(ui.page==='ledger'){ledger();return}
        if(ui.page==='sheets'){sheets();return}
        const b=button('Index',returnToWall,'back','return');
        const tools=[b,button('Sheets',()=>enter({page:'sheets'}),'folder','sheets-btn')];
        mast(sheet.demo?'Example plan':'Plan',tools);
        const desk=el('div','planning');
        const controls=el('div','plan-nav'),actions=el('div','actions');
        const d=el('input');d.type='date';d.min=iso(minDay);d.max=iso(maxDay);d.id='datePick';d.setAttribute('aria-label','Selected day');
        d.onchange=()=>{const next=dayFrom(d.value);if(validDay(next))move(next);else d.value=iso(cursor)};
        controls.append(tool('Previous week',()=>move(cursor-7),'back'),d,tool('Next week',()=>move(cursor+7),'next'));
        const now=press('Today',()=>move(today()),'text-act');now.id='now';controls.append(now);
        if(historyStack.length)actions.append(tool('Undo last change',undo,'undo','undo'));
        if(sheet.jobs.length)actions.append(press(many(sheet.jobs.length,'job'),()=>enter({page:'ledger'}),'text-act alljobs'));
        actions.append(button('Add',()=>add(),'add','go'));
        controls.append(actions);
        const board=el('div','frame timetable');board.id='surface';
        const rail=el('div','rail'),head=el('div','days');head.id='heads';
        const corner=el('span','month');corner.id='month';
        const lanesBox=el('div','jobs');lanesBox.id='lanes';
        const cord=el('div','cord');cord.id='cordRail';const handle=el('div');handle.id='cord';handle.append(el('b','',''));cord.append(handle);
        rail.append(corner,head);board.append(rail,lanesBox,cord);
        desk.append(controls,board);wall.append(desk);
        const field=head.getBoundingClientRect().width;
        horizon=field>=960?28:field>=520?14:7;
        if(viewBase==null||cursor<viewBase||cursor>=viewBase+horizon)viewBase=monday(cursor)-(horizon===28?7:0);
        origin=Math.min(maxDay-horizon+1,Math.max(minDay,viewBase));
        viewBase=origin;corner.textContent=fmt(cursor,{month:'short',year:'numeric'});
        board.style.setProperty('--days',horizon);
        for(let i=0;i<horizon;i++){
            const date=origin+i;
            const b=button('',e=>{if(!skipClick||e.detail===0)scan(date)},null,'date');
            b.title=fmt(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
            b.dataset.date=date;b.setAttribute('aria-label',b.title);
            b.append(el('small','','MTWTFSS'[((date+3)%7+7)%7]),el('b','',+iso(date).slice(-2)));
            head.append(b)
        }
        lanes.forEach((l,i)=>{
            const track=el('div','track'),btn=nameplate(i,'+',()=>add(i));
            btn.title='Add to '+l.name;btn.setAttribute('aria-label',btn.title);
            const band=put(el('div','band'),btn,track);lanesBox.append(band);
            for(const j of sheet.jobs){
                if(j.row!==i)continue;
                if(j.work&&seen(...j.work)){
                    const [a,b]=j.work;
                    for(const [first,last,over] of [[a,Math.min(j.start-1,b),true],[Math.max(j.start,a),Math.min(ends(j),b),false],[Math.max(ends(j)+1,a),b,true]]){
                        if(last<first||!seen(first,last))continue;
                        const stripe=el('i',over?'logged over':'logged');place(stripe,first,last);track.append(stripe)
                    }
                }
                if(!seen(j.start,ends(j)))continue;
                const b=press('',e=>{if(!skipClick||e.detail===0)openJob(j)},'job block');
                b.title=j.name+' · '+range(j.start,ends(j))+' · '+title(j.kind)+(j.work?' · Worked '+range(...j.work):'');
                b.setAttribute('aria-label',l.name+' · '+b.title);b.dataset.job=j.id;b.dataset.use=j.kind;b.dataset.focus='job-'+j.id;
                const px=slot(j.start,ends(j))[1]*field/horizon;
                place(b,j.start,ends(j));
                b.append(el('span','',px>56?j.name:j.name.slice(0,1)));
                if(ends(j)<origin+horizon&&px>44)b.append(el('i','grip'));
                b.onkeydown=e=>keysMove(e,j);
                track.append(b)
            }
        });
        board.onpointerdown=begin;board.onpointermove=dragMove;
        for(const evt of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(evt,drop);
        scan(cursor);
        if(!storeOK)desk.append(el('div','danger',storageFault+' Session only. Use Sheets to save a file.'))
    }
    function move(date){cursor=limit(date);viewBase=null;render();sync()}
    function scan(d){
        cursor=limit(d);one('cord').style.left=((cursor-origin+.5)*100/horizon)+'%';
        one('datePick').value=iso(cursor);one('now').hidden=cursor===today();
        one('month').textContent=fmt(cursor,{month:'short',year:'numeric'});
        for(const b of all('.date',wall))b.setAttribute('aria-pressed',Number(b.dataset.date)===cursor);
        const onDay=ordered().filter(j=>j.start<=cursor&&ends(j)>=cursor||hasWork(j,cursor)).sort((a,b)=>a.row-b.row);
        line.replaceChildren();
        if(!sheet.jobs.length){
            line.append(el('span','','No jobs yet.'),press('Try Beacon & Harbour',rehearsal,'text-act'))
        }else{
            line.append(el('strong','',fmt(cursor,{weekday:'short',day:'numeric',month:'short'})));
            const queue=el('div','queue');line.append(queue);
            for(const j of onDay){
                const extra=hasWork(j,cursor)&&(cursor<j.start||cursor>ends(j));
                const b=press('',()=>openJob(j),'mini');
                b.append(chip(j.kind),el('span','',j.name+(extra?' · extra day':hasWork(j,cursor)?' · worked':'')));
                queue.append(b)
            }
            if(!onDay.length)queue.append(el('span','','No jobs on this day'));
        }
        say(fmt(cursor)+' · '+many(onDay.length,'job'));if(!drag)sync()
    }
    function place(n,a,b){const [left,w]=slot(a,b);n.style.left=left*100/horizon+'%';n.style.width=w*100/horizon+'%'}
    function dayAt(x){
        const r=one('heads').getBoundingClientRect();
        return origin+Math.max(0,Math.min(horizon-1,Math.floor((x-r.left)/r.width*horizon)))
    }
    function keysMove(e,j){
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();
        const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,job={...j};
        if(e.shiftKey&&dx)job.days=Math.max(1,job.days+dx);
        else if(dx)job.start+=dx;
        else job.row=Math.min(lanes.length-1,Math.max(0,job.row+(e.key==='ArrowUp'?-1:1)));
        if(saveJob(job,true))wall.querySelector('[data-job="'+job.id+'"]')?.focus({preventScroll:true})
    }
    function begin(e){
        if(!e.isPrimary||e.button!==0)return;
        const b=e.target.closest('[data-job],.date,#cord b');if(!b)return;
        const job=getJob(Number(b.dataset.job));skipClick=false;
        drag={job,b,was:cursor,grip:e.target.matches('.grip'),x:e.clientX,y:e.clientY,d:dayAt(e.clientX),id:e.pointerId};
        b.setPointerCapture(e.pointerId);
        if(!job)scan(drag.d)
    }
    function dragMove(e){
        const a=drag;if(!a||a.id!==e.pointerId)return;
        const d=dayAt(e.clientX);
        if(!a.job){if(cursor!==d){skipClick=true;scan(d)}return}
        if(!a.moved&&Math.hypot(a.x-e.clientX,a.y-e.clientY)<5)return;
        a.moved=true;skipClick=true;
        a.ghost?.remove();
        const rows=one('lanes'),top=rows.firstElementChild.getBoundingClientRect().top;
        const bottom=rows.lastElementChild.getBoundingClientRect().bottom;
        const row=Math.floor((e.clientY-top)/(bottom-top)*lanes.length);
        if(!one('surface').contains(document.elementFromPoint(e.clientX,e.clientY))||row<0||row>=lanes.length||e.clientX<one('heads').getBoundingClientRect().left){
            a.candidate=null;line.replaceChildren(el('strong','','Release to cancel'));return
        }
        const j=a.candidate=a.grip?{...a.job,days:Math.max(1,d-a.job.start+1)}:{...a.job,row,start:a.job.start+d-a.d};
        const ghost=a.ghost=el('div','drop');ghost.dataset.use=j.kind;
        const problem=conflict(j);ghost.classList.toggle('conflict',!!problem);
        place(ghost,j.start,ends(j));rows.children[j.row].lastElementChild.append(ghost);
        line.replaceChildren(el('strong','',problem||j.name+' · '+lanes[j.row].name+' · '+range(j.start,ends(j))),el('span','helptext','Esc cancels'))
    }
    function drop(e){
        const a=drag;if(!a||a.id!==e.pointerId)return;
        drag=null;a.ghost?.remove();
        if(!a.job){if(e.type==='pointerup')sync();else scan(a.was)}
        if(e.type==='cancel'){if(a.b.hasPointerCapture(a.id))a.b.releasePointerCapture(a.id);skipClick=true;return scan(cursor)}
        if(a.moved){
            scan(cursor);
            if(a.candidate&&e.type==='pointerup')saveJob(a.candidate,true)
        }
        setTimeout(()=>{skipClick=false},0)
    }
    function add(dest){enter({page:'pick',dest,when:cursor});query.focus({preventScroll:true})}
    function openJob(j){editing=true;dirty=false;draft={...j};enter({page:'edit'})}
    function startJob(it,row,date,name=''){
        const d=free(row,date);
        if(!validDay(d)){feedback('No days available. Choose an earlier date.',null,null,true);return}
        editing=false;dirty=false;draft={id:++uid,row,start:d,days:1,kind:it?.kind||'build',ref:it?.k||'',name:short(it?.label||name,120),memo:'',work:null};
        enter({page:'edit',autoShift:d!==date})
    }

    function field(type,value,desc){
        const n=el('input');n.type=type;n.value=value;n.setAttribute('aria-label',desc);
        if(type==='date'){n.min=iso(minDay);n.max=iso(maxDay)}
        return n
    }
    function ask(title,detail,action,fn){
        const dlg=one('confirm');
        one('askTitle').textContent=title;one('askText').textContent=detail;one('askOk').textContent=action;
        dlg.returnValue='';dlg.onclose=()=>{if(dlg.returnValue==='ok')fn()};dlg.showModal()
    }
    function canLeave(){
        if(!dirty)return true;
        ask('Discard these edits?','Your saved plan will stay as it was.','Discard edits',()=>{dirty=false;draft=null;back()});
        return false
    }
    function form(){
        const j=draft,ref=find(j.ref);
        mast(editing?'Booking':'Add to plan',[button('Cancel',()=>{if(canLeave()){draft=null;back()}},'back','return')]);
        const area=el('div','card scrollarea'),f=el('form','slip');f.id='edit';
        const top=el('div','slip-title');
        top.append(chip(j.kind),el('h2','',ref?.label||j.name||'New job'));
        if(ref?.path){
            const link=aLink('Open project',ref.a.href,'text-act');
            link.target='_blank';link.rel='noopener';top.append(link)
        }
        if(!ref&&j.ref)top.append(el('span','danger','The link has left the catalogue. Your dates and note are intact.'));
        f.append(top);
        const name=field('text',j.name,'Job title');name.required=true;name.maxLength=120;
        const start=field('date',iso(j.start),'Start');start.required=true;
        const days=field('number',j.days,'Days');days.min=1;days.max=366;days.required=true;
        const row=menu('Collection',lanes.map((l,i)=>[i,l.name]),j.row);
        const use=menu('Activity',keys.map(k=>[k,title(k)]),j.kind);
        const memo=field('text',j.memo,'Note');memo.maxLength=420;
        const log=field('checkbox','on','Log actual work');log.checked=!!j.work;
        const a=field('date',iso(j.work?.[0]??j.start),'Worked from'),b=field('date',iso(j.work?.[1]??ends(j)),'Worked to');
        const actual=put(el('div','fields actual'),label('Worked from',a),label('To',b));
        const checkLine=put(el('label','check'),log,'Log actual work');
        const status=el('p','outcome');status.setAttribute('role','status');
        const l1=put(el('div','fields identity'),label('Title',name),label('Collection',row),label('Activity',use));
        const l2=put(el('div','fields dates'),label('Start',start),label('Days',days),label('Note',memo));
        const hint=el('p','firstfree','The original day is booked. This is the first free day.');
        hint.hidden=!ui.autoShift;
        f.append(l1,l2,hint,checkLine,actual,status);
        function values(){
            return {...j,name:name.value.trim(),row:Number(row.value),kind:use.value,start:dayFrom(start.value),days:days.valueAsNumber,memo:memo.value.trim(),work:log.checked?[dayFrom(a.value),dayFrom(b.value)]:null}
        }
        const submit=el('button','go',editing?'Save changes':'Add to plan');submit.type='submit';submit.setAttribute('form','edit');
        const ops=el('div','actions');
        if(editing){
            const copy=button('Copy',()=>{
                const d=free(j.row,ends(j)+1,j.days);
                if(!validDay(d+j.days-1)){feedback('There is no later space for this job.',null,null,true);return}
                saveJob({...j,id:++uid,start:d,work:null})
            },'copy','text-act');
            const remove=press('Remove',()=>edit({...sheet,demo:false,jobs:sheet.jobs.filter(x=>x.id!==j.id)},'Removed '+j.name),'remove');
            ops.append(copy,remove)
        }
        line.append(ops,submit);
        function refresh(event){
            const data=values(),end=ends(data);
            dirty=JSON.stringify(j)!==JSON.stringify(data);
            actual.hidden=!log.checked;a.disabled=b.disabled=!log.checked;a.required=b.required=log.checked;
            if(!log.checked&&validDay(data.start)&&validDay(end)){a.value=iso(data.start);b.value=iso(end)}
            if(event&&[start,row].includes(event.target))hint.hidden=true;
            top.firstChild.dataset.use=data.kind;
            ops.hidden=dirty;
            const issue=data.name?conflict(data):'Enter a job title.';
            status.classList.toggle('error',!!issue);
            if(issue)status.textContent=issue;
            else{
                const overlap=data.work&&sheet.jobs.find(x=>x.id!==data.id&&x.row===data.row&&x.start<=data.work[1]&&ends(x)>=data.work[0]);
                status.textContent='Planned '+range(data.start,end)+(data.work?' · Worked '+range(...data.work)+' · Finish '+signed(data.work[1]-end)+' d':'')+(overlap?' · Overlaps '+overlap.name+' on '+fmt(Math.max(data.work[0],overlap.start)):'');
            }
            submit.disabled=!!issue||(editing&&!dirty);
        }
        f.oninput=refresh;f.onchange=refresh;
        f.onsubmit=e=>{e.preventDefault();if(!submit.disabled)saveJob(values())};
        area.append(f);wall.append(area);refresh();
        if(!name.value)name.dataset.start=''
    }
    function ledger(){
        mast('All jobs',[closeBtn()]);
        const area=el('div','card scrollarea ledger');
        for(const j of ordered()){
            const b=press('',()=>openJob(j),'entry');
            b.dataset.focus='ledger-'+j.id;
            b.append(chip(j.kind),el('strong','',j.name),el('span','',lanes[j.row].name),el('span','',iso(j.start)+' – '+iso(ends(j))),el('small','',j.work?'Worked '+range(...j.work)+' · '+delta(j):''));
            area.append(b)
        }
        wall.append(area);
        line.append(el('span','',many(sheet.jobs.length,'job')),press('Print copy',printNow,'text-act'))
    }
    function printNow(){printSheet();window.print()}
    function downloadSheet(){
        const url=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}));
        const a=aLink('',url);a.download='Tractor-DC-'+iso(cursor)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
    }
    function replaceSheet(data,label,date){
        const commit=()=>edit(data,label,date);
        if(sheet.jobs.length)ask('Replace this plan?',many(sheet.jobs.length,'job')+' on this sheet. Undo can restore them until you close or reload. Save a file first to keep a permanent copy.',label,commit);
        else commit()
    }
    function sheets(){
        mast('Sheets',[closeBtn()]);
        const area=el('section','card scrollarea files');
        area.append(el('h2','',(sheet.demo?'Example plan':'My plan')+' · '+many(sheet.jobs.length,'job')));
        area.append(el('p',storeOK?'':'danger',storeOK?'Edits stay in this browser. Save a file to share or move your plan.':storageFault+' Changes are temporary. Save a file before leaving.'));
        const controls=el('div','actions');
        if(sheet.jobs.length)controls.append(press('Save plan file',downloadSheet,'go'),press('Print copy',printNow,'secondary'));
        controls.append(press('Load plan file',()=>one('planFile').click(),'secondary'));area.append(controls);
        const next=el('div','actions');
        if(sheet.jobs.length)next.append(press('Start blank',()=>replaceSheet({version:1,jobs:[],demo:false},'Start blank',today()),'text-act'));
        next.append(press('Load full example',()=>{
            const data=sample();replaceSheet(data,'Load '+many(data.jobs.length,'job'),today())
        },'text-act'));
        area.append(next);wall.append(area);
        line.append(press('Operating guide',()=>enter({page:'manual'}),'text-act'))
    }
    one('planFile').onchange=async e=>{
        const file=e.target.files[0];if(!file)return;
        try{
            if(file.size>8000000)throw Error('The file is too large.');
            const data=validate(JSON.parse(await file.text()));
            if(ui.page==='sheets')replaceSheet(data,'Load '+many(data.jobs.length,'job'),data.jobs.length?Math.min(...data.jobs.map(j=>j.start)):today())
        }catch(err){feedback((err instanceof SyntaxError?'Choose a valid JSON plan.':err.message)+' Your sheet is unchanged.','Retry',()=>one('planFile').click(),true)}
        e.target.value=''
    };
    // A copy has to carry the full key even on a monochrome printer.
    function printSheet(){
        if(!['plan','sheets','ledger'].includes(ui.page))return;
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


    function fieldGuide(){
        mast('Field guide',[closeBtn()]);
        const region=el('div','scrollarea field-reader'),article=el('article','paper');
        article.append(one('guide-copy').content.cloneNode(true));
        const root='https://hartswf0.github.io/tractor-dce-gyo/';
        for(const link of article.querySelectorAll('a[href]')){
            const path=link.getAttribute('href');
            if(!/^https?:/.test(path)){
                const [src,fragment]=path.split('#');
                // The guide covers work published after the history snapshot, including the Ithaca notes.
                const source=src.split('/').map(encodeURIComponent).join('/');
                link.href=gh+(src.endsWith('/')?'tree/':'blob/')+'554e1d3f8c46d103b1d839c7114a4fa5c41bf6f2/'+source+(fragment?'#'+fragment:'');
            }else if(path.startsWith(root+'?')){
                const p=new URL(path).searchParams,study=trial(p.get('study')),story=storyStage(p.get('encounter'));
                if(study)link.href=lessonAddress(study.id);
                if(story)link.href=storyAddress(story.key);
                if(p.get('view')==='history')link.href=recordLink('History',{}).href;
                link.onclick=e=>{
                    if(e.button||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey)return;
                    if(study){e.preventDefault();enter({page:'home',study:study.id,focus:'study-'+study.id})}
                    else if(story){e.preventDefault();enter({page:'home',encounter:story.key})}
                    else if(p.get('view')==='history'){e.preventDefault();enter({page:'history',...traceState(p)})}
                }
            }
        }
        region.append(article);wall.append(region)
    }

    function guide(){
        mast('Guide',[closeBtn()]);
        const card=el('div','card scrollarea reading guidebook');
        const select=menu('Colour range',Object.entries(palNames),palette,v=>applyColour(v,true));
        card.append(put(el('div','guide-top'),el('h2','','Reading the board'),label('Colour',select)));
        for(const [name,body] of [
            ['Find','Choose a section to unfold it on the shelf. Type a name, an action, a date or a filename to search the whole manifest. Use the arrow keys and Enter to open a match. Escape takes you back.'],
            ['Read','The strips beside the names show the number of entries on the same scale. Colours show activities. Select a colour in the key to find matching work. Counts include notes and repeated links in their original sections.'],
            ['Preview','Open a project from its picture or title. The play button runs its film in place. The three dots reveal the full description, pin, planning and file options.'],
            ['Plan','Select the calendar beside a result, or use Add on the plan. A division is one day. The example shows a Beacon Island shoot running into Harbour’s first day. Slide the red cord to read a day. Drag a booking to move it and pull its right edge to resize. Arrow keys move a focused booking. Shift and left or right change its length. Escape cancels a drag.'],
            ['Compare','Select a job to log actual work. A white line shows days worked. Red stripes show time outside the plan. Use Sheets to save, print or load a plan. Undo is available until you reload.']
        ])card.append(put(el('div','guide-row'),el('h3','',name),el('p','',body)));
        const details=el('details','sources');details.append(el('summary','','Modulex colours, parts and manuals'));
        const paper=one('plates').cloneNode(true);paper.removeAttribute('id');const sw=paper.querySelector('#swatches');sw.removeAttribute('id');
        for(const [mode,set] of Object.entries(standards)){
            const strip=press('',()=>{select.value=mode;applyColour(mode,true)},'samples');
            strip.append(el('strong','',palNames[mode]));
            set.forEach(([name,id,col])=>{
                const part=put(el('span'),el('i'),el('b','',name),el('small','',id));part.firstChild.style.background=col;strip.append(part)
            });
            sw.append(strip)
        }
        details.append(paper);card.append(details);
        const related=put(el('details','sources'),el('summary','','Other indexes and shortcuts'));
        for(const a of all('#source .top-links a,#source footer a:not([href^="#"]),#source .visit')){
            related.append(aLink(humanize(a.textContent.replace(/ ↗︎/g,'')),a.href))
        }
        card.append(related,button('Compare counts by activity',()=>enter({page:'measure'}),'counts','text-act'));wall.append(card);
        line.append(el('span','unit','DCE–GYO  /  Tractor DC'),press('Index',reset,'text-act'))
    }
    window.addEventListener('pagehide',()=>{wall.querySelector('video')?.pause();remember()});
    window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
    window.addEventListener('popstate',()=>{
        if(ui.page==='edit'&&dirty&&draft){sync(true);canLeave();return}
        if(ui.page==='edit')draft=null;
        restore()
    });
    window.addEventListener('beforeprint',printSheet);
    window.addEventListener('afterprint',()=>document.body.classList.remove('printing'));
    window.addEventListener('hashchange',()=>{
        if(!history.state?.tractor){ui=urlState();at=0;render();sync()}
    });
    window.addEventListener('beforeunload',e=>{
        if(dirty||(!storeOK&&historyStack.length)){e.preventDefault();e.returnValue=true}
    });
    document.addEventListener('keydown',e=>{
        if(e.defaultPrevented||e.isComposing||one('confirm').open)return;
        if(e.key==='Escape'){
            e.preventDefault();
            if(detailsOpen){closeTools();return}
            if(filmNow){stopScreening(true);return}
            const clip=wall.querySelector('.paired-video');
            if(clip&&!clip.paused){clip.pause();return}
            if(wall.querySelector('.map-open')){toggleRegister(false);return}
            if(ui.page==='history'&&ui.q){update({q:'',limit:0});query.focus();return}
            if(blocks.includes(ui.page)&&ui.q){clearFind();return}
            if(ui.page==='home'&&ui.expanded){collapse();return}
            if(drag){drop({pointerId:drag.id,type:'cancel'});return}
            if(ui.page==='edit'&&!canLeave())return;
            if(ui.page!=='home'){e.preventDefault();back()}else query.blur();
            return
        }
        if(e.target.closest('input,textarea,select,video')||e.altKey||detailsOpen)return;
        if(e.ctrlKey||e.metaKey){
            if(ui.page==='plan'&&e.key.toLowerCase()==='z'&&historyStack.length){e.preventDefault();undo()}
            return
        }
        if(!one('finder').hidden&&e.key.length===1&&e.key!==' '){
            e.preventDefault();query.focus();query.select();
            if(e.key!=='/'){query.value=e.key;searchInput()}
        }
    });
    let resizeTimer;
    addEventListener('resize',()=>{
        clearTimeout(resizeTimer);
        resizeTimer=setTimeout(()=>{
            if(drag||!['plan','measure'].includes(ui.page))return;
            const k=document.activeElement?.dataset?.focus;render(true);
            if(k)all('[data-focus]',wall).find(b=>b.dataset.focus===k)?.focus({preventScroll:true})
        },100)
    });
    const url=new URL(location.href);
    applyColour(url.searchParams.get('palette')||read('ink.v2')||'plan');
    wall.tabIndex=-1;
    one('source').hidden=true;app.hidden=false;
    try{
        if(history.state?.tractor){restore()}
        else{ui=urlState();render(true);sync()}
        document.documentElement.classList.add('ready')
    }catch(error){
        app.hidden=true;one('source').hidden=false;console.error(error)
    }
})();
