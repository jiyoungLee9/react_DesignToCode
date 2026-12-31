import { defineConfig, devices } from '@playwright/test';

// Chromium으로만 검사한다 (프로젝트정보 D-01).
// test:a11y는 업무 화면만 가볍게, test:full은 @full과 가이드(tests/guide)까지 모두 실행한다.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // 브라우저를 많이 켜면 컴퓨터가 버거워지고 시간 초과가 생긴다
  workers: 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});
