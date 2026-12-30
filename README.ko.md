<p align="center"><img src="assets/banner.svg" alt="Sysruna tiltmo banner" width="100%"></p>

# Sysruna / tiltmo (틸트모)

고개·스마트폰·마우스 기울기(`tilt`)에 맞춰 입체 화면이 반응하는 **Kooima(2008) 비대칭 원근 투영 기반 무안경 3D 공간 뷰포트 런타임**입니다. **휘발성 RAM 전용 눈 좌표 처리**와 **한국 빛공해·옥외광고물·개인정보(PIPA) 규제 가드레일**을 코드 수준에 내장했습니다.

[English README](README.md) · [에이전트 스펙 (`llms.txt`)](llms.txt) · [한국 법규 문서](docs/LEGAL_COMPLIANCE_KR.md) · [소개 페이지](https://www.sysruna.com/oss/tiltmo)

## 핵심 기능
- **Kooima(2008) 실시간 오프액시스 투영 (`packages/core`)**: `z = 0` 유리면 픽셀 고정 불변성 및 5종 런타임 불변식 가드(`metersToScene`, 종횡비, `plane_scale=[1,1,1]`, 스카이박스 차단, 단안 팝아웃 `z <= 0` 클램핑, 민감도 `0.55`).
- **휘발성 RAM 전용 프라이버시 (`packages/tracker`)**: 원시 영상 프레임·478 랜드마크·블렌드셰이프·식별 ID 유입 차단(`eye-pose-ephemeral.schema.json`), `63mm` IPD 핀홀 보정, `LIVE_STREAM` 프레임 드롭 게이트 및 iOS 자이로 폴백.
- **디스플레이 보정 & 선택형 VRM (`packages/render-three`, `render-vrm`)**: LG `55EW5G-V` 비대칭 베젤(`121.7mm`)·번인 드리프트, 고Gain 필름 핫스팟 LUT, 무오염 MIT VRM 어댑터.
- **한국 3중 법규 자동 가드레일 (`packages/compliance`)**: 조명환경관리구역 1~4종 천문시계 자동 디밍, 교통신호기 30m 이내 점멸·신호색 제한, 2026년 12월 개인정보위 가이드라인 기반 작동 표시등 상태 머신(Fail-Closed) 및 안내판 생성기.
