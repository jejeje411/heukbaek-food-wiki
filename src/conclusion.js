(() => {
  'use strict';
  const db=window.WIKI_DATA, comp=window.WikiCompetition;
  const dishes=new Map(db.dishes.map(d=>[d.id,d]));
  const chefById=new Map(db.chefs.map(c=>[c.id,c]));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const source=(url,label)=>`<a class="verdict-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const dish=(id,label)=>{const d=dishes.get(id);return d?`<a class="verdict-link" href="#dish/${d.id}/${d.team}">${esc(label||d.title)}</a>`:'';};
  const chef=(id,label)=>{const c=chefById.get(id);return c?`<a class="verdict-link" href="#chef/${id}">${esc(label||c.nickname||c.name)}</a>`:'';};
  const round=(season,key,label)=>`<a class="verdict-link" href="#rounds/${season}/${key}">${esc(label)}</a>`;
  const mc='https://www.yna.co.kr/view/AKR20130802186300005';
  const han='https://www.tving.com/contents/P000167460';
  const hanFinal='https://www.osen.co.kr/article/G1110218554';
  const hk='https://www.foxflash.com/releases/view/winner-named-on-hells-kitchen';
  const hkLaunch='https://www.foxflash.com/shows/hells-kitchen/releases/view/chef-gordon-ramsay-opens-the-doors-of-hells-kitchen-on-the-two-hour-season-13-premiere-wednesday-september-10-on-fox';
  const hkJob='https://www.gordonramsayrestaurants.com/news-and-press/gordon-ramsay-pub-and-grill-opens-in-atlantic-city/';
  const netflix='https://about.netflix.com/ko/news/culinary-class-wars-season-2-renewal';
  const chef1='3f9ff0567df880438bfcc5922c194e5f',chef2='406ff0567df880efab5ed94b148dd2ff',chefIm='406ff0567df88060a598d8063f1733f5';
  const profiles=[
    {name:'MASTERCHEF KOREA',season:'대표 사례 / 시즌 2 (2013)',title:'The Best Emerging Culinary Talent',description:'자신의 재능을 발견하고 성장하는 요리 인재',
      competencies:['기본 조리 실력','창의성과 재료 응용','미션 대응력','메뉴 구성','요리의 맛과 완성도','발전 가능성'],
      method:'공개 오디션과 개별 미션을 거쳐 코스 요리로 최종 평가한다.',
      judges:'강레오(셰프), 김소희(요리연구가), 노희영(푸드 마케팅 전문가)의 다양한 관점.',methodRef:[mc,'당시 결승 및 심사 기록'],
      caseName:'최강록',caseText:'전식, 장어 구이와 조림, 참깨 푸딩의 코스를 구성했다. 전식에는 약점도 지적됐지만 본식과 후식은 호평을 받으며 우승했다. 레시피 프로그램 진행 기회도 얻었다.',
      caseRef:[mc,'2013년 결승 결과'],extra:()=>chef(chef2,'흑백요리사 시즌 2의 최강록 보기')},
    {name:'HANSIK BATTLE',season:'대표 사례 / 시즌 3 (2015)',title:'The Best Korean Cuisine Masters',description:'지역의 한식 문화를 깊이 이해하고 재현하는 고수 팀',
      competencies:['향토 식재료 이해','전통 조리법','한식의 맛과 내공','상차림 구성','위기 대응력','두 사람의 협업'],
      method:'지역 대표 2인 1조가 지역 식재료와 한식 주제로 경연한다. 결승은 죽상, 면상, 교자상의 세 차례 대결이었다.',
      judges:'심영순, 백종원, 최현석의 심사로 전통 요리의 조리와 상차림을 평가한다.',methodRef:[han,'TVING 공식 프로그램'],methodRef2:[hanFinal,'결승 방식'],
      caseName:'서울팀 임성근, 이우철',caseText:'죽상에서는 패했지만 면상과 교자상에서 연이어 이겼다. 전통 면과 잔치 상차림의 완성도, 위기 뒤의 협업이 우승 경로에서 드러난다.',
      caseRef:[hanFinal,'2015년 결승 결과'],extra:()=>chef(chefIm,'흑백요리사 시즌 2의 임성근 보기')},
    {name:"HELL'S KITCHEN",season:'대표 사례 / 시즌 13 (2014)',title:'The Best Head Chef',description:'탁월한 주방을 지속적으로 운영할 수 있는 요리사',
      competencies:['조리 실력','품질의 일관성','압박 상황 대응','팀원 관리','업무 효율성','리더십'],
      method:'요리 챌린지와 디너 서비스를 반복하고, 결승에서 팀을 이끌어 자신의 메뉴를 서비스한다.',
      judges:'고든 램지가 맛과 조리 과정, 주방 운영을 함께 관찰한다.',methodRef:[hkLaunch,'FOX 시즌 소개'],methodRef2:[hk,'FOX 결승 결과'],
      caseName:'La Tasha McCutchen',caseText:'결승 메뉴의 조화와 실행력, 주방을 이끄는 능력에서 높은 평가를 받아 우승했다. 실제 레스토랑의 헤드 셰프 직책으로 연결됐다.',
      caseRef:[hk,'FOX 공식 우승 발표'],extra:()=>source(hkJob,'레스토랑 임명 발표')},
    {name:'CULINARY CLASS WARS',season:'분석 대상 / 시즌 1, 2',title:'The Best Culinary Professional',description:'다양한 경연 조건에서 자신의 실력과 정체성을 증명하는 요리사',
      competencies:['맛과 완성도','창의성과 재료 해석','미션 적응력','협업 능력','사업적 감각 (시즌 1)','요리 철학과 정체성'],
      method:'블라인드 시식, 팀전, 패자부활, 레스토랑 운영(시즌 1) 또는 연합 및 사생전(시즌 2)을 거쳐 결승에 도달한다.',
      judges:'백종원의 폭넓은 음식 경험과 안성재의 세밀한 조리 및 의도 평가, 팀전과 일부 미션의 별도 기준.',methodRef:[netflix,'넷플릭스 공식 심사 소개'],
      caseName:'권성준, 최강록',caseText:'두 사람은 각자의 시즌에서 준결승 1위로 결승에 직행했고, 자신의 정체성을 담은 결승 요리로 두 심사위원의 선택을 얻었다.',
      extra:()=>dish('409ff0567df88061a412eecbd46e4330','시즌 1 우승 요리')+' / '+dish('406ff0567df880e695d1c5105e538f04','시즌 2 우승 요리')}
  ];
  // Rows link directly to the archive; team effects, defeats and byes are deliberately retained.
  const routes=[
    {season:1,team:'black',chefId:chef1,name:'나폴리 맛피아',realName:'권성준',finalId:'409ff0567df88061a412eecbd46e4330',steps:[
      ['1','409ff0567df8802388b2d1deb0505424','보류 후 생존','자유 요리로 기량을 보였지만 장식에 지적을 받았다.','survive'],
      ['2','409ff0567df8807da246c049df8089af','1:1 후 최종 승리','낯선 홍어를 익숙한 리소토로 재해석했다.','win'],
      ['3','409ff0567df8805db407e5217f87b66a','46:54 팀 패배','개인 기량만으로 결정되지 않는 팀전에서 패했다.','setback'],
      ['revival','cf2ff0567df883aa8f0a81907295b2bb','패자부활 1위','편의점 재료를 디저트로 바꾸어 재도전했다.','win'],
      ['4a','500ff0567df8821d8d4d01db878c7896','팀 매출 3위, 추가 생존','팀 메뉴의 매출은 149만 8,100원. 1위가 아니어도 개인 생존이 가능했다.','survive'],
      ['5a','409ff0567df880e9ac8cc8adefd6f5f5','182점 / 1위','어린 시절 기억을 파스타에 결합해 결승에 직행했다.','win'],
      ['5b',null,'직행으로 면제','준결승 1차 1위의 혜택으로 두부 미션을 치르지 않았다.','bye'],
      ['6','409ff0567df88061a412eecbd46e4330','2:0 우승','자신의 이름에 건 각오를 심장과 양고기 요리로 표현했다.','win']
    ]},
    {season:2,team:'white',chefId:chef2,name:'최강록',realName:'히든 백수저',finalId:'406ff0567df880e695d1c5105e538f04',steps:[
      ['1','406ff0567df88071b980d8a27f417bda','두 심사위원 생존 판정','민물장어와 채소 조림으로 본 경연에 합류했다.','win'],
      ['2','406ff0567df8802e89e8da820f214ea6','1:1 대결 생존','지정 재료인 대파를 국물과 차완무시로 구현했다.','win'],
      ['3','406ff0567df8803c9eb4c5cf3ab98665','66:34 팀 승리','백수저 팀의 협업으로 다음 라운드에 진출했다.','win'],
      ['revival',null,'참가 없음','팀전에서 이겨 패자부활전을 치르지 않았다.','bye'],
      ['4a','406ff0567df880078f4af251fc9f5a1f','생존 후보','연합전 1위 직행을 얻지 못했다.','survive'],
      ['4b','406ff0567df8803c8757f5a75c522a39','사생전 생존 / 톱 7','연합전 동료 김성운과 개인 요리로 다시 대결했다.','win'],
      ['5a','406ff0567df880eb8a9ccf2f46f4df1e','185점 / 1위','여러 재료를 조린 찐 초밥 한 접시로 결승에 직행했다.','win'],
      ['5b',null,'직행으로 면제','최고점으로 당근 미션을 치르지 않았다.','bye'],
      ['6','406ff0567df880e695d1c5105e538f04','2:0 우승','주특기 조림 대신 자신을 위한 국물 요리를 선택했다.','win']
    ]}
  ];
  const roundNames={'1':'선발','2':'흑백 대전','3':'팀전','revival':'패자부활','4a':'레스토랑 / 연합전','4b':'사생전','5a':'준결승 1차','5b':'무한 요리 지옥','6':'결승'};
  const win=d=>/생존|승리/.test(d.result||'')&&!/탈락|패배|추가\s*생존/.test(d.result||'');
  function decidedMatches(season){
    return (comp.pairGroups.get(season+'|2')||[]).map(([a,b])=>{const x=win(a),y=win(b);return x===y?{winner:null,other:null}:{winner:x?a:b,other:x?b:a};});
  }
  function matchCounts(season){
    const pairs=decidedMatches(season);
    const result={season,total:pairs.length,black:0,white:0,unconfirmed:0};
    for(const {winner} of pairs){if(!winner)result.unconfirmed++;else result[winner.team]++;}
    return result;
  }
  function profileCard(p,index){
    return `<article class="chef-ideal ${index===3?'chef-ideal-feature':''}"><span class="verdict-kicker">${esc(p.name)}</span><span class="verdict-season">${esc(p.season)}</span><h3>${esc(p.title)}</h3><p class="ideal-definition">${esc(p.description)}</p><ul class="ideal-competencies">${p.competencies.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="ideal-basis"><div><span>경연 방식</span><p>${esc(p.method)}</p></div><div><span>심사위원 및 기준</span><p>${esc(p.judges)}</p></div><div class="ideal-sources">${source(...p.methodRef)}${p.methodRef2?' '+source(...p.methodRef2):''}</div></div><div class="ideal-case"><span class="verdict-kicker">실제 우승자</span><h4>${esc(p.caseName)}</h4><p>${esc(p.caseText)}</p><div class="ideal-sources">${p.caseRef?source(...p.caseRef)+' ':''}${p.extra?p.extra():''}</div></div></article>`;
  }
  function countBar(c){
    const valid=c.black+c.white;
    return `<article class="match-win-season"><header><strong>시즌 ${c.season}</strong><span>${valid}개 대결 기록</span></header><div class="match-win-labels"><span>흑수저 <b>${c.black}승</b></span><span>백수저 <b>${c.white}승</b></span></div><div class="match-win-bar" role="img" aria-label="흑수저 ${c.black}승, 백수저 ${c.white}승"><span class="match-win-black" style="flex:${c.black}"></span><span class="match-win-white" style="flex:${c.white}"></span></div>${c.unconfirmed?`<p>승리 기록 불명확 ${c.unconfirmed}건 제외</p>`:''}${round(c.season,'2','전체 1:1 대진 확인')}</article>`;
  }
  function winnerList(season){
    const rows=decidedMatches(season).filter(x=>x.winner);
    return `<details class="victor-details"><summary>시즌 ${season} 승리 요리 ${rows.length}개 및 셰프 확인</summary><div class="victor-table-wrap"><table class="victor-table"><thead><tr><th scope="col">구분</th><th scope="col">승리 셰프와 요리</th><th scope="col">상대 요리</th></tr></thead><tbody>${rows.map(({winner:w,other:o})=>{const person=comp.chefFor(w.chefs[0],season);return `<tr><td><span class="victor-team" data-victor-team="${w.team}">${w.team==='black'?'흑':'백'}</span></td><th scope="row"><span>${dish(w.id)}</span><small>${person?chef(person.id,comp.display(person)):esc(w.chefs.join(', '))}</small></th><td>${dish(o.id)}</td></tr>`;}).join('')}</tbody></table></div></details>`;
  }
  function winnerPath(r){
    const d=dishes.get(r.finalId);
    return `<article class="winner-route" data-winner-team="${r.team}"><div class="winner-route-head"><figure>${d?.photo?`<img src="${esc(d.photo)}" alt="${esc(d.title)}" loading="lazy">`:''}<figcaption>SEASON 0${r.season} / WINNER</figcaption></figure><div><span class="verdict-kicker">${r.team==='black'?'흑수저':'백수저'}</span><h3>${chef(r.chefId,r.name)}</h3><p>${esc(r.realName)}</p></div></div><ol class="winner-steps">${r.steps.map(([k,id,result,interpretation,status])=>{const rd=k==='4a'?(r.season===1?'레스토랑':'연합전'):roundNames[k];return `<li class="winner-step" data-result="${status}"><span class="winner-stage">${round(r.season,k,rd)}</span><div class="winner-step-text"><strong class="winner-status">${esc(result)}</strong>${id?`<div class="winner-dish">${dish(id)}</div>`:''}<p>${esc(interpretation)}</p></div></li>`;}).join('')}</ol></article>`;
  }
  function render(){
    const profileRoot=document.querySelector('#chefIdealContent'),evidenceRoot=document.querySelector('#winnerEvidenceContent');
    if(profileRoot)profileRoot.innerHTML=`<div class="chef-ideal-grid">${profiles.map(profileCard).join('')}</div><p class="analysis-method-note">위 인재상과 여섯 가지 자질은 대표 시즌의 미션, 심사 및 우승자 사례를 종합한 팀의 해석이다. 방송사가 공표한 동일 배점의 공식 평가표가 아니다.</p>`;
    if(!evidenceRoot)return;
    const counts=[1,2].map(matchCounts),valid=counts.reduce((n,c)=>n+c.black+c.white,0),black=counts.reduce((n,c)=>n+c.black,0);
    evidenceRoot.innerHTML=`<div class="verdict-evidence-heading"><span class="verdict-kicker">EVIDENCE / 1:1 경연 기록</span><h3>명성의 차이가, 승리의 차이일까?</h3><p>두 시즌의 아카이브에서 상대와 최종 직접 승패가 모두 확인된 2라운드 대결을 재집계했다.</p></div><div class="match-win-summary"><div class="match-win-hero"><strong>${black}<small> / ${valid}</small></strong><span>흑수저의 직접 대결 승리</span></div><div class="match-win-grid">${counts.map(countBar).join('')}</div></div><p class="analysis-method-note">슈퍼패스 등 추가 생존은 직접 대결 승리가 아니므로 제외했다. 시즌 2는 현재 위키에서 확인된 대진 19건만 포함한다. 흑수저도 상당수 백수저를 이겼다는 것을 보여주지만 명성 자체의 효과를 인과적으로 검증한 것은 아니다.</p>
      <div class="victor-lists">${[1,2].map(winnerList).join('')}</div>
      <div class="evidence-pair-grid"><article><span class="verdict-kicker">재료 해석과 조리 실력</span><h4>경력의 차이를 넘어선 한 접시</h4><p>${dish('409ff0567df880948073c1fbdeaec43b')}는 소꼬리에 동파육 기법을 적용해 여경래를 2:0으로 이겼고, ${dish('409ff0567df8807da246c049df8089af')}는 낯선 홍어를 자신만의 요리로 풀어 파브리치오를 이겼다. 각자 익숙한 기술을 새로운 재료에 적용해 승리한 사례다.</p></article><article><span class="verdict-kicker">협업과 평가의 변화</span><h4>팀의 승리와 개인의 승리는 다르다</h4><p>시즌 1 ${dish('409ff0567df880ec9234d8c60e444eb7')}는 팀전에서 55:45로 이겼다. 시즌 2 ${dish('408ff0567df8807f9b00ecdcf8f43310')}의 임성근과 윤주모는 연합전 1위로 톱 7에 직행했지만 최종 우승하지는 못했다. 서로 다른 미션이 서로 다른 강점을 드러낸다.</p></article></div>
      <div class="verdict-evidence-heading winner-heading"><span class="verdict-kicker">EVIDENCE / 우승자 추적</span><h3>두 우승자는 어떻게 살아남았나?</h3><p>같은 기준으로 모든 라운드를 이긴 것이 아니라, 주어진 조건에 대응하며 결승에 도달한 두 경로를 비교한다. 각 요리와 라운드를 누르면 실제 기록이 열린다.</p></div><div class="winner-route-grid">${routes.map(winnerPath).join('')}</div>
      <div class="verdict-evidence-heading winner-heading"><span class="verdict-kicker">CROSS CHECK / 반례까지 살펴보기</span><h3>모든 역량에서 1위여야 우승하는 것은 아니다.</h3></div>
      <div class="evidence-three-grid"><article><span class="verdict-kicker">사업적 감각</span><h4>레스토랑 1위 = 최종 우승?</h4><p>시즌 1 최현석의 팀은 ${dish('d67ff0567df882db917201683a8f478c')} 등을 판매해 매출 477만 4,000원으로 1위를 기록했다. 권성준의 팀은 3위였다. 사업적 감각은 당시 생존을 좌우할 수 있지만 최종 우승만의 조건은 아니다.</p></article><article><span class="verdict-kicker">미션 적응과 지속력</span><h4>우승자들은 요리 지옥을 통과하지 않았다.</h4><p>두 우승자는 준결승 1차의 최고점으로 결승에 직행했다. 반면 준우승자 에드워드 리의 ${dish('3d6ff0567df8827f9d5f01cf605dce95')}와 이하성의 ${dish('408ff0567df88077ba0fd6561808f91c')}는 반복 재료 미션에서 승리해 결승에 진출했다.</p></article><article><span class="verdict-kicker">전문성과 재도전</span><h4>이미 발굴된 인재도 다시 경쟁한다.</h4><p>${chef(chef2,'최강록')}은 2013년 마스터셰프 코리아 2 우승자이자 흑백요리사 시즌 2 우승자다. 새로운 스타의 발굴뿐 아니라 기존 실력자의 재검증과 재도전 또한 이 포맷의 특징이라고 해석할 수 있다. ${source(mc,'2013년 우승 기록')} ${source('https://www.youtube.com/watch?v=_GvGyj8x1r0','2026년 우승자 공식 인터뷰')}</p></article></div>
      <p class="analysis-method-note">자료: 위키의 기존 대진 및 요리, 셰프 생존 기록. 각 단계의 추론은 결과와 미션 방식을 연결한 해석이며, 관찰만으로 개별 역량이 우승을 발생시킨 인과관계나 참가자 전체의 상대적 능력을 증명할 수는 없다.</p>`;
  }
  window.WikiConclusion={profiles,routes,matchCounts,render};
  if(typeof document!=='undefined')render();
})();
