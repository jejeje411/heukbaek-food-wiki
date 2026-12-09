(() => {
  'use strict';
  const DATA=window.WIKI_DATA;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  $('#totalChefs').innerHTML='<strong>'+DATA.chefs.length+'</strong><small>셰프 소개</small>';

  function renderBehind(){
    const about=DATA.about||{};
    const sourceUrl=DATA.notionUrl;
    const cite=(url=sourceUrl)=>`<a class="inline-source" href="${escape(url)}" target="_blank" rel="noopener noreferrer">노션 원문 ↗</a>`;
    const paras=arr=>(arr||[]).map(p=>`<p>${escape(typeof p==='string'?p:p.text)} ${cite(typeof p==='string'?sourceUrl:p.url||sourceUrl)}</p>`).join('');
    $('#behindContent').innerHTML=`<section><span class="section-index">01</span><h2>왜 흑백요리사였을까?</h2>${paras(about.selection)}<blockquote class="behind-quote">“저 요리는 몇 라운드에서 나왔더라?”<br>“누가 만들었지?”<br>“저 음식은 어디에서 먹어볼 수 있을까?”</blockquote>${paras(about.questions)}</section><section><span class="section-index">02</span><h2>만드는 사람들의 고민</h2>${paras(about.development)}</section><p class="behind-footnote">팀 노션의 선정 이유와 개발 비하인드 글을 바탕으로 구성했습니다. ${cite()}</p>`;
  }
  renderBehind();
})();

