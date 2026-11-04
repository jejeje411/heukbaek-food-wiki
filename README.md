# 흑백요리사 요리 위키

가장 최근의 페이지형 HTML 시안을 그대로 가져온 로컬 Cursor 프로젝트입니다. 표지에서 들어가기를 누르면 위키가 열리고, 요리와 셰프는 각각 전체 상세 화면으로 이동합니다.

## 로컬에서 열기

1. Cursor 데스크톱 앱에서 이 폴더를 엽니다.
2. Cursor 터미널에서 `npm run dev`를 실행합니다.
3. 표시되는 `http://127.0.0.1:5180/` 주소를 엽니다.

Node.js 20 이상이 필요합니다. 외부 패키지를 사용하지 않아 `npm install` 없이 실행할 수 있습니다. 로컬 프로젝트로 작업하되, Cursor AI 기능 사용에는 Cursor 서비스 연결이 필요합니다.

## 수정하는 파일

| 파일 | 역할 |
| --- | --- |
| `src/index.html` | 표지와 각 화면의 기본 구성 |
| `src/style.css` | 기본 디자인 |
| `src/monochrome.css` | 흑백 디자인과 게임 화면 |
| `src/pages.css` | 표지와 전체 상세 화면 |
| `src/data.js` | 노션에서 가져온 요리와 셰프 정보 |
| `src/app.js` | 요리 목록, 검색, 필터, 상세 정보 |
| `src/pages.js` | 화면 이동, 주소, 뒤로가기 |
| `src/extras.js` | 퀴즈, 최애 선택, 개발자 비하인드 |
| `src/assets/` | 요리 이미지 |

`src/`를 수정하고 `npm run check`로 데이터, 이미지, 스크립트를 확인합니다. `npm run build`는 배포용 파일을 `dist/`에 생성합니다. `npm run preview`는 그 결과를 `http://127.0.0.1:4180/`에서 보여줍니다. 생성된 `dist/`를 직접 편집하지 마세요.

## 현재 포함된 내용

- 2026년 10월 30일 기준의 노션 자료를 담은 최신 HTML 화면
- 요리 기록 269개, 셰프 소개 23개, 사진이 있는 기록 259개
- 시즌, 흑백 구분, 라운드, 검색, 저장 필터
- 요리별 전체 상세 화면과 셰프 소개 연결
- 화제의 요리 별 표시와 근거 출처
- 식당과 레시피를 통한 실제 요리 경험 안내
- 요리 이름 퀴즈, 최애 요리와 셰프 선택, 개발자 비하인드

하나의 요리가 흑수저와 백수저 기록에 함께 있을 수 있습니다. 269개는 등록 기록 수입니다. 사진이 없는 10개는 기존 시안의 상태를 유지했습니다. 최애 선택, 저장, 퀴즈 최고 기록은 현재 브라우저에 저장됩니다. 여러 사용자의 투표를 합산하는 서버 기능은 아직 없습니다.

## GitHub 및 배포

공개 저장소는 [jejeje411/heukbaek-food-wiki](https://github.com/jejeje411/heukbaek-food-wiki)입니다. 사이트 주소는 [흑백요리사 요리 위키](https://jejeje411.github.io/heukbaek-food-wiki/)입니다.

기존 BM 계정과 분리하기 위해 `tools/github.mjs`를 사용합니다. `npm run github:login`으로 이 프로젝트에 로그인하고 `npm run github:status`로 계정을 확인합니다. 프로젝트 전용 로그인 설정은 Git 내부 폴더에 보관하며 저장소에 포함되지 않습니다. 브라우저에서는 `jejeje411`을 선택하세요. Git 인증 설정을 묻는 질문이 나타나면 No를 선택합니다.

GitHub 명령은 `node tools/github.mjs api ...`, `node tools/github.mjs repo ...`처럼 실행하세요. 이 경로는 실제 로그인 계정이 `jejeje411`인지 확인한 뒤 실행합니다. 기본 `gh` 로그인이나 다른 프로젝트의 전역 인증을 바꾸지 마세요.

배포용 결과물은 정적 파일이며 GitHub Pages에 공개합니다. 기존 시안의 Sites 식별자와 원격 저장소 설정은 이 프로젝트에 가져오지 않았습니다.

`.github/workflows/pages.yml`이 GitHub Pages 배포 구성입니다. `jejeje411` 계정의 저장소에서 수동 실행할 때만 배포합니다. 코드 수정 후 검사와 커밋을 마치고 `git push`로 올린 뒤, `node tools/github.mjs workflow run pages.yml --ref main`으로 배포합니다. 또는 저장소 Actions의 Publish food wiki를 실행하세요. 코드를 올리는 것만으로 배포가 실행되지는 않습니다. [GitHub 공식 배포 예제](https://github.com/actions/starter-workflows/blob/main/pages/static.yml)

GitHub Free에서 Pages를 쓰려면 공개 저장소가 필요하며, Pages 사이트는 공개됩니다. [GitHub 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## 원본

[팀 노션](https://app.notion.com/p/3f2ff0567df880e19266e1e709bfd3d8)의 기존 수집 자료입니다. 식당과 레시피, 회차, 방송 관련 사실 및 이미지의 출처 링크는 각 상세 화면에 보존되어 있습니다. 노션에 새로 쓴 내용을 자동 동기화하는 기능은 없습니다.
