(() => {
  'use strict';
  const data=window.WIKI_DATA, comp=window.WikiCompetition;
  const dishes=[...new Map(data.dishes.map(d=>[d.id,d])).values()];
  const byId=new Map(dishes.map(d=>[d.id,d]));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link=(url,title)=>`<a class="format-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`;
  const href=d=>'#dish/'+d.id+'/'+d.team;
  const dishLink=d=>`<a href="${href(d)}" class="format-dish-link">${esc(d.title)}</a>`;
  const roundLink=(s,k)=>'#rounds/'+s+'/'+k;
  const netflix='https://www.netflix.com/kr/title/81728365';
  const s1='https://about.netflix.com/ko/news/culinary-class-wars-streams-september-17';
  const s2='https://about.netflix.com/en/news/culinary-class-wars-season-2-premieres-december-16';
  const officialJudge='https://about.netflix.com/ko/news/culinary-class-wars-season-2-renewal';
  const refs={
    audition:['마스터셰프 미국 시즌 14 오디션 (2024)','https://www.foxflash.com/releases/view/log0527bdocx'],
    iron:['아이언 셰프: 레전드에 도전하라 (2022)','https://media.netflix.com/en/only-on-netflix/81224668'],
    secret:['아이언 셰프의 비밀 식재료','https://www.netflix.com/tudum/articles/iron-chef-kitchen-stadium'],
    hansik:['한식대첩 2, 5화 끝장전 (2014)','https://www.youtube.com/watch?v=tu5gm93ZjSw'],
    hansikTeams:['한식대첩 시즌 3','https://www.tving.com/contents/P000167460'],
    hell:['헬스키친 시즌 13 팀 운영 (2014)','https://www.foxflash.com/shows/hells-kitchen/releases/view/chef-gordon-ramsay-opens-the-doors-of-hells-kitchen-on-the-two-hour-season-13-premiere-wednesday-september-10-on-fox'],
    restaurant:['Top Chef 시즌 1, Restaurant Wars (2006)','https://www.bravotv.com/top-chef/season-1/restaurant-wars'],
    lastChance:['Top Chef, Last Chance Kitchen (2011~)','https://www.bravotv.com/index.php/the-daily-dish/everything-to-know-top-chef-last-chance-kitchen'],
    box:['마스터셰프 코리아 4 미스터리 박스 (2016)','https://www.youtube.com/watch?v=yeDvsv9ixlc'],
    life:['Top Chef 시즌 8, 개인의 역사 (2011)','https://www.bravotv.com/top-chef/season-8/blogs/tom-colicchio/plating-personal-history'],
    finale:['Top Chef Masters 시즌 5 결승 (2013)','https://www.bravotv.com/top-chef-masters/season-5/blogs/francis-lam/francis-lam-whats-on-the-menu'],
    tofu:['Top Chef 시즌 18, Tournament of Tofu (2021)','https://www.bravotv.com/top-chef/season-18/episode-10/tournament-of-tofu']
  };
  // Each comparison is a documented parallel predating the season, not a claim of influence.
  // [round label, key competency, CCW rule, analogous mechanism, interpretation, primary references, CCW reference]
  const formats={
    1:{
      '1':['흑수저 결정전','개인 기량','흑수저 셰프들이 자유 요리로 생존을 겨루고 백수저와 맞설 기회를 얻는다.','마스터셰프의 오디션에서는 지원자가 대표 요리로 본선 진출을 겨룬다.','선발 자체가 무명 실력자와 기존 스타 사이의 위계를 형성한다. 단순 신인 발굴보다 이후의 명성 역전을 기대하게 하는 구조다.',['audition'],s1],
      '2':['흑백 1:1 대전','상대 평가','같은 지정 재료로 흑수저와 백수저가 1대1 대결하고 두 심사위원이 블라인드 시식으로 판정한다.','아이언 셰프는 도전자와 기존 강자가 지정 재료를 두고 대결한다. 한식대첩 2의 끝장전에도 지정 재료 1대1 미션이 있었다.','기술의 대결에 현실의 명성 격차와 가려진 정체성을 결합한다. 1:1 판정은 심사 기준의 차이까지 드러낸다.',['iron','secret','hansik'],netflix],
      '3':['흑백 팀전','협업과 역할 분담','흑수저와 백수저 집단이 각 팀을 이루어 요리 대결을 진행한다.','헬스키친은 두 팀의 주방 운영과 요리 서비스로 협업 능력을 검증한다.','개인의 실력에서 팀 전체의 조율로 평가 단위가 전환된다. 앞선 개인 경쟁에서 생긴 관계와 평판도 팀전의 긴장으로 이어진다.',['hell'],netflix],
      'revival':['패자부활전','기지와 제약 대응','탈락한 셰프들이 편의점 식재료를 활용해 재도전한다.','Top Chef의 Last Chance Kitchen은 탈락자에게 복귀 기회를 준다. 마스터셰프의 미스터리 박스는 제한된 재료에 대응하는 미션이다.','재도전과 일상적 재료의 변신이 결합한다. 셰프의 기술을 시청자가 익숙한 재료로 관찰할 수 있다.',['lastChance','box'],netflix],
      '4a':['레스토랑 미션','외식업 실전','팀별로 메뉴를 설계하고 손님에게 판매한 뒤 매출을 기준으로 경쟁한다.','Top Chef의 Restaurant Wars는 2006년부터 팀별 레스토랑 콘셉트와 운영을 겨루었다. 헬스키친도 주방 서비스 역량을 평가한다.','심사위원의 시식에서 고객 선택과 매출이라는 기준으로 전환된다. 맛 이외의 메뉴 전략, 가격 및 수요 판단이 생존에 영향을 준다.',['restaurant','hell'],netflix],
      '5a':['인생을 요리하라','정체성과 완성도','각자의 삶을 담은 요리를 만들고 두 심사위원의 점수를 합산한다.','Top Chef 시즌 8에서는 과거와 가족의 기억을 담은 요리를 요구했다.','지금까지 드러난 요리사의 경력과 서사를 한 접시에 집약하고, 심사위원마다 다른 점수로 해석의 차이를 보여준다.',['life'],'https://www.youtube.com/watch?v=SpricsaNsz0'],
      '5b':['무한 요리 지옥','창의성과 지속력','두부라는 하나의 재료로 여러 차례 다른 요리를 만들어 생존을 겨룬다.','Top Chef 시즌 18의 2021년 두부 토너먼트 역시 여러 차례의 두부 대결로 탈락자를 결정했다. 당시 에드워드 리가 미션을 소개했다.','같은 재료라는 제약을 반복해 아이디어의 다양성과 체력, 시간 관리까지 드러낸다. 소재가 유사하지만 제작진의 직접 차용은 확인되지 않았다.',['tofu'],'https://www.youtube.com/watch?v=3ZUL9il_beI'],
      '6':['이름을 건 요리','자기 표현','최후의 두 셰프가 자신의 이름을 건 요리로 결승에 임한다.','Top Chef Masters 시즌 5 결승도 셰프의 과거와 현재, 경력을 요리로 표현하게 했다.','닉네임으로 시작했던 경연이 자신의 이름과 요리 철학으로 마무리된다. 개인의 이야기가 평가의 마지막 맥락이 된다.',['finale'],netflix]
    },
    2:{
      '1':['흑수저 결정전','개인 기량','흑수저 셰프가 본선 생존 기회를 겨루며 숨은 고수를 소개한다.','마스터셰프 오디션은 지원자의 대표 요리로 진출자를 선발한다.','이미 실력을 쌓은 실무자들이 업계의 기존 위계에 도전한다는 구조를 이어간다.',['audition'],s2],
      '2':['흑백 1:1 대전','상대 평가','지정 재료 블라인드 대결로 흑수저와 백수저의 요리를 직접 비교한다.','아이언 셰프의 도전자 대 강자 구도와 한식대첩 끝장전의 지정 재료 대결이 유사하다.','시즌 1의 핵심 장치인 블라인드 심사로 명성에 따른 선입견을 배제하는 설정을 유지한다.',['iron','secret','hansik'],s2],
      '3':['흑백 팀전','협업과 자원 선택','흑백 팀이 회전식 재료 선택 장치를 이용해 전략과 역할을 조율한다.','헬스키친은 팀 단위 서비스로 주방 내 협업을 검증한다.','단순 팀워크에 재료 확보와 선택 전략이 더해져 의사결정의 비중이 커진다.',['hell'],'https://about.netflix.com/en/news/the-great-flood-and-culinary-class-wars-2-top-global-charts'],
      'revival':['패자부활전','기지와 제약 대응','라스트 박스 미션으로 탈락한 셰프들에게 재도전 기회를 부여한다.','Last Chance Kitchen은 탈락자 복귀를, 마스터셰프 미스터리 박스는 재료 제약을 경연의 장치로 삼는다.','이미 끝난 것처럼 보였던 셰프의 이야기에 다시 긴장과 기회를 만든다.',['lastChance','box'],netflix],
      '4a':['흑백 연합전','다른 경험의 결합','흑수저와 백수저가 연합해 2인 1조 요리를 만들고 순위를 겨룬다.','한식대첩은 두 요리사의 한 팀 협업을 기반으로 경연한다.','직전까지 대립했던 두 계급의 셰프가 한 팀이 된다. 집단의 경쟁을 개인적 관계와 상호 보완의 경쟁으로 바꾼다.',['hansikTeams'],netflix],
      '4b':['1:1 사생전','개인 기량과 심리','연합전 뒤 살아남을 자리를 두고 개별 대결을 펼친다.','한식대첩의 끝장전은 하위권 참가자의 추가 1대1 승부로 탈락을 결정한다.','직전 미션의 동료와 상대가 되는 전환이 긴장을 키운다. 협업 실력과 개인 기량이 서로 다른 평가 단위임을 보여준다.',['hansik'],netflix],
      '5a':['무한 요리 천국','반복 개선과 점수 전략','제한 시간 안에서 여러 요리를 심사받고 자신의 최고점을 높여 결승 직행을 노린다.','현재 조사한 선행 프로그램에서 최고점 갱신 구조와 정확히 상응하는 사례는 확인하지 못했다.','한 번의 판정보다 반복 시도와 자원 배분에 초점을 놓는다. 같은 셰프의 요리별 점수 변화도 비교할 수 있다.',[],'https://www.youtube.com/watch?v=1bUSJeIBhBs'],
      '5b':['무한 요리 지옥','창의성과 지속력','당근을 주재료로 여러 차례 요리하며 마지막 결승 진출자를 가린다.','Top Chef의 두부 토너먼트처럼 공통 재료로 여러 차례 생존을 겨룬다는 구조가 유사하다.','시즌 1 두부 미션의 반복 제약을 당근으로 바꾸어, 익숙한 재료를 해석하는 다양성과 지속력을 시험한다.',['tofu'],'https://www.youtube.com/watch?v=6_CwXowOKSE'],
      '6':['나를 위한 요리','자기 표현','두 결승 진출자가 자신을 위한 요리로 최종 승부를 펼친다.','Top Chef Masters의 결승은 참가자의 삶과 요리 경력을 표현하는 식사를 요구한 적이 있다.','기존 계급, 상대와의 경쟁을 지나 자신의 요리로 돌아오는 마무리다. 정체성이라는 주제를 시즌 1과 연결해 볼 수 있다.',['finale'],netflix]
    }
  };
  const sources=record=>record[5].map(key=>link(refs[key][1],refs[key][0])).join(' ');
  const sourceCCW=record=>link(record[6],'흑백요리사 공식 방송 및 소개');
  function formatPanel(s,k){
    const r=formats[s]?.[k];if(!r)return '';
    return `<section class="round-format-panel" aria-label="미션 포맷 비교"><header><div><span class="format-kicker">ROUND FORMAT / 경연 장치 분석</span><h3>${esc(r[0])}</h3></div><span class="format-competency">${esc(r[1])}</span></header><div class="round-format-columns"><article><span class="format-label">흑백요리사 규칙</span><p>${esc(r[2])}</p><div class="format-sources">${sourceCCW(r)}</div></article><article><span class="format-label">유사 포맷의 선행 사례</span><p>${esc(r[3])}</p><div class="format-sources">${sources(r)}</div></article></div><div class="format-reading"><span class="format-label">우리의 해석</span><p>${esc(r[4])}</p></div><p class="format-footnote">공식 방송 소개와 팀의 경연 기록을 바탕으로 비교했다. 포맷의 유사성은 직접 차용이나 제작 경로를 입증하지 않는다.</p></section>`;
  }
  // Score pairs are taken from the recorded episode scores, never from the team radar ratings.
  const scoreRows=[
    ['409ff0567df8804b9148eaee4d76d8c1',90,85],
    ['409ff0567df8808aa791e6d1e6c94a6a',88,89],
    ['409ff0567df880e9ac8cc8adefd6f5f5',92,90],
    ['409ff0567df880aaa9acd68d07f91964',92,87,null,'재료를 정교하게 썬 기술과 한 접시에 담은 여러 조리 기술을 높이 평가했다.'],
    ['ca9ff0567df883ccb9c101041ecf0742',97,82,null,'나이프로 잘라 먹는 요리가 비빔밥이라는 이름과 정체성에 부합하는지 의문을 제기했다.'],
    ['0fbff0567df88373b5b681a9e9290ae0',93,88,'방송 이후 소감에서 마늘이 빠졌음에도 맛이 좋았다고 설명했다.','기름진 느낌을 지적했고 마늘 누락을 들은 뒤 느꼈던 부족한 맛과 연결했다.'],
    ['256ff0567df8837aa69c817da73289f2',91,87],
    ['7a2ff0567df882b0888f8148f61e8f07',87,82],
    ['408ff0567df880cc80a6ca358655f4b3',96,84],
    ['408ff0567df8804193b5d74809d62808',93,65],
    ['408ff0567df880bd83e6f7ea74ca88ff',90,88],
    ['408ff0567df8802bbdd7f232b2ca6dd8',92,82]
  ];
  const scores=new Map(scoreRows.map(([id,paik,ahn,paikNote,ahnNote])=>[id,{paik,ahn,paikNote,ahnNote}]));
  // First vote, not the subsequent negotiated decision, with individual selections explicitly recorded.
  const knownVotes=[
    ['409ff0567df880a6b02ce0f1ff5dfa56','06eff0567df882d3b1ac813c2f5c3afa','시래기의 새콤한 향을 느끼고 중국식 절임채소의 역할을 한 점을 짚었다.',null],
    ['409ff0567df880f4b8e9f54d00f4a2c5','435ff0567df8839f9d430138e083761b',null,null],
    ['409ff0567df88048bb2ffdf4f4d2348a','accff0567df8825690ad01cb9f4fc0c0',null,null],
    ['4bdff0567df8829da1488171ec23b2b7','409ff0567df88048a6a3cf0e722c5bc9','상대 요리의 질긴 부분과 손질 문제를 지적했다.',null]
  ];
  const votes=new Map();
  for(const [paikId,ahnId,paikNote,ahnNote] of knownVotes){const v={paikId,ahnId,paikNote,ahnNote};votes.set(paikId,v);votes.set(ahnId,v);}
  const prose=d=>(d.sections||[]).flatMap(s=>s.paragraphs||[]).map(p=>p.text).join(' ');
  const split=d=>['2','4b'].includes(d.roundKey)&&(/1\s*:\s*1\s*(?:동점|→)/.test(d.result||'')||/(?:첫\s*(?:투표|판정|심사)|최초\s*투표)[^.]{0,100}1\s*:\s*1/.test(prose(d)));
  const unanimousSeason2=new Set(['408ff0567df88051bde0e5fce94bf24d','408ff0567df880fa9d29ec242d44f3a6','408ff0567df880669e80c66b4ad48cd4','408ff0567df880da85add3bb13416637','408ff0567df880e7ab67f7211500f52b','408ff0567df880549580f71132f2e036']);
  const unanimous=d=>['2','4b','6'].includes(d.roundKey)&&!split(d)&&(/2\s*:\s*0|만장일치/.test(d.result||'')||unanimousSeason2.has(d.id));
  function archiveSource(d){const parts=[link(netflix,`시즌 ${d.season} ${d.episode||'해당 회차'} 원방송`)]; if(d.resultSource&&/^https?:/i.test(d.resultSource)&&!/notion\.(?:so|com)/i.test(d.resultSource))parts.push(link(d.resultSource,'기존 아카이브 결과 출처'));return parts.join(' ');}
  function scoreSide(judge,score,note){
    return `<article class="judge-side"><span class="judge-name">${judge}</span><div class="judge-score"><strong>${score}</strong><span>점 / 100</span></div><div class="judge-bar" aria-hidden="true"><i style="--score:${score}%"></i></div><p>${note?esc(note):'개별 심사평 문구는 별도 확인 전'}</p></article>`;
  }
  function voteSide(judge,id,note){
    const d=byId.get(id);return `<article class="judge-side"><span class="judge-name">${judge}</span><strong class="judge-choice">${d?dishLink(d):'개별 선택 미확인'}</strong><p>${note?esc(note):'선택 이유의 구체적 발언은 별도 확인 전'}</p></article>`;
  }
  function judgePanel(d){
    const score=scores.get(d.id),vote=votes.get(d.id),isSplit=split(d),isUnanimous=unanimous(d);
    if(!score&&!vote&&!isSplit&&!isUnanimous)return '';
    let title,content,reading='';
    if(score){
      const gap=Math.abs(score.paik-score.ahn);title='심사위원별 점수 비교';
      content=scoreSide('백종원',score.paik,score.paikNote)+scoreSide('안성재',score.ahn,score.ahnNote);
      reading=`<div class="judge-result"><strong>점수 차이 ${gap}점</strong><span>합계 ${score.paik+score.ahn}점 / 200점</span></div>`;
      if(d.id==='ca9ff0567df883ccb9c101041ecf0742')reading+='<p class="judge-reading">우리의 해석: 점수 차이와 안성재의 발언을 함께 보면, 완성된 맛에 대한 평가와 요리의 이름 및 의도에 대한 해석이 달라질 수 있음을 보여준다. 백종원의 구체적 평가 이유는 확인 전이다.</p>';
      else if(d.id==='408ff0567df8804193b5d74809d62808')reading+='<p class="judge-reading">같은 셰프가 만든 두 번째 요리인 '+dishLink(byId.get('408ff0567df880bd83e6f7ea74ca88ff'))+'에서는 점수 차이가 2점으로 줄었다. 원인을 알려면 원방송 심사평을 추가로 확인해야 한다.</p>';
    }else if(vote){
      title='첫 투표 1:1, 서로 다른 선택';
      content=voteSide('백종원',vote.paikId,vote.paikNote)+voteSide('안성재',vote.ahnId,vote.ahnNote);
      reading=`<p class="judge-reading"><strong>이 요리의 최종 결과:</strong> ${esc(d.result)}</p>`;
    }else if(isSplit){
      title='첫 투표에서 의견이 갈렸다';
      content=voteSide('백종원')+voteSide('안성재');
      reading=`<p class="judge-reading">1:1 동점이 확인되지만 어느 심사위원이 어느 요리를 선택했는지는 현재 자료에서 확인되지 않았다. <strong>최종 결과:</strong> ${esc(d.result)}</p>`;
    }else{
      title='심사위원의 의견이 일치했다';
      content='<article class="judge-side"><span class="judge-name">백종원</span><strong class="judge-choice">동일한 판정</strong></article><article class="judge-side"><span class="judge-name">안성재</span><strong class="judge-choice">동일한 판정</strong></article>';
      reading=`<p class="judge-reading">2:0 또는 만장일치 판정이 기록되었다. <strong>이 요리의 결과:</strong> ${esc(d.result)}. 개별 판단의 구체적 이유는 추가 확인이 필요하다.</p>`;
    }
    return `<div class="judge-panel"><header><span class="format-kicker">TWO PERSPECTIVES / 방송 심사</span><h4>${title}</h4></header><div class="judge-columns">${content}</div>${reading}<p class="format-footnote">팀 아카이빙의 방송 기록을 요약했다. 개별 평가는 원문 직접 인용이 아니며, 육각형 팀 평가와 별개다. ${archiveSource(d)}</p></div>`;
  }
  function scoreTable(season){
    const rows=scoreRows.map(([id,p,a])=>({d:byId.get(id),p,a,gap:Math.abs(p-a)})).filter(r=>r.d?.season===season).sort((a,b)=>b.gap-a.gap);
    return `<div class="score-table-wrap"><table class="judge-table"><thead><tr><th scope="col">요리</th><th scope="col">백종원</th><th scope="col">안성재</th><th scope="col">차이</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${dishLink(r.d)}</th><td>${r.p}</td><td>${r.a}</td><td><strong>${r.gap}</strong>점</td></tr>`).join('')}</tbody></table></div><p class="format-footnote">개별 점수가 확인된 시즌 ${season}의 ${rows.length}개 요리 기록만 비교. 절대 점수 차이순이며 전체 심사 경향을 대표하지 않는다.</p>`;
  }
  function roundJudges(s,k){
    if(k==='5a')return `<section class="round-format-panel round-judge-summary"><header><div><span class="format-kicker">TWO PERSPECTIVES</span><h3>한 접시, 두 점수</h3></div></header>${scoreTable(s)}</section>`;
    if(!['2','4b'].includes(k))return '';
    const selected=dishes.filter(d=>d.season===s&&d.roundKey===k&&split(d));
    const uniqueSplit=selected.filter((d,i)=>{const rival=comp.matchMap.get(d.id);return !rival||!selected.slice(0,i).some(a=>a.id===rival.id);});
    if(!uniqueSplit.length)return '';
    return `<section class="round-format-panel round-judge-summary"><header><div><span class="format-kicker">SPLIT DECISION</span><h3>첫 판정이 갈린 사례</h3></div></header><div class="score-table-wrap"><table class="judge-table split-table"><thead><tr><th scope="col">대결 기록</th><th scope="col">첫 판정</th><th scope="col">개별 선택</th></tr></thead><tbody>${uniqueSplit.map(d=>{const rival=comp.matchMap.get(d.id),v=votes.get(d.id);return `<tr><th scope="row">${dishLink(d)}${rival?' vs '+dishLink(rival):''}</th><td>1:1</td><td>${v?'확인됨':'미확인'}</td></tr>`;}).join('')}</tbody></table></div><p class="format-footnote">아카이브에서 1:1 판정이 확인된 사례를 표시했으며 전체 대결의 집계는 아니다. 각 요리를 열면 심사위원별 선택과 자료 범위를 볼 수 있다.</p></section>`;
  }
  function renderAnalysis(){
    const map=document.querySelector('#formatAnalysisContent'),judges=document.querySelector('#judgeAnalysisContent');
    if(map)map.innerHTML=`<div class="format-season-grid">${[1,2].map(s=>`<article class="format-season"><h3>SEASON 0${s}</h3><div class="format-timeline">${['1','2','3','revival','4a','4b','5a','5b','6'].filter(k=>formats[s][k]).map(k=>{const r=formats[s][k];return `<a href="${roundLink(s,k)}" class="format-timeline-row"><span class="format-round-no">${k==='revival'?'RE':k==='6'?'FINAL':s===1&&k==='4a'?'4':k.replace('a','-1').replace('b','-2')}</span><span><strong>${esc(r[0])}</strong><small>${esc(r[1])}</small></span><span class="format-timeline-ref">${r[5].length?esc(refs[r[5][0]][0].split(' (')[0]):'독자적 구조 검토'}</span></a>`;}).join('')}</div></article>`).join('')}</div><p class="analysis-method-note">대표 선행 사례를 라운드별로 연결했다. 각 라운드에서 공통점, 차이점, 원방송 및 비교 프로그램의 출처를 확인할 수 있다. 포맷의 직접적 기원을 확인한 것은 아니다.</p>`;
    if(judges)judges.innerHTML=`<div class="judge-intro-grid"><article><span class="format-kicker">PAIK JONG-WON</span><h3>백종원</h3><p>넷플릭스는 외식업 경험과 폭넓은 음식 지식을 심사의 중요한 관점으로 소개한다.</p>${link(officialJudge,'넷플릭스 공식 심사위원 소개')}</article><article><span class="format-kicker">ANH SUNG-JAE</span><h3>안성재</h3><p>넷플릭스는 재료의 익힘, 간, 요리의 의도까지 살피는 세밀한 평가를 소개한다.</p>${link(officialJudge,'넷플릭스 공식 심사위원 소개')}</article></div><p class="analysis-method-note">두 사람의 판단을 고정된 성향으로 단정하기보다, 실제 발언과 점수 및 선택을 사례별로 비교했다.</p><div class="judge-case-grid">${['ca9ff0567df883ccb9c101041ecf0742','408ff0567df8804193b5d74809d62808','408ff0567df880bd83e6f7ea74ca88ff'].map(id=>{const d=byId.get(id),r=scores.get(id);return `<a class="judge-case" href="${href(d)}"><span class="format-kicker">SEASON 0${d.season} / ${esc(d.episode)}</span><h3>${esc(d.title)}</h3><div class="judge-case-scores"><span>백 ${r.paik}</span><strong>${Math.abs(r.paik-r.ahn)}점 차</strong><span>안 ${r.ahn}</span></div><small>심사 비교 기록 보기</small></a>`;}).join('')}</div><div class="judge-analysis-reading"><h3>평가는 하나의 기준으로 수렴하지 않는다.</h3><p>시즌 2 요리괴물의 해물 수프와 새우 냉칼국수는 동일한 셰프와 동일 미션의 요리지만, 두 심사위원의 점수 차이는 각각 28점과 2점이었다. 심사위원의 차이를 고정된 취향만으로 설명할 수 없으며, 개별 요리의 특성과 심사평을 함께 살필 필요가 있다. ${dishLink(byId.get('408ff0567df8804193b5d74809d62808'))} / ${dishLink(byId.get('408ff0567df880bd83e6f7ea74ca88ff'))}</p><p>1:1 블라인드 대결에서 심사위원이 서로 다른 요리를 선택한 사례도 있다. ${dishLink(byId.get('409ff0567df880a6b02ce0f1ff5dfa56'))}와 ${dishLink(byId.get('06eff0567df882d3b1ac813c2f5c3afa'))}의 첫 판정 및 재심사 기록에서 확인할 수 있다.</p></div>`;
  }
  window.WikiAnalysis={formats,formatPanel,judgePanel,roundJudges,renderAnalysis,scoreRows,knownVotes};
  if(typeof document!=='undefined')renderAnalysis();
})();
