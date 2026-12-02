(() => {
  'use strict';
  // A round result is not a global elimination: score rounds, team results, and revivals are distinct.
  function outcome(d){
    const r=d.result||'',k=d.roundKey,s=d.season;
    if(!r)return {type:'unknown',label:'결과 확인 중'};
    if(k==='6')return /준우승|패배|탈락/.test(r)?{type:'loss',label:'준우승'}:/우승/.test(r)?{type:'win',label:'최종 우승'}:{type:'unknown',label:'결과 확인 중'};
    if(k==='5a'){
      if(/결승 직행|파이널 직행/.test(r)&&!/직행 실패/.test(r))return {type:'win',label:'1위 / 결승 직행'};
      if(/탈락/.test(r))return {type:'loss',label:'탈락'};
      return {type:'score',label:'심사 점수 기록'};
    }
    if(k==='4a'&&s===1){
      if(/팀원 전원 탈락/.test(r))return {type:'loss',label:'팀 탈락'};
      if(/4팀 중 1위|팀원 전원 생존/.test(r))return {type:'win',label:'매출 1위'};
      return {type:'mixed',label:'팀 순위 / 개별 생존'};
    }
    if(k==='4a'&&s===2){
      if(/최하위|모두 탈락/.test(r))return {type:'loss',label:'연합 탈락'};
      if(/1위|직행/.test(r)&&!/실패/.test(r))return {type:'win',label:'연합전 1위'};
      if(/후보|사생전/.test(r))return {type:'mixed',label:'사생전 진출'};
    }
    if(k==='3'){
      if(/팀전 합산 승리|팀 승리|팀전 승리/.test(r)||/승리.*전원 생존/.test(r))return {type:'win',label:/에이스전 패배/.test(r)?'합산 팀 승리':'팀 승리'};
      if(/패배/.test(r))return {type:'return',label:/패자부활/.test(r)?'팀 패배 / 부활전':'팀 패배'};
    }
    if(k==='2'){
      if(/추가\s*생존|슈퍼패스/.test(r))return {type:'return',label:'대결 패배 / 추가 생존'};
      if(/탈락|패배/.test(r))return {type:'loss',label:'패배 / 탈락'};
      if(/생존|승리/.test(r))return {type:'win',label:'대결 승리'};
    }
    if(/탈락|패배/.test(r))return {type:'loss',label:'탈락'};
    if(k==='5b'&&/파이널 진출|결승 진출/.test(r))return {type:'win',label:'결승 진출'};
    if(k==='4b'&&/승리|생존/.test(r))return {type:'win',label:'사생전 승리'};
    if(k==='revival'&&/생존|승리/.test(r))return {type:'win',label:/1위/.test(r)?'부활전 1위':'부활 성공'};
    if(/생존|승리|합류/.test(r))return {type:'pass',label:'생존 / 다음 단계'};
    return {type:'unknown',label:'기록 확인'};
  }
  function score(d){
    const m=(d.result||'').match(/^\s*(\d{2,3})\s*점/);
    return m?Number(m[1]):null;
  }
  function ordered(records,season,round,order){
    if(round!=='5a'||order==='archive')return records.slice();
    return records.slice().sort((a,b)=>(score(b)??-1)-(score(a)??-1));
  }
  const sortBar=(season,k,order)=>k==='5a'?`<div class="round-sort"><div><h3 id="roundSortTitle">요리별 심사 점수</h3><small>동점은 기존 기록순, 기존 순서는 방송 등장 순서와 다를 수 있어요.</small></div><nav class="round-sort-options" aria-label="요리 정렬"><a href="#rounds/${season}/${k}/score" ${order!=='archive'?'aria-current="page"':''}>높은 점수순</a><a href="#rounds/${season}/${k}/archive" ${order==='archive'?'aria-current="page"':''}>기존 기록순</a></nav></div>`:'';
  const legend=()=>'<div class="match-legend" aria-label="대진 결과 범례"><span><b data-kind="win">승리</b> 밝은 사진</span><span><b data-kind="pass">생존</b> 다음 단계</span><span><b data-kind="return">추가 기회</b> 패배 후 재도전</span><span><b data-kind="loss">패배 / 탈락</b> 어둡게 표시</span><span><b data-kind="mixed">후보 / 점수</b> 중간 판정</span></div>';
  window.WikiRoundVisual={outcome,score,ordered,sortBar,legend};
})();
