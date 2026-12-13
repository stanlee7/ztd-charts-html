# ztd-charts-html

React 없이 일반 HTML에서 [ztd-charts](https://github.com/Junhan2/ztd-charts) 차트를 쓰게 해 주는 파일 하나짜리 번들이에요. 차트 설정은 ztd-charts 공식 JSON spec을 그대로 써요. 기본은 흰 테마, 한국어(ko-KR) 숫자 표기예요.

## 사용법

1. `<head>`나 `</body>` 앞에 `<script src="https://cdn.jsdelivr.net/gh/stanlee7/ztd-charts-html@main/dist/ztd-charts-html.js"></script>`를 넣어요.
2. 차트 자리에 `<div data-ztd-chart>{ JSON spec }</div>`를 넣으면 페이지가 열릴 때 그려져요.
3. 코드로 그리고 싶으면 `ZtdCharts.render("#차트", spec, { theme: "light", locale: "ko-KR" })`를 불러요. 새로 추가한 칸은 `ZtdCharts.scan()`으로 그려요.

spec 형식: [llms.txt](https://charts.ztd.app/llms.txt), [JSON Schema](https://unpkg.com/ztd-charts/schema/chart-spec.schema.json). 예시는 `examples/my-dashboard.html`.

## 수강생 보드

`board/index.html`을 열고 마음에 드는 카드를 누르면 프롬프트가 복사돼요. AI 채팅에 붙여 넣고 맨 끝 `내 데이터:` 자리에 엑셀 표를 붙이면 돼요. 보드 주소: https://stanlee7.github.io/ztd-charts-html/board/

## 아이디어 보드

자율 실습 시간에 뭘 만들지 막힐 때 여는 보드예요. 형태 15가지와 직무 8개로 걸러 보고, 카드 안 미리보기를 눌러 본 뒤 프롬프트를 복사해 AI 채팅에 붙여 넣어요.
아이디어 보드 주소: https://stanlee7.github.io/ztd-charts-html/ideas/
건설 현장 보드 주소: https://stanlee7.github.io/ztd-charts-html/construction/
IT 인프라 서비스 회사 보드 주소: https://stanlee7.github.io/ztd-charts-html/it-infra/
공공기관 기업지원 보드 주소: https://stanlee7.github.io/ztd-charts-html/public-support/

## 다시 만들기

```bash
npm install
npm run build   # dist/ztd-charts-html.js
```

## 라이선스

MIT. 차트 본체는 Junhan2의 [ztd-charts](https://github.com/Junhan2/ztd-charts)(MIT)이고, 이 저장소는 그 위에 HTML 래퍼와 보드를 얹었어요. 원저작권 표기와 래퍼 저작권(이규동)은 `LICENSE`에 있어요.
