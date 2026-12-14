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

    const chosen=[
    [
        [
            "Harbour",
            "world-harbour"
        ],
        [
            "Beacon Island",
            "world-beacon"
        ],
        [
            "Beacon Post",
            "world-post"
        ]
    ],
    [
        [
            "Kits",
            "odyssey/kits/index.html"
        ],
        [
            "Watch in order",
            "odyssey/watch/index.html"
        ],
        [
            "Nobody’s Hands",
            "play/odyssey-game.html"
        ]
    ],
    [
        [
            "Film Butter",
            "film-readymades/production/Film-Butter-Readymades.html"
        ],
        [
            "Hand Butter",
            "butter-versions.html"
        ],
        [
            "Nabugo",
            "nabugo.html"
        ]
    ],
    [
        [
            "Shield studio",
            "shield-of-achilles.html"
        ],
        [
            "Nine films",
            "shield-films.html"
        ],
        [
            "Mento",
            "mento-369.html"
        ]
    ],
    [
        [
            "Gold",
            "wag-viewer-prime-integration-20251112-055341 copy/wag-gold-editor.html"
        ],
        [
            "Courage",
            "wag-viewer-prime-integration-20251112-055341 copy/wag-courage.html"
        ],
        [
            "Timber",
            "timber-studio.html"
        ]
    ],
    [
        [
            "Taxonomizer",
            "taxonomizer.html"
        ],
        [
            "LDraw viewer",
            "ldraw-visualizer.html"
        ]
    ],
    [
        [
            "Patterns",
            "pattern-glossary.html"
        ],
        [
            "Quickstart",
            "studio-tutorial.html"
        ]
    ],
    [
        [
            "ONYX reader",
            "onyx-thumb.html"
        ],
        [
            "Bibliography",
            "onyx-bibliography.html"
        ]
    ]
];
    const quick=chosen.map((list,i)=>list.map(([name,path])=>{
        const it=items.find(v=>v.row===i&&(v.path===path||v.k===path));
        if(it){it.alias=name;it.terms+=' '+clean(name)}return it
    }).filter(Boolean));
    const find=(k)=>byKey.get(k);
    const blocks=['home','measure','browse'],palNames={plan:'Planning',m20:'M20',ink:'Black & white'};
    const icons={
        plan:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h2m-8 3h3',
        book:'M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5c-3-1-8-1-10 1v14',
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
    function aLink(txt,url,cls=''){const a=el('a',cls,txt);a.href=url;return a}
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
        u.row=lanes.findIndex(l=>l.id===p.get('lane'));u.q=p.get('q')||'';
        u.kind=keys.includes(p.get('use'))?p.get('use'):'';
        const family=p.get('worlds');
        u.family=family&&family!=='All'&&(family==='picks'||items.some(it=>it.entry.dataset.family===family))?family:'';
        if(u.family)u.row=0;
        const s=projects.find(t=>t.id===hash||t.id===p.get('section'));
        if(s){u.section=s.id;u.row=lanes.findIndex(l=>l.ids.includes(s.id))}
        if(u.row!==-1||u.kind||u.q||hash==='catalogue'||u.family)u.page='browse';
        else if(p.get('view')==='plan')u.page='plan';
        else if(p.get('view')==='counts')u.page='measure';
        if(hash==='manual')u.page='manual';
        if(hash==='top')return home();
        return u
    }
    const inPlan=()=>['plan','edit','pick','sheets','ledger'].includes(ui.page);
    function route(){
        const u=new URL(location.href),p=u.searchParams;
        for(const key of ['q','lane','worlds','view','use','section','palette'])p.delete(key);
        u.hash='';
        if(inPlan())p.set('view','plan');
        if(ui.page==='measure')p.set('view','counts');
        if(ui.page==='manual')u.hash='manual';
        if(['browse','detail','preview'].includes(ui.page)){
            if(ui.q)p.set('q',ui.q);
            if(ui.row>=0)p.set('lane',lanes[ui.row].id);
            if(ui.kind)p.set('use',ui.kind);
            if(ui.family)p.set('worlds',ui.family);
            if(ui.section)p.set('section',ui.section);
            if(!ui.q&&!ui.kind&&!ui.section&&ui.row<0)u.hash='catalogue';
        }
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
        lastY=s.scrollTop;ui.y=lastY;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>sync(),160)
    };
    function restore(){
        const h=history.state;
        if(returning){returning=false;ui=home();at=0;sync();render();return}
        ui=h?.tractor||urlState();at=h?.at||0;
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
        one('brand').disabled=ui.page==='home';
        one('brand').onclick=reset;
        if(search){
            if(query.value!==ui.q)query.value=ui.q;
            query.placeholder=ui.page==='pick'?'Find a project or name a job':ui.page==='browse'&&ui.row>=0?'Search '+lanes[ui.row].name:'Find a world, film or tool';
            one('clearSearch').hidden=!ui.q;one('slash').hidden=!!ui.q;
        }
        document.title='Tractor DC · '+(t||'Project index')
    }
    const closeBtn=(label='Back')=>button(label,back,'back','return');
    function render(stay=false){
        clearTimeout(scrollTimer);stopFilm();message.replaceChildren();wall.replaceChildren();line.replaceChildren();app.dataset.page=ui.page;
        if(blocks.includes(ui.page)){
            mast(ui.page==='browse'?'Search results':'Project index',[
                button('Plan',()=>enter({page:'plan'}),'plan','to-plan'),
                tool('Guide and colours',()=>enter({page:'manual'}),'book','guide')
            ],true);
            if(ui.page==='browse')results();else board()
        }else if(['preview','detail'].includes(ui.page))detail();
        else if(ui.page==='manual')guide();
        else planView();
        const s=region();
        if(s){s.scrollTop=lastY=ui.y||0;s.onscroll=savePosition}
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
    const legends=(measure=false)=>{
        const set=el('div','key');set.setAttribute('role','group');set.setAttribute('aria-label','By activity');
        keys.forEach((k,i)=>{
            const b=press('',()=>browse({kind:k}));
            b.append(chip(k),el('span','',title(k)));b.dataset.focus='use-'+k;
            if(measure)b.append(el('b','',totals[i]));
            b.title=title(k)+' · '+totals[i];set.append(b);
        });
        return set
    };
    function board(){
        const measure=ui.page==='measure',rack=el('div','frame rack'+(measure?' counts':''));
        rack.style.setProperty('--total',columns);wall.append(rack);
        const head=el('div','rail');
        head.append(el('span','',measure&&!small.matches?items.length+' entries':'Collections'));
        const header=el('div','rule');
        if(measure){
            if(small.matches){for(const k of keys)header.append(el('span','',title(k)))}
            else for(let i=0;i<columns;i+=10){const n=el('span','tick',i);n.style.left=i*100/columns+'%';header.append(n)}
        }else header.append(el('span','','Open directly'));
        head.append(header);rack.append(head);
        lanes.forEach((l,i)=>{
            const band=el('div','band'),t=el('div','track');
            band.append(nameplate(i,counts[i],()=>browse({row:i})),t);
            if(measure){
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
            }else{
                const first=find(pins[l.id]);
                const list=first?.row===i?[first,...quick[i].filter(x=>x!==first)]:quick[i];
                for(const it of list.slice(0,quick[i].length)){
                    const txt=it.alias||it.label;
                    const a=actionFor(it,'launch-key block');
                    a.dataset.focus=it.k;a.dataset.use=it.kind;a.title=txt+' · '+title(it.kind)+(it.a.title?' — '+it.a.title:'');
                    a.append(el('span','',txt));a.setAttribute('aria-label',txt+', '+title(it.kind));
                    if(first===it)a.classList.add('personal');
                    t.append(a)
                }
            }
            rack.append(band)
        });
        if(measure){
            const totalsKey=legends(true);totalsKey.classList.add('totals');
            line.append(small.matches?el('span','unit','Entries by activity'):totalsKey,button('Show links',reset,'back','text-act'));
        }else{
            line.append(legends(),button('Counts',()=>enter({page:'measure'}),'counts','text-act counts-button'))
        }
        say(measure?'Entries by activity':'Project index')
    }

    // Keep archive keys and duplicate contexts stable, with compact names on the board.
    const names={'film-butter':'Film Butter',legomorph:'LegoMorph',odyssey:'Odyssey','odyssey-ldraw':'Odyssey in LDraw',production:'Production','hand-butter':'Hand Butter',nabugo:'Nabugo',shield:'Shield of Achilles',swiss:'Swiss, Frank & Grace',tutorials:'Tutorials',plato:'Plato’s Cave',homer:'Homer',editors:'Gold & Courage','wag-master':'WAG Master',timber:'Timber',bull:'Bull assembly',trubador:'Trubador','brick-grid':'Brick Grid',models:'Models',experimental:'Experiments','hyper-grid':'Hyper Grid',presentations:'Presentations','playable-theory':'Playable theory',guardians:'Guardian debates','wag-variants':'WAG variants',documentation:'Documentation',taxonomy:'Taxonomy',prompts:'Prompts',tools:'Tools',status:'Status',mento:'Mento',onyx:'ONYX archive'};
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
        Object.assign(ui,opts,{y:0,active:0,focus});render(true);sync();
        if(focus)wall.querySelector('[data-focus="'+focus+'"]')?.focus({preventScroll:true})
    }
    function actionFor(it,cls=''){
        const a=it.path?aLink('',it.a.href,cls):press('',()=>inspect(it),cls);
        if(it.path)a.addEventListener('click',()=>remember());
        return a
    }
    function inspect(it,preview=false){
        enter({...ui,page:preview?'preview':'detail',key:it.k})
    }
    function pin(it){
        const row=lanes[it.row].id,prev=pins[row],remove=prev===it.k;
        if(remove)delete pins[row];else pins[row]=it.k;
        const flush=()=>keep('pins.v2',JSON.stringify(pins));const ok=flush();
        const text=()=>short((find(pins[row])||quick[it.row][0]).label,33)+' is first in '+lanes[it.row].name;
        syncPins();
        feedback(text()+(ok?'':' · This tab only'),'Undo',()=>{
            if(prev)pins[row]=prev;else delete pins[row];const saved=flush();syncPins();feedback(text()+(saved?'':' · This tab only'))
        })
    }
    function syncPins(){
        for(const b of all('[data-pin]',wall)){
            const it=find(b.dataset.pin),is=pins[lanes[it.row].id]===it.k;
            b.setAttribute('aria-pressed',is);
            b.title=(is?'Unpin ':'Put first on the board · ')+it.label;b.setAttribute('aria-label',b.title)
        }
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
        const picking=ui.page==='pick',found=matchList(),hits=found.filter(matches);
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
        const close=tool(picking?'Cancel':'Close results',back,'close','exit');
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
            const base=it.entry.querySelector('img');
            const main=picking?press('',()=>startJob(it,ui.dest??it.row,ui.when??cursor),'main-link'):actionFor(it,'main-link');
            main.dataset.focus=it.k;main.title=it.a.title||it.path||it.label;
            if(it.path&&it.entry.classList.contains('mpd-brick'))main.title='Open model · '+it.path;
            const context=[clean(it.series)===it.titleKey?lanes[it.row].name:it.series,title(it.kind)];
            if(!it.path)context.push('Note');
            else if(it.entry.dataset.mpdPath)context.push('Model');
            else if(it.path.match(/\.(?:mp4|md|json|pdf|mpd|jpg|png|yaml|py|txt|glb)(?:$|\?)/i))context.push(it.path.split('.').pop().toUpperCase().slice(0,5));
            const t=el('strong','',it.label);
            main.append(t,el('small','',context.join('  /  ')));
            if(base&&!picking){
                const cover=tool('Preview '+it.label,()=>inspect(it,true),'play','still');
                const pic=base.cloneNode();pic.onerror=()=>pic.remove();cover.prepend(pic);cover.dataset.focus='film-'+it.k;
                row.append(cover)
            }else row.append(chip(it.kind));
            row.append(main);
            if(!picking){
                const opts=el('div','rowacts');
                if(it.entry.dataset.mpdPath)opts.append(tool('Copy model path',()=>copyPath(it.entry.dataset.mpdPath),'copy'));
                const p=tool('Pin',()=>pin(it),'pin','keeper');p.dataset.pin=it.k;
                const b=tool('Schedule '+it.label,()=>startJob(it,it.row,cursor),'plan');b.dataset.focus='schedule-'+it.k;
                opts.append(p,b);row.append(opts)
            }
            fragment.append(row)
        }
        list.append(fragment);syncPins();
        if(picking){
            line.append(el('span','',fmt(ui.when??cursor)+(ui.dest!=null?' · '+lanes[ui.dest].name:'')),press(ui.q.trim()?'Use “'+short(ui.q.trim(),26)+'”':'Write a job',()=>startJob(null,ui.dest??(ui.row>=0?ui.row:0),ui.when??cursor,ui.q.trim()),'go'))
        }else{
            const n=ui.row===0;
            const help=el('span','helptext',hits.length&&!small.matches?'↑ ↓ to choose · Enter to open':'');
            line.append(at>1||small.matches?press('Index',reset,'text-act'):help);
            if(n)line.append(aLink('World index',document.querySelector('#source .visit').href,'text-act'))
        }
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
        if(ui.page==='home'||ui.page==='measure'){
            if(q)enter({page:'browse',q,typed:true},true);return
        }
        if(ui.typed&&!q&&ui.row<0&&!ui.kind&&!ui.section){keepSearch=true;back();return}
        update({q})
    }
    one('clearSearch').onclick=()=>{query.value='';searchInput();query.focus()};
    query.oninput=searchInput;
    query.dataset.focus='query';
    query.onkeydown=e=>{
        if(e.isComposing)return;
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
            e.preventDefault();showActive(activeRow+(e.key==='ArrowDown'?1:-1))
        }
        if(e.key==='Enter'){
            e.preventDefault();
            if(blocks.includes(ui.page)&&ui.page!=='browse')browse({});
            else {
                const best=wall.querySelector('.current .main-link');
                if(best)best.click();else if(ui.page==='pick'&&ui.q.trim())line.querySelector('button')?.click()
            }
        }
    };
    async function copyPath(value){
        try{await navigator.clipboard.writeText(value);feedback('Copied '+value)}
        catch{feedback('Select and copy this path');const input=el('input');input.readOnly=true;input.value=value;input.setAttribute('aria-label','Model path');message.prepend(input);input.select()}
    }
    function stopFilm(){
        const film=wall.querySelector('video');if(film){film.pause();film.removeAttribute('src');film.load()}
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
        const b=button('Index',reset,'back','return');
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


    function guide(){
        mast('Guide',[closeBtn()]);
        const card=el('div','card scrollarea reading guidebook');
        const select=menu('Colour range',Object.entries(palNames),palette,v=>applyColour(v,true));
        card.append(put(el('div','guide-top'),el('h2','','Reading the board'),label('Colour',select)));
        for(const [name,body] of [
            ['Find','A white name opens the collection. A coloured piece opens its project. Type to search, use the up and down keys to choose a result, then press Enter. Escape goes back.'],
            ['Keep','Use the pin beside a result to put it first in its collection. Unpin it to restore the original. Select a film image to preview it.'],
            ['Count','Counts gives one stud column to each entry. A phone shows totals instead. Notes and repeated links count in their original contexts. Choose a colour to browse an activity.'],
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
            related.append(aLink(humanize(a.textContent.replace(/ ↗/g,'')),a.href))
        }
        card.append(related);wall.append(card);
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
            if(drag){drop({pointerId:drag.id,type:'cancel'});return}
            if(ui.page==='edit'&&!canLeave())return;
            if(ui.page!=='home'){e.preventDefault();back()}else query.blur();
            return
        }
        if(e.target.closest('input,textarea,select,video')||e.altKey)return;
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
