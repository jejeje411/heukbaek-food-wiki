(() => {
  'use strict';
  const byId = new Map(window.WIKI_DATA.dishes.map(dish => [dish.id, dish]));
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const round = (season, key, label) => [`#rounds/${season}/${key}`, label];
  const dish = (id, label) => [`#dish/${id}/${byId.get(id).team}`, label || byId.get(id).title];
  const cite = (href, label) => `<a href="${escape(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(label)}</a>`;
  const producers = ['https://www.cineplay.co.kr/ko-kr/articles/25124', '제작진 인터뷰'];
  const finalist = ['https://www.yna.co.kr/view/AKR20260116094300005', '최강록 인터뷰'];
  // Each trade-off is an editorial reading of the linked broadcast records, not an audience survey.
  const chapters = [
    { key:'qualifier', tab:'예선', stage:'1라운드', title:'백수저 두 명도 예선에 섰다',
      before:'흑수저 80명만 예선을 치렀다. 백수저 20명은 2라운드부터 합류했다.',
      after:'지난 시즌에 나왔던 최강록과 김도윤이 ‘히든 백수저’로 돌아왔다. 둘 다 예선을 치렀고, 심사위원 두 명이 모두 합격을 줘야 했다.',
      why:'제작진은 백수저가 예선을 건너뛰는 첫 시즌의 규칙을 뒤집고 싶었다고 했다. 재출연이 곧 본선행은 아니도록 조건을 뒀다.',
      refs:[producers], evidence:[['최강록','합격','민물장어 조림으로 예선을 통과했고, 그 시즌 우승까지 갔다.',round(2,'1','예선 기록'),'406ff0567df88071b980d8a27f417bda'],['김도윤','탈락','두 심사위원의 합격을 모두 받지 못했다.',round(2,'1','예선 기록')]],
      gained:['백수저도 첫 접시부터','시즌 1에서 이미 얼굴을 알린 요리사도 새 시즌에선 예선부터 다시 설 수 있었다.'],
      cost:['심사위원은 이미 이름을 알았다','시청자에게는 깜짝 등장이었지만, 심사위원에게까지 익명인 건 아니었다.'], more:['#about/proposals','익명 심사 제안'] },
    { key:'blind', tab:'흑백 1:1', stage:'2라운드', title:'같은 재료, 다른 두 접시',
      before:'흑수저와 백수저가 같은 주재료로 요리했다. 심사위원은 눈을 가린 채 두 접시를 맛봤다.',
      after:'블라인드 시식은 그대로 두고 전국의 지역 특산물을 주재료로 썼다.',
      why:'익숙한 1:1 대결에 바뀐 건 재료였다. 지역 식재료 하나를 익숙한 방식으로 쓸지, 전혀 다른 요리로 풀지 비교해 볼 수 있다.',
      refs:[['https://www.youtube.com/watch?v=gveiyVXtQwQ','시즌 2 제작발표회']], evidence:[['시즌 1','추가 생존','중식여신, 만찢남',round(1,'2','시즌 1 대진')],['시즌 2','추가 생존','정호영, 선재스님',round(2,'2','시즌 2 대진')]],
      gained:['이름보다 먼저 맛본다','심사위원은 누가 만든 요리인지 모른 채 고른다. 시청자는 흑과 백 중 누구의 접시가 선택될지 지켜본다.'],
      cost:['패배와 탈락은 같지 않다','두 시즌 모두 졌어도 살아남은 요리사가 있다. 구제권을 쓴 이유를 알면 대진 결과도 읽기 쉬워진다.'] },
    { key:'team', tab:'팀전', stage:'3라운드', title:'팀전 한 번에 흑수저 아홉 명이 부활전으로 갔다',
      before:'고기 팀과 생선 팀이 따로 승부했다. 흑수저는 고기 대결을, 백수저는 생선 대결을 이겨 양쪽에서 생존자가 나왔다.',
      after:'흑수저 전체와 백수저 전체의 점수를 합산했다. 이긴 쪽은 전원 생존, 진 쪽은 전원 패자부활전으로 갔다.',
      why:'제작진은 시즌 1보다 팀 전체의 운명이 걸려 있다는 느낌을 주고 싶었다고 설명했다.',
      refs:[['https://star.ytn.co.kr/_sn/0117_202601171005553614','제작진 인터뷰']], ratio:[['팀전 시작',9,12,round(2,'3','팀전')],['부활전 직후',2,12,round(2,'revival','패자부활 기록')]],
      gained:['한 판이 팀원 모두의 일이 됐다','내가 맡은 음식이 진영 전체의 생존에 영향을 준다. 개인전에서 보이지 않던 역할 분담을 보는 재미가 있다.'],
      cost:['다음 라운드에는 흑수저 둘뿐이었다','부활한 사람은 술 빚는 윤주모와 요리괴물. 이후 흑과 백이 맞붙거나 짝을 이룰 경우의 수부터 줄었다.'], more:['#about/proposals','팀전과 부활전 제안'] },
    { key:'revival', tab:'패자부활', stage:'패자부활전', title:'편의점에서 고르던 재료가 상자 안으로',
      before:'편의점에서 구할 수 있는 재료를 골라 요리를 만들었다.',
      after:'지정된 주재료와 제한된 부재료를 쓰는 ‘라스트 박스’로 바뀌었다.',
      why:'재료를 제한한다는 점은 같다. 시즌 1에서는 상품을 어떻게 다른 음식으로 바꾸는지, 시즌 2에서는 받은 재료를 어떻게 조합하는지가 관전 포인트였다.',
      refs:[['https://enews.imbc.com/M/Detail/489500','라스트 박스 규칙']], evidence:[['시즌 1','밤 티라미수','나폴리 맛피아가 편의점 재료로 만들어 부활했다.',dish('cf2ff0567df883aa8f0a81907295b2bb','요리 기록'),'cf2ff0567df883aa8f0a81907295b2bb'],['시즌 2','황태해장국','술 빚는 윤주모가 라스트 박스에서 살아남았다.',dish('408ff0567df8805dbf60f98267f0e71d','요리 기록'),'408ff0567df8805dbf60f98267f0e71d']],
      gained:['패배한 뒤에 다른 요리를 볼 수 있다','팀전에서 맡은 역할만으로는 알 수 없던 요리사의 개인기를 다시 볼 기회다.'],
      cost:['재료를 바꿔도 부활 자리는 늘지 않는다','시즌 2처럼 한쪽이 통째로 탈락하면, 누가 부활하는지뿐 아니라 몇 명이 부활하는지도 중요해진다.'] },
    { key:'alliance', tab:'레스토랑과 연합', stage:'4라운드', title:'누가 더 많이 팔았나에서, 둘이 뭘 만들었나로',
      before:'팀원 한 명을 방출하는 절차가 있었다. 이후 팀마다 식당을 열고 메뉴와 가격을 정해 매출을 겨뤘다.',
      after:'두 요리사가 한 조가 되어 요리를 만든다. 연합전에서 바로 진출하지 못한 일부 참가자는 다시 1:1로 겨룬다.',
      why:'제작진은 방출 규칙과 레스토랑 미션에 대한 반응을 보고, 이번에는 요리하는 모습에 더 집중하자고 했다.',
      refs:[producers], evidence:[['시즌 1 매출 1위','477만 4,000원','최현석 팀의 영업 매출',round(1,'4a','레스토랑 미션')],['시즌 2 연합전 1위','박포갈비와 무생채 쌈','임성근과 술 빚는 윤주모가 함께 톱 7로 갔다.',dish('408ff0567df8807f9b00ecdcf8f43310','요리 기록'),'408ff0567df8807f9b00ecdcf8f43310']],
      gained:['두 사람의 방식이 한 접시에서 만난다','어떤 가격에 팔지보다 서로 다른 조리법과 아이디어가 한 요리에서 잘 맞는지 보게 된다.'],
      cost:['손님과 매출이 알려주던 건 빠졌다','손님이 어떤 메뉴를 고르고, 요리사가 그 선택을 어떻게 읽는지까지는 연합전에서 보기 어렵다.'] },
    { key:'heaven', tab:'요리 천국', stage:'준결승 1차', title:'다섯 번 요리해도 한 접시에 질 수 있다',
      before:'‘인생을 요리하라’에서는 자기 삶을 담은 요리 한 접시를 냈다. 합산 점수 1위가 결승으로 갔다.',
      after:'‘무한 요리 천국’에서는 180분 안에 여러 번 심사받아도 된다. 다만 합계나 평균이 아니라, 가장 높게 받은 한 번의 점수가 승부를 가른다.',
      why:'같은 시간을 받아도 한 접시에 모두 쓸지, 여러 번 부딪혀 볼지 선택이 갈렸다.',
      refs:[finalist], evidence:[['최강록 / 1접시','185점','찐 초밥 한 접시로 결승 직행',dish('406ff0567df880eb8a9ccf2f46f4df1e','무시즈시, 찐 초밥'),'406ff0567df880eb8a9ccf2f46f4df1e'],['임성근 / 5접시','최고 173점','다섯 차례 도전했고, 나머지 결승 자리를 놓고 다시 겨뤘다.',round(2,'5a/score','무한 요리 천국 전체 점수')]],
      gained:['시간을 쓰는 법부터 승부였다','한 번에 완성도를 끌어올리거나 요리를 바꿔 다시 점수를 받을 수 있었다.'],
      cost:['최고점은 꾸준함을 말해주지 않는다','여러 접시가 두루 좋았는지는 순위에 반영되지 않았다. 삶을 이야기할 별도 미션도 이 자리에서는 사라졌다.'] },
    { key:'hell', tab:'요리 지옥', stage:'준결승 2차', title:'두부를 당근으로 바꿨다. 규칙은 두었다',
      before:'두부를 주재료로, 매번 다른 음식을 만들었다. 마지막까지 살아남으면 결승으로 갔다.',
      after:'주재료만 당근으로 바꿨다. 준결승 1차에서 직행한 요리사는 두 시즌 모두 이 경연을 치르지 않았다.',
      why:'한 재료로 다음 요리를 계속 떠올려야 한다는 규칙은 그대로다. 바뀐 건 어디까지 변주할 수 있느냐를 시험하는 재료다.',
      refs:[['https://www.youtube.com/watch?v=6_CwXowOKSE','당근 지옥 공식 영상']], evidence:[['시즌 1 / 두부','에드워드 리','두부 미션에서 살아남아 결승행',round(1,'5b','두부 지옥 기록')],['시즌 2 / 당근','요리괴물','당근 미션에서 살아남아 결승행',dish('408ff0567df88077ba0fd6561808f91c','당근 케이크'),'408ff0567df88077ba0fd6561808f91c']],
      gained:['한 재료로 몇 가지까지 할 수 있나','재료를 바꿀 수 없으니 조리법과 식감을 달리하는 솜씨가 눈에 띈다.'],
      cost:['결승까지 해낸 일이 서로 다르다','준우승자 둘은 이 경연을 통과했지만, 우승자 둘은 1차에서 직행했다. 우승이 모든 라운드에서 가장 잘했다는 뜻은 아니다.'] },
    { key:'final', tab:'결승', stage:'결승', title:'내 이름을 건 요리에서 나를 위한 요리로',
      before:'자기 이름을 대표할 만한 요리를 만들었다. 두 심사위원의 선택이 일치해야 우승했다.',
      after:'손님이 아닌 자신을 위한 요리를 만들었다. 두 심사위원이 같은 요리를 골라야 한다는 규칙은 같았다.',
      why:'제작진은 결승에 누가 올라오든 그 사람만의 이야기를 꺼낼 수 있는 주제를 찾았다고 했다.',
      refs:[producers], evidence:[['시즌 1 우승','피스타치오 양갈비','나폴리 맛피아가 이름을 걸고 내놓은 접시',dish('409ff0567df88061a412eecbd46e4330','결승 요리'),'409ff0567df88061a412eecbd46e4330'],['시즌 2 우승','깨두부를 넣은 국물 요리','최강록은 잘 알려진 장기인 조림 대신 자신을 위한 국물 요리를 냈다.',dish('406ff0567df880e695d1c5105e538f04','결승 요리'),'406ff0567df880e695d1c5105e538f04']],
      gained:['무엇을 잘하나에 왜 이 요리인가가 더해졌다','요리괴물의 순댓국도 아버지와의 기억에서 출발했다. 두 사람이 다른 음식을 고른 이유까지 남는다.'],
      cost:['이야기의 여운과 판정 근거는 별개다','셰프의 이야기는 이해해도, 심사위원이 어느 맛과 조리법을 더 좋게 봤는지는 방송만으로 알기 어려울 수 있다.'], more:['#about/proposals','심사평 공개 제안'] }
  ];
  const card = ([label, value, note, ref, photoId]) => {
    const photo = byId.get(photoId)?.photo;
    return `<div class="format-evidence-card">${photo ? `<img src="${escape(photo)}" alt="" loading="lazy" width="320" height="180">` : ''}<div><small>${escape(label)}</small><strong>${escape(value)}</strong><p>${escape(note)}</p>${cite(...ref)}</div></div>`;
  };
  const ratios = rows => `<div class="format-ratios">${rows.map(([label, black, white, ref]) => `<div><div class="format-ratio-label"><strong>${escape(label)}</strong>${cite(...ref)}</div><div class="format-ratio-band" role="img" aria-label="${escape(label)}: 흑수저 ${black}명, 백수저 ${white}명"><span class="ratio-black" style="flex:${black}">흑 ${black}</span><span class="ratio-white" style="flex:${white}">백 ${white}</span></div></div>`).join('')}</div>`;
  const take = ([headline, body], label, kind) => `<div class="format-take" data-take="${kind}"><small>${label}</small><h5>${escape(headline)}</h5><p>${escape(body)}</p></div>`;
  function panel(chapter) {
    return `<article class="format-chapter" id="format-${chapter.key}" data-format-chapter="${chapter.key}" aria-labelledby="format-title-${chapter.key}">
      <header><span class="format-stage">${escape(chapter.stage)}</span><h4 id="format-title-${chapter.key}">${escape(chapter.title)}</h4></header>
      <div class="format-chapter-body"><div class="format-chapter-reading"><dl><div><dt>시즌 1</dt><dd>${escape(chapter.before)}</dd></div><div><dt>시즌 2</dt><dd>${escape(chapter.after)}</dd></div></dl><p>${escape(chapter.why)} ${chapter.refs.map(ref => cite(...ref)).join(' ')}</p></div>
      <div class="format-evidence"><h5>방송에서 확인한 장면</h5>${chapter.ratio ? ratios(chapter.ratio) : `<div class="format-evidence-pair">${chapter.evidence.map(card).join('')}</div>`}</div></div>
      <div class="format-tradeoff" aria-label="규칙 변화가 남긴 두 가지">${take(chapter.gained,'덕분에','gain')}${take(chapter.cost,'대신','cost')}</div>
      ${chapter.more ? `<p class="format-chapter-more">${cite(...chapter.more)}</p>` : ''}</article>`;
  }
  function render() {
    const root = document.querySelector('#formatChapterContent');
    if (!root) return;
    root.innerHTML = `<nav class="format-chapter-nav" aria-label="라운드 해설 선택">${chapters.map(chapter => `<a href="#about/change-${chapter.key}" data-format-choice="${chapter.key}" aria-controls="format-${chapter.key}">${escape(chapter.tab)}</a>`).join('')}</nav>${chapters.map(panel).join('')}`;
    show('qualifier');
  }
  function show(key) {
    if (!chapters.some(chapter => chapter.key === key)) key = chapters[0].key;
    for (const section of document.querySelectorAll('[data-format-chapter]')) section.hidden = section.dataset.formatChapter !== key;
    for (const choice of document.querySelectorAll('[data-format-choice]')) {
      if (choice.dataset.formatChoice === key) choice.setAttribute('aria-current','page');
      else choice.removeAttribute('aria-current');
    }
  }
  window.WikiFormatStories = { chapters, show, panel };
  if (typeof document !== 'undefined') render();
})();
