(() => {
  'use strict';
  const {display} = window.WikiCompetition;
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);

  const portraitAliases = new Map([
    ['406ff0567df880ff8e99c79cf0b10815', 's1-white-e65ff0567df88395b79b01748dae0bdb'], // 김도윤
  ]);
  const portraitId = chef => portraitAliases.get(chef?.id) || chef?.id;
  const sources = new Map();
  function credit(url, label, ids) {
    for (const id of ids) sources.set(id, {url, label});
  }

  credit('https://www.marieclaire.com/culture/tv-shows/culinary-class-wars-season-2-cast/',
    '넷플릭스 / 마리끌레르', [
      '406ff0567df880b8944fdea8f63a7241', // 이준
      '406ff0567df880da86d9d810ffec193b', // 손종원
      '406ff0567df88078bcbaf4848ecbe1cd', // 선재스님
      '406ff0567df880c4a6c4e9656c65cefb', // 후덕죽
      '406ff0567df88060a598d8063f1733f5', // 임성근
      '406ff0567df880468426cf65b1d7f683', // 송훈
      '406ff0567df880118b12d6511aca5c5f', // 박효남
      '406ff0567df880918545df1b75bf08db', // 정호영
      '406ff0567df8803cbe29e7be43ff5edf', // 샘 킴
      '406ff0567df880fb9056f5c39620477e', // 레이먼 킴
      '406ff0567df88081af52e17bb546a831', // 김희은
      '406ff0567df880a8ab36ca7013b94b4d', // 최유강
      '406ff0567df88076b436e2c220d44234', // 이금희
      '406ff0567df88030a549daa2effc7b10', // 제니 월든
      '406ff0567df880eb8ef9feeb131083ae', // 심성철
      '406ff0567df8803b8ae5f00e3e8b26ce', // 김성운
      '406ff0567df8807e991ad7e98e5e078a', // 김건
      '406ff0567df880de969decb0fb6750f7', // 천상현
    ]);
  credit('https://nahonjabonda.blogspot.com/2025/12/culinary-class-wars-season-2-white-spoon-chefs-information.html',
    '넷플릭스 코리아 / Nahonjabonda 백수저', [
      '406ff0567df880efab5ed94b148dd2ff', // 최강록
    ]);
  credit('https://alive.businessweekly.com.tw/single/Index/ARTL006003346',
    '넷플릭스 코리아 인스타그램 / 商業周刊 alive', [
      '3f9ff0567df8806084c9e626a167bdc7', // 요리하는 돌아이
      '3f9ff0567df880438bfcc5922c194e5f', // 나폴리 맛피아
      's1-black-3', // 이모카세 1호
      's1-black-4', // 트리플 스타
      's1-black-5', // 급식 대가
      's1-black-6', // 만찢남
      's1-black-7', // 반찬 셰프
      's1-black-8', // 철가방 요리사
      's1-black-9', // 불꽃 남자
      's1-black-10', // 중식 여신
      's1-black-11', // 히든 천재
      's1-black-12', // 간귀
      's1-black-13', // 고기 깡패
      's1-black-14', // 셀럽의 셰프
      's1-black-15', // 승우아빠
      's1-black-16', // 야키토리왕
      's1-black-17', // 영탉
      's1-black-18', // 원투쓰리
      's1-black-19', // 장사천재 조사장
      's1-black-20', // 키친 갱스터
    ]);
  credit('https://15korea.com/info/culinary-class-wars-whitespoon/',
    '넷플릭스 / 15KOREA 백수저', [
      '3f9ff0567df8805da3ebe1aa88fbde0b', // 여경래
      's1-white-e4aff0567df883e2a56801c4b190322b', // 이영숙
      's1-white-ff5ff0567df88252933a0109d5b3b77e', // 조은주
      's1-white-445ff0567df88251b1f6010d19eeb88d', // 장호준
      's1-white-218ff0567df883778db60185b09b5519', // 안유성
      's1-white-435ff0567df8839f9d430138e083761b', // 최지형
      's1-white-9aeff0567df8832b85f28161a01bf9e1', // 최강록
      's1-white-e63ff0567df882e789ee81183ba4f963', // 조셉 리저우드
      's1-white-e65ff0567df88395b79b01748dae0bdb', // 김도윤
      's1-white-f97ff0567df88397925d81b960fb6ac1', // 파브리치오 페라리
      's1-white-52fff0567df8828fa34f81fe3e62eb99', // 황진선
      's1-white-accff0567df8825690ad01cb9f4fc0c0', // 오세득
      's1-white-4bdff0567df8829da1488171ec23b2b7', // 선경 롱게스트
      's1-white-879ff0567df883a4bf6781378c2d98ac', // 김승민
      's1-white-5bfff0567df8822facaa0114ad4acbcc', // 남정석
      's1-white-ccbff0567df882aa823201cc1cbdf0fb', // 박준우
      's1-white-fbfff0567df882f4a8fb01cf7997649b', // 방기수
    ]);
  credit('https://nahonjabonda.blogspot.com/2025/12/culinary-class-wars-season-2-black-spoon-chefs-information.html',
    '넷플릭스 코리아 / Nahonjabonda 흑수저', [
      's2-black-1', // 술 빚는 윤주모
      's2-black-2', // 서울 엄마
      's2-black-3', // 뉴욕에 간 돼지곰탕
      's2-black-4', // 4평 외톨이
      's2-black-5', // 쓰리스타 킬러
      's2-black-6', // 아기 맹수
      's2-black-7', // 요리괴물
      's2-black-8', // 프렌치 파파
      's2-black-9', // 중식 마녀
      's2-black-10', // 삐딱한 천재
      's2-black-11', // 바베큐연구소장
      's2-black-12', // 키친 보스
      's2-black-13', // 반찬술사
      's2-black-14', // 칼마카세
      's2-black-15', // 무쇠팔
      's2-black-16', // 유행왕
      's2-black-17', // 안녕 봉주르
      's2-black-18', // 천생연분
      's2-black-19', // 부채도사
    ]);
  credit('https://www.netflix.com/tudum/articles/culinary-class-wars-season-1-release-date-news',
    '넷플릭스 / 넷플릭스 투둠', [
      's1-white-e3fff0567df88212b67a81b1f04f52a3', // 에드워드 리
      's1-white-06eff0567df882d3b1ac813c2f5c3afa', // 정지선
      's1-white-bd0ff0567df882f2ac4f811ad267f58e', // 최현석
    ]);

  function photoUrl(chef) {
    const id = portraitId(chef);
    return sources.has(id) ? 'assets/chef-portraits/' + encodeURIComponent(id) + '.webp' : '';
  }

  function image(chef, alt, lazy = false) {
    return `<span class="chef-portrait">
      <img src="${photoUrl(chef)}" width="432" height="372" alt="${escape(alt)}" decoding="async"${lazy ? ' loading="lazy"' : ''}>
    </span>`;
  }

  function card(chef) {
    return sources.has(portraitId(chef)) ? image(chef, '', true) : '';
  }

  function profile(chef) {
    const source = sources.get(portraitId(chef));
    if (!source) return '';
    return `<figure class="profile-portrait" data-photo-source="${escape(source.url)}">
      ${image(chef, display(chef) + ' 셰프')}
      <figcaption class="sr-only">사진 출처 ${escape(source.label)}</figcaption>
    </figure>`;
  }

  function quiz(chef) {
    if (!sources.has(portraitId(chef))) return '';
    return `<a class="quiz-chef-portrait" href="#chef/${encodeURIComponent(chef.id)}">
      ${image(chef, '')}<span>${escape(display(chef))} 셰프 보기 ↗</span>
    </a>`;
  }

  window.WikiChefPortraits = {card, profile, quiz, photoUrl};
})();
