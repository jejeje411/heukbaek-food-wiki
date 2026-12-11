(() => {
  'use strict';
  const {display} = window.WikiCompetition;
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);

  // The rows follow each 670 × 1321 Netflix poster, from left to right.
  const posters = {
    white: {
      source: 'https://news.nateimg.co.kr/orgImg/ed/2025/12/19/PS25121900561.jpg',
      rows: [
        ['김건', '김성운', '김희은', '레이먼 킴'],
        ['박효남', '샘 킴', '선재스님', '손종원'],
        ['송훈', '심성철', '이금희', '임성근'],
        ['정호영', '제니 월든', '천상현', '이준'],
        ['최강록', '최유강', '후덕죽'],
      ],
    },
    black: {
      source: 'https://news.nateimg.co.kr/orgImg/ed/2025/12/19/PS25121900562.jpg',
      rows: [
        ['4평 외톨이', '뉴욕에 간 돼지곰탕', '무쇠팔', '바베큐연구소장'],
        ['반찬술사', '부채도사', '삐딱한 천재', '서울 엄마'],
        ['술 빚는 윤주모', '쓰리스타 킬러', '아기 맹수', '안녕 봉주르'],
        ['요리괴물', '유행왕', '중식 마녀', '천생연분'],
        ['칼마카세', '키친 보스', '프렌치 파파'],
      ],
    },
  };
  const rowTop = [100, 287, 474, 662, 849];
  const cropWidth = 144;
  const cropHeight = 124;
  const portraits = new Map();
  for (const [team, {source, rows}] of Object.entries(posters)) {
    rows.forEach((names, row) => names.forEach((name, column) => {
      const left = (names.length === 3 ? 112 : 37) + column * 150;
      portraits.set(team + '|' + name, {
        source, url: 'assets/chef-portraits/season-2-' + team + '.jpg',
        left: -(left / cropWidth) * 100, top: -(rowTop[row] / cropHeight) * 100,
      });
    }));
  }

  function find(chef) {
    return chef?.season === 2 ? portraits.get(chef.team + '|' + display(chef)) : undefined;
  }

  function image(portrait, alt) {
    const style = `--portrait-left:${portrait.left}%;--portrait-top:${portrait.top}%;--portrait-width:${670 / cropWidth * 100}%`;
    return `<span class="chef-portrait" style="${style}">
      <img src="${portrait.url}" width="670" height="1321" alt="${escape(alt)}" decoding="async">
    </span>`;
  }

  function profile(chef) {
    const portrait = find(chef);
    if (!portrait) return '';
    return `<figure class="profile-portrait">
      ${image(portrait, display(chef) + ' 셰프')}
      <figcaption><a href="${portrait.source}" target="_blank" rel="noopener noreferrer">사진 넷플릭스 제공 ↗</a></figcaption>
    </figure>`;
  }

  function quiz(chef) {
    const portrait = find(chef);
    if (!portrait) return '';
    return `<a class="quiz-chef-portrait" href="#chef/${encodeURIComponent(chef.id)}">
      ${image(portrait, '')}<span>${escape(display(chef))} 셰프 보기 ↗</span>
    </a>`;
  }

  window.WikiChefPortraits = {profile, quiz};
})();
