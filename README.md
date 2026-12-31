# 스틸아워 (5.9)

시간이 멈춘 도시에서 마지막 한 팀만 빠져나가는 쿼터뷰 제작 생존 배틀로얄. 이야기, 캐릭터, 규칙, 맵, 아이콘, 소리는 이 게임을 위해 새로 만들었다. 캐릭터의 몸과 동작, 건물 모델은 아래의 무료 에셋을 고쳐 썼다.

- 캐릭터 62명, 무기 132종(여덟 명은 세 가지). 처음 8명으로 시작해 동전과 초대장으로 맞이한다(실제 돈과 뽑기 없음)
- 24명: 솔로 / 듀오 / 스쿼드. 빈자리는 봇
- 정규 판 30~34분, 빠른 판 약 20분
- 다른 놀이: 떠돌이 종 난투, 불씨 나르기, 태엽 수레, 톱니 모으기, 종 쟁탈전, 결투장, 밤샘 경비, 연습장
- 처음이면 연습장에서 8단계 첫 수업
- 장비와 동선을 직접 짜서 저장하고 코드로 나눈다
- 방 코드로 친구 최대 6명까지. PC와 안드로이드가 같은 방에서 플레이
- 기획서: [docs/GDD.md](docs/GDD.md)

## 개발

    npm install
    npm run dev        # 개발 서버
    npm test           # 규칙과 친구 방 검사
    npm run soak -- 10 # 모드별 봇전 10판
    npm run build

| 위치 | 내용 |
|---|---|
| `src/sim` | 게임 규칙. 화면 없이 돌아간다. 수치는 `data.ts` |
| `src/net` | 방장 계산 방식의 온라인 |
| `src/render`, `src/ui` | 3D 화면, 메뉴, HUD |
| `android` | APK 포장 |

## 배포

`main`에 올리면 GitHub Actions가 검사 후 APK를 만들어 Releases에 올린다. PC판 웹 배포는 Settings > Pages > Source를 GitHub Actions로 바꾸면 켜진다.

기존 앱 위에 업데이트하려면 서명 키가 매번 같아야 한다. Secrets에 `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`를 넣는다. 없으면 시험용 키로 서명하며, 새 버전을 설치할 때 이전 앱을 지워야 한다.

## 온라인의 한계

연결에는 무료 공개 서비스(PeerJS)를 쓴다. 방장이 나가면 판이 끝나고, 일부 통신망에서는 연결되지 않는다.

## 에셋 출처

- 도해온, 리브, 모란의 모델과 동작: 직접 제작. `tools/models`의 스크립트로 만든다.
- 그 밖의 3D 모델과 동작: [KayKit](https://www.kaylousberg.com) (Kay Lousberg, CC0). 색과 장식을 바꾸고 `tools/pack-models.mjs`로 묶었다.
- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL 1.1, `public/fonts/LICENSE.txt`)
- 제목 글꼴: [Black Han Sans](https://github.com/zesstype/Black-Han-Sans) (SIL OFL 1.1, `public/fonts/BlackHanSans-OFL.txt`)
- 스킬 그림(`src/ui/icons.ts`)과 아이템 그림(`src/render/itemart.ts`)은 이 게임을 위해 직접 만들었다.
