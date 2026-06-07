#!/bin/zsh -l
# ✈️ DDALKKAK — 더블클릭 한 번으로 Avionix MX-1900 이륙
# Finder에서 이 파일을 더블클릭하면 앱이 실행됩니다.

# Finder에서 실행 시 homebrew PATH가 없을 수 있어 보강
export PATH="/opt/homebrew/bin:$PATH"

cd "$(dirname "$0")"

# 이미 떠 있으면 중복 실행 방지
if pgrep -f "target/debug/smjo-music" > /dev/null; then
  echo "✈️  이미 비행 중입니다. (실행 중인 앱이 있어요)"
  exit 0
fi

# 첫 실행이면 의존성 설치
if [ ! -d node_modules ]; then
  echo "📦 첫 비행 준비: npm install 실행 중..."
  npm install || { echo "✕ npm install 실패"; read -k 1 "?아무 키나 누르면 닫힙니다..."; exit 1; }
fi

echo "✈️  Avionix MX-1900 이륙 준비 중... (잠시 후 앱 창이 열립니다)"
nohup npm run tauri:dev > /tmp/aeromusic-dev.log 2>&1 &
disown

echo "🛫 이륙 완료! 이 터미널 창은 닫아도 됩니다."
echo "   (앱 종료는 앱 창에서 Cmd+Q)"
sleep 2
