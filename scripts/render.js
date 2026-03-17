#!/usr/bin/env node
/**
 * AI News Card Renderer
 * HTML 슬라이드를 PNG 이미지로 변환
 *
 * 사용법:
 *   node render.js [input_dir] [output_dir]
 *   node render.js ./output/240125/slides ./output/240125/cards
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  width: 1080,
  height: 1080,
  scale: 2,  // 레티나 대응
  timeout: 5000,
  fontLoadDelay: 1500
};

async function renderSlides(inputDir, outputDir) {
  // 디렉토리 확인
  if (!fs.existsSync(inputDir)) {
    console.error(`❌ 입력 디렉토리를 찾을 수 없습니다: ${inputDir}`);
    process.exit(1);
  }

  // 출력 디렉토리 생성
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // HTML 파일 목록
  const htmlFiles = fs.readdirSync(inputDir)
    .filter(f => f.endsWith('.html'))
    .sort();

  if (htmlFiles.length === 0) {
    console.error(`❌ HTML 파일을 찾을 수 없습니다: ${inputDir}`);
    process.exit(1);
  }

  console.log(`🎨 ${htmlFiles.length}개 슬라이드 렌더링 시작...\n`);

  // 브라우저 실행
  const browser = await chromium.launch({
    headless: true
  });

  const page = await browser.newPage();
  await page.setViewportSize({
    width: CONFIG.width,
    height: CONFIG.height
  });

  let success = 0;
  let failed = 0;

  for (let i = 0; i < htmlFiles.length; i++) {
    const htmlFile = htmlFiles[i];
    const htmlPath = path.resolve(inputDir, htmlFile);
    const pngFile = htmlFile.replace('.html', '.png');
    const pngPath = path.join(outputDir, pngFile);

    try {
      console.log(`  [${i + 1}/${htmlFiles.length}] ${htmlFile}...`);

      // HTML 로드
      await page.goto(`file://${htmlPath}`, {
        waitUntil: 'networkidle',
        timeout: CONFIG.timeout
      });

      // 웹폰트 로딩 대기
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(CONFIG.fontLoadDelay);

      // 스크린샷 캡처
      await page.screenshot({
        path: pngPath,
        type: 'png',
        scale: 'device'
      });

      console.log(`       ✅ → ${pngFile}`);
      success++;

    } catch (error) {
      console.error(`       ❌ 실패: ${error.message}`);
      failed++;
    }
  }

  await browser.close();

  // 결과 요약
  console.log(`\n${'─'.repeat(40)}`);
  console.log(`📊 렌더링 완료`);
  console.log(`   ✅ 성공: ${success}개`);
  if (failed > 0) {
    console.log(`   ❌ 실패: ${failed}개`);
  }
  console.log(`   📁 출력: ${outputDir}`);

  return { success, failed };
}

// CLI 실행
const args = process.argv.slice(2);
const inputDir = args[0] || './slides';
const outputDir = args[1] || './cards';

renderSlides(inputDir, outputDir)
  .then(({ failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch(error => {
    console.error('렌더링 오류:', error);
    process.exit(1);
  });
