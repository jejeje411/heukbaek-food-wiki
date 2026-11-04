import { cp, mkdir, realpath, rm, lstat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { check, projectRoot, sourceRoot } from './check.mjs';

await check();
const output = path.join(projectRoot, 'dist');
try {
  if ((await lstat(output)).isSymbolicLink() || await realpath(output) !== output) {
    throw new Error('dist 폴더가 다른 위치를 가리킵니다. 빌드를 중단합니다.');
  }
  await rm(output, { recursive: true });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
await mkdir(output, { recursive: true });
await cp(sourceRoot, output, { recursive: true });
await writeFile(path.join(output, '.nojekyll'), '');
console.log('배포용 파일 생성 완료: dist/');