(() => {
  'use strict';
  // Taste tags are editorial preferences, not objective taste scores or new broadcast facts.
  const tags={
    korean:'한식',japanese:'일식',world:'세계 요리',fine:'파인다이닝',comfort:'편안한 집밥',
    bold:'강렬한 맛',fusion:'창의적인 퓨전',classic:'전통의 맛',sea:'해산물',meat:'육류',
    sweet:'달콤함',crisp:'바삭한 식감',slow:'정성과 깊이',fresh:'신선하고 섬세한 맛',
    pub:'안주와 분위기',casual:'일상적인 미식',premium:'특별한 식재료'
  };
  const questions=[
    {situation:'연인과의 데이트',title:'연인과의 특별한 데이트, 오늘 저녁은 어디에서 먹을까?',choices:[
      ['분위기 좋은 고급 한식 퓨전 파인다이닝',{korean:3,fine:3,fusion:2}],
      ['실패할 리 없는, 평소 좋아하는 일식집',{japanese:4,comfort:2,fresh:1}],
      ['술 한잔과 맛있는 안주가 있는 감성 술집',{pub:4,bold:2,casual:2}],
      ['둘 다 먹어본 적 없는 이국적인 요리 전문점',{world:4,fusion:2,bold:2}]]},
    {situation:'혼자 보내는 금요일 저녁',title:'아무런 약속도 없는 금요일 저녁. 나를 위한 한 끼를 고른다면?',choices:[
      ['따뜻한 밥과 정갈한 반찬이 있는 한식',{korean:3,comfort:4,classic:2}],
      ['육즙 가득한 스테이크와 와인 한 잔',{meat:4,fine:2,pub:1}],
      ['좋아하는 영화와 함께 즐기는 피자나 파스타',{world:3,casual:4,comfort:1}],
      ['신선한 회와 초밥으로 즐기는 나만의 만찬',{japanese:3,sea:4,fresh:2}]]},
    {situation:'해외여행에서의 첫 식사',title:'낯선 나라에 도착한 당신. 여행의 첫 끼는?',choices:[
      ['현지인들로 가득한 전통 음식점',{world:3,classic:4,slow:1}],
      ['그 나라의 식문화를 재해석한 유명 셰프의 레스토랑',{world:2,fusion:3,fine:3}],
      ['길거리에서 우연히 발견한 로컬 맛집',{world:3,casual:4,bold:2}],
      ['아름다운 풍경과 함께 여유롭게 즐기는 브런치 카페',{casual:3,fresh:3,sweet:1}]]},
    {situation:'특별한 기념일',title:'오랫동안 기다려 온 기념일, 어떤 식사를 하고 싶은가?',choices:[
      ['한 접시 한 접시가 예술 작품 같은 코스 요리',{fine:4,fusion:2,fresh:1}],
      ['온 가족이 둘러앉아 즐기는 푸짐한 한정식',{korean:4,classic:2,comfort:3}],
      ['평소에는 쉽게 먹기 힘든 최고급 식재료 요리',{premium:4,fine:3,sea:1}],
      ['어린 시절의 추억이 담긴 단골 식당의 음식',{comfort:4,classic:3,slow:1}]]},
    {situation:'스트레스 받은 하루',title:'유난히 힘들었던 하루, 어떤 음식으로 기분을 풀고 싶은가?',choices:[
      ['땀이 날 정도로 맵고 자극적인 음식',{bold:5,pub:2,casual:1}],
      ['바삭하고 고소한 튀김 요리',{crisp:5,casual:2,pub:1}],
      ['깊고 진한 국물의 따뜻한 음식',{comfort:4,slow:3,classic:1}],
      ['달콤하고 부드러운 디저트',{sweet:5,comfort:2,fresh:1}]]},
    {situation:'셰프의 신메뉴 시식 기회',title:'유명 셰프가 당신에게 신메뉴 시식 기회를 준다면 어떤 요리를 선택할까?',weight:1.25,choices:[
      ['익숙한 전통 요리를 현대적으로 재해석한 요리',{classic:2,fusion:4,korean:1}],
      ['상상하지 못했던 재료 조합의 실험적인 요리',{fusion:5,world:2,bold:1}],
      ['최고의 재료를 최소한의 조리로 완성한 요리',{premium:4,fresh:4,sea:1}],
      ['오랜 시간과 정성을 들여 깊은 맛을 구현한 요리',{slow:5,classic:2,comfort:1}]]},
    {situation:'인생 마지막 한 끼',title:'단 한 접시의 요리만 다시 맛볼 수 있다면, 어떤 음식이 좋을까?',weight:1.4,choices:[
      ['시간이 흘러도 변하지 않는 고향의 맛',{comfort:4,korean:3,classic:3}],
      ['평생 잊을 수 없을 만큼 특별한 고급 요리',{fine:4,premium:3,fusion:1}],
      ['본능적으로 먹고 싶어지는 진하고 풍부한 고기 요리',{meat:5,slow:2,bold:1}],
      ['마지막까지 기분 좋은 여운을 남기는 달콤한 요리',{sweet:6,comfort:1}]]}
  ];
  const types={
    hansik:['고급 한식 마니아','익숙한 맛에서 새로운 깊이를 발견하는 당신.','한식의 정서를 지키면서도 새롭게 표현한 한 접시에 마음이 가는 편이에요.'],
    home:['소울푸드 애호가','마음까지 따뜻해지는 한 끼를 찾는 당신.','화려함보다 익숙하고 정성 어린 맛을 소중하게 여기는 편이에요.'],
    omakase:['일식의 단골 미식가','정갈한 한 접시의 작은 차이까지 즐기는 당신.','섬세한 구성과 재료의 개성을 느낄 수 있는 일식에 마음이 가는 편이에요.'],
    fine:['파인다이닝 탐험가','특별한 하루를 한 접시로 기억하는 당신.','정교한 구성과 특별한 식재료, 새로운 미식 경험을 즐기는 편이에요.'],
    world:['글로벌 푸디','한 접시를 통해 낯선 세계를 여행하는 당신.','다양한 식문화와 새로운 장르를 만나는 일을 즐기는 편이에요.'],
    adventure:['미식 모험가','먹어보지 못한 조합이 더 궁금한 당신.','익숙한 규칙을 벗어나 새로운 가능성을 보여주는 요리에 끌리는 편이에요.'],
    meat:['육식 미식가','풍부한 한 입에서 만족을 찾는 당신.','고기 요리의 든든한 존재감과 깊은 맛을 즐기는 편이에요.'],
    sea:['바다의 미식가','바다의 재료가 전하는 섬세함을 즐기는 당신.','해산물을 중심으로 재료의 개성을 살린 요리를 선호하는 편이에요.'],
    sweet:['디저트 컬렉터','달콤한 한 입의 여운을 기억하는 당신.','식사의 마지막에도 새로운 달콤함과 재미를 기대하는 편이에요.'],
    bold:['풍미 탐험가','선명한 맛과 짜릿한 식감을 즐기는 당신.','개성 강한 맛이나 바삭한 식감처럼 기억에 남는 자극을 즐기는 편이에요.'],
    pub:['분위기 미식가','좋은 분위기와 한 접시를 함께 즐기는 당신.','격식보다는 편안하게 즐길 수 있는 음식과 식사의 순간을 중요하게 여기는 편이에요.']
  };
  // A curated pool of existing photo-backed wiki records, with multiple tags per dish.
  // Tags are derived from recorded dish names, genres and confirmed ingredients only.
  const pool=[
    ['ca9ff0567df883ccb9c101041ecf0742','hansik','korean fine premium fusion sea fresh'],
    ['408ff0567df880b390b0ca7aeaee2cc0','hansik','korean fine premium fusion comfort'],
    ['409ff0567df880bd99e9d351e3454f21','hansik','korean classic fine meat slow fusion'],
    ['406ff0567df880af9777f336253169dc','hansik','korean fusion sea fresh fine'],
    ['409ff0567df88028811ef243a06fad9b','hansik','korean classic sea comfort fresh'],
    ['406ff0567df880b9a7ecc1924edd771a','hansik','korean classic fusion slow fine'],
    ['408ff0567df8802ca17ed952bc73b3fd','home','korean comfort slow classic meat'],
    ['409ff0567df8804b9148eaee4d76d8c1','home','korean comfort classic slow casual'],
    ['409ff0567df8802b9ea0f8d4fde3cf5a','home','korean comfort classic casual'],
    ['406ff0567df8806699abefe032bdf30c','home','korean comfort classic slow'],
    ['406ff0567df8807cb1e5ee4b1e13e8dd','home','korean comfort sea bold classic'],
    ['406ff0567df8807983bafcf4e1b7481e','home','korean comfort casual classic'],
    ['406ff0567df880eb8a9ccf2f46f4df1e','omakase','japanese fresh fine classic'],
    ['408ff0567df880a6bba9fc3da4d23d0b','omakase','japanese fine premium fresh'],
    ['406ff0567df8802e89e8da820f214ea6','omakase','japanese comfort classic fresh'],
    ['406ff0567df880e6a1f8e34fcf2b5916','omakase','japanese sea premium fine fresh'],
    ['408ff0567df88023930df377b28ea137','omakase','japanese sea comfort classic'],
    ['409ff0567df880aaa9acd68d07f91964','fine','fine premium sea fusion fresh'],
    ['406ff0567df8804e9877de1304570f78','fine','fine premium sea fresh world'],
    ['406ff0567df8805686dff18cd68f4a1b','fine','fine premium meat world'],
    ['409ff0567df880d2a59be2389c0f133f','fine','fine premium sea fusion japanese'],
    ['409ff0567df8802388b2d1deb0505424','world','world sea fine fresh fusion'],
    ['409ff0567df88079850bedf0d79ca246','world','world sea fresh fine'],
    ['0fbff0567df88373b5b681a9e9290ae0','world','world sea casual classic fresh'],
    ['408ff0567df8809a9e39ec2010d48373','world','world sea comfort classic slow'],
    ['408ff0567df88092badacbb54615adb7','world','world fresh casual fine'],
    ['409ff0567df880e9ac8cc8adefd6f5f5','adventure','fusion korean world comfort classic'],
    ['409ff0567df8807da246c049df8089af','adventure','fusion korean world bold sea'],
    ['409ff0567df880f6b939c6d8f25d4a2c','adventure','fusion japanese fresh fine korean'],
    ['408ff0567df880599920f995bc49b267','adventure','fusion fine fresh world'],
    ['406ff0567df880689ff8cdb2d9e0d23d','adventure','fusion sea japanese world crisp'],
    ['486ff0567df883a8aef281451f583b2a','meat','meat bold fusion korean fine'],
    ['408ff0567df88014b0b9f61a62f139b7','meat','meat slow bold world'],
    ['409ff0567df880948073c1fbdeaec43b','meat','meat classic slow world bold'],
    ['406ff0567df880048307ebbc88897252','meat','meat korean casual bold pub'],
    ['406ff0567df880f7b773f5160680ea96','meat','meat korean classic comfort slow'],
    ['406ff0567df88076ad5ec075972a9ad3','meat','meat korean classic slow'],
    ['409ff0567df8807aafadd305f61d553e','sea','sea premium world fusion fresh'],
    ['406ff0567df8806aacd3ca3ac9c198fe','sea','sea japanese fresh classic fine'],
    ['408ff0567df880bd83e6f7ea74ca88ff','sea','sea korean fresh fusion casual'],
    ['406ff0567df88021bd19cb0697983f11','sea','sea fresh world fine'],
    ['406ff0567df88011acfcd9bdb4c4c705','sea','sea premium fusion fine fresh'],
    ['cf2ff0567df883aa8f0a81907295b2bb','sweet','sweet comfort casual fusion world'],
    ['3d6ff0567df8827f9d5f01cf605dce95','sweet','sweet fine fusion fresh'],
    ['409ff0567df8802086edd58b1a447e21','sweet','sweet korean fusion fine'],
    ['408ff0567df88077ba0fd6561808f91c','sweet','sweet world casual comfort'],
    ['ab9ff0567df882b68afa81a4c45e85e4','sweet','sweet fusion korean bold'],
    ['409ff0567df88048bb2ffdf4f4d2348a','bold','bold meat fusion world pub'],
    ['409ff0567df880d383c6d5eea6d2fec4','bold','bold world classic comfort'],
    ['94dff0567df8821cb95b01db901dcb7f','bold','crisp fusion world casual bold'],
    ['408ff0567df8809c9de8fc1d1508f347','bold','crisp korean casual pub'],
    ['406ff0567df8802eb6cacd022b5738da','bold','crisp japanese comfort casual'],
    ['408ff0567df8808197bff2b5c0abac43','pub','pub korean classic casual slow'],
    ['408ff0567df880f987dfc39f8a7ca4ef','pub','pub korean meat comfort casual'],
    ['408ff0567df880cc80a6ca358655f4b3','pub','pub korean casual comfort bold'],
    ['408ff0567df8801f93c5e786b9872fe2','pub','pub korean crisp casual comfort'],
    ['409ff0567df8809589ddddaacef99d55','pub','pub world crisp meat fusion']
  ].map(([id,type,keys])=>({id,type,keys:keys.split(' ')}));

  function recommend(answers,dishes){
    if(answers.length!==questions.length||answers.some((a,i)=>!Number.isInteger(a)||!questions[i].choices[a]))return null;
    const scores=Object.fromEntries(Object.keys(tags).map(k=>[k,0]));
    answers.forEach((a,i)=>{const q=questions[i];Object.entries(q.choices[a][1]).forEach(([key,value])=>scores[key]+=value*(q.weight||1));});
    const byId=new Map(dishes.filter(d=>d.photo).map(d=>[d.id,d]));
    const ranked=pool.filter(p=>byId.has(p.id)).map(p=>{
      // Normalize by tag count so more broadly tagged dishes have no automatic advantage.
      const score=p.keys.reduce((sum,key)=>sum+scores[key],0)/Math.sqrt(p.keys.length);
      return {...p,score,dish:byId.get(p.id)};
    }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    const best=ranked[0];
    if(!best)return null;
    const keywords=best.keys.filter(k=>scores[k]>0).sort((a,b)=>scores[b]-scores[a]).slice(0,3);
    return {dish:best.dish,type:types[best.type],typeId:best.type,keywords:keywords.map(k=>tags[k]),scores};
  }

  const api={tags,questions,types,pool,recommend};
  if(typeof window==='undefined')return;
  window.WikiTaste=api;
  if(typeof document==='undefined')return;
  const root=document.querySelector('#tasteApp');
  if(!root)return;
  const dishes=window.WIKI_DATA.dishes;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const byId=new Map(dishes.map(d=>[d.id,d]));
  const chefNames=d=>d.chefs.map(name=>{
    const chef=window.WikiCompetition.chefFor(name,d.season);
    return chef?window.WikiCompetition.displayFull(chef):name;
  }).join(', ');
  let phase='start',index=0,answers=Array(questions.length).fill(null);
  const previewIds=['ca9ff0567df883ccb9c101041ecf0742','409ff0567df880948073c1fbdeaec43b','cf2ff0567df883aa8f0a81907295b2bb','406ff0567df88076ad5ec075972a9ad3'];
  function renderStart(){
    phase='start';
    root.innerHTML=`<div class="taste-intro taste-stage">
      <div class="taste-intro-copy"><p class="taste-kicker">PLAY / YOUR CULINARY TYPE</p><h1 id="gamesTitle" tabindex="-1">당신의 취향을<br>담은 한 접시.</h1><p class="taste-intro-lead">일곱 가지 상황, 일곱 번의 선택. 당신만의 미식 취향을 발견하고 흑백요리사 속 가장 잘 어울리는 한 접시를 만나보세요.</p><div class="taste-meta"><span><b>07</b>개의 질문</span><span><b>01</b>개의 추천 요리</span><span>약 2분 소요</span></div><button class="taste-primary" data-taste-start>취향 테스트 시작하기 <span aria-hidden="true">↗</span></button><p class="taste-intro-note">정답은 없습니다. 마음이 가는 선택지를 골라주세요.</p></div>
      <div class="taste-preview" aria-hidden="true">${previewIds.map((id,i)=>{const d=byId.get(id);return d?.photo?`<figure><img src="${esc(d.photo)}" alt="" decoding="async"><figcaption>${String(i+1).padStart(2,'0')} / ${esc(d.title)}</figcaption></figure>`:'';}).join('')}</div></div>`;
  }
  function renderQuestion(){
    phase='question';
    const q=questions[index],number=index+1;
    root.innerHTML=`<div class="taste-test taste-stage"><div class="taste-test-top"><p class="taste-kicker">YOUR CULINARY TYPE</p><span>QUESTION <b>${String(number).padStart(2,'0')}</b> / 07</span></div><div class="taste-progress" role="progressbar" aria-label="답변 진행률" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${answers.filter(a=>a!==null).length}">${questions.map((_,i)=>`<span class="${answers[i]!==null?'is-complete':i===index?'is-current':''}"></span>`).join('')}</div>
      <div class="taste-question-layout"><div class="taste-question-copy"><p class="taste-kicker">SITUATION ${String(number).padStart(2,'0')} / ${esc(q.situation)}</p><h1 id="gamesTitle" tabindex="-1">${esc(q.title)}</h1><p>지금의 당신이라면 어떤 선택을 할까요?</p></div><div class="taste-choices" role="group" aria-label="${esc(q.situation)} 선택지">${q.choices.map(([label],i)=>`<button class="taste-choice" type="button" data-taste-choice="${i}" aria-pressed="${answers[index]===i}"><span class="taste-choice-letter">${String.fromCharCode(65+i)}</span><span class="taste-choice-text">${esc(label)}</span><span class="taste-choice-arrow" aria-hidden="true">→</span></button>`).join('')}</div></div>
      <div class="taste-test-footer"><button class="taste-link" data-taste-back>${index===0?'← 처음 화면':'← 이전 질문'}</button><span>${number} / 7</span><button class="taste-link" data-taste-next ${answers[index]===null?'disabled':''}>${number===7?'결과 보기':'다음 질문'} →</button></div></div>`;
  }
  function renderResult(){
    const result=recommend(answers,dishes);
    if(!result){renderStart();return;}
    phase='result';
    const d=result.dish,[type,headline,description]=result.type;
    root.innerHTML=`<div class="taste-result taste-stage"><header class="taste-result-header"><div><p class="taste-kicker">YOUR CULINARY TYPE / RESULT</p><h1 id="gamesTitle" tabindex="-1">당신은<br><span>${esc(type)}</span></h1></div><div><p class="taste-result-headline">${esc(headline)}</p><p>${esc(description)}</p><div class="taste-keywords" aria-label="추천 취향 키워드">${result.keywords.map(k=>`<span>#${esc(k)}</span>`).join('')}</div></div></header>
      <section class="taste-result-recommendation" aria-labelledby="tasteDishTitle"><div class="taste-result-photo"><img src="${esc(d.photo)}" alt="${esc(d.title)}" decoding="async"></div><div class="taste-result-info"><p class="taste-kicker">ONE DISH FOR YOU / 당신을 위한 한 접시</p><p class="taste-dish-season">SEASON 0${d.season} / ${d.team==='black'?'흑수저':'백수저'}</p><h2 id="tasteDishTitle">${esc(d.title)}</h2><p class="taste-dish-chef">${esc(chefNames(d))}</p><p class="taste-result-reason">일곱 번의 선택에서 나타난 <strong>${esc(result.keywords.join(', '))}</strong> 취향과 가장 잘 어울리는 위키 요리를 추천했어요. 상세 기록에서 한 접시의 이야기를 만나보세요.</p><a class="taste-primary" href="#dish/${esc(d.id)}/${esc(d.team)}">요리 상세 기록 보기 <span aria-hidden="true">↗</span></a></div></section>
      <div class="taste-result-footer"><button class="taste-link" data-taste-back>← 마지막 답변 다시 보기</button><button class="taste-primary taste-outline" data-taste-restart>다시 테스트하기 <span aria-hidden="true">↻</span></button></div><p class="taste-result-note">이 결과는 일곱 가지 선택과 위키에 기록된 요리 특성을 비교한 재미용 추천이며, 실제 맛이나 선호도를 단정하지 않습니다.</p></div>`;
  }
  function focusStage(){
    const title=document.querySelector('#gamesTitle');
    title?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'auto'});
  }
  function start(){index=0;answers=Array(questions.length).fill(null);renderQuestion();focusStage();}
  function next(){
    if(phase!=='question'||answers[index]===null)return;
    if(index===questions.length-1)renderResult();else{index++;renderQuestion();}
    focusStage();
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button||button.disabled)return;
    if(button.hasAttribute('data-taste-start')||button.hasAttribute('data-taste-restart')){start();return;}
    if(button.hasAttribute('data-taste-back')){
      if(phase==='result'){index=questions.length-1;renderQuestion();}
      else if(index===0)renderStart();else{index--;renderQuestion();}
      focusStage();return;
    }
    if(button.hasAttribute('data-taste-next')){next();return;}
    if(phase==='question'&&button.hasAttribute('data-taste-choice')){
      const choice=Number(button.dataset.tasteChoice);
      if(!questions[index].choices[choice])return;
      answers[index]=choice;
      // Deliberate selection and a separate Next action prevent accidental skipping.
      root.querySelectorAll('[data-taste-choice]').forEach(node=>node.setAttribute('aria-pressed',String(Number(node.dataset.tasteChoice)===choice)));
      root.querySelector('[data-taste-next]').disabled=false;
      const progress=root.querySelector('.taste-progress');progress.setAttribute('aria-valuenow',String(answers.filter(a=>a!==null).length));
      progress.children[index].className='is-complete';
    }
  });
  renderStart();
})();
