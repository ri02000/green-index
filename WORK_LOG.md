# 아로마하루 · 영구 작업 일지
이 파일은 날짜순 추가 기록용이다. 과거 기록을 지우거나 나중에 확인된 사실로 몰래 바꾸지 않는다. 상세 과거 내역은 [README.md](README.md), [Git 커밋 이력](https://github.com/ri02000/green-index/commits/main/), audits/, verification/, 사진 수집 보고서 참조. 아래는 2026-12-08에 확인한 커밋 제목을 근거로 재구성한 초기 기록이며 실제 시각 검수 결과가 아니다.

## 2026-12-08 KST · 기존 작업 이력
| 시간 | 커밋 | 저장소 기록 |
|---|---|---|
| 10:53 | [da48112](https://github.com/ri02000/green-index/commit/da48112780d6fe0a477aa1e9f979da2bf06e1bcb) | 비오일 사진 여백 개선 |
| 10:59 | [c2f4ebe](https://github.com/ri02000/green-index/commit/c2f4ebe2fb181f825e42e8c2dec5f69a4e26fa20) | 물방울 내장 사진 7개 교체 |
| 11:31 | [788fac2](https://github.com/ri02000/green-index/commit/788fac24117cecf81675e6770713d9f9dd1abebd) | 다이아몬드 키트 및 플러스 사진 정렬/확대 |
| 11:35 | [ed9a5ba](https://github.com/ri02000/green-index/commit/ed9a5ba33f7525039437792865a2f0c1a9040eb6) | 다이아몬드 플러스 잘림 수정 |
| 11:49 | [b802e00](https://github.com/ri02000/green-index/commit/b802e005f62b15598ccea246033dd75f5927e19e) | 제품 사진 24개 외곽 측정 기반 확대 |
| 12:33 | [f36b2f4](https://github.com/ri02000/green-index/commit/f36b2f46fbbe3cf777943989d55f7b30538113fa) | 손상/물방울 중복 사진 4개 교체 |
| 12:35 | [6d62b2a](https://github.com/ri02000/green-index/commit/6d62b2a3f7cd94947711abf7a395fffeea01913b) | SS 초콜릿 키트 원본 교체 |
| 12:48 | [d0f3cb1](https://github.com/ri02000/green-index/commit/d0f3cb10f11db9b35cafe972af34c2d91e7c4ba0) | 모바일 카드 높이 및 세로 사진 제한 수정 |

## 2026-12-08 · 장기 인수인계 체계 수립
- 사용자 요청: 채팅방이 자주 닫혀도 오늘의 작업을 미래의 담당자가 이어받도록 GitHub에 영구 기록.
- 기존 AGENTS/README와 최신 main, CSV, Pages 배포 결과를 확인. 348개 고유 SKU, 로컬 사진 경로 348개, 공유 승인 25개. 실제 사진/화면 전수 검증은 하지 않음.
- HANDOFF.md에 현재 상태 및 미완료 작업, WORK_LOG.md에 날짜별 작업 이력, AGENTS.md에 작업 시작/종료 의무, README.md 첫 부분에 진입 링크를 추가. 이전 기록 보존.
- 이번 문서 변경은 제품 데이터, 사진, CSS/JS 및 웹사이트 동작을 변경하지 않는다.
- 다음 작업: 10mL 롤온 전수 크기 규격화 및 모바일/PC/공유 화면 실검수. 상세 후보와 완료 조건은 HANDOFF.md 참조.

## 다음 기록 작성 양식
- 날짜/시간(KST), 담당, 사용자 요청 및 결정
- 변경 파일·SKU·이유·이전/이후 값
- 실제 실행한 검사와 결과, 수치와 근거
- main 반영 커밋 및 Pages 배포 링크(없으면 미반영/미확인)
- 실제 화면 검수 기기/뷰포트 및 결과(없으면 미검증)
- 미완료·차단 사유·보류한 판단과 다음 작업

## 2026-12-08 · 10mL 롤온 규격화 구현
- 요청: 키즈·살루벨·비커밍 터치 등 모든 같은 형태의 10mL 병을 모바일/PC/공유 화면에서 통일.
- 원인: 기존 oilSize 카테고리 제한으로 키즈/스페셜 오퍼 8개 제외, 기존 어두운 픽셀 위주 검출은 밝은 캡을 제외할 수 있음.
- 변경: index.html/share.html 동일 로직, 25 SKU 분류·밝은 병뚜껑 외곽 검출·134/168 CSS px 목표·비율/하단 정렬·리사이즈 관찰·안전한 fallback. 기존 원본과 상품 데이터 유지. AGENTS/HANDOFF 갱신.
- 검증: 각 페이지 인라인 JS 구문 컴파일 성공, 348개 DATA 변경 없음, 대상 25개 및 5/15mL 분류 유지 확인, 합성 이미지 4가지의 외곽 검출 통과. 실제 상품 원본 이미지와 실기기 렌더링 검증은 미완료이며 배포 상태는 Actions 확인 필요. 다음: 실제 사진 25개 크기·하단·잘림 및 카드 높이 검수.

## 2026-12-08 · 추가 사진 요청 목록
- 기존 오버레이 검수와 교체 이력 및 최신 DATA 대조. 미교체 원본 요청 4개와 구성 검토 1개를 HANDOFF.md에 추가. 사용자 외출 중으로 원본 수령 대기. 실제 교체 및 전체 사진 전수 검수 미실시. 이번 변경은 문서만 수정.
