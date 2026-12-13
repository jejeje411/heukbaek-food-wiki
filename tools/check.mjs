import { readFile, readdir, access, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script, createContext } from 'node:vm';

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const sourceRoot = path.join(projectRoot, 'src');

export async function check() {
  const html = await readFile(path.join(sourceRoot, 'index.html'), 'utf8');
  const scriptNames = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1].split(/[?#]/,1)[0]);
  if (scriptNames.join(',') !== 'data.js,ratings.js,competition.js,chef-portraits.js,round-visuals.js,format-analysis.js,format-stories.js,conclusion.js,app.js,extras.js,pages.js,theme.js') {
    throw new Error('기존 화면에 필요한 스크립트와 로딩 순서를 확인하세요.');
  }
  for (const name of scriptNames) {
    new Script(await readFile(path.join(sourceRoot, name), 'utf8'), { filename: name });
  }
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const value = match[1];
    if (/^(?:https?:|data:|#)/.test(value)) continue;
    if (value.startsWith('/')) throw new Error(`상대 경로가 필요합니다: ${value}`);
    const assetPath = value.split(/[?#]/, 1)[0];
    await access(path.join(sourceRoot, assetPath));
  }
  const serialized = await readFile(path.join(sourceRoot, 'data.js'), 'utf8');
  const prefix = 'window.WIKI_DATA = ';
  if (!serialized.startsWith(prefix)) throw new Error('요리 데이터 형식을 확인하세요.');
  const data = JSON.parse(serialized.slice(prefix.length).trim().replace(/;$/, ''));
  if (!data.dishes?.length || !data.chefs?.length) throw new Error('요리 또는 셰프 데이터가 없습니다.');
  const runtime = createContext({ window: { WIKI_DATA: data } });
  new Script(await readFile(path.join(sourceRoot, 'ratings.js'), 'utf8')).runInContext(runtime);
  const ratings = runtime.window.WikiRatings;
  for (const season of [1,2]) {
    const selected = data.dishes.filter(d => d.season === season && d.rating);
    if (new Set(selected.map(d => d.rating.key)).size !== 10) throw new Error('화제의 요리 10선 연결 오류: 시즌 '+season);
    if (selected.some(d=>d.rating.scores?.length!==6 || d.rating.scores.some(n=>!Number.isInteger(n)||n<1||n>5))) throw new Error('6개 항목 평가값 확인 필요: 시즌 '+season);
    if (selected.some(d=>!Number.isInteger(d.rating.articles)||d.rating.articles<0)) throw new Error('기사 수 확인 필요: 시즌 '+season);
    for (const d of selected) {
      const markup=ratings.section(d);
      if(!markup.includes(`<strong>${d.rating.scores.reduce((sum,n)=>sum+n,0)}</strong>`)||!markup.includes(`${d.rating.articles}건`)||!markup.includes(season===1?'2024.09.17~12.31':'2025.12.16~2026.03.31')||markup.includes('평가 예정')) throw new Error('최종 점수 표시 확인: '+d.title);
    }
  }
  for (const [season,title,ids] of ratings.entries) for(const id of ids) {
    if (!data.dishes.some(d=>d.id===id && d.season===season && d.rating?.title===title)) throw new Error('평가 연결 누락: '+title);
  }
  new Script(await readFile(path.join(sourceRoot, 'competition.js'), 'utf8')).runInContext(runtime);
  const competition = runtime.window.WikiCompetition;
  new Script(await readFile(path.join(sourceRoot,'round-visuals.js'),'utf8')).runInContext(runtime);
  const visual=runtime.window.WikiRoundVisual;
  const heaven=data.dishes.filter(d=>d.season===2&&d.roundKey==='5a');
  const sorted=visual.ordered(heaven,2,'5a','score');
  if(sorted.some((d,i)=>i&&visual.score(d)>visual.score(sorted[i-1]))||visual.score(sorted[0])!==185)throw new Error('무한 요리 천국 점수순 확인');
  for(const s of [1,2])for(const [a,b] of competition.pairGroups.get(s+'|2')){
    const statuses=[visual.outcome(a).type,visual.outcome(b).type];
    if(statuses.filter(x=>x==='win').length!==1||!statuses.some(x=>['loss','return'].includes(x)))throw new Error('흑백대전 승패 표시 확인: '+a.title);
  }
  new Script(await readFile(path.join(sourceRoot, 'format-analysis.js'), 'utf8')).runInContext(runtime);
  const analysis = runtime.window.WikiAnalysis;
  for (const [season, keys] of [[1,['1','2','3','revival','4a','5a','5b','6']],[2,['1','2','3','revival','4a','4b','5a','5b','6']]]) {
    if (keys.some(k=>!analysis.formatPanel(season,k))) throw new Error('라운드 포맷 해설을 확인하세요.');
  }
  for (const [id,paik,ahn] of analysis.scoreRows) {
    const dish=data.dishes.find(d=>d.id===id);
    if (!dish || dish.roundKey!=='5a' || paik<0 || paik>100 || ahn<0 || ahn>100 || !dish.result.includes(String(paik+ahn)+'점')) throw new Error('심사 점수 기록 확인: '+id);
    if (!analysis.judgePanel(dish).includes('점수 차이 '+Math.abs(paik-ahn)+'점')) throw new Error('심사 비교 출력 확인: '+id);
  }
  for (const [paikId,ahnId] of analysis.knownVotes) {
    const a=data.dishes.find(d=>d.id===paikId),b=data.dishes.find(d=>d.id===ahnId);
    if (!a || !b || competition.matchMap.get(a.id)?.id!==b.id || !analysis.judgePanel(a).includes('첫 투표 1:1')) throw new Error('첫 투표 기록 확인: '+paikId);
  }
  new Script(await readFile(path.join(sourceRoot, 'conclusion.js'), 'utf8')).runInContext(runtime);
  const conclusion = runtime.window.WikiConclusion;
  if (conclusion.profiles.length!==4||conclusion.profiles.some(p=>p.competencies.length!==6)) throw new Error('프로그램 인재상 비교 확인 필요');
  for (const r of conclusion.routes) {
    const c=data.chefs.find(x=>x.id===r.chefId&&x.season===r.season);
    if (!c || !data.dishes.some(d=>d.id===r.finalId&&/우승/.test(d.result))) throw new Error('우승자 연결 확인 필요');
    for (const [key,id] of r.steps) if(id && !data.dishes.some(d=>d.season===r.season && d.roundKey===key&&d.id===id&&c.dishes.includes(id))) throw new Error('우승 경로 연결 확인: '+id);
  }
  for (const [s,b,w] of [[1,9,11],[2,9,10]]) {
    const counts=conclusion.matchCounts(s);
    if(counts.black!==b||counts.white!==w||counts.unconfirmed!==0)throw new Error('직접 대결 승패 집계 확인 필요: 시즌 '+s);
  }
  if (data.chefs.some(c => c.team === 'black' && !c.nickname)) throw new Error('흑수저 닉네임을 확인하세요.');
  if (data.dishes.some(d => d.chefs.some(n => !competition.chefFor(n, d.season)))) throw new Error('셰프 연결을 확인하세요.');
  new Script(await readFile(path.join(sourceRoot, 'chef-portraits.js'), 'utf8')).runInContext(runtime);
  const portraits = runtime.window.WikiChefPortraits;
  const directory = 'assets/chef-portraits/';
  const portraitFiles = new Set((await readdir(path.join(sourceRoot, directory))).filter(name => name.endsWith('.webp')));
  const usedPortraits = new Set();
  for (const chef of data.chefs) {
    const file = portraits.photoUrl(chef);
    const card = portraits.card(chef);
    const profile = portraits.profile(chef);
    const quiz = portraits.quiz(chef);
    if (!file && !card && !profile && !quiz) continue;
    const filename = path.posix.basename(file);
    if (file !== directory + filename || !portraitFiles.has(filename) ||
        !card.includes(`src="${file}"`) || !profile.includes(`src="${file}"`) ||
        !profile.includes('data-photo-source="https://') || profile.includes('<a ') ||
        !quiz.includes(`src="${file}"`) || !quiz.includes(`href="#chef/${encodeURIComponent(chef.id)}"`)) {
      throw new Error('셰프 사진과 퀴즈 연결을 확인하세요: ' + competition.display(chef));
    }
    const asset = await stat(path.join(sourceRoot, file));
    if (!asset.isFile() || !asset.size) throw new Error('셰프 사진 없음: ' + file);
    usedPortraits.add(filename);
  }
  const unusedPortraits = [...portraitFiles].filter(file => !usedPortraits.has(file));
  if (unusedPortraits.length) throw new Error('셰프와 연결되지 않은 사진: ' + unusedPortraits.join(', '));
  const photos = new Set(data.dishes.map(d => d.photo).filter(Boolean));
  for (const photo of photos) {
    const file = path.resolve(sourceRoot, photo);
    if (!file.startsWith(sourceRoot + path.sep)) throw new Error(`이미지 경로 오류: ${photo}`);
    if (!(await stat(file)).isFile()) throw new Error(`이미지가 없습니다: ${photo}`);
  }
  for (const id of ['welcomePage', 'enterWiki', 'themeToggle', 'wikiHome', 'wikiSearch', 'wikiFeaturedGrid', 'archive', 'detailDialog', 'roundsPage', 'gamesPage', 'behindPage']) {
    if (!html.includes(`id="${id}"`)) throw new Error(`필수 화면이 없습니다: ${id}`);
  }
  if (/<dialog\b/i.test(html)) throw new Error('요리와 셰프는 전체 상세 페이지를 사용합니다.');
  new Script(await readFile(path.join(sourceRoot,'format-stories.js'),'utf8')).runInContext(runtime);
  const stories=runtime.window.WikiFormatStories;
  if (new Set(stories.chapters.map(chapter=>chapter.key)).size!==8 || (html.match(/class="proposal-card"/g)||[]).length!==3) throw new Error('시즌별 해설 8개 및 팀 제언 3개 확인 필요');
  for(const chapter of stories.chapters){
    const rendered=stories.panel(chapter);
    if(!rendered.includes('방송에서 확인한 장면')||!rendered.includes('data-take="gain"')||!rendered.includes('data-take="cost"')) throw new Error('라운드별 사례와 근거 표시 확인: '+chapter.key);
    for(const [,id] of rendered.matchAll(/href="#dish\/([^/]+)\//g)) if(!data.dishes.some(d=>d.id===id)) throw new Error('라운드 해설의 요리 링크 확인: '+id);
  }
  for(const id of ['seasonChangesTitle','proposalTitle','proposal-judges','proposal-balance','proposal-hidden']) if(!html.includes(`id="${id}"`)) throw new Error('분석 탐색 위치 누락: '+id);
  const pages=await readFile(path.join(sourceRoot,'pages.js'),'utf8');
  if(!pages.includes("'changes':'#seasonChangesTitle'")||!pages.includes("'proposals':'#proposalTitle'")) throw new Error('새 분석 구역 바로가기 확인 필요');
  console.log(`확인 완료: 요리 기록 ${data.dishes.length}개, 셰프 ${data.chefs.length}명, 셰프 사진 ${usedPortraits.size}개, 요리 사진 ${photos.size}개`);
  return data;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await check();
}
