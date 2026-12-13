(() => {
  'use strict';
  const data=window.WIKI_DATA;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=v=>String(v??'').replace(/\s|[()]/g,'');
  const clean=v=>String(v??'').replace(/\s*\(팀장[^)]*\)|\s*\(팀\)/g,'').trim();
  const sheet='';
  const roster='https://m.namu.moe/w/'+encodeURIComponent('흑백요리사: 요리 계급 전쟁(시즌 2)')+'/'+encodeURIComponent('참가자');
  // Season 1 names: team collection. Season 2: public participant roster.
  const black1=[
    ['나폴리 맛피아','권성준'],['요리하는 돌아이','윤남노'],['이모카세 1호','김미령'],['트리플 스타','강승원'],['급식 대가','이미영'],['만찢남','조광효'],['반찬 셰프','송하슬람'],['철가방 요리사','임태훈'],['불꽃 남자','박성우'],['중식 여신','박은영'],['히든 천재','김태성'],['간귀','현상욱'],['고기 깡패','데이비드 리'],['셀럽의 셰프','임희원'],['승우아빠','목진화'],['야키토리왕','김병묵','야끼토리왕'],['영탉','오준탁'],['원투쓰리','배경준'],['장사천재 조사장','조서형'],['키친 갱스터','박지영']
  ];
  const black2=[
    ['술 빚는 윤주모','윤나라'],['서울 엄마','우정욱'],['뉴욕에 간 돼지곰탕','옥동식'],['4평 외톨이','김상훈'],['쓰리스타 킬러','안진호'],['아기 맹수','김시현'],['요리괴물','이하성'],['프렌치 파파','타미 리 (이동준)'],['중식 마녀','이문정'],['삐딱한 천재','이찬양'],['바베큐연구소장','유용욱'],['키친 보스','김호윤'],['반찬술사','김시연'],['칼마카세','신현도'],['무쇠팔','박주성'],['유행왕','김훈'],['안녕 봉주르','고효일 (마티유 몰스)'],['천생연분','박가람'],['부채도사','김태우']
  ];
  const labels={1:[['1','1R 흑수저 결정전'],['2','2R 흑백 대전'],['3','3R 팀전'],['revival','패자부활전'],['4a','4R 레스토랑'],['5a','5-1R 인생을 요리하라'],['5b','5-2R 요리 지옥'],['6','결승']],2:[['1','1R 결정전'],['2','2R 흑백 대전'],['3','3R 팀전'],['revival','패자부활전'],['4a','4-1R 연합전'],['4b','4-2R 사생전'],['5a','5-1R 요리 천국'],['5b','5-2R 요리 지옥'],['6','결승']]};
  const unique=xs=>[...new Map(xs.map(x=>[x.season+'|'+x.id,x])).values()];
  const list=unique(data.dishes);
  const source=(url,label='출처')=>url&&!/notion\.(?:com|so)/i.test(url)?'<a class="inline-source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'';
  const row=(d,label)=>d.factRows?.find(f=>f.label===label);
  function matches(c,name){return [c.name,c.nickname,...(c.aliases||[])].filter(Boolean).some(a=>norm(a)===norm(clean(name)));}
  function chefFor(name,season){return data.chefs.find(c=>c.season===season&&matches(c,name));}
  const nameList=d=>{
    const names=[...d.chefs.map(clean)];
    // The archived team-composition field explicitly lists the participants.
    const group=row(d,'팀 구성')?.text?.split(/\/\s*상대/)[0]||'';
    if(group&&!/\d인 팀/.test(group)){
      const members=group.replace(/^[^:：]*[:：]\s*/,'').replace(/백수저|흑수저|의 연합/g,'').replace(/\s*\(최현석 팀에서 방출된 3인\)/g,'');
      names.push(...members.split(/,|과\s+|와\s+/).map(clean));
    }
    return names;
  };
  const dishById=new Map(data.dishes.map(d=>[d.id,d]));
  const dishIdentity=d=>norm(d.title)+'|'+[...new Set(nameList(d).map(norm))].sort().join(',');
  const allianceGroups=new Map();
  for(const dish of data.dishes.filter(d=>d.roundKey==='4a')){
    const key=dish.season+'|'+dishIdentity(dish);
    const group=allianceGroups.get(key)||[];
    group.push(dish);
    allianceGroups.set(key,group);
  }
  const sharedDishById=new Map();
  for(const group of allianceGroups.values()){
    const white=group.find(d=>d.team==='white');
    if(!white||!group.some(d=>d.team==='black'))continue;
    for(const dish of group)sharedDishById.set(dish.id,white);
  }
  const isSharedDish=d=>sharedDishById.has(d.id);
  const isWhiteAlliance=d=>d.season===2&&d.roundKey==='4a'&&d.team==='white'&&!isSharedDish(d);
  const dishRecord=id=>sharedDishById.get(id)||dishById.get(id);
  const singleDishCards=dishes=>[...new Set(dishes.map(d=>sharedDishById.get(d.id)||d))];
  const archiveDishes=singleDishCards(data.dishes);
  const themeTeam=()=>document.documentElement.dataset.theme==='dark'?'black':'white';
  const dishTeam=(d,team)=>isWhiteAlliance(d)?'white':team||(isSharedDish(d)?themeTeam():d.team);
  const dishHref=(d,team)=>{
    const shared=sharedDishById.get(d.id);
    if(shared)return '#dish/'+shared.id+(team?'/'+team:'');
    return '#dish/'+d.id+'/'+(team||d.team);
  };
  function records(c){return unique(data.dishes.filter(d=>d.season===c.season&&(c.dishes?.includes(d.id)||nameList(d).some(n=>matches(c,n)))));}
  function lastRecord(c,dishes){return [...dishes].sort((a,b)=>labels[c.season].findIndex(x=>x[0]===a.roundKey)-labels[c.season].findIndex(x=>x[0]===b.roundKey)).at(-1);}
  const restaurantEliminations=new Set(['이미영','송하슬람','조광효','임태훈','이영숙','남정석','안유성']);
  function eliminated(c,k,ds){
    if(c.season===1&&k==='4a')return restaurantEliminations.has(c.name);
    if(!['1','2','revival','4b','5b','6'].includes(k))return false;
    const last=ds.at(-1);
    return !!last&&/탈락/.test(last.result||'')&&!/추가 생존|추가생존|슈퍼패스|패자부활전 진출/.test(last.result||'');
  }
  function finalLabel(c,last,dishes){
    const recorded=c.final||'경연 기록 준비 중';
    if(!last)return recorded;
    const key=last.roundKey;
    if(key==='6'){
      const placing=(last.result||recorded).match(/준우승|우승/);
      if(placing)return '최종 '+placing[0];
    }
    if(!/탈락/.test(recorded)&&!eliminated(c,key,[last]))return recorded;
    if(key==='5b'){
      const numbered=(recorded+' '+(last.result||'')).match(/(\d+)\s*차/);
      // 차수가 생략된 5-2R 결과는 이 셰프의 차수별 요리 기록으로 확인한다.
      const attempt=numbered?.[1]||dishes.filter(d=>d.roundKey==='5b').length;
      return '5-2R 요리 지옥 '+attempt+'차전 탈락';
    }
    const round=labels[c.season].find(([roundKey])=>roundKey===key)?.[1];
    return round?round+' 탈락':recorded;
  }
  for(const [season,rosterRows] of [[1,black1],[2,black2]]){
    rosterRows.forEach(([nickname,name,...extra],i)=>{
      const aliases=[nickname,name,nickname+' '+name,nickname+'('+name+')',...extra];
      const old=data.chefs.find(c=>c.season===season&&c.team==='black'&&c.name===name);
      const c=old||{id:'s'+season+'-black-'+(i+1),name,season,team:'black',hidden:false,html:'',dishes:[],url:season===1?sheet:roster,generated:true};
      c.nickname=nickname;c.aliases=[...new Set([...(c.aliases||[]),...aliases])];c.nameSource=season===1?sheet:roster;
      if(!old)data.chefs.push(c);
    });
  }
  // Complete season 1 white roster from the documented individual match records.
  for(const d of data.dishes.filter(d=>d.season===1&&d.team==='white'&&d.roundKey==='2')){
    const name=d.chefs[0]; if(chefFor(name,1))continue;
    data.chefs.push({id:'s1-white-'+d.id,name,season:1,team:'white',hidden:false,html:'',dishes:[],generated:true,url:d.url});
  }
  // 결승 결과와 한 명씩 탈락한 무한 요리 지옥의 역순으로 확정되는 개인 성적.
  // https://m.namu.moe/w/흑백요리사:%20요리%20계급%20전쟁(시즌%201)/진행%20결과
  // https://m.namu.moe/w/흑백요리사:%20요리%20계급%20전쟁(시즌%202)/진행%20결과
  const finalStandings = {
    1: ['나폴리 맛피아', '에드워드 리', '트리플 스타', '요리하는 돌아이', '장호준', '이모카세 1호', '정지선', '최현석'],
    2: ['최강록', '요리괴물', '후덕죽', '정호영', '술 빚는 윤주모', '선재스님', '임성근'],
  };
  for(const c of data.chefs){
    const dishes=records(c);
    const d=lastRecord(c,dishes);
    c.dishes=dishes.map(dish=>dish.id);
    if(c.generated){
      c.finalRound=labels[c.season].find(x=>x[0]===d?.roundKey)?.[1]||'';
      c.final=d?('마지막 확인: '+c.finalRound):'경연 기록 준비 중';
      if(d&&['2','revival','5b','6'].includes(d.roundKey)&&/탈락|우승/.test(d.result||''))c.final=c.finalRound+' / '+d.result;
      if(d&&c.season===1&&d.roundKey==='4a'&&restaurantEliminations.has(c.name))c.final='4R 레스토랑 미션 탈락';
    }
    c.finalLabel=finalLabel(c,d,dishes);
    const place = (finalStandings[c.season] || []).indexOf(c.nickname || c.name) + 1;
    c.finalRank = place || null;
    const distinction = place === 1 ? ' (우승)' : place === 2 ? ' (준우승)' : '';
    c.standingLabel = place ? '최종 ' + place + '위' + distinction : c.finalLabel;
  }
  const display=c=>c.nickname||c.name;
  const realName=c=>c.team==='black'&&c.nickname&&c.nickname!==c.name?c.name:'';
  // 본명 안에 괄호가 또 있으면(타미 리 (이동준)) 괄호가 겹치지 않게 쉼표로 바꾼다.
  const displayFull=c=>{const r=realName(c);return display(c)+(r?' ('+r.replace(/\s*\(([^()]+)\)\s*$/,', $1')+')':'');};
  const chefLink=(name,season)=>{const c=chefFor(name,season);return c?'<a class="round-chef-link" href="#chef/'+c.id+'">'+esc(display(c))+(realName(c)?'<small class="round-chef-real"> '+esc(realName(c))+'</small>':'')+'</a>':esc(clean(name));};
  const dishLink=d=>'<a class="round-dish-link" href="'+dishHref(d)+'">'+esc(d.title)+'</a>';
  const roundHref=(s,k)=>'#rounds/'+s+'/'+k;
  const matchMap=new Map(), pairGroups=new Map();
  function setPair(s,k,a,b){if(!a||!b||a.id===b.id||matchMap.has(a.id)||matchMap.has(b.id))return;matchMap.set(a.id,b);matchMap.set(b.id,a);const key=s+'|'+k;const arr=pairGroups.get(key)||[];arr.push([a,b]);pairGroups.set(key,arr);}
  for(const s of [1,2]){
    const round=data.dishes.filter(d=>d.season===s&&d.roundKey==='2');
    for(const a of round.filter(d=>d.team==='black')){
      const opponent=norm(row(a,'대결 상대')?.text||a.note);
      const candidates=round.filter(d=>d.team==='white'&&norm(d.chefs[0])&&opponent.includes(norm(d.chefs[0])));
      if(candidates.length===1)setPair(s,'2',a,candidates[0]);
    }
    const final=list.filter(d=>d.season===s&&d.roundKey==='6');if(final.length===2)setPair(s,'6',...final);
  }
  const sudden=list.filter(d=>d.season===2&&d.roundKey==='4b');
  for(const a of sudden){const candidates=sudden.filter(b=>b!==a&&b.chefs[0]&&norm(a.result).includes(norm(b.chefs[0])));if(candidates.length===1)setPair(2,'4b',a,candidates[0]);}
  // Teams are matched by their explicitly recorded contest order, not by chef elimination.
  for(const s of [1,2]){const black=list.filter(d=>d.season===s&&d.roundKey==='3'&&d.team==='black'),white=list.filter(d=>d.season===s&&d.roundKey==='3'&&d.team==='white');if(black.length===white.length)black.forEach((a,i)=>setPair(s,'3',a,white[i]));}
  const criteria=(s,k)=>k==='2'?'지정 재료로 1대1 대결, 블라인드 시식':k==='3'?'팀별 요리 대결 및 팀 결과':k==='revival'?'패자부활 미션의 생존자 선발':k==='4a'?(s===1?'레스토랑 운영 및 매출 비교':'2인 연합 요리 및 심사') : k==='4b'?'연합전 이후 1대1 사생전':k==='5a'?(s===1?'인생 요리, 두 심사위원의 점수 합산':'무한 요리 천국, 요리별 심사 점수'):k==='5b'?'차수별 요리 미션, 탈락자 결정':k==='6'?'최종 미션 및 심사 결과':'자유 요리 심사 및 생존자 선발';
  function bars(c){return labels[c.season].map(([k])=>{const ds=records(c).filter(d=>d.roundKey===k);return '<span class="'+(eliminated(c,k,ds)?'last':ds.length?'alive':'')+'"></span>';}).join('');}
  function profile(c,seasons=[c]){
    const ds=records(c),last=Math.max(-1,...ds.map(d=>labels[c.season].findIndex(x=>x[0]===d.roundKey)));
    const seasonLinks=seasons.length>1?`<nav class="profile-season-links" aria-label="경연 기록 시즌">${seasons.map(chef=>{
      const text='시즌 '+chef.season;
      return chef.id===c.id?`<span aria-current="page">${text}</span>`:`<a href="#chef/${esc(chef.id)}">${text}</a>`;
    }).join('')}</nav>`:'';
    return '<section class="detail-section round-profile"><header class="profile-record-heading"><h3 id="chefRecordTitle">라운드별 요리와 생존 기록</h3>'+seasonLinks+'</header><p>확보된 요리 및 결과 기준으로 표시합니다. 팀 요리에는 해당 팀 참가 기록을 함께 표시합니다.</p><div class="round-profile-grid">'+labels[c.season].map(([k,label],i)=>{
      const entries=singleDishCards(ds.filter(d=>d.roundKey===k));
      const out=entries.length&&eliminated(c,k,entries);
      const restaurant=c.season===1&&k==='4a';
      const dishes=entries.map(d=>{
        const result=(d.result||'').replace(' → 에드워드 리 파이널 진출','');
        return '<div class="round-profile-entry">'+dishLink(d)+(restaurant?'':'<small>'+esc(result)+'</small>')+'</div>';
      }).join('');
      const teamResults=restaurant?[...new Set(entries.map(d=>d.result).filter(Boolean))]:[];
      const resultNotes=teamResults.map(text=>'<small>'+esc(text)+'</small>').join('');
      return '<div class="round-profile-cell '+(out||!entries.length&&i>last?'round-muted':'')+'"><a class="round-stage-link" href="'+roundHref(c.season,k)+'">'+esc(label)+'</a>'+(out?'<strong class="round-eliminated">탈락</strong>':'')+(dishes||'<small>'+(i>last?'이후 요리 기록 없음':'출전 기록 없음')+'</small>')+resultNotes+'</div>';
    }).join('')+'</div></section>';
  }
  const dishRoundNames={
    '1':'1라운드 흑수저 결정전',
    '2':'2라운드 1:1 흑백 대전',
    '3':'3라운드 흑백 팀전',
    '4b':'4-2라운드 1:1 사생전'
  };
  function dishRoundLabel(d){
    const firstSeason=d.season===1;
    let name=dishRoundNames[d.roundKey]||d.round;
    switch(d.roundKey){
      case '1':
        if(d.round.includes('히든 백수저'))name='1라운드 히든 백수저 결정전';
        break;
      case '3': {
        const match=firstSeason?d.round.match(/고기의 방|생선의 방/)?.[0]:d.chefs.length+' 대 '+d.chefs.length;
        if(match)name+='('+match+')';
        break;
      }
      case 'revival':
        name=firstSeason?'3라운드 패자부활전(편의점)':'3라운드 패자부활전(라스트 박스)';
        break;
      case '4a':
        name=firstSeason?'4라운드 흑백 혼합 팀전(레스토랑 미션)':'4-1라운드 2인 1조 흑백 연합전';
        break;
      case '5a':
        name=firstSeason?'5-1라운드 인생을 요리하라':'5-1라운드 무한 요리 천국';
        break;
      case '5b': {
        const attempt=d.round.match(/(\d+)차(?:전| 요리|$)/)?.[1];
        name='5-2라운드 무한 요리 지옥'+(attempt?' '+attempt+'차전':'');
        break;
      }
      case '6':
        name=firstSeason?'6라운드 결승전(이름을 건 요리)':'6라운드 결승전(나를 위한 요리)';
        break;
    }
    const episode=d.firstEpisode?d.firstEpisode+'화':d.episode;
    return '시즌 '+d.season+' '+(episode||'')+' / '+name;
  }
  function dishSections(d,roundLabel){
    const prose=(d.sections||[]).filter(s=>!s.title.includes('한 줄')&&!/실제 요리|레시피/.test(s.title));
    const description=prose.filter(s=>/설명|재료/.test(s.title)).flatMap(s=>s.paragraphs);
    const reviewTitle='심사위원 반응과 평가';
    const reviews=prose.filter(s=>s.title===reviewTitle).flatMap(s=>s.paragraphs);
    const audience=prose.filter(s=>s.title==='시식단 반응').flatMap(s=>s.paragraphs);
    const other=prose.filter(s=>s.title!==reviewTitle&&s.title!=='시식단 반응'&&!/설명|재료/.test(s.title)).flatMap(s=>s.paragraphs);
    // Only existing, explicitly attributed commentary is shown in the judge section.
    const recordedReaction=other.filter(p=>/(백종원|안성재|심사위원)/.test(p.text)&&/평가|극찬|칭찬|지적|아쉽|느꼈|느끼|맛이|맛을|식감|풍미|선택|점수|\d+\s*점|표를|투표|심사|판정/.test(p.text));
    const reaction=[...reviews,...recordedReaction];
    const story=other.filter(p=>!recordedReaction.includes(p));
    const section=(title,body)=>'<section class="detail-section"><h3>'+title+'</h3>'+body+'</section>';
    const paras=a=>a.map(p=>'<p>'+p.html+'</p>').join('');
    const rival=matchMap.get(d.id);
    const judgeComparison=window.WikiAnalysis?.judgePanel(d)||'';
    const roundNotes=d.round.match(/(?:주재료|주제 식재료):\s*[^)]+(?=\)$)|(?:주재료|주제 식재료):[^.]+|메뉴 가격 [\d,]+원|제한시간 \d+분|\d+인분/g)||[];
    const mission=[criteria(d.season,d.roundKey),...roundNotes].join(' / ');
    return section('미션과 평가 방식','<p>'+esc(roundLabel)+'</p><p>'+esc(mission)+' '+source(d.roundSource||d.url)+'</p><a class="round-stage-link" href="'+roundHref(d.season,d.roundKey)+'">이 라운드 전체 대진과 결과 보기</a>')+
      ((paras(description)||d.ingredients)?section('설명과 재료',paras(description)||'<p>'+esc(d.ingredients)+'</p>'):'')+
      (story.length?section('요리에 담긴 서사와 방송 장면',paras(story)):'')+
      ((judgeComparison||reaction.length)?section(reviewTitle,judgeComparison?(judgeComparison+(reaction.length?'<details class="judge-more"><summary>관련 방송 기록 더 보기</summary>'+paras(reaction)+'</details>':'')):paras(reaction)):'')+
      (audience.length?section('시식단 반응',paras(audience)):'')+
      (rival?'<aside class="detail-section related-match"><span>같은 대결의 상대 요리</span>'+dishLink(rival)+'<small>'+esc(rival.result||'')+'</small></aside>':'');
  }
  // 대진 카드: 시즌과 회차는 라운드 머리말에 한 번만 표시하고, 결과는 배지 하나로만 보여준다. 상세 결과 문구는 요리 상세 화면에서 본다.
  function matchCard(d,look){const shared=isSharedDish(d),visual=window.WikiRoundVisual,out=visual.outcome(d),score=visual.score(d),chefs=[...new Set(nameList(d).map(n=>chefFor(n,d.season)).filter(Boolean))];return '<article class="match-card" data-team="'+(shared?themeTeam():look||d.team)+'"'+(shared?' data-auto-team':'')+' data-match-outcome="'+out.type+'"'+(score!==null?' data-match-score="'+score+'"':'')+'>'+(d.photo?'<a class="match-photo" href="'+dishHref(d)+'"><img loading="lazy" src="'+esc(d.photo)+'" alt="'+esc(d.title)+'"></a>':'')+'<div class="match-info"><div class="match-result-line'+(score!==null?' has-score':'')+'">'+(score!==null?'<span class="match-score">'+score+'<small>점</small></span>'+badge(out):badge(out))+'</div>'+dishLink(d)+'<p class="match-chefs">'+chefs.map(c=>chefLink(c.name,c.season)).join(', ')+'</p>'+'</div></article>';}
  // 흑백이 마주한 대결은 흑수저를 왼쪽, 백수저를 오른쪽에 고정한다.
  const sidePair=([a,b])=>a.team==='white'&&b.team==='black'?[b,a]:[a,b];
  function episodeRange(records){const nums=records.flatMap(d=>((d.episode||'').match(/\d+/g)||[]).map(Number)).filter(n=>n>0&&n<40);if(!nums.length)return '';const lo=Math.min(...nums),hi=Math.max(...nums);return lo===hi?lo+'화':lo+'~'+hi+'화';}
  // 결과 요약은 숫자 칸 대신 기록에서 바로 읽히는 한 문장으로 쓴다.
  const chefName=d=>{const c=nameList(d).map(n=>chefFor(n,d.season)).find(Boolean);return c?display(c):clean(d.chefs?.[0]||'');};
  const names=arr=>[...new Set(arr.map(chefName).filter(Boolean))].join(', ');
  function roundSummary(k,records,pairs){
    const V=window.WikiRoundVisual,O=records.map(d=>[d,V.outcome(d)]),pick=f=>O.filter(([d,o])=>f(o)).map(([d])=>d);
    const wins=pick(o=>o.type==='win'),losses=pick(o=>o.type==='loss'),returns=pick(o=>o.type==='return');
    const cross=pairs.length&&pairs.every(([a,b])=>a.team!==b.team);
    const teamWins=t=>pairs.filter(p=>p.some(d=>d.team===t&&V.outcome(d).type==='win')).length;
    const out=[];
    if(k==='6'){const w=wins[0];if(w)out.push('최종 우승은 '+chefName(w)+' 셰프입니다.');}
    else if(cross){
      const team=k==='3';
      out.push(pairs.length+'번의 '+(team?'팀 ':'')+'대결에서 흑수저'+(team?' 팀이 ':'가 ')+teamWins('black')+'번, 백수저'+(team?' 팀이 ':'가 ')+teamWins('white')+'번 이겼습니다.');
      if(k==='2'&&returns.length)out.push(names(returns)+' 셰프는 대결에서 졌지만 추가로 생존했습니다.');
    }
    else if(k==='5a'){
      out.push('요리 '+records.length+'개가 심사 점수를 받았습니다.');
      if(wins.length)out.push('1위 '+names(wins)+' 셰프는 결승에 직행했습니다.');
    }
    else if(pairs.length){out.push(pairs.length+'번의 1:1 대결에서 '+wins.length+'명이 살아남고 '+losses.length+'명이 탈락했습니다.');}
    else{
      out.push(losses.length?'요리 '+records.length+'개 가운데 '+losses.length+'개가 탈락했습니다.':'요리 '+records.length+'개 모두 다음 단계로 넘어갔습니다.');
      const final=pick(o=>o.label==='결승 진출'),revived=pick(o=>/부활/.test(o.label)&&o.type==='win'),toSudden=pick(o=>o.label==='사생전 진출');
      if(final.length)out.push(names(final)+' 셰프가 결승에 올랐습니다.');
      if(revived.length)out.push(names(revived)+' 셰프가 부활했습니다.');
      if(toSudden.length)out.push('요리 '+toSudden.length+'개는 사생전으로 넘어갔습니다.');
    }
    return out.length?'<p class="round-summary">'+esc(out.join(' '))+'</p>':'';
  }
  // 배지는 짧게: 같은 뜻의 긴 라벨을 줄여서 보여준다.
  const shortLabel={'대결 승리':'승리','패배 / 탈락':'탈락','대결 패배 / 추가 생존':'추가 생존','생존 / 다음 단계':'생존','1위 / 결승 직행':'결승 직행','심사 점수 기록':'','팀 순위 / 개별 생존':'팀 순위','팀 패배 / 부활전':'팀 패배','합산 팀 승리':'팀 승리','최종 우승':'우승'};
  const badge=out=>{const t=out.label in shortLabel?shortLabel[out.label]:out.label;return t?'<span class="match-status" data-kind="'+out.type+'">'+esc(t)+'</span>':'';};
  // 1:1 대결이 아닌 라운드의 카드 배치: 결과별로 묶고 그 안에서 흑수저, 백수저 순서로 둔다.
  const teamFirst=arr=>arr.filter(d=>d.team==='black').concat(arr.filter(d=>d.team!=='black'));
  const typeRank={win:0,pass:1,return:2,mixed:3,score:4,unknown:5,loss:6};
  const groupBlock=(title,items,look)=>'<section class="match-group"><h3 class="match-group-title">'+esc(title)+' <small>'+items.length+'</small></h3><div class="match-grid">'+teamFirst(items).map(d=>matchCard(d,look)).join('')+'</div></section>';
  function chefKey(d){const c=nameList(d).map(n=>chefFor(n,d.season)).find(Boolean);return c?c.id:'?'+(d.chefs?.[0]||d.id);}
  function chefFinalOrder(c,dishes){
    const f=c?.final||'',V=window.WikiRoundVisual;
    const finalist=dishes.some(d=>V.outcome(d).label==='결승 진출')?0:1;
    const m=f.match(/최종\s*(?:(\d+)\s*위|TOP\s*(\d+))/i),place=m?Number(m[1]||m[2]):99;
    // 탈락 차수가 적혀 있지 않으면 이 라운드에서 낸 요리 수를 거친 차수로 본다.
    const late=/→.*(파이널|결승) 진출/.test(f)?99:Number((f.match(/(\d+)\s*차/)||[])[1]||dishes.length);
    return [finalist,place,-late];
  }
  function groupedRest(s,k,rest){
    if(!rest.length)return '';
    const V=window.WikiRoundVisual;
    if(k==='5a')return '<div class="match-grid match-score-list">'+rest.map(d=>matchCard(d)).join('')+'</div>';
    if(k==='5b'){
      const by=new Map();for(const d of rest){const key=chefKey(d);if(!by.has(key))by.set(key,[]);by.get(key).push(d);}
      const rows=[...by.entries()].map(([key,dishes])=>{const c=data.chefs.find(x=>x.id===key);return {c,dishes,order:chefFinalOrder(c,dishes),name:c?display(c):chefName(dishes[0])};});
      rows.sort((a,b)=>{for(let i=0;i<a.order.length;i++){if(a.order[i]!==b.order[i])return a.order[i]-b.order[i];}return a.name.localeCompare(b.name,'ko');});
      return rows.map(r=>'<section class="match-group match-chef-row" data-team="'+(r.c?.team||'')+'"><h3 class="match-group-title">'+(r.c?chefLink(r.c.name,s):esc(r.name))+' <small>요리 '+r.dishes.length+'개</small></h3><div class="match-grid match-row-grid">'+r.dishes.map(d=>matchCard(d)).join('')+'</div></section>').join('');
    }
    if(k==='4a'){
      const by=new Map();for(const d of rest){const o=V.outcome(d),t=o.label in shortLabel?shortLabel[o.label]||o.label:o.label;if(!by.has(t))by.set(t,{rank:typeRank[o.type]??5,items:[]});by.get(t).items.push(d);}
      // 혼합팀 카드는 테마를 따르고 백수저 연합팀은 흰 카드로 표시한다.
      return [...by.entries()].sort((a,b)=>a[1].rank-b[1].rank).map(([t,g])=>groupBlock(t,g.items,'white')).join('');
    }
    const live=rest.filter(d=>V.outcome(d).type!=='loss'),out=rest.filter(d=>V.outcome(d).type==='loss');
    if(!live.length||!out.length)return '<div class="match-grid">'+teamFirst(rest).map(d=>matchCard(d)).join('')+'</div>';
    return groupBlock('생존',live)+groupBlock('탈락',out);
  }
  // 라운드 설명: 프로그램 분석 페이지(format-stories.js, format-analysis.js)에 출처와 함께 정리된 규칙과 위키 기록만으로 썼다.
  const roundDesc={
    1:{
      '1':'흑수저 80명이 자유 요리로 예선을 치릅니다. 여기서 살아남은 흑수저만 2라운드에서 백수저 20명과 맞붙습니다.',
      '2':'흑수저와 백수저가 같은 주재료로 1대1 대결을 펼칩니다. 두 심사위원은 눈을 가린 채 두 접시를 맛보고 승자를 정합니다.',
      '3':'흑수저와 백수저가 각각 팀을 이뤄 요리로 대결합니다. 고기 팀과 생선 팀이 따로 승부했고, 진 팀은 패자부활전으로 갑니다.',
      'revival':'탈락한 셰프들이 편의점에서 구할 수 있는 재료로 다시 요리합니다. 상위에 든 셰프는 추가로 생존합니다.',
      '4a':'팀원 한 명을 방출하는 절차를 거친 뒤, 팀마다 식당을 열고 메뉴와 가격을 정해 손님에게 팝니다. 매출 1위 팀은 전원 생존하고 꼴찌 팀은 전원 탈락하며, 중간 팀은 심사로 일부만 살아남습니다.',
      '5a':'각자의 삶을 담은 요리 한 접시를 내고, 두 심사위원의 점수를 합산합니다. 합산 점수 1위는 결승에 직행하고, 나머지는 무한 요리 지옥으로 갑니다.',
      '5b':'두부를 주재료로 매번 다른 요리를 만듭니다. 차수마다 한 명씩 떨어지고, 마지막까지 살아남은 셰프가 결승에 오릅니다.',
      '6':'최후의 두 셰프가 자기 이름을 대표할 요리로 맞붙습니다. 두 심사위원의 선택이 일치해야 우승이 결정됩니다.'
    },
    2:{
      '1':'흑수저 셰프들이 예선을 치르며 본선 진출을 겨룹니다. 시즌 1에 나왔던 최강록과 김도윤도 ‘히든 백수저’로 예선을 치렀고, 두 심사위원의 합격을 모두 받아야 했습니다.',
      '2':'흑수저와 백수저가 같은 주재료로 1대1 대결을 펼치고, 심사위원은 눈을 가린 채 맛봅니다. 이번 시즌에는 전국의 지역 특산물이 주재료로 쓰였습니다.',
      '3':'흑수저 전체와 백수저 전체가 팀으로 맞붙고, 회전식 재료 선택 장치로 재료와 역할을 정합니다. 양 팀 점수를 합산해 이긴 쪽은 전원 생존하고, 진 쪽은 전원 패자부활전으로 갑니다.',
      'revival':'탈락한 셰프들이 ‘라스트 박스’ 미션으로 재도전합니다. 지정된 주재료와 제한된 부재료만 쓸 수 있습니다.',
      '4a':'흑수저와 백수저가 2인 1조로 연합해 요리를 만들고 순위를 겨룹니다. 1위 조는 TOP7에 직행하고, 바로 진출하지 못한 일부 참가자는 1:1 사생전으로 갑니다.',
      '4b':'연합전에서 바로 진출하지 못한 참가자들이 1대1로 다시 맞붙습니다. 이긴 셰프는 TOP7에 들고, 진 셰프는 탈락합니다.',
      '5a':'180분 안에 요리를 여러 번 심사받을 수 있습니다. 합계나 평균이 아니라 가장 높게 받은 한 번의 점수로 순위를 정하고, 1위는 결승에 직행합니다.',
      '5b':'당근을 주재료로 매번 다른 요리를 만듭니다. 차수마다 탈락자가 나오고, 마지막까지 살아남은 한 명이 결승에 오릅니다. 요리 천국 1위는 이 경연을 치르지 않습니다.',
      '6':'결승에 오른 두 셰프가 손님이 아닌 자신을 위한 요리를 만듭니다. 두 심사위원이 같은 요리를 골라야 우승이 결정됩니다.'
    }
  };
  // 맨 아래 이전, 다음 라운드 이동 (같은 시즌 안에서)
  function roundPager(s,k){
    const L=labels[s],i=L.findIndex(x=>x[0]===k),prev=L[i-1],next=L[i+1];
    if(!prev&&!next)return '';
    return '<nav class="round-pager" aria-label="라운드 이동">'+(prev?'<a class="round-pager-prev" href="'+roundHref(s,prev[0])+'"><small>이전 라운드</small><span>← '+esc(prev[1])+'</span></a>':'<span></span>')+(next?'<a class="round-pager-next" href="'+roundHref(s,next[0])+'"><small>다음 라운드</small><span>'+esc(next[1])+' →</span></a>':'<span></span>')+'</nav>';
  }
  // 위에 붙는 탭: 헤더 바로 아래에 붙이고, 실제로 붙어 있을 때만 배경을 깐다.
  function placeRoundNav(){
    const nav=document.querySelector('#roundsContent .round-nav'),header=document.querySelector('.site-header');
    if(!nav||!header)return;
    const pos=getComputedStyle(header).position,top=(pos==='sticky'||pos==='fixed')?header.getBoundingClientRect().height:0;
    nav.style.top=top+'px';
    nav.classList.toggle('is-stuck',window.scrollY>0&&nav.getBoundingClientRect().top<=top+1);
  }
  if(typeof window.addEventListener==='function'){window.addEventListener('scroll',placeRoundNav,{passive:true});window.addEventListener('resize',placeRoundNav);}
  // 흑수저 목록과 백수저 목록에 같은 요리가 따로 적힌 경우(연합전 등) 대진 화면에서는 한 장으로 보여준다.
  // 같은 라운드에서 요리 이름과 셰프 구성이 같으면 같은 요리로 본다. 데이터는 바꾸지 않는다.
  function oneDish(records){
    const seen=new Set();
    return singleDishCards(records).filter(d=>{const key=dishIdentity(d);if(seen.has(key))return false;seen.add(key);return true;});
  }
  const fold=(cls,title,body)=>body?'<details class="round-fold '+cls+'"><summary>'+title+'</summary><div class="round-fold-body">'+body+'</div></details>':'';
  function renderRounds(s,k){
    const order='score';
    s=Number(s)===1?1:2;k=labels[s].some(x=>x[0]===k)?k:'2';
    const records=window.WikiRoundVisual.ordered(oneDish(list.filter(d=>d.season===s&&d.roundKey===k)),s,k,order),pairs=(pairGroups.get(s+'|'+k)||[]).map(sidePair),paired=new Set(pairs.flat().map(d=>d.id));
    const label=labels[s].find(x=>x[0]===k)[1],eps=episodeRange(records),cross=pairs.length&&pairs.every(([a,b])=>a.team==='black'&&b.team==='white');
    const fmt=window.WikiAnalysis.formats?.[s]?.[k],judges=k==='5a'?window.WikiAnalysis.roundJudges(s,k):'',judgeTitle='심사위원별 점수 비교 보기';
    const rest=records.filter(d=>!paired.has(d.id));
    document.querySelector('#roundsContent').innerHTML='<div class="round-nav"><div class="round-tabs" aria-label="시즌 선택">'+[1,2].map(n=>'<a class="'+(n===s?'active':'')+'" href="'+roundHref(n,k)+'">시즌 '+n+'</a>').join('')+'</div><nav class="round-tabs round-stage-tabs" aria-label="라운드 선택">'+labels[s].map(([key,text])=>'<a class="'+(key===k?'active':'')+'" href="'+roundHref(s,key)+'"'+(key===k?' aria-current="page"':'')+'>'+esc(text)+'</a>').join('')+'</nav></div>'+
      '<header class="round-head"><h2>'+esc(label)+(eps?'<span class="round-episodes">'+eps+'</span>':'')+'</h2><p class="round-mission">'+esc(roundDesc[s]?.[k]||fmt?.[2]||criteria(s,k))+'</p></header>'+
      (records.length?roundSummary(k,records,pairs):'')+
      fold('round-fold-judges',judgeTitle,judges)+
      window.WikiRoundVisual.sortBar(s,k,order)+
      (pairs.length?(cross?'<div class="match-sides" aria-hidden="true">'+'<div><span>흑수저</span><span></span><span>백수저</span></div>'+'</div>':'')+'<div class="match-pairs">'+pairs.map(([a,b])=>'<div class="match-pair">'+matchCard(a)+'<div class="match-vs">VS</div>'+matchCard(b)+'</div>').join('')+'</div>':'')+
      groupedRest(s,k,rest)+(records.length?'':'<p>아직 등록된 기록이 없어요.</p>')+
      roundPager(s,k);
    const nav=document.querySelector('#roundsContent .round-nav'),header=document.querySelector('.site-header');
    // 폰에서 선택한 라운드 탭이 가로 스크롤 밖에 있으면 보이는 곳으로 옮긴다.
    const stage=document.querySelector('#roundsContent .round-stage-tabs'),act=stage?.querySelector('a.active');if(stage&&act&&stage.scrollWidth>stage.clientWidth)stage.scrollLeft=Math.max(0,act.offsetLeft-stage.offsetLeft-24);
    placeRoundNav();
  }
  function stripNotion(root=document){for(const a of root.querySelectorAll('a[href]')){if(!/https?:\/\/([^/]*\.)?notion\.(com|so)(?:\/|$)/i.test(a.getAttribute('href')||''))continue;if(a.classList.contains('primary')||a.classList.contains('source-link')||a.classList.contains('profile-source')||a.classList.contains('inline-source')||/^(노션|팀 노션|원본 노션|원문|출처|자료 출처|사진 출처|문제 출처)/.test(a.textContent.trim()))a.remove();else a.replaceWith(document.createTextNode(a.textContent));}}
  window.WikiCompetition={chefFor,display,displayFull,profile,bars,nameList,archiveDishes,dishRecord,isSharedDish,isWhiteAlliance,dishTeam,dishHref,dishRoundLabel,dishSections,renderRounds,stripNotion,matchMap,pairGroups};
})();
