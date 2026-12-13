const wikiResultShare = (() => {
  function controls() {
    return `<div class="play-share" data-result-tools>
      <div class="play-actions">
        <button class="taste-primary" type="button" data-result-share disabled>결과 공유 <span aria-hidden="true">↗</span></button>
        <button class="taste-link" type="button" data-result-save disabled>결과 이미지 저장</button>
      </div>
      <p class="play-status" data-result-status role="status">결과 이미지 준비 중</p>
      <textarea data-result-text rows="2" readonly hidden aria-label="공유할 결과 문구"></textarea>
    </div>`;
  }

  function centerText(context, text, y, maxSize, maxLines) {
    let size = maxSize;
    let lines;
    do {
      context.font = '700 ' + size + 'px system-ui, sans-serif';
      lines = [''];
      for (const char of text) {
        const last = lines.length - 1;
        if (lines[last] && context.measureText(lines[last] + char).width > 904) lines.push(char);
        else lines[last] += char;
      }
      if (lines.length <= maxLines) break;
      size -= 4;
    } while (size > 16);
    lines.slice(0, maxLines).forEach((line, index) => context.fillText(line, 540, y + size * 1.18 * index, 904));
  }

  async function makeImage({title, subtitle, label, result, photo, badge, fileName}) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1080;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.fillStyle = '#151413';
    context.fillRect(0, 0, 1080, 1080);
    context.fillStyle = '#f4f0e7';
    context.textAlign = 'center';
    context.font = '600 36px system-ui, sans-serif';
    context.fillText(title, 540, 95);
    context.font = '28px system-ui, sans-serif';
    context.fillText(subtitle, 540, 146, 916);
    context.fillStyle = '#eee8dd';
    context.fillRect(82, 200, 916, 525);
    let image = null;
    if (photo) {
      const url = new URL(photo, document.baseURI);
      if (url.origin === location.origin) {
        try {
          image = new Image();
          image.src = url.href;
          await image.decode();
        } catch { image = null; }
      }
    }
    if (image) {
      const scale = Math.min(916 / image.naturalWidth, 525 / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, 540 - width / 2, 462.5 - height / 2, width, height);
    } else {
      context.fillStyle = '#221e1b';
      centerText(context, badge, 485, 64, 2);
    }
    context.fillStyle = '#f4f0e7';
    context.font = '28px system-ui, sans-serif';
    context.fillText(label, 540, 785);
    centerText(context, result, 858, 54, 3);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(value => {
      if (value) resolve(value);
      else reject(new Error('PNG unavailable'));
    }, 'image/png'));
    return new File([blob], fileName, {type: 'image/png'});
  }

  function saveImage(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function mount(root, card) {
    const panel = root.querySelector('[data-result-tools]');
    const share = panel.querySelector('[data-result-share]');
    const save = panel.querySelector('[data-result-save]');
    const status = panel.querySelector('[data-result-status]');
    const textBox = panel.querySelector('[data-result-text]');
    const summary = [card.title, card.subtitle, card.label + ' ' + card.result].join(' / ');
    function showSummary() {
      textBox.value = summary;
      textBox.hidden = false;
      textBox.focus();
      textBox.select();
    }
    let file;
    share.addEventListener('click', async () => {
      try {
        if (file && navigator.canShare?.({files: [file]})) {
          await navigator.share({title: card.title, files: [file]});
          status.textContent = '결과 이미지를 공유했습니다.';
          return;
        }
        if (file && window.ClipboardItem && navigator.clipboard?.write) {
          await navigator.clipboard.write([new ClipboardItem({'image/png': file})]);
          status.textContent = '결과 이미지를 복사했습니다. 공유할 곳에 붙여넣으세요.';
          return;
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
      showSummary();
      status.textContent = file ? '공유 문구를 복사하거나 저장한 결과 이미지를 첨부하세요.' : '공유 문구를 복사하세요.';
    });
    try {
      file = await makeImage(card);
      save.addEventListener('click', () => saveImage(file));
      save.disabled = false;
      status.textContent = '';
    } catch {
      status.textContent = '결과 이미지를 만들지 못했습니다. 결과 문구는 공유할 수 있습니다.';
    }
    share.disabled = false;
  }

  return {controls, mount};
})();

(() => {
  'use strict';
  const DATA=window.WIKI_DATA;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  $('#totalChefs').innerHTML='<strong>'+DATA.chefs.length+'</strong><small>셰프 소개</small>';

  function renderBehind(){
    const parts=[
      ['요리','한 접시를 기본 단위로','요리 이름은 기억나는데 몇 라운드였는지, 무엇으로 만들었는지는 흐릿하다.',
       ['두 시즌의 요리를 회차와 라운드, 셰프, 재료, 경연 결과라는 같은 틀로 정리했다.','상세 페이지에서는 미션과 평가 방식, 요리에 담긴 이야기, 심사위원 반응을 이어서 읽는다.','화면 밖에서도 만날 수 있도록 먹으러 가기와 직접 만들기를 붙였다.','시즌, 흑백, 라운드로 거르고 조회수순으로 다시 볼 수 있다.'],'#dishes','요리 기록 보기'],
      ['셰프','사람을 따라 요리를 다시 보기','셰프는 기억나는데, 그 사람이 어떤 길을 지나 어디까지 갔는지는 흩어져 있다.',
       ['셰프마다 라운드별 요리와 생존 기록을 순서대로 모았다.','두 시즌에 모두 나온 셰프는 시즌을 나눠 볼 수 있다.','인스타그램과 유튜브, 운영하는 식당의 지도와 예약 링크까지 연결했다.'],'#chefs','셰프 노트 보기'],
      ['대진','승패를 라운드의 맥락으로','한 접시의 의미는 누구와 어떤 규칙으로 겨뤘는지에 따라 달라진다.',
       ['시즌과 라운드별로 대진과 결과를 펼쳤다.','라운드마다 규칙과 흐름을 짧게 설명하고, 승리와 탈락, 추가 생존을 표시했다.','대결 속 요리를 누르면 그 요리의 기록으로 바로 넘어간다.'],'#rounds','대진 보기'],
      ['플레이','보는 기록에서 고르는 기록으로','기록이 많아질수록 어디서부터 봐야 할지 막막해진다.',
       ['일곱 가지 상황에 답하면 어울리는 한 접시를 추천하는 미식 취향 테스트를 만들었다.','재료로 요리를, 요리로 셰프를 맞히는 퀴즈는 출처가 확인된 기록에서만 문제를 낸다.','요리와 셰프 이상형 월드컵으로 각자의 한 접시를 골라 보게 했다.'],'#games','플레이 하기']
    ];
    const card=([tag,title,worry,done,href,label],k)=>`<article class="behind-part"><span class="behind-part-tag">${String(k+1).padStart(2,'0')} / ${tag}</span><h3>${title}</h3><p class="behind-worry">${worry}</p><ul>${done.map(d=>`<li>${d}</li>`).join('')}</ul><a class="behind-part-link" href="${href}">${label} →</a></article>`;
    $('#behindContent').innerHTML=`<section><span class="section-index">01</span><h2>왜 흑백요리사였을까?</h2><p>〈흑백요리사〉는 이름이 덜 알려진 실력자와 스타 셰프가 같은 무대에 서는 구도로 큰 화제를 모았다. 그런데 방송이 끝난 뒤 오래 남은 것은 승패만이 아니었다. 편의점 재료로 만든 밤 티라미수처럼, 한 접시가 그 사람의 이야기가 되는 장면들이었다.</p><blockquote class="behind-quote">“저 요리는 몇 라운드에서 나왔더라?”<br>“누가 만들었지?”<br>“저 음식은 어디에서 먹어볼 수 있을까?”</blockquote><p>방송을 보며 자연스럽게 떠오르는 질문이지만, 답은 다시보기와 여러 사이트에 흩어져 있었다. 그래서 셰프나 식당이 아니라 방송에 나온 음식을 중심에 두고, 흩어진 기록을 한곳에 모으기로 했다.</p></section>`+
      `<section><span class="section-index">02</span><h2>먼저, 프로그램을 읽었다</h2><p>위키의 틀을 정하기 전에 이 방송이 어떻게 짜여 있는지부터 봤다. 마스터셰프 코리아, 한식대첩, 헬스키친과 나란히 놓고 보니 흑백요리사는 라운드마다 보는 능력이 달랐다. 블라인드 시식에서는 맛을, 팀전에서는 협업을, 재료 미션에서는 응용력을 봤다.</p><p>두 시즌의 우승자도 모든 미션의 1등은 아니었다. 팀전에서 지거나 직행을 놓친 뒤에도 자기 요리로 다음 자리를 따냈다. 그래서 한 접시를 제대로 읽으려면 그 요리가 어떤 라운드, 어떤 규칙 아래에서 나왔는지가 함께 보여야 한다고 판단했다. 이 위키의 모든 요리가 라운드와 경연 결과를 달고 있는 이유다.</p><a class="behind-part-link" href="#about">프로그램 분석 보기 →</a></section>`+
      `<section><span class="section-index">03</span><h2>네 개의 길로 나눴다</h2><p>이용자가 무엇을 기억하고 들어오는지는 저마다 다르다. 요리 이름일 수도, 셰프일 수도, 어떤 대결의 장면일 수도 있다. 그래서 같은 기록을 네 갈래로 나누고, 어느 길로 들어와도 서로 이어지게 했다.</p><div class="behind-parts">${parts.map(card).join('')}</div></section>`+
      `<section><span class="section-index">04</span><h2>다음 시즌을 기다리며</h2><p>〈흑백요리사〉 시즌 3은 2027년 1월 5일 공개된다. 이번에는 셰프 한 명이 아니라, 같은 식당에서 일하는 셰프 네 명이 한 팀이 되어 식당의 이름을 걸고 겨룬다.</p><p>이 변화는 위키에도 새로운 질문을 던진다. 네 사람이 함께 만든 한 접시는 누구의 기록으로 남겨야 할까. 셰프를 따라가던 길 옆에 식당을 따라가는 길이 필요할지도 모른다. 대진표 역시 한 사람의 승패가 아니라 한 식당의 승패를 보여줘야 한다.</p><p>그래도 출발점은 같다. 시즌이 늘어나도 이 위키는 한 접시에서 시작해, 그 요리가 나온 라운드와 만든 사람, 그 안의 이야기로 이어지는 기록이 되려 한다.</p><a class="behind-part-link" href="#about/season3">시즌 3에서 지켜볼 점 →</a></section>`;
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
    ['406ff0567df8806d933ad4efc3763fce','world','world fresh casual fine'],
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
      ${wikiResultShare.controls()}
      <div class="taste-result-footer"><button class="taste-link" data-taste-back>← 마지막 답변 다시 보기</button><button class="taste-primary taste-outline" data-taste-restart>다시 테스트하기 <span aria-hidden="true">↻</span></button></div><p class="taste-result-note">이 결과는 일곱 가지 선택과 위키에 기록된 요리 특성을 비교한 재미용 추천이며, 실제 맛이나 선호도를 단정하지 않습니다.</p></div>`;
    wikiResultShare.mount(root, {
      title:'미식 취향 테스트', subtitle:type, label:'나에게 어울리는 한 접시', result:d.title,
      photo:d.photo, badge:type, fileName:'heukbaek-taste-result.png'
    });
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

(() => {
  'use strict';
  const {dishes, chefs} = window.WIKI_DATA;
  const {chefFor, displayFull} = window.WikiCompetition;
  const gamesPage = document.querySelector('#gamesPage');
  const quizBox = document.querySelector('#quizContent');
  const cupBox = document.querySelector('#voteContent');
  const quizTitle = '흑백요리사 퀴즈';
  const cupTitle = '이상형 월드컵';
  const scopeLabels = {all: '전체 시즌', 1: '시즌 1', 2: '시즌 2'};
  const quizLabels = {dish: '요리 이름 맞추기', chef: '셰프 이름 및 닉네임 맞추기', mixed: '혼합 퀴즈'};
  const cupLabels = {dish: '요리', chef: '셰프'};
  const roundSizes = [8, 16, 32, 64, 128];
  const questionCount = 5;
  const cupKey = 'heukbaek-worldcup-v2';
  const voterKey = 'heukbaek-worldcup-client';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]);
  const normalize = value => String(value ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  const inScope = (item, scope) => scope === 'all' || String(item.season) === scope;
  const dishKey = dish => dish.season + '|' + normalize(dish.title);
  const labelFor = (item, type) => type === 'dish' ? item.title : displayFull(item);
  const detailLink = (item, type = 'dish') => type === 'dish'
    ? '#dish/' + encodeURIComponent(item.id) + '/' + encodeURIComponent(item.team)
    : '#chef/' + encodeURIComponent(item.id);

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const records = new Map();
  for (const dish of dishes) {
    const key = dishKey(dish);
    if (!records.has(key)) records.set(key, []);
    records.get(key).push(dish);
  }
  const uniqueDishes = [...records.values()].map(group => group.findLast(dish => dish.photo) || group.at(-1));

  function sourceUrl(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function publicVoteEndpoint() {
    try {
      const url = new URL(document.querySelector('meta[name="wiki-vote-api"]')?.content.trim());
      if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) {
        return url.href.replace(/\/$/, '');
      }
    } catch {
      // The preview has an empty endpoint until shared voting is configured.
    }
    return '';
  }

  const voteEndpoint = publicVoteEndpoint();
  const isAppsScriptVote = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(voteEndpoint);

  const ingredientQuestions = [...records.values()].flatMap(group => {
    const dish = group.find(item => item.rich && item.ingredients?.trim().length > 2 &&
      !/확인 필요|미기재|추가 예정|정보 없음|준비 중|공개되지 않|방송에서 확인/.test(item.ingredients) &&
      sourceUrl(item.ingredientsSource || item.url));
    if (!dish) return [];
    const clue = dish.ingredients.trim();
    const title = normalize(dish.title);
    // Skip clues that already contain the displayed answer in full.
    if (normalize(clue).includes(title)) return [];
    return [{mode: 'dish', dish, clue, answer: dish, source: sourceUrl(dish.ingredientsSource || dish.url)}];
  });
  // Before the answer, show only photos checked for visible chef names.
  const chefQuizPhotoIds = new Set(['408ff0567df8801f93c5e786b9872fe2']);
  const chefQuestions = [...records.values()].flatMap(group => {
    if (group.some(dish => dish.chefs.length !== 1 ||
      /\(팀장|\(팀\)/.test(dish.chefs[0]) ||
      dish.factRows?.some(fact => fact.label === '팀 구성'))) return [];
    const [dish] = group;
    const resolved = group.map(item => chefFor(item.chefs[0], item.season));
    const answer = resolved[0];
    if (!answer || resolved.some(chef => chef?.id !== answer.id) || !sourceUrl(dish.url)) return [];
    return [{mode: 'chef', dish, clue: dish.title, answer, source: sourceUrl(dish.url)}];
  });

  function quizChoices(question) {
    const {mode, dish, answer} = question;
    const answerLabel = normalize(labelFor(answer, mode));
    const alternatives = new Map();
    for (const candidate of shuffled(mode === 'dish' ? uniqueDishes : chefs)) {
      if (candidate.season !== dish.season || candidate.id === answer.id) continue;
      const label = normalize(labelFor(candidate, mode));
      if (label && label !== answerLabel && !alternatives.has(label)) alternatives.set(label, candidate);
      if (alternatives.size === 3) return shuffled([answer, ...alternatives.values()]);
    }
    return [];
  }

  function selectQuestions(mode, scope) {
    const pick = pool => shuffled(pool.filter(question => inScope(question.dish, scope)));
    const dishPool = mode !== 'chef' ? pick(ingredientQuestions) : [];
    const chefPool = mode !== 'dish' ? pick(chefQuestions) : [];
    const used = new Set();
    const questions = [];
    const take = (pool, count) => {
      let taken = 0;
      for (const question of pool) {
        if (taken === count || questions.length === questionCount) return;
        const key = dishKey(question.dish);
        if (used.has(key)) continue;
        const choices = quizChoices(question);
        if (choices.length !== 4) continue;
        used.add(key);
        questions.push({...question, choices});
        taken++;
      }
    };
    if (mode === 'mixed') {
      take(dishPool, 3);
      take(chefPool, 2);
      if (!questions.some(question => question.mode === 'chef') ||
          !questions.some(question => question.mode === 'dish')) return [];
    }
    take(dishPool, questionCount);
    take(chefPool, questionCount);
    return questions.length === questionCount ? shuffled(questions) : [];
  }

  function options(labels, selected) {
    return Object.entries(labels).sort(([a], [b]) => a === 'all' ? -1 : b === 'all' ? 1 : 0)
      .map(([value, label]) => `<option value="${escape(value)}"${value === String(selected) ? ' selected' : ''}>${escape(label)}</option>`)
      .join('');
  }

  function focus(element) {
    if (!element) return;
    element.setAttribute('tabindex', '-1');
    element.focus({preventScroll: true});
    if (element.tagName === 'H1') window.scrollTo({top: 0, behavior: 'instant'});
    else element.scrollIntoView({block: 'nearest'});
  }

  let quizScope = 'all';
  let quizMode = 'dish';
  let quiz = null;
  const bestKey = () => 'heukbaek-quiz-best-v2-' + quizScope + '-' + quizMode;
  function bestScore() {
    const legacy = quizScope === 'all' && quizMode === 'dish' ? read('heukbaek-quiz-best', null) : null;
    const value = Number(read(bestKey(), legacy));
    return Number.isInteger(value) && value >= 0 && value <= questionCount ? value : 0;
  }

  function updateBest() {
    quizBox.querySelector('#quizBest').textContent = '이 조건의 최고 기록 ' + bestScore() + ' / ' + questionCount;
  }

  function introCopy({kicker, id, motto, lead, meta}) {
    return `<div class="taste-intro-copy">
      <p class="taste-kicker">${kicker}</p>
      <h1 id="${id}">${motto}</h1>
      <p class="taste-intro-lead">${lead}</p>
      <div class="taste-meta">${meta}</div>
    </div>`;
  }

  function quizSetup() {
    quiz = null;
    quizBox.innerHTML = `<form class="taste-intro taste-stage" id="quizSetup">
      ${introCopy({
        kicker: 'PLAY / DISH &amp; CHEF QUIZ', id: 'playQuizTitle', motto: '이 접시,<br>기억하나요?',
        lead: '재료를 보고 요리를, 요리 이름을 보고 셰프를 맞혀보세요. 두 유형을 섞어 도전할 수도 있어요.',
        meta: '<span><b>5</b>문제</span><span><b>4</b>지선다</span><span>약 2분 소요</span>',
      })}
      <div class="play-settings">
        <h2>출제 조건</h2>
        <div class="play-fields">
          <label for="quizScope">출제 시즌<select id="quizScope">${options(scopeLabels, quizScope)}</select></label>
          <label for="quizMode">문제 유형<select id="quizMode">${options(quizLabels, quizMode)}</select></label>
        </div>
        <p class="play-status" id="quizBest" aria-live="polite"></p>
        <button class="taste-primary" type="submit">퀴즈 시작하기 <span aria-hidden="true">↗</span></button>
        <p class="play-status" id="quizNotice" role="status"></p>
      </div>
    </form>`;
    updateBest();
  }

  function startQuiz() {
    const questions = selectQuestions(quizMode, quizScope);
    if (questions.length !== questionCount) {
      quizSetup();
      quizBox.querySelector('#quizNotice').textContent = '이 조건에서 다섯 문제를 구성하기 어렵습니다. 출제 조건을 바꿔보세요.';
      return;
    }
    quiz = {questions, index: 0, answers: []};
    quizQuestion();
  }

  function quizPortrait(question) {
    if (question.mode === 'chef') return window.WikiChefPortraits.quiz(question.answer);
    const {dish} = question;
    const [name] = dish.chefs;
    if (dish.chefs.length !== 1 || /\(팀장|\(팀\)/.test(name) ||
        dish.factRows?.some(fact => fact.label === '팀 구성')) return '';
    return window.WikiChefPortraits.quiz(chefFor(name, dish.season));
  }

  function quizQuestion(showFeedback = false) {
    const {questions, index, answers} = quiz;
    const question = questions[index];
    const chosen = answers[index];
    const correct = chosen === question.answer.id;
    const answered = chosen !== undefined;
    const buttonLabel = index === questionCount - 1 ? '결과 보기' : '다음 문제';
    const heading = question.mode === 'dish' ? '이 재료로 만든 요리의 이름은?' : '이 요리를 만든 셰프는 누구일까요?';
    const {dish} = question;
    const cluePhoto = question.mode === 'chef' && chefQuizPhotoIds.has(dish.id) && dish.photo;
    quizBox.innerHTML = `<div class="taste-test taste-stage">
      <div class="taste-test-top"><p class="taste-kicker">${quizTitle} / ${scopeLabels[quizScope]}</p>
        <span>문제 <b>${index + 1}</b> / ${questionCount}</span></div>
      <div class="taste-progress play-quiz-progress" role="progressbar" aria-label="퀴즈 진행률"
        aria-valuemin="0" aria-valuemax="${questionCount}" aria-valuenow="${answers.length}" style="--play-steps:${questionCount}">
        ${questions.map((_, i) => `<span class="${i < answers.length ? 'is-complete' : i === index ? 'is-current' : ''}"></span>`).join('')}
      </div>
      <div class="taste-question-layout">
        <div class="taste-question-copy">
          <p class="taste-kicker">시즌 ${escape(question.dish.season)} / ${escape(question.dish.round)}</p>
          <h1 id="quizQuestion">${heading}</h1>
          <p class="play-clue">${escape(question.clue)}</p>
          ${cluePhoto ? `<img class="quiz-clue-photo" src="${escape(cluePhoto)}"
            alt="${escape(dish.title)} 사진" decoding="async">` : ''}
        </div>
        <div>
          <div class="taste-choices" role="group" aria-label="답안 선택">
            ${question.choices.map((item, option) => {
              const isAnswer = answered && item.id === question.answer.id;
              const isWrong = answered && item.id === chosen && !correct;
              return `<button type="button" data-quiz-answer="${escape(item.id)}"${answered ? ' disabled' : ''}
                class="taste-choice${isAnswer ? ' is-correct' : isWrong ? ' is-wrong' : ''}">
                <span class="taste-choice-letter">${'ABCD'[option]}</span>
                <span class="taste-choice-text">${escape(labelFor(item, question.mode))}</span>
                ${isAnswer ? '<small>정답</small>' : isWrong ? '<small>내 답</small>' : '<span class="taste-choice-arrow" aria-hidden="true">→</span>'}
              </button>`;
            }).join('')}
          </div>
          ${answered ? `<p id="quizFeedback" class="play-feedback" role="status">${correct ? '정답이에요.' : '정답은 ' + escape(labelFor(question.answer, question.mode)) + '입니다.'}</p>
            ${quizPortrait(question)}
            <div class="play-actions">
              <a class="taste-link" href="${detailLink(question.dish)}">요리 기록 보기</a>
              <a class="taste-link" href="${escape(question.source)}" target="_blank" rel="noopener noreferrer">문제 출처</a>
            </div>` : ''}
        </div>
      </div>
      <div class="taste-test-footer">
        <button type="button" class="taste-link" data-quiz-action="setup">← 출제 조건 변경</button>
        <button type="button" class="taste-link" data-quiz-action="next"${answered ? '' : ' disabled'}>${buttonLabel} <span aria-hidden="true">→</span></button>
      </div>
    </div>`;
    focus(quizBox.querySelector(showFeedback ? '#quizFeedback' : '#quizQuestion'));
  }

  function quizResult() {
    const {questions, answers} = quiz;
    const score = questions.filter((question, index) => answers[index] === question.answer.id).length;
    const best = Math.max(score, bestScore());
    const saved = write(bestKey(), best);
    const conditions = scopeLabels[quizScope] + ' / ' + quizLabels[quizMode];
    const bestLabel = '최고 기록 ' + best + ' / ' + questionCount;
    quizBox.innerHTML = `<div class="taste-result taste-stage">
      <header class="taste-result-header">
        <div><p class="taste-kicker">${quizTitle} / 결과</p><h1 id="quizResult">퀴즈 완료</h1></div>
        <div><p class="taste-result-headline play-score"><strong>${score}</strong> / ${questionCount} 정답</p>
          <p>${conditions}</p><p>${saved ? '이 조건의 ' + bestLabel : '브라우저에 최고 기록을 저장하지 못했습니다.'}</p></div>
      </header>
      <section class="play-review" aria-labelledby="quizReview">
        <h2 id="quizReview">다섯 문제 돌아보기</h2>
        <ol>${questions.map((question, index) => {
          const correct = answers[index] === question.answer.id;
          const meta = question.mode === 'chef' ? '출제 요리' : '요리 기록';
          return `<li><div><a href="${detailLink(question.dish)}" aria-label="${meta} ${escape(question.dish.title)}">${escape(question.dish.title)}</a>
            ${question.mode === 'chef' ? `<span>정답: ${escape(labelFor(question.answer, question.mode))}</span>` : ''}</div>
            <small>${correct ? '맞힘' : '틀림'}</small></li>`;
        }).join('')}</ol>
      </section>
      ${wikiResultShare.controls()}
      <div class="taste-result-footer">
        <button class="taste-link" type="button" data-quiz-action="setup">← 출제 조건 변경</button>
        <button class="taste-primary taste-outline" type="button" data-quiz-action="restart">다시 도전하기 <span aria-hidden="true">↻</span></button>
      </div>
    </div>`;
    wikiResultShare.mount(quizBox, {
      title: quizTitle, subtitle: conditions, label: '나의 점수', result: score + ' / ' + questionCount,
      badge: saved ? bestLabel : '다섯 문제 도전', fileName: 'heukbaek-quiz-result.png',
    });
    focus(quizBox.querySelector('#quizResult'));
  }

  quizBox.addEventListener('submit', event => {
    if (event.target.id !== 'quizSetup') return;
    event.preventDefault();
    startQuiz();
  });
  quizBox.addEventListener('change', event => {
    if (event.target.id === 'quizScope') quizScope = event.target.value;
    if (event.target.id === 'quizMode') quizMode = event.target.value;
    updateBest();
    quizBox.querySelector('#quizNotice').textContent = '';
  });
  quizBox.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const action = button.dataset.quizAction;
    if (action === 'setup') {
      quizSetup();
      focus(quizBox.querySelector('#playQuizTitle'));
    } else if (action === 'restart') {
      startQuiz();
    } else if (quiz && action === 'next' && quiz.answers[quiz.index] !== undefined) {
      if (quiz.index + 1 === questionCount) quizResult();
      else {
        quiz.index++;
        quizQuestion();
      }
    } else if (quiz && button.dataset.quizAnswer && quiz.answers[quiz.index] === undefined) {
      const selected = button.dataset.quizAnswer;
      if (!quiz.questions[quiz.index].choices.some(choice => choice.id === selected)) return;
      quiz.answers[quiz.index] = selected;
      quizQuestion(true);
    }
  });

  let cupType = 'dish';
  let cupScope = 'all';
  let cupSize = 16;
  let cup = null;
  let rankRequest;
  let voteQueue = Promise.resolve();
  const resultKey = () => cupType + '|' + cupScope;
  const allCandidates = type => type === 'dish' ? uniqueDishes : chefs;
  const candidates = () => allCandidates(cupType).filter(item => inScope(item, cupScope));
  const rankBox = document.querySelector('#cupRank');
  const rankStatus = document.querySelector('#cupRankStatus');
  const ranks = document.querySelector('#cupRanks');
  const refreshRank = document.querySelector('#cupRefreshRank');
  refreshRank.hidden = !voteEndpoint;

  async function loadRanking() {
    if (!voteEndpoint || rankBox.closest('[hidden]')) return;
    rankRequest?.abort();
    const request = new AbortController();
    rankRequest = request;
    const {signal} = request;
    const type = cupType;
    const scope = cupScope;
    const heading = cupLabels[type] + ' / ' + scopeLabels[scope];
    ranks.hidden = true;
    ranks.replaceChildren();
    rankStatus.textContent = heading + ' 순위를 불러오는 중';
    try {
      const params = new URLSearchParams({type, scope});
      if (isAppsScriptVote) params.set('action', 'rank');
      const rankUrl = (isAppsScriptVote ? voteEndpoint : voteEndpoint + '/rank') + '?' + params;
      const response = await fetch(rankUrl, {
        credentials: 'omit', cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      });
      if (!response.ok) throw new Error('Ranking unavailable');
      const {rows} = await response.json();
      if (!Array.isArray(rows)) throw new Error('Invalid ranking');
      if (signal.aborted) return;
      const byId = new Map((type === 'dish' ? dishes : chefs)
        .filter(item => inScope(item, scope)).map(item => [item.id, item]));
      const counted = new Map();
      for (const row of rows) {
        const item = byId.get(row?.id);
        if (!item || !Number.isSafeInteger(row.votes) || row.votes < 1) continue;
        const key = type === 'dish' ? dishKey(item) : item.id;
        const entry = counted.get(key) || {item, votes: 0};
        entry.votes += row.votes;
        counted.set(key, entry);
      }
      const ordered = [...counted.values()].sort((a, b) => b.votes - a.votes || a.item.id.localeCompare(b.item.id));
      const total = ordered.reduce((sum, row) => sum + row.votes, 0);
      rankStatus.textContent = total ? heading + ' / 총 ' + total + '표' : heading + '에 집계된 투표가 없습니다.';
      for (const {item, votes} of ordered.slice(0, 10)) {
        const entry = document.createElement('li');
        const label = labelFor(item, type) + ' / ' + votes + '표 (' + (100 * votes / total).toFixed(1) + '%)';
        const portrait = type === 'chef' ? window.WikiChefPortraits.card(item) : '';
        if (portrait) {
          entry.innerHTML = `<span class="cup-ranked-chef"><span>${escape(label)}</span>${portrait}</span>`;
        } else {
          entry.textContent = label;
        }
        ranks.append(entry);
      }
      ranks.hidden = !total;
    } catch {
      if (!signal.aborted) rankStatus.textContent = heading + ' 순위를 불러오지 못했습니다.';
    }
  }

  function submitVote({winner, type, scope}, button, status) {
    button.disabled = true;
    button.hidden = true;
    status.textContent = '우승자 투표를 인기 순위에 반영하는 중';
    // Send successive results in order so a delayed request cannot replace a newer result.
    voteQueue = voteQueue.then(async () => {
      let failure = '공용 투표를 저장하지 못했습니다. 다시 시도해 주세요.';
      try {
        let clientId = read(voterKey, null);
        if (typeof clientId !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(clientId)) {
          clientId = crypto.randomUUID();
          if (!write(voterKey, clientId)) {
            failure = '브라우저 저장 공간을 사용할 수 없어 공용 투표를 보내지 못했습니다.';
            throw new Error('Voter ID could not be saved');
          }
        }
        const data = {clientId, type, scope, id: winner.id};
        const response = await fetch(isAppsScriptVote ? voteEndpoint : voteEndpoint + '/vote', {
          method: 'POST',
          credentials: 'omit',
          signal: AbortSignal.timeout(8000),
          ...(isAppsScriptVote
            ? {body: new URLSearchParams({...data, action: 'vote'})}
            : {headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)}),
        });
        if (!response.ok || (await response.json()).ok !== true) throw new Error('Vote unavailable');
        const previous = localResults();
        const key = type + '|' + scope;
        if (previous[key]?.id === winner.id) {
          write(cupKey, {...previous, [key]: {...previous[key], voted: true}});
        }
        status.textContent = '이 조건의 최신 우승자 투표를 반영했습니다.';
        if (type === cupType && scope === cupScope) loadRanking();
      } catch {
        status.textContent = failure;
        button.textContent = '투표 다시 시도';
        button.disabled = false;
        button.hidden = false;
      }
    });
  }

  refreshRank.addEventListener('click', loadRanking);

  function localResults() {
    const result = read(cupKey, {});
    return result && typeof result === 'object' && !Array.isArray(result) ? result : {};
  }

  function previousResult() {
    const record = localResults()[resultKey()];
    const winner = allCandidates(cupType).find(item => item.id === record?.id && inScope(item, cupScope));
    return winner && roundSizes.includes(record.size) ? {winner, size: record.size, voted: record.voted === true} : null;
  }

  function updateCupSetup() {
    const count = candidates().length;
    const sizes = roundSizes.filter(size => size <= count);
    if (!sizes.includes(cupSize)) cupSize = sizes.includes(16) ? 16 : sizes.at(-1);
    const sizeSelect = cupBox.querySelector('#cupSize');
    sizeSelect.innerHTML = sizes.length ? options(Object.fromEntries(sizes.map(size => [size, size + '강'])), cupSize)
      : '<option value="">선택 가능한 규모가 없습니다</option>';
    sizeSelect.disabled = !sizes.length;
    cupBox.querySelector('[type="submit"]').disabled = !sizes.length;
    cupBox.querySelector('#cupCandidateCount').textContent = '후보 ' + count + (cupType === 'chef' ? '명' : '개') + ' 중 무작위 추첨';
    const previous = previousResult();
    const lastResult = cupBox.querySelector('#cupPrevious');
    lastResult.hidden = !previous;
    lastResult.querySelector('span').textContent = previous
      ? labelFor(previous.winner, cupType) + ' (' + previous.size + '강)' : '';
    updateCupDuration();
  }

  function updateCupDuration() {
    const time = cupBox.querySelector('#cupDuration');
    time.textContent = roundSizes.includes(cupSize) ? '약 ' + Math.max(1, Math.round((cupSize - 1) / 10)) + '분 소요' : '대진 규모에 따라 소요';
  }

  function cupSetup() {
    cup = null;
    rankBox.hidden = true;
    rankRequest?.abort();
    cupBox.innerHTML = `<form class="taste-intro taste-stage" id="cupSetup">
      ${introCopy({
        kicker: 'PLAY / IDEAL TYPE WORLDCUP', id: 'playWorldcupTitle', motto: '내 취향의<br>마지막 한 표.',
        lead: '다시 보고 싶은 요리나 응원하고 싶은 셰프를 골라보세요. 두 후보 중 하나를 고르다 보면 나만의 우승자가 남아요.',
        meta: '<span>요리 또는 셰프</span><span><b>8~128</b>강</span><span id="cupDuration" aria-live="polite"></span>',
      })}
      <div class="play-settings">
        <h2>대진 조건</h2>
        <div class="play-fields">
          <label for="cupType">월드컵 대상<select id="cupType">${options({dish: '요리 월드컵', chef: '셰프 월드컵'}, cupType)}</select></label>
          <label for="cupScope">시즌 범위<select id="cupScope">${options(scopeLabels, cupScope)}</select></label>
          <label for="cupSize">토너먼트 규모<select id="cupSize"></select></label>
        </div>
        <p class="play-status" id="cupCandidateCount" aria-live="polite"></p>
        ${voteEndpoint ? '<p class="taste-intro-note">월드컵을 완주하면 우승자에게 자동으로 한 표가 반영됩니다. 같은 유형과 시즌 범위에서는 이 브라우저의 최신 한 표를 집계합니다.</p>' : ''}
        <button class="taste-primary" type="submit">월드컵 시작하기 <span aria-hidden="true">↗</span></button>
        <div class="play-previous" id="cupPrevious" hidden>
          <p>이 브라우저에 저장한 우승자 <strong><span></span></strong></p>
          <button class="taste-link" type="button" data-cup-action="previous">결과 다시 보기</button>
        </div>
      </div>
    </form>`;
    updateCupSetup();
  }

  function cupMedia(item) {
    if (cupType === 'dish' && item.photo) {
      return `<div class="play-media"><img src="${escape(item.photo)}" alt="" decoding="async"></div>`;
    }
    if (cupType === 'dish') return '<div class="play-media play-placeholder" aria-hidden="true">사진 준비 중</div>';
    const portrait = window.WikiChefPortraits.card(item);
    if (portrait) return portrait;
    const team = item.team === 'black' ? '흑수저' : '백수저';
    return `<div class="play-media play-placeholder" data-cup-team="${escape(item.team)}" aria-hidden="true">${team}</div>`;
  }

  function cupMatch() {
    const {round, offset, played} = cup;
    const roundLabel = round.length === 2 ? '결승' : round.length === 4 ? '준결승' : round.length + '강';
    cupBox.innerHTML = `<div class="taste-test taste-stage">
      <div class="taste-test-top"><p class="taste-kicker">${scopeLabels[cupScope]} / ${cupLabels[cupType]}</p>
        <span>경기 <b>${played + 1}</b> / ${cupSize - 1}</span></div>
      <progress class="play-cup-progress" max="${cupSize - 1}" value="${played}" aria-label="월드컵 진행률"></progress>
      <div class="taste-question-copy play-match-heading">
        <p class="taste-kicker">${roundLabel} / ${offset / 2 + 1}번째 대결</p>
        <h1 id="cupMatch">${round.length === 2 ? '마지막 한 표를 골라주세요.' : '다음 라운드에 올릴 후보는?'}</h1>
      </div>
      <div class="play-pair" data-cup-type="${cupType}" role="group" aria-label="승자로 올릴 후보 선택">
        ${round.slice(offset, offset + 2).map(item => `<button type="button" class="play-card" data-cup-pick="${escape(item.id)}">
          ${cupMedia(item)}<span class="play-card-info"><span><strong>${escape(labelFor(item, cupType))}</strong>
            <small>시즌 ${escape(item.season)}</small></span><span aria-hidden="true">→</span></span>
        </button>`).join('')}
      </div>
      <div class="taste-test-footer"><button type="button" class="taste-link" data-cup-action="setup">← 월드컵 처음으로</button></div>
    </div>`;
    focus(cupBox.querySelector('#cupMatch'));
  }

  function pickWinner(id) {
    if (!cup || cup.winner) return;
    const picked = cup.round.slice(cup.offset, cup.offset + 2).find(item => item.id === id);
    if (!picked) return;
    cup.advanced.push(picked);
    cup.offset += 2;
    cup.played++;
    if (cup.offset === cup.round.length) {
      if (cup.advanced.length === 1) {
        cup.winner = picked;
        const saved = write(cupKey, {...localResults(), [resultKey()]: {id: picked.id, size: cupSize}});
        cupResult(saved, {sendVote: true});
        return;
      }
      cup.round = cup.advanced;
      cup.advanced = [];
      cup.offset = 0;
    }
    cupMatch();
  }

  function cupResult(saved, {sendVote = false, voted = false} = {}) {
    const {winner} = cup;
    const ballot = {winner, type: cupType, scope: cupScope};
    const name = labelFor(winner, cupType);
    const conditions = scopeLabels[cupScope] + ' / ' + cupLabels[cupType] + ' ' + cupSize + '강';
    const typeLabel = cupType === 'dish' ? '요리' : '셰프';
    cupBox.innerHTML = `<div class="taste-result taste-stage">
      <header class="taste-result-header">
        <div><p class="taste-kicker">${cupTitle} / 결과</p><h1 id="cupWinnerTitle">${escape(name)}</h1></div>
        <div><p class="taste-result-headline">나의 ${typeLabel} 월드컵 우승자</p><p>${conditions}</p>
          <p>${saved ? '이 조건의 최신 우승자를 이 브라우저에 저장했습니다.' : '브라우저에 우승자를 저장하지 못했습니다.'}</p>
          ${voteEndpoint ? `<p id="cupVoteStatus" class="play-status" role="status">${voted ? '이 우승자에게 투표한 기록이 있습니다.' : ''}</p>
            <button class="taste-link" id="cupVoteRetry" type="button"${sendVote || voted ? ' hidden' : ''}>이 우승자 투표하기</button>` : ''}
        </div>
      </header>
      <section class="taste-result-recommendation" data-cup-type="${cupType}" aria-label="우승자 상세 기록">
        <div class="taste-result-photo play-winner">${cupMedia(winner)}</div>
        <div class="taste-result-info">
          <p class="taste-dish-season">시즌 ${escape(winner.season)} / ${winner.team === 'black' ? '흑수저' : '백수저'}</p>
          <h2>${escape(name)}</h2>
          <a class="taste-link" href="${detailLink(winner, cupType)}">상세 기록 보기 <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      ${wikiResultShare.controls()}
      <div class="taste-result-footer">
        <button class="taste-primary taste-outline" type="button" data-cup-action="setup">새 월드컵 <span aria-hidden="true">↻</span></button>
      </div>
    </div>`;
    wikiResultShare.mount(cupBox, {
      title: cupTitle, subtitle: conditions, label: '내 월드컵 우승자', result: name,
      photo: cupType === 'dish' ? winner.photo : window.WikiChefPortraits.photoUrl(winner),
      badge: cupType === 'dish' ? '나의 최애 요리' : winner.team === 'black' ? '흑수저' : '백수저',
      fileName: 'heukbaek-worldcup.png',
    });
    focus(cupBox.querySelector('#cupWinnerTitle'));
    rankBox.hidden = false;
    loadRanking();
    if (voteEndpoint) {
      const status = cupBox.querySelector('#cupVoteStatus');
      const retry = cupBox.querySelector('#cupVoteRetry');
      retry.addEventListener('click', () => submitVote(ballot, retry, status));
      if (sendVote) submitVote(ballot, retry, status);
    }
  }

  cupBox.addEventListener('submit', event => {
    if (event.target.id !== 'cupSetup') return;
    event.preventDefault();
    const pool = candidates();
    if (!roundSizes.includes(cupSize) || pool.length < cupSize) return;
    cup = {round: shuffled(pool).slice(0, cupSize), offset: 0, advanced: [], played: 0};
    cupMatch();
  });
  cupBox.addEventListener('change', event => {
    if (event.target.id === 'cupType') cupType = event.target.value;
    if (event.target.id === 'cupScope') cupScope = event.target.value;
    if (event.target.id === 'cupSize') {
      cupSize = Number(event.target.value);
      updateCupDuration();
      return;
    }
    updateCupSetup();
  });
  cupBox.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.cupPick) pickWinner(button.dataset.cupPick);
    switch (button.dataset.cupAction) {
      case 'setup':
        cupSetup();
        focus(cupBox.querySelector('#playWorldcupTitle'));
        break;
      case 'previous': {
        const previous = previousResult();
        if (!previous) break;
        cupSize = previous.size;
        cup = {winner: previous.winner};
        cupResult(true, {voted: previous.voted});
        break;
      }
    }
  });

  const views = {
    taste: {root: '#tasteApp', title: '미식 취향 테스트'},
    quiz: {root: '#playQuiz', title: quizTitle},
    worldcup: {root: '#playWorldcup', title: cupTitle},
  };
  window.WikiPlay = {
    show(route) {
      const view = route === 'vote' ? 'worldcup' : Object.hasOwn(views, route) ? route : 'taste';
      for (const [key, item] of Object.entries(views)) gamesPage.querySelector(item.root).hidden = key !== view;
      for (const link of gamesPage.querySelectorAll('[data-play-view]')) {
        if (link.dataset.playView === view) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      const item = views[view];
      const heading = gamesPage.querySelector(item.root + ' h1');
      gamesPage.setAttribute('aria-label', item.title);
      if (view === 'worldcup' && cup?.winner) loadRanking();
      return {heading, title: item.title};
    },
  };
  quizSetup();
  cupSetup();
})();
