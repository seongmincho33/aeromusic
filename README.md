# ✈️ aeromusic — Avionix MX-1900

> 항공기 콕핏(조종석) 계기판 컨셉의 데스크톱 음악 플레이어

비행기 조종석의 MFD(다기능 디스플레이), 아날로그 계기, 어넌시에이터 패널을 그대로 옮겨온 UI로 음악을 재생합니다. Tauri 2 + React 18 기반의 네이티브 데스크톱 앱입니다.

![Avionix MX-1900 cockpit UI](design_reference/smjo-music/screenshots/check2.png)

## 주요 기능

### 🎛️ 콕핏 UI
- **PFD/MFD** — 인공 수평의(horizon) 배경 위에 재생 정보, LRC 가사 싱크, 스펙트럼 분석기, 앨범 커버를 소프트키(OSB)로 전환
- **아날로그 계기** — BPM 타코미터, L/R 출력 VU 미터(dB), 마스터 볼륨, 트랙 커서, 비트레이트 고도계, 샘플레이트 게이지
- **7밴드 파라메트릭 EQ** + BASS/TREBLE/BAL/REV 노브
- **어넌시에이터 패널** — PLAY/PAUSE/SHFL/RPT/MUTE 등 상태 경고등
- **트랜스포트 패널** — 재생/정지/이전/다음, 셔플, 반복, 가사, 스펙트럼 토글
- **플라이트 데이터 레코더** — 경과/잔여 시간, 볼륨, BPM, 트랙 번호 + 점프 키패드

### 📚 라이브러리
- 로컬 `music/` 폴더의 mp3 자동 스캔 (릴리즈 빌드는 앱 데이터 디렉터리 사용)
- 같은 이름의 `.lrc`(가사 싱크), `.jpg`(커버) 파일 자동 매칭

### 📡 YouTube 임포트
- URL 입력 시 `yt-dlp` + `ffmpeg`로 음원을 추출해 라이브러리에 바로 추가, 다운로드 진행률 표시

### 🤖 AI Wingman (Claude 연동)
- **RECON 스캔** — 현재 트랙 기준 유사/무드/장르/와일드 모드로 다음 곡 추천 (디바운스 + 캐시)
- **코파일럿 챗** — MFD에서 `claude` CLI와 스트리밍 대화, 라이브러리 파일 조작 후 자동 리스캔

## 기술 스택

| 영역 | 기술 |
|---|---|
| 셸 | Tauri 2 (Rust) |
| 프론트엔드 | React 18, TypeScript, Vite 5 |
| 상태 관리 | Zustand 5 |
| 아키텍처 | FSD (Feature-Sliced Design) — `app / pages / widgets / features / entities / shared` |

## 요구 사항

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/tools/install) (Tauri 2 빌드용)
- 선택 (PATH에 있으면 자동 감지):
  - [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) + [`ffmpeg`](https://ffmpeg.org/) — YouTube 임포트
  - [`claude`](https://claude.com/claude-code) CLI — AI Wingman / 코파일럿 챗

## 시작하기

```bash
git clone https://github.com/seongmincho33/aeromusic.git
cd aeromusic
npm install

# 개발 모드 (네이티브 앱)
npm run tauri:dev

# 릴리즈 빌드
npm run tauri:build
```

> 개발 모드에서는 프로젝트 루트의 `music/` 폴더에 mp3를 넣으면 라이브러리에 표시됩니다. (이 폴더는 git에 포함되지 않습니다)

## 프로젝트 구조

```
src/
├── app/          # 엔트리, 전역 마운트 (App, AudioMount)
├── pages/        # 콕핏 페이지 레이아웃
├── widgets/      # MFD, 계기 패널, EQ, 트랜스포트 등 화면 블록
├── features/     # 재생 제어, 가사 싱크, YT 임포트, Claude 챗, AI Wingman
├── entities/     # 트랙/라이브러리/재생/오디오 엔진/코파일럿 스토어
└── shared/       # 공용 UI(다이얼, 노브, 스위치, 베젤), 유틸, 디자인 토큰
src-tauri/        # Rust 백엔드 — 라이브러리 스캔, yt-dlp/claude 프로세스 관리
```

## 라이선스

개인 프로젝트입니다.
