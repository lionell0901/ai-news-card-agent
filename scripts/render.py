#!/usr/bin/env python3
"""
AI News Card Renderer
HTML 슬라이드를 PNG 이미지로 변환

사용법:
    python render.py [input_dir] [output_dir]
    python render.py ./output/240125/slides ./output/240125/cards
"""

import os
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("❌ playwright가 설치되어 있지 않습니다.")
    print("   pip install playwright && playwright install chromium")
    sys.exit(1)

CONFIG = {
    "width": 1080,
    "height": 1080,
    "scale": 2,  # 레티나 대응
    "timeout": 5000,
    "font_load_delay": 1500
}


def render_slides(input_dir: str, output_dir: str) -> dict:
    """HTML 슬라이드를 PNG로 렌더링"""

    input_path = Path(input_dir)
    output_path = Path(output_dir)

    # 디렉토리 확인
    if not input_path.exists():
        print(f"❌ 입력 디렉토리를 찾을 수 없습니다: {input_dir}")
        sys.exit(1)

    # 출력 디렉토리 생성
    output_path.mkdir(parents=True, exist_ok=True)

    # HTML 파일 목록
    html_files = sorted([f for f in input_path.iterdir() if f.suffix == '.html'])

    if not html_files:
        print(f"❌ HTML 파일을 찾을 수 없습니다: {input_dir}")
        sys.exit(1)

    print(f"🎨 {len(html_files)}개 슬라이드 렌더링 시작...\n")

    success = 0
    failed = 0

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={
            "width": CONFIG["width"],
            "height": CONFIG["height"]
        })

        for i, html_file in enumerate(html_files, 1):
            png_file = html_file.stem + '.png'
            png_path = output_path / png_file

            try:
                print(f"  [{i}/{len(html_files)}] {html_file.name}...")

                # HTML 로드
                page.goto(f"file://{html_file.absolute()}", wait_until="networkidle")

                # 웹폰트 로딩 대기
                page.evaluate("() => document.fonts.ready")
                page.wait_for_timeout(CONFIG["font_load_delay"])

                # 스크린샷 캡처
                page.screenshot(path=str(png_path), type="png")

                print(f"       ✅ → {png_file}")
                success += 1

            except Exception as e:
                print(f"       ❌ 실패: {e}")
                failed += 1

        browser.close()

    # 결과 요약
    print(f"\n{'─' * 40}")
    print(f"📊 렌더링 완료")
    print(f"   ✅ 성공: {success}개")
    if failed > 0:
        print(f"   ❌ 실패: {failed}개")
    print(f"   📁 출력: {output_dir}")

    return {"success": success, "failed": failed}


if __name__ == "__main__":
    args = sys.argv[1:]
    input_dir = args[0] if len(args) > 0 else "./slides"
    output_dir = args[1] if len(args) > 1 else "./cards"

    result = render_slides(input_dir, output_dir)
    sys.exit(1 if result["failed"] > 0 else 0)
