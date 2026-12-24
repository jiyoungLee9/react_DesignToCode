import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SCSS는 Vite가 sass 패키지로 처리한다. 호스팅 base 경로는 배포 방식을 정할 때 지정한다.
export default defineConfig({
  plugins: [react()],
  build: {
    // 경로에 ASCII가 아닌 글자(한글 등)가 있으면 Node 24.12.0의 fs.rmSync가 비정상 종료해 Vite의 dist 비우기가 실패한다
    // (Windows에서 확인). 그래서 Vite의 비우기를 끄고 package.json "clean"(fs.promises.rm)으로 먼저 지운다.
    // 01.doc/환경구성가이드.md 문제 해결 참고.
    emptyOutDir: false,
  },
});
