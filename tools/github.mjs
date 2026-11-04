import { spawn, spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Keep this project's login separate from the existing BM GitHub account.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gitDirectory = spawnSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: root, encoding: 'utf8' });
if (gitDirectory.status !== 0) throw new Error('먼저 이 폴더에 Git 저장소를 만들어주세요.');
const profile = path.join(gitDirectory.stdout.trim(), 'gh-profile');
const env = { ...process.env, GH_CONFIG_DIR: profile, GH_REPO: 'jejeje411/heukbaek-food-wiki' };
delete env.GH_TOKEN;
delete env.GITHUB_TOKEN;
const [command, ...rest] = process.argv.slice(2);
if (!command) throw new Error('login, status 또는 GitHub 명령을 입력하세요.');
const run = args => new Promise((resolve, reject) => {
  const child = spawn('gh', args, { cwd: root, env, stdio: 'inherit' });
  child.on('error', reject);
  child.on('exit', code => resolve(code ?? 1));
});
if (command === 'credential') {
  // This mode is called by Git. Its output goes directly to Git, never to a log.
  process.exitCode = await run(['auth', 'git-credential', ...rest]);
} else if (command === 'status') {
  process.exitCode = await run(['auth', 'status', '--hostname', 'github.com', '--no-refresh', '--json', 'hosts', '--jq', '.hosts | add | map({login,active,state})']);
} else if (command === 'login') {
  await mkdir(profile, { recursive: true, mode: 0o700 });
  env.GH_BROWSER = '/usr/bin/false';
  console.log('이 프로젝트 전용 GitHub 로그인입니다. 기존 BM 로그인 설정은 유지됩니다.');
  console.log('Git 인증 설정을 묻는 질문에서는 No를 선택하세요. 이 저장소 안에서 따로 연결합니다.');
  process.exitCode = await run(['auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web', '--scopes', 'workflow']);
} else {
  const account = spawnSync('gh', ['api', 'user', '--jq', '.login'], { cwd: root, env, encoding: 'utf8' });
  if (account.status !== 0 || account.stdout.trim().toLowerCase() !== 'jejeje411') {
    throw new Error('이 프로젝트에 jejeje411 계정으로 로그인한 뒤 다시 실행하세요. npm run github:login');
  }
  process.exitCode = await run([command, ...rest]);
}
