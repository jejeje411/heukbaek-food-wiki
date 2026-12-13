(() => {
  'use strict';
  const DATA=window.WIKI_DATA, archive=window.WikiArchive;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chefs=new Map(DATA.chefs.map(c=>[c.id,c]));
  const snapshots={dishes:{...archive.snapshot(),mode:'dishes'},chefs:{...archive.snapshot(),mode:'chefs',team:'all'}};
  const views=['welcomePage','wikiHome','archive','roundsPage','gamesPage','behindPage','detailDialog','aboutDialog'];
  const competition=window.WikiCompetition;
  const {nameSearchKey,chefEnglishName,dishEnglishName,archiveDishNames}=archive;
  const uniqueDishes=[...new Map(competition.archiveDishes.map(d=>[d.season+'|'+d.title,d])).values()];
  const dishHref=d=>competition.dishHref(d);
  const chefHref=c=>'#chef/'+c.id;
  const dishChefs=(d,names=d.chefs)=>[...new Set(names.map(name=>{const chef=competition.chefFor(name,d.season);return chef?competition.displayFull(chef):name;}))].join(', ');
  function searchableDish(d){
    const names=archiveDishNames(d);
    return [d.title,dishEnglishName(d),...names,...names.flatMap(name=>{
      const chef=competition.chefFor(name,d.season);
      if(!chef)return [];
      return [[chef.name,chef.nickname,...(chef.aliases||[])].filter(Boolean).join(' '),chefEnglishName(chef)];
    })];
  }
  const searchableChef=c=>[c.name,c.nickname,...(c.aliases||[]),chefEnglishName(c)];
  function searchMatches(items,fields,q){
    return items.map(item=>{
      const keys=fields(item).map(nameSearchKey);
      const rank=keys.includes(q)?0:keys.some(key=>key.startsWith(q))?1:keys.some(key=>key.includes(q))?2:3;
      return {item,rank};
    }).filter(result=>result.rank<3).sort((a,b)=>a.rank-b.rank).map(result=>result.item);
  }
  let homeSearchExpanded=false;
  function renderHomeSearch(){
    const q=nameSearchKey($('#wikiSearch').value),box=$('#wikiSearchResults');
    if(!q){box.hidden=true;box.innerHTML='';return;}
    const dishResults=searchMatches(uniqueDishes,searchableDish,q),chefResults=searchMatches(DATA.chefs,searchableChef,q);
    const limit=homeSearchExpanded?Infinity:6;
    const group=(title,results,url,titleText,meta)=>'<section><h3>'+title+' <small>'+results.length+'</small></h3>'+(results.length?'<ul>'+results.slice(0,limit).map(x=>'<li><a href="'+url(x)+'"><strong>'+esc(titleText(x))+'</strong><span>'+esc(meta(x))+'</span></a></li>').join('')+'</ul>':'<p>일치하는 기록이 없어요.</p>')+'</section>';
    box.innerHTML='<div class="wiki-search-result-head"><h2 id="wikiSearchHeading" tabindex="-1">검색 결과 <small>'+(dishResults.length+chefResults.length)+'</small></h2><button type="button" id="wikiClearSearch">닫기</button></div><div class="wiki-search-result-grid">'+group('요리',dishResults,dishHref,d=>d.title,d=>'시즌 '+d.season+' / '+dishChefs(d,archiveDishNames(d)))+group('셰프',chefResults,chefHref,c=>competition.display(c),c=>'시즌 '+c.season+(c.nickname?' / '+c.name:''))+'</div>'+(!homeSearchExpanded&&Math.max(dishResults.length,chefResults.length)>6?'<button type="button" id="wikiMoreSearch">검색 결과 더 보기</button>':'');
    box.hidden=false;
  }
  function initDishMosaic(){
    const gallery=$('#wikiHeroGallery');
    const shuffled=items=>{
      const result=[...items];
      for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
      return result;
    };
    // All registered records appear once per cycle, interleaved by season and team.
    const groups=[1,2].flatMap(season=>['black','white'].map(team=>shuffled(competition.archiveDishes.filter(d=>d.season===season&&d.team===team))));
    const items=[];
    for(let i=0;i<Math.max(...groups.map(group=>group.length));i++)groups.forEach(group=>{if(group[i])items.push(group[i]);});
    const included=new Set(items);
    competition.archiveDishes.filter(d=>!included.has(d)).forEach(d=>items.push(d));
    const indexed=items.map((dish,i)=>({dish,i})),edge=6;
    const card=({dish:d,i},clone=false)=>{
      const photo=d.photo?'<img src="'+esc(d.photo)+'" alt="" decoding="async" loading="lazy">':'<span class="wiki-mosaic-placeholder no-photo'+(d.team==='black'?' black-note':'')+'"><span class="note-number">'+String(i+1).padStart(3,'0')+'</span><span class="record-label">PHOTO NOT AVAILABLE</span></span>';
      return '<a class="wiki-mosaic-tile mosaic-size-'+(i%4)+(d.photo?'':' wiki-mosaic-no-photo')+'" href="'+dishHref(d)+'" data-mosaic-index="'+i+'"'+(clone?' tabindex="-1" aria-hidden="true"':' aria-label="'+esc(d.title+' / '+dishChefs(d))+'"')+'>'+photo+'<span class="wiki-mosaic-caption"><span>SEASON 0'+d.season+' / '+(competition.isSharedDish(d)?'흑백 혼합팀':d.team==='black'?'흑수저':'백수저')+'</span><strong>'+esc(d.title)+'</strong><small>'+esc(dishChefs(d))+'</small><i aria-hidden="true">↗</i></span></a>';
    };
    const set=(records,clone=false)=>'<div class="wiki-mosaic-set"'+(clone?' aria-hidden="true"':' id="mosaicOriginal"')+'>'+records.map(record=>card(record,clone)).join('')+'</div>';
    gallery.innerHTML='<header class="wiki-mosaic-heading"><div><p class="wiki-kicker">THE DISH ARCHIVE / SEASON 01 — 02</p><h2 id="wikiMosaicTitle">두 시즌, '+competition.archiveDishes.length+'개의 요리.</h2></div><div class="wiki-mosaic-actions"><button type="button" id="mosaicAuto" aria-pressed="false" aria-controls="mosaicRow"><span aria-hidden="true">▶</span> 자동 이동 켜기</button><a href="#dishes">전체 요리 탐색 <span aria-hidden="true">↗</span></a><div class="wiki-mosaic-controls"><button type="button" id="mosaicPrev" aria-label="이전 요리" aria-controls="mosaicRow">←</button><button type="button" id="mosaicNext" aria-label="다음 요리" aria-controls="mosaicRow">→</button></div></div></header><div class="wiki-mosaic-row" id="mosaicRow" role="region" aria-label="요리 사진 갤러리"><div class="wiki-mosaic-track">'+set(indexed.slice(-edge),true)+set(indexed)+set(indexed.slice(0,edge),true)+'</div></div><div class="wiki-mosaic-footer"><span>관심 있는 한 접시를 눌러 더 알아보세요.</span><span>SWIPE / EXPLORE</span></div>';
    gallery.setAttribute('aria-labelledby','wikiMosaicTitle');
    gallery.removeAttribute('aria-label');
    const row=$('#mosaicRow'),prev=$('#mosaicPrev'),next=$('#mosaicNext'),auto=$('#mosaicAuto');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const original=$('#mosaicOriginal'),suffix=original.nextElementSibling;
    let initialized=false,settle=0,frame=0,interactingUntil=0,lastTime=0,position=null,applied=0;
    const bounds=()=>({start:original.offsetLeft,end:suffix.offsetLeft});
    const normalize=()=>{
      if(!row.clientWidth)return;
      const {start,end}=bounds(),cycle=end-start;
      if(cycle<=0)return;
      if(!initialized){row.scrollLeft=start;initialized=true;}
      else if(row.scrollLeft>=end-.5)row.scrollLeft-=cycle;
      else if(row.scrollLeft<start-.5)row.scrollLeft+=cycle;
    };
    const move=(direction,amount=.85)=>{
      normalize();
      row.scrollBy({left:direction*row.clientWidth*amount,behavior:motion.matches?'auto':'smooth'});
    };
    const defer=()=>{interactingUntil=performance.now()+1800;position=null;};
    const tick=now=>{
      frame=0;
      if(auto.getAttribute('aria-pressed')!=='true')return;
      const dt=lastTime?Math.min(now-lastTime,40):0;
      lastTime=now;
      const rect=gallery.getBoundingClientRect();
      const blocked=document.hidden||$('#wikiHome').hidden||row.matches(':hover')||row.contains(document.activeElement)||now<interactingUntil||rect.top>=innerHeight||rect.bottom<=0;
      if(blocked||!row.clientWidth){position=null;}
      else{
        const {start,end}=bounds(),cycle=end-start;
        if(cycle>0){
          if(position===null||Math.abs(row.scrollLeft-applied)>1.5){normalize();position=row.scrollLeft;}
          // Keep fractional progress to avoid stalling on rounded scroll positions.
          position+=dt*.024;
          if(position>=end)position-=cycle;
          if(position<start)position+=cycle;
          row.scrollLeft=position;applied=row.scrollLeft;
        }
      }
      frame=requestAnimationFrame(tick);
    };
    auto.addEventListener('click',()=>{
      const enabled=auto.getAttribute('aria-pressed')!=='true';
      auto.setAttribute('aria-pressed',String(enabled));
      auto.innerHTML=enabled?'<span aria-hidden="true">Ⅱ</span> 자동 이동 끄기':'<span aria-hidden="true">▶</span> 자동 이동 켜기';
      cancelAnimationFrame(frame);frame=0;lastTime=0;position=null;
      if(enabled){
        interactingUntil=0;
        row.scrollTo({left:row.scrollLeft,behavior:'auto'});
        frame=requestAnimationFrame(tick);
      }
    });
    // 홈 요리 갤러리는 자동 이동을 켠 상태로 시작한다. 움직임 줄이기 설정을 쓰는 사용자는 꺼진 상태로 둔다.
    if(!motion.matches)auto.click();
    row.addEventListener('pointerdown',defer);
    row.addEventListener('pointerup',defer);
    row.addEventListener('pointercancel',defer);
    row.addEventListener('wheel',defer,{passive:true});
    prev.addEventListener('click',()=>{defer();move(-1);});
    next.addEventListener('click',()=>{defer();move(1);});
    // Rebase only after scrolling settles; the identical edge tiles hide the wrap.
    row.addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(normalize,125);},{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(normalize).observe(row);
    else window.addEventListener('resize',normalize);
    normalize();
  }
  function initHome(){
    // Keep the separate featured dishes selection exactly as before.
    const oldHeroIds=new Set(['409ff0567df880948073c1fbdeaec43b','406ff0567df88076ad5ec075972a9ad3']);
    const featured=[1,2].flatMap(season=>uniqueDishes.filter(d=>d.season===season&&d.trending&&d.photo&&!oldHeroIds.has(d.id)).slice(0,2));
    initDishMosaic();
    $('#wikiFeaturedGrid').innerHTML=featured.map(d=>'<a class="wiki-feature-card" data-team="'+d.team+'" href="'+dishHref(d)+'"><img src="'+esc(d.photo)+'" alt="'+esc(d.title)+'" loading="lazy" decoding="async"><div><span>시즌 '+d.season+' / '+(competition.isSharedDish(d)?'흑백 혼합팀':d.team==='black'?'흑수저':'백수저')+'</span><strong>'+esc(d.title)+'<span class="wiki-feature-arrow" aria-hidden="true">↗</span></strong><p>'+esc(dishChefs(d))+'</p></div></a>').join('');
    $('#wikiSearch').addEventListener('input',()=>{homeSearchExpanded=false;renderHomeSearch();});
    $('#wikiSearchForm').addEventListener('submit',e=>{e.preventDefault();renderHomeSearch();const heading=$('#wikiSearchHeading');if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'});}else $('#wikiSearch').focus();});
    $('#wikiSearchResults').addEventListener('click',e=>{
      if(e.target.closest('#wikiClearSearch')){$('#wikiSearch').value='';homeSearchExpanded=false;renderHomeSearch();$('#wikiSearch').focus();}
      if(e.target.closest('#wikiMoreSearch')){homeSearchExpanded=true;renderHomeSearch();$('#wikiSearchHeading').focus({preventScroll:true});}
    });
  }
  let homeRevealObserver;
  function initHomeReveal(){
    homeRevealObserver?.disconnect();
    const sections=$$('#wikiHome .wiki-hero-gallery, #wikiHome .wiki-path-row, #wikiHome .wiki-featured-heading, #wikiHome .wiki-feature-card');
    sections.forEach(section=>section.classList.remove('home-reveal-pending','home-reveal-visible'));
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    homeRevealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting||entry.intersectionRatio<.08)return;
        entry.target.classList.remove('home-reveal-pending');
        entry.target.classList.add('home-reveal-visible');
        homeRevealObserver.unobserve(entry.target);
      });
    },{threshold:.08,rootMargin:'0px 0px -32px 0px'});
    sections.forEach(section=>{
      section.classList.add('home-reveal-pending');
      homeRevealObserver.observe(section);
    });
  }
  // Reveal content below the first screen on every content route. Observe newly
  // rendered cards too, without replaying already visible content on filter changes.
  const pageRevealSelectors={
    archive:'#contentGrid > .dish-card, #contentGrid > .chef-card, #loadMore',
    roundsPage:'.round-head, .round-summary, .round-fold, .round-sort, .match-pair, .match-card, .match-group-title',
    detailDialog:'#dialogBody > .dish-overview, #dialogBody > .detail-section, #dialogBody > .detail-actions, #dialogBody > .trending-note, #dialogBody > .profile-banner, .round-profile-entry, .chef-profile > h2, .chef-profile > h3, .chef-profile > p, .chef-profile > ul, .chef-profile > ol, .chef-profile > table, .chef-profile > blockquote',
    gamesPage:'.taste-result-recommendation, .taste-result-footer, .taste-intro-note',
    behindPage:'#behindContent > section > h2, #behindContent > section > p, #behindContent > section > blockquote, .behind-footnote',
    aboutDialog:'.analysis-hub-card, .analysis-season-strip > *, .analysis-section-head, .comparison-item, .analysis-finding, .format-season, .format-timeline-row, .season-contrast-intro > article, .season-contrast-row, .season-contrast-ending, .format-story-heading, .format-evidence-card, .format-tradeoff > *, .judge-intro-grid > *, .judge-panel, .judge-case, .score-table-wrap, .judge-analysis-reading, .analysis-rating-criteria > article, .analysis-rating-method, .analysis-rating-links, .analysis-method-note, .chef-ideal, .verdict-evidence-heading, .match-win-hero, .evidence-pair-grid > *, .evidence-three-grid > *, .winner-route, .victor-table-wrap, .proposal-lead, .proposal-card, .proposal-caveat, .analysis-conclusion > h2, .analysis-conclusion > p, .analysis-bottom-links, .analysis-chapter-bottom'
  };
  let pageRevealCleanup=null;
  function stopPageReveal(){
    pageRevealCleanup?.();
    pageRevealCleanup=null;
  }
  function initPageReveal(){
    stopPageReveal();
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const root=Object.keys(pageRevealSelectors).map(id=>document.getElementById(id)).find(node=>node&&!node.hidden);
    if(!root)return; // Opening and the home page retain their own motion.
    const selector=pageRevealSelectors[root.id],seen=new WeakSet(),pending=new Set();
    let frame=0,stopped=false;
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting||!pending.has(entry.target))return;
        entry.target.classList.remove('page-reveal-pending');
        entry.target.classList.add('page-reveal-visible');
        pending.delete(entry.target);observer.unobserve(entry.target);
      });
    },{threshold:0,rootMargin:'0px 0px -24px 0px'});
    const scan=()=>{
      frame=0;if(stopped||root.hidden)return;
      pending.forEach(node=>{if(!node.isConnected||!root.contains(node)||!node.getClientRects().length){
        node.classList.remove('page-reveal-pending');observer.unobserve(node);pending.delete(node);seen.delete(node);
      }});
      root.querySelectorAll(selector).forEach(node=>{
        if(seen.has(node)||!node.getClientRects().length)return;
        // Never animate twice if a selected content block contains another.
        if(node.parentElement?.closest(selector))return;
        seen.add(node);
        const rect=node.getBoundingClientRect();
        if(rect.top>=innerHeight-24){
          node.classList.add('page-reveal-pending');pending.add(node);observer.observe(node);
        }
      });
    };
    const schedule=()=>{if(!frame&&!stopped)frame=requestAnimationFrame(scan);};
    const changes=new MutationObserver(schedule);
    changes.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});
    scan();
    pageRevealCleanup=()=>{
      stopped=true;cancelAnimationFrame(frame);changes.disconnect();observer.disconnect();
      root.querySelectorAll('.page-reveal-pending,.page-reveal-visible').forEach(node=>node.classList.remove('page-reveal-pending','page-reveal-visible'));
    };
  }
  function initComparison(){
    $$('.compare-flip').forEach(button=>{
      button.addEventListener('click',()=>{
        const flipped=button.getAttribute('aria-expanded')==='true';
        button.setAttribute('aria-expanded',String(!flipped));
        button.classList.toggle('is-flipped',!flipped);
        button.querySelector('.compare-front').setAttribute('aria-hidden',String(!flipped));
        button.querySelector('.compare-back').setAttribute('aria-hidden',String(flipped));
      });
    });
  }
  let currentRoute='',renderedURL='';
  const aboutAnchors={'seasons':'#seasonContrastTitle','changes':'#seasonChangesTitle','ideals':'#chefIdealTitle','evidence':'#winnerEvidenceTitle','proposals':'#proposalTitle','season3':'#season3Title','conclusion':'#analysisConclusion'};
  const formatKey=id=>id?.startsWith('change-')&&window.WikiFormatStories.chapters.some(chapter=>chapter.key===id.slice(7))?id.slice(7):null;
  const aboutAnchor=id=>formatKey(id)?aboutAnchors.changes:aboutAnchors[id];
  const analysisChapters=[
    {id:'comparison',title:'프로그램 비교',description:'세 요리 서바이벌과 흑백요리사의 몰입 장치',jumps:[['compareTitle','세 가지 요리 서바이벌'],['findingsTitle','몰입 장치']]},
    {id:'structure',title:'경연 구조',description:'라운드별 규칙과 시즌 1, 2의 변화',jumps:[['formatAnalysisTitle','라운드별 규칙'],['seasonContrastTitle','시즌 비교표','seasons'],['seasonChangesTitle','라운드별 변화','changes']]},
    {id:'judges',title:'심사 분석',description:'백종원과 안성재, 두 개의 시선',jumps:[]},
    {id:'popularity',title:'화제성 분석',description:'어떤 요리가 화제가 되었을까?',jumps:[]},
    {id:'talent',title:'인재상 분석',description:'프로그램이 찾는 요리사와 우승 경로',jumps:[['chefIdealTitle','프로그램별 인재상','ideals'],['winnerEvidenceTitle','대진과 우승 경로','evidence']]},
    {id:'recommendations',title:'결론 및 제언',description:'한계와 보완점, 분석의 최종 결론',jumps:[['proposalTitle','한계 및 보완점','proposals'],['season3Title','시즌 3에서 지켜볼 점','season3'],['analysisConclusion','최종 결론','conclusion']]}
  ];
  const analysisJumpRoutes={compare:'comparison',findings:'comparison',format:'structure'};
  const chapterFor=id=>{
    if(!id)return null;
    const chapter=analysisChapters.find(c=>c.id===id);
    if(chapter)return chapter;
    const anchor=aboutAnchor(id);
    return analysisChapters.find(c=>c.id===analysisJumpRoutes[id]||c.jumps.some(j=>'#'+j[0]===anchor))||null;
  };
  const chapterAnchor=id=>aboutAnchor(id)||({compare:'#compareTitle',findings:'#findingsTitle',format:'#formatAnalysisTitle'}[id]);
  function renderAnalysis(id){
    const chapter=chapterFor(id),index=analysisChapters.indexOf(chapter);
    $('#aboutDialog').setAttribute('aria-labelledby',chapter?'analysisChapterTitle':'aboutTitle');
    $('#analysisHub').hidden=!!chapter;
    $('.analysis-intro').hidden=!!chapter;
    $('.analysis-season-strip').hidden=!!chapter;
    $('#analysisChapterNav').hidden=!chapter;
    $('#analysisChapterHeader').hidden=!chapter;
    $('#analysisChapterBottom').hidden=!chapter;
    $$('[data-analysis-chapter]').forEach(section=>section.hidden=!chapter||section.dataset.analysisChapter!==chapter.id);
    $$('[data-analysis-tab]').forEach(link=>{
      if(link.dataset.analysisTab===(chapter?.id||'overview'))link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if(!chapter)return $('#aboutTitle');
    const nav=$('#analysisChapterNav'),active=nav.querySelector('[aria-current="page"]');
    if(active){
      const outer=nav.getBoundingClientRect(),inner=active.getBoundingClientRect();
      if(inner.left<outer.left||inner.right>outer.right)nav.scrollLeft+=inner.left-outer.left-(outer.width-inner.width)/2;
    }
    $('#analysisChapterNumber').textContent='CHAPTER '+String(index+1).padStart(2,'0')+' / 06';
    $('#analysisChapterTitle').textContent=chapter.title;
    $('#analysisChapterDescription').textContent=chapter.description;
    const routes={compareTitle:'compare',findingsTitle:'findings',formatAnalysisTitle:'format'};
    $('#analysisChapterJumps').innerHTML=chapter.jumps.map(([heading,label,alias])=>'<a href="#about/'+(alias||routes[heading])+'">'+label+' ↓</a>').join('');
    const prev=analysisChapters[index-1],next=analysisChapters[index+1];
    $('#analysisChapterBottom').innerHTML='<a href="#about'+(prev?'/'+prev.id:'')+'"><small>PREVIOUS</small><strong>← '+(prev?.title||'분석 목차')+'</strong></a><a href="#about'+(next?'/'+next.id:'')+'"><small>NEXT</small><strong>'+(next?.title||'분석 목차')+' →</strong></a>';
    return $(chapterAnchor(id)||'#analysisChapterTitle');
  }
  function updateAnalysisNavHeight(){
    const header=$('.site-header'),nav=$('#analysisChapterNav');
    if(!header||!nav||nav.hidden||$('#aboutDialog').hidden)return;
    $('#aboutDialog').style.setProperty('--analysis-header-height',header.getBoundingClientRect().height+'px');
    $('#aboutDialog').style.setProperty('--analysis-nav-height',nav.getBoundingClientRect().height+'px');
  }
  window.addEventListener('resize',updateAnalysisNavHeight);

  try{history.scrollRestoration='manual';}catch{}
  function parse(){
    let hash=location.hash.slice(1);try{hash=decodeURIComponent(hash);}catch{}
    const parts=hash.split('/'),type=parts[0]||'home';
    return{type,id:parts[1],team:['black','white'].includes(parts[2])?parts[2]:undefined,hash:'#'+(hash||'home')};
  }
  function remember(){
    const route=parse();
    const next={...(history.state||{}),wiki:true,index:Number(history.state?.index)||0,scroll:window.scrollY};
    if(route.type==='dishes'||route.type==='chefs'){
      next.archiveState=archive.snapshot();
      if(!(route.type==='dishes'&&route.id==='trending'))snapshots[route.type]={...next.archiveState};
    }
    history.replaceState(next,'',location.href);
  }
  function go(hash,options={}){
    cancelCover();
    if(!hash.startsWith('#'))hash='#'+hash;
    if(hash===parse().hash){
      if(hash==='#dishes'||hash==='#chefs')scrollArchive();
      else if(parse().type==='about'&&chapterAnchor(parse().id))$(chapterAnchor(parse().id)).scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
      return;
    }
    remember();
    const next={wiki:true,index:(Number(history.state?.index)||0)+1,anchor:options.anchor||null};
    history.pushState(next,'',hash);renderRoute({anchor:options.anchor});
  }
  function back(){
    if(history.state?.wiki&&history.state.index>0)history.back();
    else go(parse().type==='chef'?'chefs':'dishes',{anchor:'archive'});
  }
  function scrollArchive(){
    const node=$('#archive');if(node.hidden)return;
    window.scrollTo(0,Math.max(0,node.getBoundingClientRect().top+window.scrollY-110));
  }
  function updateNavigation(){
    const t=parse().type,mode=t==='dish'?'dishes':t==='chef'?'chefs':t;
    $$('.main-nav button').forEach(b=>{
      const value=b.dataset.mode||b.dataset.view||(b.id==='aboutButton'?'about':'');
      const active=value===mode;b.classList.toggle('active',active);
      if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
  }
  function arrangeDish(){
    const body=$('#dialogBody'),photo=body.querySelector('.detail-photo'),credit=body.querySelector('.photo-credit');
    const summary=body.querySelector('.detail-summary'),facts=body.querySelector('.detail-facts,.detail-pending');
    const overview=document.createElement('div');overview.className='dish-overview'+(photo?'':' without-photo');
    if(photo){const figure=document.createElement('figure');figure.className='dish-photo-column';figure.append(photo);if(credit)figure.append(credit);overview.append(figure);}
    const info=document.createElement('div');info.className='dish-facts-column';if(summary)info.append(summary);if(facts)info.append(facts);overview.append(info);
    body.insertBefore(overview,body.querySelector('.detail-section,.detail-actions'));
  }
  function notFound(){
    $('#detailDialog').hidden=false;$('#detailDialog').removeAttribute('data-auto-team');$('#detailDialog').removeAttribute('data-white-alliance');$('#detailDialog').dataset.team='white';
    $('#dialogBody').innerHTML='<h1 id="detailTitle" tabindex="-1">기록을 찾을 수 없어요.</h1><p>목록에서 요리를 다시 골라주세요.</p><a class="page-inline-link" href="#dishes">요리 목록 보기 ↗</a>';
    $('#dialogContext').textContent='요리 위키';document.title='기록 찾기 | 흑백요리사 요리 위키';
  }
  function renderRoute({restore=false,anchor=null}={}){
    cancelCover();
    stopPageReveal();
    const previousRoute=currentRoute;
    const route=parse();currentRoute=route.hash;renderedURL=location.href;
    views.forEach(id=>$('#'+id).hidden=true);
    document.body.style.overflow='';delete document.body.dataset.detailTeam;
    document.body.classList.remove('chef-mode');
    document.body.dataset.view=['dish','chef'].includes(route.type)?'detail':route.type==='dishes'||route.type==='chefs'?'archive':route.type;
    let focus;
    if(route.type==='home'){
      $('#welcomePage').hidden=false;focus=$('#welcomeTitle');document.title='흑백요리사 요리 위키';
    }else if(route.type==='wiki'){
      $('#wikiHome').hidden=false;
      if(previousRoute!=='#home'||!homeRevealObserver)initHomeReveal();
      focus=$('#wikiTitle');document.title='홈 | 흑백요리사 요리 위키';
    }else if(route.type==='dishes'||route.type==='chefs'){
      $('#archive').hidden=false;
      const old=restore&&history.state?.archiveState?.mode===route.type?history.state.archiveState:snapshots[route.type];
      const preset=route.type==='dishes'&&route.id==='trending'&&!(restore&&history.state?.archiveState)?{query:'',team:'all',round:'all',savedOnly:false,trendingOnly:true,limit:24}:{};
      archive.apply({...old,...preset,mode:route.type});focus=$('#archiveTitle');
      document.title=(route.type==='dishes'?'요리 기록':'셰프 노트')+' | 흑백요리사 요리 위키';
    }else if(route.type==='dish'){
      const d=competition.dishRecord(route.id);$('#detailDialog').hidden=false;
      if(d){archive.openDish(d.id,route.team);arrangeDish();archive.trackPageView('dish',d.id);document.body.dataset.detailTeam=competition.dishTeam(d,route.team);
        $('#detailListLink').href='#dishes';$('#detailListLink').textContent='요리 목록 보기 ↗';document.title=d.title+' | 흑백요리사 요리 위키';
      }else notFound();focus=$('#detailTitle');
    }else if(route.type==='chef'){
      const c=chefs.get(route.id);$('#detailDialog').hidden=false;
      const portraitId=anchor==='chef-record'?$('#dialogBody [data-portrait-choice][aria-pressed="true"]')?.dataset.portraitChoice:undefined;
      if(c){archive.openChef(route.id,portraitId);archive.trackPageView('chef',route.id);document.body.dataset.detailTeam=c.team;
        $('#detailListLink').href='#chefs';$('#detailListLink').textContent='셰프 목록 보기 ↗';document.title=competition.display(c)+' 셰프 | 흑백요리사 요리 위키';
      }else notFound();focus=(anchor==='chef-record'&&$('#chefRecordTitle'))||$('#detailTitle');
    }else if(route.type==='rounds'){
      $('#roundsPage').hidden=false;window.WikiCompetition.renderRounds(route.id,route.hash.split('/')[2],route.hash.split('/')[3]);focus=route.hash.split('/')[3]&&$('#roundSortTitle')?$('#roundSortTitle'):$('#roundsTitle');document.title='대진 및 생존 기록 | 흑백요리사 요리 위키';
    }else if(route.type==='games'){
      $('#gamesPage').hidden=false;
      const play=window.WikiPlay.show(route.id);
      focus=play.heading;document.title=play.title+' | 흑백요리사 요리 위키';
    }else if(route.type==='behind'){
      $('#behindPage').hidden=false;focus=$('#behindTitle');
      document.title='개발자 비하인드 | 흑백요리사 요리 위키';
    }else if(route.type==='about'){
      $('#aboutDialog').hidden=false;window.WikiFormatStories.show(formatKey(route.id));
      focus=renderAnalysis(route.id);updateAnalysisNavHeight();
      document.title=(chapterFor(route.id)?.title||'프로그램 분석')+' | 흑백요리사 요리 위키';
    }else{
      history.replaceState({...history.state,wiki:true},'','#home');renderRoute();return;
    }
    updateNavigation();window.WikiCompetition.stripNotion();
    requestAnimationFrame(()=>{
      if(focus){focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
      if(restore&&Number.isFinite(history.state?.scroll))window.scrollTo(0,history.state.scroll);
      else if(anchor==='archive')scrollArchive();
      else if(anchor==='chef-record'&&focus)focus.scrollIntoView({block:'start'});
      else if(route.type==='about'&&chapterAnchor(route.id))focus.scrollIntoView({block:'start'});
      else if(route.type==='rounds'&&focus?.id==='roundSortTitle')focus.scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
      initPageReveal();
    });
  }
  let coverTransition=null;
  function cancelCover(){
    if(!coverTransition)return;
    const {page,timer,alignTimer,onEnd,motion,onMotionChange,background,view}=coverTransition;
    coverTransition=null;
    clearTimeout(timer);clearTimeout(alignTimer);
    page.removeEventListener('transitionend',onEnd);
    motion.removeEventListener('change',onMotionChange);
    background.forEach(({node,hidden,inert})=>{node.hidden=hidden;node.inert=inert;});
    document.body.dataset.view=view;
    page.classList.remove('is-aligning','is-opening');
    page.style.removeProperty('--cover-center-shift');
    page.removeAttribute('aria-busy');
    $('#enterWiki').removeAttribute('aria-disabled');
    document.body.classList.remove('is-cover-opening');
  }
  function openCover(){
    const page=$('#welcomePage');
    if(!page||page.hidden||coverTransition||parse().type!=='home')return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    if(motion.matches){go('#wiki');return;}
    const background=[$('.site-header'),$('#wikiHome'),$('.site-footer')]
      .map(node=>({node,hidden:node.hidden,inert:node.inert}));
    const transition={page,motion,background,view:document.body.dataset.view};
    const finish=()=>{
      if(coverTransition!==transition)return;
      go('#wiki');
    };
    transition.onEnd=e=>{if(e.target.matches?.('.welcome-panel.is-white')&&e.propertyName==='transform')finish();};
    transition.onMotionChange=e=>{if(e.matches)finish();};
    coverTransition=transition;
    const plate=$('.cover-emblem').getBoundingClientRect();
    const pageRect=page.getBoundingClientRect();
    const centered=Math.abs(pageRect.left+pageRect.width/2-(plate.left+plate.width/2))<1;
    const matrix=new DOMMatrixReadOnly(getComputedStyle($('.cover-rings')).transform);
    const rotation=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
    const alreadyAligned=centered&&Math.abs(rotation+42)<.05;
    page.style.setProperty('--cover-center-shift',(pageRect.left+pageRect.width/2-plate.left-plate.width/2)+'px');
    page.classList.add('is-aligning');
    background.forEach(({node})=>{node.hidden=false;node.inert=true;});
    initHomeReveal();
    document.body.dataset.view='wiki';
    document.body.classList.add('is-cover-opening');
    page.setAttribute('aria-busy','true');
    $('#enterWiki').setAttribute('aria-disabled','true');
    page.addEventListener('transitionend',transition.onEnd);
    motion.addEventListener('change',transition.onMotionChange);
    const startOpening=()=>{
      if(coverTransition!==transition)return;
      page.classList.add('is-opening');
      transition.timer=setTimeout(finish,1100);
    };
    // If hover has not settled (or there is no hover), wait for full alignment.
    if(alreadyAligned)requestAnimationFrame(startOpening);
    else transition.alignTimer=setTimeout(startOpening,570);
  }
  document.addEventListener('click',e=>{
    if(e.button!==0)return;
    const target=e.target;
    if(target.closest('#skipMain')){e.preventDefault();const h=$('#gamesPage:not([hidden]) .taste-shell:not([hidden]) h1')||$('main section:not([hidden]) h1,main section:not([hidden]) h2')||$('#mainContent');h.setAttribute('tabindex','-1');h.focus();h.scrollIntoView({block:'start'});return;}
    const link=target.closest('a');if(link&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;
    let hash,options={};
    const dish=target.closest('[data-open-dish]'),chef=target.closest('[data-open-chef]'),mode=target.closest('[data-mode]'),view=target.closest('button[data-view]');
    if(target.closest('[data-go-back]')){e.preventDefault();e.stopImmediatePropagation();back();return;}
    if(dish)hash=dish.getAttribute('href');
    else if(chef)hash='#chef/'+chef.dataset.openChef;
    else if(mode){hash='#'+mode.dataset.mode;options.anchor='archive';}
    else if(view)hash='#'+view.dataset.view;
    else if(target.closest('#homeLink'))hash='#wiki';
    else if(target.closest('#enterWiki')){e.preventDefault();e.stopImmediatePropagation();openCover();return;}
    else if(target.closest('#aboutButton'))hash='#about';
    else if(link&&/^#(?:home|wiki|dishes|chefs|dish\/|chef\/|rounds(?:\/|$)|games|behind|about)/.test(link.getAttribute('href')||'')){
      hash=link.getAttribute('href');if((hash==='#dishes'||hash==='#chefs')&&!target.closest('#enterWiki'))options.anchor='archive';
      if(link.closest('.profile-season-links'))options.anchor='chef-record';
    }
    if(hash){e.preventDefault();e.stopImmediatePropagation();go(hash,options);}
  },true);
  const onHistory=()=>{if(location.href!==renderedURL)renderRoute({restore:true});};
  window.addEventListener('popstate',onHistory);window.addEventListener('hashchange',onHistory);
  window.addEventListener('pagehide',cancelCover);
  document.addEventListener('wiki:archive-render',updateNavigation);
  if(!history.state?.wiki)history.replaceState({wiki:true,index:0,scroll:0},'',location.hash||'#home');
  initHome();
  initComparison();
  renderRoute();
  new MutationObserver(()=>window.WikiCompetition.stripNotion()).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
})();

/* 분석 페이지: 문단 끝에 붙은 출처 링크를 다음 줄의 작은 'Source:' 줄로 분리 */
(()=>{
  const root=document.getElementById('aboutDialog');
  if(!root)return;
  const isSep=n=>n.nodeType===3&&/^[\s,]*$/.test(n.textContent);
  const endsSentence=s=>/[.?!다음함임)」”"]\s*$/.test(s);
  function split(el){
    if(el.dataset.srcDone||el.closest('.source-line,nav,.analysis-hub-grid,.winner-path,table'))return;
    const nodes=[...el.childNodes];let i=nodes.length-1;const tail=[];
    while(i>=0&&(isSep(nodes[i])||nodes[i].nodeName==='A')){tail.unshift(nodes[i]);i--;}
    const links=tail.filter(n=>n.nodeName==='A');
    if(!links.length||i<0)return;
    const before=nodes.slice(0,i+1).map(n=>n.textContent).join('').trim();
    if(before.length<12||!endsSentence(before))return;
    const last=nodes[i];
    if(last.nodeType===3)last.textContent=last.textContent.replace(/\s+$/,'');
    const line=document.createElement('span');
    line.className='source-line';
    const internal=links.every(a=>(a.getAttribute('href')||'').startsWith('#about'));
    line.append(internal?'관련: ':'Source: ');
    links.forEach((a,k)=>{if(k)line.append(', ');line.append(a);});
    tail.forEach(n=>{if(n.parentNode===el)n.remove();});
    el.append(line);el.dataset.srcDone='1';
  }
  const run=()=>root.querySelectorAll('p,dd,li span,li').forEach(split);
  let queued=false;
  new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;run();});}).observe(root,{childList:true,subtree:true});
  run();
})();
