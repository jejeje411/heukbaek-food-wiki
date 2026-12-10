(() => {
  'use strict';
  const DATA=window.WIKI_DATA, competition=window.WikiCompetition;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const chefResources=JSON.parse($('#chef-resource-data')?.textContent||'{}');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arrow='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10"/></svg>';
  const bookmark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>';
  const idFromUrl=url=>(String(url).match(/[a-f0-9]{32}/)||[])[0];
  const dishesById=new Map(DATA.dishes.map(d=>[d.id,d]));
  const chefsById=new Map(DATA.chefs.map(c=>[c.id,c]));const chefFor=competition.chefFor;
  let saved;try{saved=new Set(JSON.parse(localStorage.getItem('heukbaek-saved-dishes')||'[]'));}catch{saved=new Set();}
  const state={mode:location.hash==='#chefs'?'chefs':'dishes',season:2,team:'all',round:'all',query:'',sort:'round',limit:24,savedOnly:false,trendingOnly:false};
  const orders={'1':0,'2':1,'3':2,'revival':3,'4a':4,'4b':5,'5a':6,'5b':7,'6':8};
  const roundLabels=s=>s===1?{'1':'1R 결정전','2':'2R 흑백 대전','3':'3R 팀전','revival':'패자부활전','4a':'4R 레스토랑','5a':'5-1R 인생을 요리하라','5b':'5-2R 요리 지옥','6':'결승'}:{'1':'1R 결정전','2':'2R 흑백 대전','3':'3R 팀전','revival':'패자부활전','4a':'4-1R 연합전','4b':'4-2R 사생전','5a':'5R 요리 천국','5b':'5R 요리 지옥','6':'결승'};
  const shortRound=d=>roundLabels(d.season)[d.roundKey]||d.round;
  const teamName=t=>t==='black'?'흑수저':'백수저';
  const source=(u,label='출처')=>`<a class="inline-source" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  let toastTimer, returnFocus;
  function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2000);}
  function toggleSaved(id){if(saved.has(id)){saved.delete(id);toast('저장한 요리에서 뺐어요.');}else{saved.add(id);toast('요리를 저장했어요.');}try{localStorage.setItem('heukbaek-saved-dishes',JSON.stringify([...saved]));}catch{}render();const b=$('#detailSave');if(b&&$('#dialogBody').dataset.dishId===id){b.setAttribute('aria-pressed',saved.has(id));b.innerHTML=bookmark+(saved.has(id)?'저장한 요리':'이 요리 저장');}}
  function baseItems(){return (state.mode==='chefs'?DATA.chefs:DATA.dishes).filter(d=>d.season===state.season);}
// 셰프 정렬: 이름순은 카드에 보이는 이름 기준, 최종 성적순은 기록된 마지막 라운드와 최종 순위 기준이다.
  const chefShown=c=>competition.display(c)||c.name||'';
  const byShownName=(a,b)=>chefShown(a).localeCompare(chefShown(b),'ko');
  const finalWinners=new Set(DATA.dishes.filter(d=>d.roundKey==='6'&&/우승/.test(d.result||'')&&!/준우승/.test(d.result||'')).map(d=>d.id));
  function chefStage(c){
    const r=(c.finalRound||'')+' '+(c.final||'');
    if((c.dishes||[]).some(id=>finalWinners.has(id)))return 7;
    if(/결승|6R|\(Final\)/.test(r))return 6;
    if(/5R|5-2R|5-1R|요리 지옥|요리 천국|S-Final/.test(r))return 5;
    if(/4-2R|사생전/.test(r))return 4.2;
    if(/4-1R|연합전|4R|레스토랑/.test(r))return 4.1;
    if(/패자부활/.test(r))return 3.5;
    if(/3R|팀전/.test(r))return 3;
    if(/2R|흑백 대전/.test(r))return 2;
    if(/1R|결정전/.test(r))return 1;
    return 0;
  }
  const finalPlace=c=>{const m=(c.final||'').match(/최종\s*(?:(\d+)\s*위|TOP\s*(\d+))/i);return m?Number(m[1]||m[2]):99;};
  // 같은 라운드 안에서는 더 늦은 차수에 탈락한 셰프를 앞에 둔다. 마지막 차수 패배 뒤 상대가 결승에 간 기록은 가장 늦은 탈락으로 본다.
  const lateRound=c=>{const f=c.final||'';if(/→.*(파이널|결승) 진출/.test(f))return 99;const m=f.match(/(\d+)\s*차/);return m?Number(m[1]):0;};
  function chefOrder(a,b){
    if(state.sort==='name')return byShownName(a,b);
    return chefStage(b)-chefStage(a)||finalPlace(a)-finalPlace(b)||lateRound(b)-lateRound(a)||byShownName(a,b);
  }
  function getItems(){const q=state.query.trim().toLocaleLowerCase('ko-KR');const items=baseItems().filter(d=>(state.team==='all'||d.team===state.team)&&(state.mode==='chefs'||state.round==='all'||d.roundKey===state.round)&&(!state.savedOnly||state.mode==='chefs'||saved.has(d.id))&&(!state.trendingOnly||state.mode==='chefs'||d.trending)&&(!q||(state.mode==='chefs'?[d.name,d.nickname,...(d.aliases||[]),d.final]:[d.title,...d.chefs,...d.chefs.map(n=>chefFor(n,d.season)?.name||''),d.ingredients||'']).join(' ').toLocaleLowerCase('ko-KR').includes(q))).sort((a,b)=>state.mode==='chefs'?chefOrder(a,b):state.sort==='name'?(a.title||a.name).localeCompare(b.title||b.name,'ko'):orders[a.roundKey]-orders[b.roundKey]||Number(b.rich)-Number(a.rich)||DATA.dishes.indexOf(a)-DATA.dishes.indexOf(b));return state.mode==='dishes'&&state.trendingOnly&&state.team==='all'?items.filter((d,i)=>items.findIndex(x=>x.rating?.key===d.rating?.key)===i):items;}
  function renderRounds(){const labels=roundLabels(state.season),available=new Set(baseItems().filter(d=>state.team==='all'||d.team===state.team).map(d=>d.roundKey));const keys=['all',...Object.keys(labels).filter(k=>available.has(k)).sort((a,b)=>orders[a]-orders[b])];$('#roundFilters').innerHTML=keys.map(k=>`<button class="round-chip ${state.round===k?'active':''}" data-round="${k}" aria-pressed="${state.round===k}">${k==='all'?'모든 라운드':esc(labels[k])}</button>`).join('');}
  function dishCard(d,i){const photo=d.photo?`<img src="${esc(d.photo)}" alt="${esc(d.title)}" loading="lazy" decoding="async">`:`<span class="note-number">${String(i+1).padStart(2,'0')}</span><span class="record-label">A DISH TO REMEMBER</span>`;const desc=d.chefs.length?d.chefs.map(n=>{const c=chefFor(n,d.season);return c?competition.displayFull(c):n}).join(', '):'노션의 요리 기록으로 이어집니다';return `<article class="dish-card" data-team="${d.team}"><a class="dish-open" href="#dish/${d.id}/${d.team}" data-open-dish="${d.id}" aria-label="${esc(d.title)} 상세 보기"><span class="dish-media ${d.photo?'':`no-photo ${d.team==='black'?'black-note':''}`}">${photo}${d.trending?'<span class="trending-badge"><span aria-hidden="true">★</span> 화제의 요리</span>':''}<span class="card-badge">${esc(shortRound(d))}</span></span><div class="card-copy"><div class="card-meta">SEASON 0${d.season}<i></i>${teamName(d.team)}${d.episode?`<i></i>${esc(d.episode)}`:''}</div><h3>${esc(d.title)}</h3><p class="card-desc">${esc(desc)}</p><div class="card-end"><span>${d.rich?'한 접시의 이야기':'요리 노트 열기'}</span>${arrow}</div></div></a><button class="card-save" data-save="${d.id}" aria-label="${esc(d.title)} ${saved.has(d.id)?'저장 취소':'저장'}" aria-pressed="${saved.has(d.id)}">${bookmark}</button></article>`;}
  function chefCard(c,i){const bars=competition.bars(c);return `<a href="#chef/${c.id}" class="chef-card" data-team="${c.team}" data-open-chef="${c.id}" aria-label="${esc(competition.display(c))} 셰프 소개 보기"><div class="chef-top"><span class="chef-initial">${String(i+1).padStart(2,'0')}</span><span class="mini-label">${c.hidden?'히든 백수저':teamName(c.team)}</span></div><h3>${esc(competition.display(c))}</h3>${c.team==='black'&&c.nickname&&c.nickname!==c.name?`<p class="chef-card-real">${esc(c.name)}</p>`:''}<p class="chef-final">${esc(c.final)}</p><div class="chef-mini-rounds" aria-hidden="true">${bars}</div><div class="chef-bottom"><span>요리 기록 <strong>${c.dishes.length}</strong></span>${arrow}</div></a>`;}
  function emptyState(){const search=state.query||state.savedOnly||state.trendingOnly;const title=search?'찾는 기록이 아직 없어요.':state.mode==='chefs'?'셰프의 이야기를 모으는 중이에요.':'이곳의 기록은 준비 중이에요.';const desc=search?'다른 검색어로 찾아보거나 필터를 바꿔보세요.':state.season===1&&state.team==='black'?'이 필터에 해당하는 요리 기록이 없어요. 다른 라운드와 흑백 구분을 선택해보세요.':state.mode==='chefs'?'노션 참가자 목록에 등록된 셰프 노트를 옮겼어요. 시즌과 흑백 구분을 바꾸면 정리된 기록을 살펴볼 수 있어요.':'해당 구간의 요리 기록이 더해지면 이곳에서도 이어서 볼 수 있어요.';return `<div class="empty-state"><div class="empty-mark">To be continued.</div><h3>${title}</h3><p>${desc}</p><button data-empty-action="${search?'reset':'season2'}">${search?'필터 초기화':state.mode==='chefs'?'백수저 셰프 노트 보기':'시즌 2 요리 둘러보기'}</button><a href="${DATA.notionUrl}" target="_blank" rel="noopener noreferrer">노션 기록 보기 ↗</a></div>`;}
  function render(){const chefs=state.mode==='chefs';const roundOption=$('#sort option[value=round]');if(roundOption)roundOption.textContent=chefs?'최종 성적순':'라운드순';document.body.classList.toggle('chef-mode',chefs);$$('[data-mode]').forEach(b=>{const active=b.dataset.mode===state.mode&&document.body.dataset.view==='archive';b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});$$('[data-season]').forEach(b=>{const active=Number(b.dataset.season)===state.season;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});const base=baseItems();$$('.team-tabs [data-team]').forEach(b=>{const active=b.dataset.team===state.team;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);b.querySelector('span').textContent=base.filter(d=>b.dataset.team==='all'||d.team===b.dataset.team).length;});$('#archiveEyebrow').textContent=chefs?'THE CHEF NOTES':'THE DISH ARCHIVE';$('#archiveTitle').firstChild.textContent=chefs?'셰프 노트':'요리 기록';$('#search').placeholder=chefs?'셰프 이름을 찾아보세요':'요리 또는 셰프를 찾아보세요';$('#search').setAttribute('aria-label',chefs?'셰프 검색':'요리 또는 셰프 검색');renderRounds();const items=getItems();$('#headingCount').textContent=items.length;$('#resultLabel').innerHTML=`시즌 ${state.season}${state.team==='all'?' 전체':` ${teamName(state.team)}`} <strong>${items.length}개</strong>의 ${chefs?'셰프 노트를':'요리 기록을'} ${state.query?'찾았어요.':'모았어요.'}`;const grid=$('#contentGrid');grid.classList.toggle('chef-grid',chefs);grid.innerHTML=items.length?items.slice(0,state.limit).map((d,i)=>chefs?chefCard(d,i):dishCard(d,i)).join(''):emptyState();$('#loadMore').hidden=state.limit>=items.length;$('#loadMore').firstChild.textContent=chefs?'셰프 더 보기 ':'요리 더 보기 ';$('#loadMore span').textContent=`${Math.min(state.limit,items.length)} / ${items.length}`;document.dispatchEvent(new Event('wiki:archive-render'));}
  function setMode(mode,scroll=true){state.mode=mode;state.query='';state.round='all';state.savedOnly=false;state.trendingOnly=false;state.limit=24;if(mode==='chefs'){state.season=2;state.team='white';}$('#search').value='';$('#savedOnly').checked=false;$('#trendingOnly').checked=false;render();if(scroll)$('#archive').scrollIntoView({behavior:'smooth',block:'start'});}
  function showDetail(){}
  function experienceHTML(d){
    const restaurant=[],recipe=[],other=[];
    for(const section of d.experience||[])for(const p of section.paragraphs||[]){
      if(/^[^:：]{0,25}레시피\s*[:：]\s*$/.test(p.text))continue;
      if(/레시피|집에서|직접 만들|응용/.test(section.title))recipe.push(p);
      else if(/^(식당|레스토랑|매장|판매|방문|먹으러)/.test(p.text))restaurant.push(p);
      else if(/레시피|집에서|조리|직접|응용/.test(p.text))recipe.push(p);
      else other.push(p);
    }
    const paras=a=>a.map(p=>`<p>${p.html}</p>`).join('');
    return `<section class="detail-section experience-section"><h3>실제 요리를 즐길 수 있는 방법</h3><p class="experience-intro">노션에 정리된 식당과 레시피를 따라, 화면 밖에서도 한 접시를 만나보세요.</p><div class="experience-options"><div class="experience-option"><div class="eyebrow">AT THE RESTAURANT</div><h4>먹으러 가기</h4>${restaurant.length?paras(restaurant):'<p class="experience-empty">이 요리를 즐길 수 있는 식당 정보는 준비 중입니다.</p>'}</div><div class="experience-option"><div class="eyebrow">IN YOUR KITCHEN</div><h4>직접 만들기</h4>${recipe.length?paras(recipe):'<p class="experience-empty">아직 레시피가 등록되지 않았어요.</p>'}</div></div>${other.length?`<div class="experience-more">${paras(other)}</div>`:''}</section>`;
  }
  function openDish(id,teamOverride){
    const base=dishesById.get(id);if(!base)return;const d=teamOverride?{...base,team:teamOverride}:base;
    $('#detailDialog').dataset.team=d.team;
    $('#dialogContext').textContent=`SEASON 0${d.season} / ${teamName(d.team)} / 요리 기록`;
    $('#dialogBody').dataset.dishId=id;
    const pills=d.chefs.map(n=>{const c=chefFor(n,d.season);return c?`<a class="chef-pill" href="#chef/${c.id}" data-open-chef="${c.id}">${esc(competition.display(c))}${c.team==='black'&&c.nickname&&c.nickname!==c.name?` <small class="chef-real-inline">${esc(c.name)}</small>`:''} ↗</a>`:`<span class="chef-pill plain">${esc(n)}</span>`;}).join('');
    let facts='';
    if(d.rich){
      const rows=d.factRows||[{label:'회차 / 라운드',html:esc(d.episode||'')+' / '+esc(d.round)+' '+source(d.roundSource||d.url)},{label:'재료',html:esc(d.ingredients||'')+' '+source(d.ingredientsSource||d.url)},{label:'분류',html:esc(d.genre||'')+' '+source(d.url)},{label:'경연 결과',html:esc(d.result||'')+' '+source(d.resultSource||d.url)}];
      facts=`${d.description?`<p class="detail-summary">${esc(d.description)} ${source(d.url)}</p>`:''}<dl class="detail-facts"><dt>셰프</dt><dd><div class="chef-pills">${pills||'기록 준비 중'}</div></dd>${rows.filter(r=>r.label!=='셰프'&&r.label!=='요리사').map(r=>`<dt>${esc(r.label)}</dt><dd>${r.html}</dd>`).join('')}</dl>`;
    }else facts=`<div class="detail-pending"><p>${esc(d.round)}의 요리 기록입니다.<br>설명과 재료는 원본 노션에서 확인할 수 있어요.</p></div>`;
    const prose=competition.dishSections(d);
    const trending=d.trending?`<aside class="trending-note"><strong><span aria-hidden="true">★</span> 화제의 요리</strong><p>시즌 ${d.season} 선정 10선 / ${d.rating?.scores?'6가지 기준 평가 완료':'6가지 기준 평가 예정'}</p></aside>`:'';
    $('#dialogBody').innerHTML=`<div class="detail-topline">SEASON 0${d.season}<i></i>${teamName(d.team)}<i></i>${esc(shortRound(d))}</div><h1 id="detailTitle" tabindex="-1">${esc(d.title)}</h1>${trending}${d.photo?`<img class="detail-photo" src="${esc(d.photo)}" alt="${esc(d.title)}"><p class="photo-credit">${esc(d.photoCredit||'노션에 등록된 방송 사진')} / <a href="${esc(d.photoSource||d.url)}" target="_blank" rel="noopener noreferrer">사진 출처 ↗</a></p>`:''}${facts}${window.WikiRatings.section(d)}${prose}${experienceHTML(d)}<div class="detail-actions"><a class="primary" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">노션 상세 기록 ${arrow}</a><button id="detailSave" data-save="${id}" aria-pressed="${saved.has(id)}">${bookmark}${saved.has(id)?'저장한 요리':'이 요리 저장'}</button></div>`;
    showDetail();
  }
  function chefContactLink({label,href,name}){
    return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">
      <span>${esc(label)}${name?' ('+esc(name)+')':''}</span><span aria-hidden="true">↗</span>
    </a>`;
  }
  function chefContacts(id){
    const resources=chefResources[id];
    if(!resources)return '';
    const {profile,restaurant}=resources;
    const personal=profile?`<nav class="profile-contact-links" aria-label="셰프 외부 링크">${profile.map(chefContactLink).join('')}</nav>`:'';
    const dining=restaurant?`<details class="profile-restaurant">
      <summary>식당 정보</summary>
      <div class="profile-restaurant-body">
        ${restaurant.names.length?`<p class="profile-restaurant-names">${restaurant.names.map(esc).join(', ')}</p>`:''}
        ${restaurant.links.length?`<nav class="profile-contact-links" aria-label="식당 외부 링크">${restaurant.links.map(chefContactLink).join('')}</nav>`:''}
      </div>
    </details>`:'';
    return `<div class="profile-contacts">${personal}${dining}</div>`;
  }
  function openChef(id){
    const c=chefsById.get(id)||DATA.chefs.find(c=>c.name===id&&c.season===state.season);if(!c)return;
    $('#detailDialog').dataset.team=c.team;delete $('#dialogBody').dataset.dishId;
    $('#dialogContext').textContent=`SEASON 0${c.season} / ${c.hidden?'히든 백수저':teamName(c.team)} / 셰프 노트`;
    $('#dialogBody').innerHTML=`<div class="profile-banner"><div class="detail-topline">SEASON 0${c.season}<i></i>${c.hidden?'히든 백수저':teamName(c.team)}</div><h1 id="detailTitle" tabindex="-1">${esc(competition.display(c))}</h1>${c.team==='black'&&c.nickname&&c.nickname!==c.name?`<p class="profile-nickname">본명 ${esc(c.name)}</p>`: ''}${chefContacts(c.id)}<p class="profile-final">${esc(c.final)}</p>${c.nameSource?`<a class="profile-source" href="${esc(c.nameSource)}" target="_blank" rel="noopener noreferrer">이름 출처</a>`:c.nickname?'<span class="profile-source">이름 출처: 팀 수집 자료</span>':''}</div>${competition.profile(c)}<div class="chef-profile">${c.html}</div>`;
    const tables=$$('#dialogBody .chef-profile table');if(tables[1])tables[1].classList.add('round-table');
    $$('#dialogBody a').forEach(a=>{const id=idFromUrl(a.href);if(a.getAttribute('href')?.startsWith('#'))return;if(dishesById.has(id)){a.dataset.openDish=id;a.href='#dish/'+id+'/'+c.team;a.removeAttribute('target');a.removeAttribute('rel');a.title='요리 페이지로 이동';}else{a.target='_blank';a.rel='noopener noreferrer';}});showDetail();
  }
  function resetFilters(){state.query='';state.round='all';state.team='all';state.savedOnly=false;state.trendingOnly=false;state.limit=24;$('#search').value='';$('#savedOnly').checked=false;$('#trendingOnly').checked=false;render();}
  document.addEventListener('click',e=>{const save=e.target.closest('[data-save]');if(save){e.preventDefault();e.stopPropagation();toggleSaved(save.dataset.save);return;}const dish=e.target.closest('[data-open-dish]');if(dish){e.preventDefault();openDish(dish.dataset.openDish,dish.closest('[data-team]')?.dataset.team);return;}const chef=e.target.closest('[data-open-chef]');if(chef){e.preventDefault();openChef(chef.dataset.openChef);return;}const mode=e.target.closest('[data-mode]');if(mode){setMode(mode.dataset.mode);return;}const season=e.target.closest('[data-season]');if(season){state.season=Number(season.dataset.season);state.round='all';state.limit=24;state.query='';$('#search').value='';render();return;}const team=e.target.closest('.team-tabs [data-team]');if(team){state.team=team.dataset.team;state.round='all';state.limit=24;render();return;}const round=e.target.closest('[data-round]');if(round){state.round=round.dataset.round;state.limit=24;render();return;}const empty=e.target.closest('[data-empty-action]');if(empty){if(empty.dataset.emptyAction==='season2')state.season=2;resetFilters();}});
  $('#trendingOnly').addEventListener('change',e=>{state.trendingOnly=e.target.checked;state.limit=24;render();});$('#search').addEventListener('input',e=>{state.query=e.target.value;state.limit=24;render();});$('#sort').addEventListener('change',e=>{state.sort=e.target.value;render();});$('#savedOnly').addEventListener('change',e=>{state.savedOnly=e.target.checked;state.limit=24;render();});$('#loadMore').addEventListener('click',()=>{state.limit+=24;render();});
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&document.body.dataset.view==='archive'){e.preventDefault();$('#search').focus();$('#search').scrollIntoView({behavior:'smooth',block:'center'});}});
  $('#welcomeDishCount').textContent=DATA.dishes.length;$('#welcomeChefCount').textContent=DATA.chefs.length;$('#totalDishes').innerHTML=`<strong>${DATA.dishes.length}</strong><small>요리 기록</small>`;render();

  window.WikiArchive={
    snapshot:()=>({...state}),
    apply(next){Object.assign(state,next);$('#search').value=state.query;$('#sort').value=state.sort;$('#savedOnly').checked=state.savedOnly;$('#trendingOnly').checked=state.trendingOnly;render();},
    openDish,openChef
  };
})();
