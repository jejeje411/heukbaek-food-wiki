(() => {
  'use strict';
  // Team research workbook, final edition: "평가 점수", rows 5–14 and 19–28.
  // Shared recipes can have multiple archive records; their evaluation is identical.
  const criteria = [
    ['비주얼 매력도','색채 대비, 플레이팅, 형태, 식감의 시각적 전달'],
    ['독창성','재료 조합, 조리법, 콘셉트의 참신함'],
    ['재현 가능성','재료 접근성, 조리 난이도와 시간'],
    ['스토리텔링','개인적 서사, 공감, 특별한 의미'],
    ['셰프의 기존 인지도','방송 이전의 유명세, 경력, 미디어 노출'],
    ['방송 내 주목도','심사평, 방송 분량, 연출과 경연 결과']
  ];
  const entries = [
    [1,'밤 티라미수',['cf2ff0567df883aa8f0a81907295b2bb'],190,[3,3,4,3,1,5],1,'기사 수 압도적 1위. CU 밤 티라미수 컵 등 상품화 열풍, 시즌 1 우승자의 요리.'],
    [1,'시래기 바쓰 흑초 강정',['06eff0567df882d3b1ac813c2f5c3afa'],40,[4,5,1,2,4,4],4,'기사 수 2위. 심사 1:1로 갈린 대결, 방송 후 바쓰 원조 논란이 기사화됨.','방송 분량보다 방송 외 이슈로 화제가 된 사례.'],
    [1,'봉골레',['0fbff0567df88373b5b681a9e9290ae0'],26,[3,3,3,3,5,4],5,'기사 수 3위. 인생 요리 181점(백수저 1위), 마늘 뺀 봉골레의 매출 및 밀키트 관련 기사.'],
    [1,'나머지 떡볶이 디저트',['ab9ff0567df882b68afa81a4c45e85e4'],25,[4,5,2,5,2,5],2,'결승에서 이름을 건 요리 미션에 자신의 정체성을 담은 디저트.','기사 수에 상품 및 행사 기사 일부 포함.'],
    [1,'현대식 참치 캐비아 비빔밥',['ca9ff0567df883ccb9c101041ecf0742'],22,[4,4,3,5,2,4],2,'인생 요리에서 백종원 97점, 비빔 인간이라는 서사.','기사 수에 막걸리 및 협업 상품 기사 다수 포함. 실제 관련 기사 수는 더 적을 수 있음.'],
    [1,'랍스터 마라 크림 짬뽕',['d67ff0567df882db917201683a8f478c'],9,[4,4,3,2,5,4],5,'레스토랑 미션 매출 1위 팀 메뉴, 밀키트 출시 기사.','셰프 인지도는 팀장 최현석 기준.'],
    [1,'켄터키 프라이드 두부',['94dff0567df8821cb95b01db901dcb7f'],7,[3,4,3,2,2,5],2,'두부 지옥 레이스의 상징적 장면.','기사 수에 행사 기사 일부 포함.'],
    [1,'양의 심장과 야생 버섯을 곁들인 피스타치오 양갈비',['409ff0567df88061a412eecbd46e4330'],6,[4,4,1,3,1,5],1,'시즌 1 우승 요리.','기사 수에 협업 행사 기사 일부 포함.'],
    [1,'오골계 볶음탕',['409ff0567df88086b480df62988fcc8b'],5,[2,2,5,4,1,4],1,'급식대가가 백수저를 이긴 대표적 사례로 기사화됨.'],
    [1,'대통령 명장 텐동',['d6dff0567df88264981001b8d9411469'],5,[3,2,3,3,4,3],4,'레스토랑 미션 메뉴. 기사 수 하위권 중 상위.'],
    [2,'깨두부를 넣은 국물 요리',['406ff0567df880e695d1c5105e538f04'],66,[3,4,3,5,5,5],5,'결승 우승 요리. 조림인간에서 벗어나 자신을 위로하는 나를 위한 요리, 기사 수 1위.','결승 2:0 만장일치, 최종 우승.'],
    [2,'당근 짜장면',['406ff0567df88053894ff9d52526d52a'],7,[3,5,4,2,3,4],3,'당근을 면처럼 사용한 발상으로 안성재의 극찬을 받았다. 재현 레시피 관련 기사가 등장했다.','무한 요리 지옥 4차전 생존, 최종 3위.'],
    [2,'박포갈비와 무생채 쌈',['406ff0567df880048307ebbc88897252'],11,[3,2,4,3,4,4],4,'흑백 연합전 1위, 두 셰프 모두 톱 7 직행. 실제 식당에서 판매된 사례.','셰프 인지도는 임성근 기준. 기사 수에 식당 및 관련 이슈 기사 포함.'],
    [2,'황태해장국',['408ff0567df8805dbf60f98267f0e71d'],4,[2,2,5,3,3,3],3,'패자부활전 생존 요리. 익숙한 해장국으로 재현 가능성이 높다.','기사 수에 편의점 협업 상품 관련 기사 포함.'],
    [2,'랍스터 라초면',['406ff0567df8807a88a9f186ed48895c'],7,[4,3,2,3,3,4],3,'천상현과의 사생전에서 2:0으로 승리해 톱 7 진출. 농심 라초 짜파게티 출시로 상품화.'],
    [2,'무시즈시, 찐 초밥',['406ff0567df880eb8a9ccf2f46f4df1e'],14,[4,5,2,3,5,5],5,'따뜻하게 찐 초밥이라는 참신한 콘셉트. 185점으로 무한 요리 천국 1위, 결승 직행.'],
    [2,'꼬마 당근 튀김',['406ff0567df880e39f3bc2f66a31c098'],2,[5,4,2,2,3,3],3,'당근즙 반죽으로 당근 모양을 빚은 딤섬의 시각적 완성도. 무한 요리 지옥 1차전 생존.'],
    [2,'승소 잣 야채 국수',['406ff0567df880bab60efa56715bd6b3'],6,[3,4,4,4,5,4],5,'오신채 없는 사찰음식 국수. 대결 패배 후 백종원 슈퍼패스로 생존.'],
    [2,'순댓국',['408ff0567df8805bac69c667ff9f6bfb'],26,[4,4,2,5,2,5],2,'아버지와의 추억을 담아 재해석한 결승 요리, 최종 준우승.'],
    [2,'당근 케이크',['408ff0567df88077ba0fd6561808f91c'],2,[4,3,3,2,2,4],2,'무한 요리 지옥 5차전에서 후덕죽의 어향 당근에 승리해 결승 진출.']
  ];
  const byId = new Map();
  for (const [season,title,ids,articles,scores,recognition,reason,note] of entries) {
    const result = {season,title,key:ids[0],articles,scores,reason,note};
    if(scores && scores[4]!==recognition) throw Error('셰프 인지도 점수 불일치: '+title);
    for (const id of ids) byId.set(id,result);
  }
  for (const dish of window.WIKI_DATA.dishes) {
    const rating = byId.get(dish.id);
    if (!rating) { delete dish.trending; continue; }
    dish.rating = rating;
    dish.trending = {reason:rating.reason,sources:[]};
  }
  const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const point = (i,n) => [230+Math.sin(i*Math.PI/3)*106*n/5,174-Math.cos(i*Math.PI/3)*106*n/5].map(x=>x.toFixed(2));
  const polygon = scores => scores.map((n,i)=>point(i,n).join(',')).join(' ');
  const labelPositions = [[230,25],[390,110],[390,233],[230,310],[70,233],[70,110]];
  const shortLabels = ['비주얼 매력도','독창성','재현 가능성','스토리텔링','셰프 인지도','방송 내 주목도'];
  function chart(scores) {
    const description = scores ? criteria.map(([label],i)=>label+' '+scores[i]+'점').join(', ') : '평가 전. 점수 없음.';
    return `<svg class="rating-radar ${scores?'':'rating-radar-pending'}" viewBox="0 0 460 350" role="img" aria-label="${esc(description)}">
      <g class="rating-grid">${[1,2,3,4,5].map(n=>`<polygon points="${polygon(Array(6).fill(n))}"/>`).join('')}
      ${criteria.map((_,i)=>{const [x,y]=point(i,5);return `<line x1="230" y1="174" x2="${x}" y2="${y}"/>`;}).join('')}</g>
      ${scores?`<polygon class="rating-shape" points="${polygon(scores)}"/>${scores.map((n,i)=>{const [x,y]=point(i,n);return `<circle class="rating-point" cx="${x}" cy="${y}" r="3.5"/>`;}).join('')}`:'<text x="230" y="178" class="rating-center" text-anchor="middle">평가 예정</text>'}
      ${shortLabels.map((label,i)=>{const [x,y]=labelPositions[i];return `<text x="${x}" y="${y}" text-anchor="middle" class="rating-axis-label">${label}<tspan x="${x}" dy="20" class="rating-axis-number">${scores?scores[i]+' / 5':'미평가'}</tspan></text>`;}).join('')}
    </svg>`;
  }
  function section(d) {
    const r = d.rating;
    if(!r) return '';
    const total = r.scores?.reduce((sum,n)=>sum+n,0);
    return `<section class="detail-section dish-rating" aria-labelledby="dishRatingTitle">
      <div class="rating-heading"><div><span class="rating-kicker">THE SIX FACTORS / 팀 평가</span><h3 id="dishRatingTitle">화제의 요리 선정 평가</h3></div>
      <div class="rating-total">${r.scores?`<strong>${total}</strong><span> / 30점</span><small>평균 ${(total/6).toFixed(2)} / 5</small>`:'<strong class="rating-awaiting">평가 예정</strong><small>시즌 2 선정 완료</small>'}</div></div>
      <details class="rating-details">
        <summary class="rating-toggle">
          <span class="rating-toggle-label"><span class="rating-toggle-closed">세부 평가 펼치기</span><span class="rating-toggle-open">세부 평가 접기</span></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        <p class="rating-description">요리 자체와 방송 요소, 여섯 가지 인기 요인별 5점 척도</p>
        <div class="rating-body"><div class="rating-chart-wrap">${chart(r.scores)}</div>
        <div class="rating-factors">${['요리 자체','방송 요소'].map((group,g)=>`<div class="rating-group"><h4>${group}</h4>${criteria.slice(g*3,g*3+3).map(([label,definition],j)=>`<div class="rating-factor"><div><strong>${label}</strong><small>${definition}</small></div><span>${r.scores?r.scores[g*3+j]+' / 5':'미평가'}</span></div>`).join('')}</div>`).join('')}</div></div>
        <div class="rating-evidence"><div><h4>선정 근거</h4><p>${esc(r.reason)}</p>${r.note?`<p class="rating-caveat">${esc(r.note)}</p>`:''}</div>
        <div><h4>관련 뉴스 기사 수</h4>${r.articles!==null?`<strong class="rating-article-count">${r.articles}건</strong><p>빅카인즈 검색 결과 (${r.season===1?'2024.09.17~12.31':'2025.12.16~2026.03.31'})${r.season===2?' / 평가 참고용':''}</p>`:'<p>기사 수 미확인</p>'}</div></div>
        <p class="rating-source">자료: 프로젝트 팀의 화제의 요리 선정 기준 평가 시즌 1, 2 최종본. 시청자 투표나 심사위원의 맛 점수가 아닙니다. <a href="#about" class="rating-method-link">선정 기준 및 조사 방법 보기 ↗</a></p>
      </details>
    </section>`;
  }
  window.WikiRatings = {criteria,entries,section,chart};
})();
