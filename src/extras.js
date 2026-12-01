(() => {
  'use strict';
  const DATA=window.WIKI_DATA;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback;}catch{return fallback;}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const uniqueDishes=[...new Map(DATA.dishes.map(d=>[d.season+'|'+d.title,d])).values()];
  $('#totalChefs').innerHTML='<strong>'+DATA.chefs.length+'</strong><small>셰프 소개</small>';

  const shuffled=list=>{let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const quizPool=uniqueDishes.filter(d=>d.rich&&d.ingredients&&d.ingredients.length>2&&!/확인 필요|미기재|추가 예정|정보 없음|준비 중|공개되지 않|방송에서 확인/.test(d.ingredients));
  let quiz={questions:[],index:0,chosen:null,answers:[],done:false};
  function quizStart(){
    let pool=shuffled(quizPool).slice(0,5);
    quiz={questions:pool.map(d=>{let others=shuffled(uniqueDishes.filter(o=>o.title!==d.title&&o.season===d.season)).slice(0,3);return{dish:d,choices:shuffled([d,...others])};}),index:0,chosen:null,answers:[],done:false};
    renderQuiz();
  }
  function renderQuiz(){
    const box=$('#quizContent');
    if(!quiz.questions.length){let best=read('heukbaek-quiz-best',0);box.innerHTML=`<div class="quiz-start"><div class="quiz-symbol" aria-hidden="true">?</div><p class="panel-desc">다섯 개의 단서, 다섯 개의 요리.<br>시즌 1과 2의 요리 기록에서 출제합니다.</p>${best?`<p class="quiz-context">나의 최고 기록 ${best} / 5</p>`:''}<button class="game-button primary" data-quiz-start>퀴즈 시작하기 <span aria-hidden="true">↗</span></button></div>`;return;}
    if(quiz.done){let score=quiz.answers.filter(a=>a.correct).length;let best=Math.max(score,read('heukbaek-quiz-best',0));write('heukbaek-quiz-best',best);box.innerHTML=`<div class="quiz-progress"><span>오늘의 요리 기억력</span><span>COMPLETE</span></div><div class="quiz-score">${score}<small> / ${quiz.questions.length}</small></div><p class="panel-desc">${score===quiz.questions.length?'모든 한 접시를 정확히 기억했어요.':score>=3?'꽤 많은 장면을 기억하고 있네요.':'기억을 따라 요리 기록을 다시 둘러볼까요?'}</p><button class="game-button primary" data-quiz-start>다시 도전하기 ↗</button><div class="quiz-review"><p>이번에 만난 요리</p>${quiz.answers.map((a,i)=>`<div><button data-open-dish="${a.id}">${a.correct?'✓':'—'} ${i+1}. ${escape(a.title)}</button></div>`).join('')}</div>`;return;}
    const q=quiz.questions[quiz.index],d=q.dish,answered=quiz.chosen!==null,correct=quiz.chosen===d.id;
    let ingredients=d.ingredients.replace(/\s*\([^)]*(?:확인|공개|주요)[^)]*\)/g,'').replace(/\s*(?:출처|재료 기록|주요 재료 기준)\s*$/,'').trim();
    box.innerHTML=`<div class="quiz-progress"><span>QUESTION ${String(quiz.index+1).padStart(2,'0')}</span><span>${quiz.index+1} / ${quiz.questions.length}</span></div><div class="quiz-progress-track"><span style="width:${(quiz.index+1)/quiz.questions.length*100}%"></span></div><p class="quiz-prompt">이 재료로 만든 요리의 이름은?</p><div class="quiz-ingredients">${escape(ingredients)}</div><div class="quiz-context">시즌 ${d.season} / ${escape(d.round)}${d.genre?' / '+escape(d.genre):''}</div><div class="quiz-answers" role="group" aria-label="퀴즈 답안">${q.choices.map((c,i)=>`<button class="quiz-answer ${answered&&c.id===d.id?'correct':''} ${answered&&c.id===quiz.chosen&&!correct?'wrong':''}" data-quiz-choice="${c.id}" ${answered?'disabled':''}><span>${String.fromCharCode(65+i)}</span><span>${escape(c.title)}${answered&&c.id===d.id?' ✓':''}</span></button>`).join('')}</div><div class="quiz-feedback" role="status">${answered?`<strong>${correct?'정답이에요.':'정답은 '+escape(d.title)+'입니다.'}</strong><p>${escape(d.chefs.map(n=>{const c=window.WikiCompetition.chefFor(n,d.season);return c?window.WikiCompetition.display(c):n}).join(', '))}${d.episode?' / '+escape(d.episode):''}</p>`:''}</div>${answered?`<div class="quiz-actions"><button class="game-button primary" data-quiz-next>${quiz.index===quiz.questions.length-1?'결과 보기':'다음 문제'} ↗</button><button class="quiz-review-link" data-open-dish="${d.id}">요리 기록 보기</button><a class="quiz-review-link" href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">문제 출처 ↗</a></div>`:''}`;
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-quiz-start]')){quizStart();return;}
    let answer=e.target.closest('[data-quiz-choice]');if(answer&&quiz.chosen===null){let d=quiz.questions[quiz.index].dish;quiz.chosen=answer.dataset.quizChoice;quiz.answers.push({id:d.id,title:d.title,correct:quiz.chosen===d.id});renderQuiz();return;}
    if(e.target.closest('[data-quiz-next]')){quiz.index++;quiz.chosen=null;quiz.done=quiz.index>=quiz.questions.length;renderQuiz();}
  });

  let favorites=read('heukbaek-favorite-votes',{dish:null,chef:null});
  if(!favorites||typeof favorites!=='object')favorites={dish:null,chef:null};
  let voting={type:'dish',query:'',candidate:null,limit:12};
  const candidateItems=()=>voting.type==='dish'?uniqueDishes:DATA.chefs;
  function candidateList(){let q=voting.query.trim().toLowerCase();return candidateItems().filter(c=>!q||[c.title||c.name,c.nickname,...(c.chefs||[])].join(' ').toLowerCase().includes(q));}
  function selectedFavorite(type){return(type==='dish'?uniqueDishes:DATA.chefs).find(c=>c.id===favorites[type]);}
  function myVotes(){return `<div class="my-votes"><h3>내가 남긴 한 표</h3>${['dish','chef'].map(type=>{let c=selectedFavorite(type);return `<div class="my-vote-row"><div><small>${type==='dish'?'최애 요리':'최애 셰프'}</small>${c?`<button ${type==='dish'?'data-open-dish':'data-open-chef'}="${c.id}">${escape(c.title||c.nickname||c.name)} ↗</button>`:'아직 고르지 않았어요.'}</div>${c?`<div class="vote-row-action"><span aria-label="내 선택 한 표">1표</span><button data-clear-vote="${type}">선택 취소</button></div>`:''}</div>`;}).join('')}</div>`;}
  function renderCandidates(){
    const items=candidateList(),chosen=voting.candidate||favorites[voting.type];
    $('#voteCandidates').innerHTML=items.length?items.slice(0,voting.limit).map(c=>`<label class="vote-candidate"><input type="radio" name="favoriteCandidate" value="${c.id}" ${chosen===c.id?'checked':''}><span><strong>${escape(c.title||c.nickname||c.name)}</strong><small><i class="candidate-dot ${c.team}" aria-hidden="true"></i>시즌 ${c.season} / ${c.team==='black'?'흑수저':'백수저'}${voting.type==='dish'&&c.chefs.length?' / '+escape(c.chefs.map(n=>{const chef=window.WikiCompetition.chefFor(n,c.season);return chef?window.WikiCompetition.display(chef):n}).join(', ')):''}</small></span></label>`).join(''):'<p class="vote-notice">다른 이름으로 다시 찾아보세요.</p>';
    $('#voteMore').hidden=items.length<=voting.limit;
    $('#voteMore').textContent=`후보 더 보기 (${Math.min(voting.limit,items.length)} / ${items.length})`;
    $('#submitVote').textContent=voting.type==='dish'?'이 요리에 한 표':'이 셰프에게 한 표';
    $('#submitVote').disabled=!chosen;
  }
  function renderVote(){
    $('#voteContent').innerHTML=`<div class="vote-tabs" role="group" aria-label="투표 대상"><button data-vote-type="dish" class="${voting.type==='dish'?'active':''}" aria-pressed="${voting.type==='dish'}">최애 요리</button><button data-vote-type="chef" class="${voting.type==='chef'?'active':''}" aria-pressed="${voting.type==='chef'}">최애 셰프</button></div><label class="sr-only" for="voteSearch">투표 후보 검색</label><input class="vote-search" id="voteSearch" type="search" placeholder="이름으로 후보 찾기" autocomplete="off" value="${escape(voting.query)}"><div class="vote-candidates" id="voteCandidates"></div><button class="vote-more" id="voteMore">후보 더 보기</button><div class="vote-footer"><button class="game-button primary" id="submitVote">한 표 남기기</button><span id="voteFeedback" role="status" class="vote-notice"></span></div><p class="vote-notice">현재 투표는 이 브라우저에 내 선택을 저장하는 체험입니다. 선택은 언제든 바꿀 수 있어요.</p><div id="myVotes">${myVotes()}</div>`;
    renderCandidates();
    $('#voteSearch').addEventListener('input',e=>{voting.query=e.target.value;voting.limit=12;renderCandidates();});
    $('#voteCandidates').addEventListener('change',e=>{if(e.target.matches('input[type=radio]')){voting.candidate=e.target.value;$('#submitVote').disabled=false;}});
    $('#voteMore').addEventListener('click',()=>{voting.limit+=12;renderCandidates();});
    $('#submitVote').addEventListener('click',()=>{let id=voting.candidate||favorites[voting.type];if(!candidateItems().some(c=>c.id===id))return;favorites[voting.type]=id;write('heukbaek-favorite-votes',favorites);$('#myVotes').innerHTML=myVotes();$('#voteFeedback').textContent='내 한 표를 저장했어요.';});
  }
  document.addEventListener('click',e=>{let clear=e.target.closest('[data-clear-vote]');if(clear){favorites[clear.dataset.clearVote]=null;voting.candidate=null;write('heukbaek-favorite-votes',favorites);renderVote();return;}let b=e.target.closest('[data-vote-type]');if(b){voting={type:b.dataset.voteType,query:'',candidate:null,limit:12};renderVote();}});

  function renderBehind(){
    const about=DATA.about||{};
    const sourceUrl=DATA.notionUrl;
    const cite=(url=sourceUrl)=>`<a class="inline-source" href="${escape(url)}" target="_blank" rel="noopener noreferrer">노션 원문 ↗</a>`;
    const paras=arr=>(arr||[]).map(p=>`<p>${escape(typeof p==='string'?p:p.text)} ${cite(typeof p==='string'?sourceUrl:p.url||sourceUrl)}</p>`).join('');
    $('#behindContent').innerHTML=`<section><span class="section-index">01</span><h2>왜 흑백요리사였을까?</h2>${paras(about.selection)}<blockquote class="behind-quote">“저 요리는 몇 라운드에서 나왔더라?”<br>“누가 만들었지?”<br>“저 음식은 어디에서 먹어볼 수 있을까?”</blockquote>${paras(about.questions)}</section><section><span class="section-index">02</span><h2>만드는 사람들의 고민</h2>${paras(about.development)}</section><p class="behind-footnote">팀 노션의 선정 이유와 개발 비하인드 글을 바탕으로 구성했습니다. ${cite()}</p>`;
  }
  renderQuiz();renderVote();renderBehind();
})();
