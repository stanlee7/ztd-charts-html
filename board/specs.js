// 수강생 보드 카드 목록. 숫자는 모두 가상의 예시입니다.
window.BOARD_CARDS = [
  {
    name: "라인 차트", use: "월별 매출을 작년과 비교",
    spec: {"type":"line","data":[{"month":"1월","year":"작년","sales":3.1},{"month":"1월","year":"올해","sales":3.4},{"month":"2월","year":"작년","sales":2.9},{"month":"2월","year":"올해","sales":3.6},{"month":"3월","year":"작년","sales":3.3},{"month":"3월","year":"올해","sales":4.1},{"month":"4월","year":"작년","sales":3.5},{"month":"4월","year":"올해","sales":4.4},{"month":"5월","year":"작년","sales":3.6},{"month":"5월","year":"올해","sales":4.9},{"month":"6월","year":"작년","sales":3.4},{"month":"6월","year":"올해","sales":5.2}],"encoding":{"x":"month","y":"sales","series":"year"},"options":{"locale":"ko-KR","unit":"억","highlight":"올해"},"card":{"title":"월별 매출","subtitle":"상반기 매출(억 원), 작년과 비교","takeaway":"6월 매출이 작년보다 53% 높아요","legend":"auto"}}
  },
  {
    name: "막대 차트", use: "주간 업무 처리량을 요일별로",
    spec: {"type":"bar","data":[{"day":"월","state":"완료","count":42},{"day":"월","state":"보류","count":9},{"day":"화","state":"완료","count":51},{"day":"화","state":"보류","count":7},{"day":"수","state":"완료","count":48},{"day":"수","state":"보류","count":12},{"day":"목","state":"완료","count":56},{"day":"목","state":"보류","count":6},{"day":"금","state":"완료","count":38},{"day":"금","state":"보류","count":15}],"encoding":{"x":"day","y":"count","series":"state"},"options":{"locale":"ko-KR","layout":"stacked","highlight":"보류","unit":"건"},"card":{"title":"주간 업무 처리량","subtitle":"요일별 처리 건수(건)","takeaway":"금요일 보류가 15건으로 가장 많아요","legend":"auto"}}
  },
  {
    name: "영역 차트", use: "채널별 유입이 전체 안에서 어떻게 변하는지",
    spec: {"type":"area","data":[{"month":"7월","channel":"검색","visits":1200},{"month":"7월","channel":"인스타","visits":600},{"month":"7월","channel":"블로그","visits":450},{"month":"7월","channel":"직접","visits":380},{"month":"8월","channel":"검색","visits":1260},{"month":"8월","channel":"인스타","visits":820},{"month":"8월","channel":"블로그","visits":470},{"month":"8월","channel":"직접","visits":390},{"month":"9월","channel":"검색","visits":1230},{"month":"9월","channel":"인스타","visits":1050},{"month":"9월","channel":"블로그","visits":440},{"month":"9월","channel":"직접","visits":410},{"month":"10월","channel":"검색","visits":1310},{"month":"10월","channel":"인스타","visits":1380},{"month":"10월","channel":"블로그","visits":460},{"month":"10월","channel":"직접","visits":420}],"encoding":{"x":"month","y":"visits","series":"channel"},"options":{"locale":"ko-KR","stack":"stacked","highlight":"인스타","unit":"명"},"card":{"title":"채널별 유입","subtitle":"월별 방문자(명)","takeaway":"인스타 유입이 넉 달 만에 두 배 넘게 늘었어요","legend":"auto"}}
  },
  {
    name: "도넛 차트", use: "부서별 비용 비중",
    spec: {"type":"donut","data":[{"dept":"영업","cost":4200},{"dept":"마케팅","cost":3100},{"dept":"개발","cost":2600},{"dept":"인사","cost":900},{"dept":"총무","cost":700}],"encoding":{"label":"dept","value":"cost"},"options":{"locale":"ko-KR","centerLabel":"총비용(만 원)","highlight":"영업"},"card":{"title":"부서별 비용","subtitle":"3분기 비용 비중","takeaway":"영업이 전체 비용의 37%를 써요","legend":"auto"}}
  },
  {
    name: "퍼널 차트", use: "영업 단계별로 얼마나 빠지는지",
    spec: {"type":"funnel","data":[{"stage":"문의","count":320},{"stage":"상담","count":184},{"stage":"제안서","count":96},{"stage":"견적","count":61},{"stage":"계약","count":27}],"encoding":{"label":"stage","value":"count"},"options":{"locale":"ko-KR","unit":"건"},"card":{"title":"영업 파이프라인","subtitle":"단계별 건수(건)","takeaway":"문의에서 상담으로 갈 때 43%가 빠져요"}}
  },
  {
    name: "게이지", use: "연간 목표 대비 달성률 하나",
    spec: {"type":"gauge","data":[{"label":"연간 매출 달성률","value":78,"target":100}],"encoding":{"value":"value","target":"target"},"options":{"locale":"ko-KR","label":"달성률","unit":"%"},"card":{"title":"연간 목표 달성","subtitle":"11월 말 기준 매출 목표(%)","takeaway":"남은 한 달에 22%p를 채워야 해요"}}
  },
  {
    name: "불릿 차트", use: "여러 KPI를 목표선과 함께",
    spec: {"type":"bullet","data":[{"kpi":"매출(억)","actual":27.4,"target":30,"poor":18,"ok":25,"good":34},{"kpi":"신규 고객(명)","actual":128,"target":150,"poor":80,"ok":120,"good":180},{"kpi":"재계약률(%)","actual":86,"target":80,"poor":60,"ok":75,"good":95},{"kpi":"만족도(점)","actual":4.3,"target":4.5,"poor":3.5,"ok":4,"good":5}],"encoding":{"label":"kpi","value":"actual","target":"target"},"options":{"locale":"ko-KR","ranges":["poor","ok","good"]},"card":{"title":"하반기 KPI","subtitle":"실적과 목표(세로선)","takeaway":"재계약률만 목표를 넘었어요"}}
  },
  {
    name: "방사형 막대", use: "팀별 목표 달성률을 한눈에",
    spec: {"type":"radialBar","data":[{"team":"영업1팀","rate":92},{"team":"영업2팀","rate":74},{"team":"마케팅팀","rate":81},{"team":"CS팀","rate":63}],"encoding":{"label":"team","value":"rate"},"options":{"locale":"ko-KR","unit":"%","format":"integer"},"card":{"title":"팀별 목표 달성률","subtitle":"4분기 중간 점검(%)","takeaway":"영업1팀이 92%로 가장 앞서요"}}
  },
  {
    name: "폭포 차트", use: "지난달에서 이번 달로 바뀐 이유",
    spec: {"type":"waterfall","data":[{"item":"10월 이익","amount":5200,"kind":"total"},{"item":"신규 계약","amount":1800},{"item":"단가 인상","amount":600},{"item":"광고비","amount":-900},{"item":"인건비","amount":-500},{"item":"11월 이익","kind":"total"}],"encoding":{"label":"item","value":"amount","type":"kind"},"options":{"locale":"ko-KR","unit":"만"},"card":{"title":"영업이익 변화","subtitle":"10월에서 11월로(만 원)","takeaway":"신규 계약이 이익 증가를 이끌었어요"}}
  },
  {
    name: "히트맵", use: "요일과 시간대별 고객 문의",
    spec: {"type":"heatmap","data":[{"day":"월","hour":"9시","count":18},{"day":"월","hour":"11시","count":25},{"day":"월","hour":"13시","count":12},{"day":"월","hour":"15시","count":20},{"day":"월","hour":"17시","count":14},{"day":"화","hour":"9시","count":11},{"day":"화","hour":"11시","count":19},{"day":"화","hour":"13시","count":9},{"day":"화","hour":"15시","count":16},{"day":"화","hour":"17시","count":12},{"day":"수","hour":"9시","count":10},{"day":"수","hour":"11시","count":17},{"day":"수","hour":"13시","count":8},{"day":"수","hour":"15시","count":15},{"day":"수","hour":"17시","count":11},{"day":"목","hour":"9시","count":12},{"day":"목","hour":"11시","count":18},{"day":"목","hour":"13시","count":10},{"day":"목","hour":"15시","count":17},{"day":"목","hour":"17시","count":13},{"day":"금","hour":"9시","count":9},{"day":"금","hour":"11시","count":14},{"day":"금","hour":"13시","count":7},{"day":"금","hour":"15시","count":19},{"day":"금","hour":"17시","count":22}],"encoding":{"x":"hour","y":"day","value":"count"},"options":{"locale":"ko-KR","unit":"건"},"card":{"title":"고객 문의 시간대","subtitle":"요일과 시간대별 문의(건)","takeaway":"월요일 오전 11시에 문의가 가장 몰려요"}}
  },
  {
    name: "롤리팝 차트", use: "설문 항목별 만족도 순위",
    spec: {"type":"lollipop","data":[{"item":"강사 전문성","score":4.7},{"item":"실습 자료","score":4.5},{"item":"업무 적용","score":4.4},{"item":"진행 속도","score":4.0},{"item":"교육 시간","score":3.8},{"item":"교육 장소","score":3.6}],"encoding":{"label":"item","value":"score"},"options":{"locale":"ko-KR","unit":"점","format":"decimal"},"card":{"title":"교육 만족도","subtitle":"항목별 평균(5점 만점)","takeaway":"교육 장소 점수가 가장 낮아요"}}
  },
  {
    name: "덤벨 차트", use: "자동화 전후 처리 시간 비교",
    spec: {"type":"dumbbell","data":[{"task":"주간 보고서","before":120,"after":25},{"task":"회의록 정리","before":60,"after":10},{"task":"견적서 작성","before":45,"after":15},{"task":"메일 답장","before":90,"after":40},{"task":"데이터 취합","before":150,"after":30}],"encoding":{"label":"task","start":"before","end":"after"},"options":{"locale":"ko-KR","labels":["도입 전","도입 후"],"unit":"분"},"card":{"title":"AI 도입 전후 업무 시간","subtitle":"업무 한 건당 걸린 시간(분)","takeaway":"데이터 취합이 120분 줄어 가장 크게 줄었어요","legend":"auto"}}
  },
  {
    name: "지표 표", use: "주간 핵심 지표를 한 표에",
    spec: {"type":"sparkTable","data":[{"metric":"매출","week":"10/13","value":8200,"target":9000},{"metric":"매출","week":"10/20","value":8500,"target":9000},{"metric":"매출","week":"10/27","value":8350,"target":9000},{"metric":"매출","week":"11/03","value":8800,"target":9000},{"metric":"매출","week":"11/10","value":9100,"target":9000},{"metric":"매출","week":"11/17","value":9400,"target":9000},{"metric":"신규 고객","week":"10/13","value":31,"target":40},{"metric":"신규 고객","week":"10/20","value":35,"target":40},{"metric":"신규 고객","week":"10/27","value":33,"target":40},{"metric":"신규 고객","week":"11/03","value":38,"target":40},{"metric":"신규 고객","week":"11/10","value":36,"target":40},{"metric":"신규 고객","week":"11/17","value":42,"target":40},{"metric":"해지율","week":"10/13","value":3.1,"target":2.5},{"metric":"해지율","week":"10/20","value":2.9,"target":2.5},{"metric":"해지율","week":"10/27","value":3.0,"target":2.5},{"metric":"해지율","week":"11/03","value":3.3,"target":2.5},{"metric":"해지율","week":"11/10","value":3.5,"target":2.5},{"metric":"해지율","week":"11/17","value":3.6,"target":2.5}],"encoding":{"label":"metric","x":"week","value":"value","target":"target"},"options":{"locale":"ko-KR","metrics":{"매출":{"unit":"만"},"신규 고객":{"unit":"명"},"해지율":{"unit":"%","better":"down"}}},"card":{"title":"주간 핵심 지표","subtitle":"최근 6주, 점선은 목표","takeaway":"해지율만 3주째 나빠지고 있어요"}}
  },
  {
    name: "비율 막대", use: "문의 유형이 어떻게 나뉘는지",
    spec: {"type":"segmented","data":[{"kind":"배송","count":412},{"kind":"환불","count":238},{"kind":"사용법","count":164},{"kind":"계정","count":72},{"kind":"기타","count":38}],"encoding":{"label":"kind","value":"count"},"options":{"locale":"ko-KR","unit":"건","highlight":"배송"},"card":{"title":"문의 유형","subtitle":"11월 고객 문의(건)","takeaway":"배송 문의가 45%로 가장 많아요"}}
  },
  {
    name: "파레토 차트", use: "불만 원인 중 무엇부터 고칠지",
    spec: {"type":"pareto","data":[{"cause":"배송 지연","count":148},{"cause":"포장 파손","count":72},{"cause":"응답 지연","count":41},{"cause":"설명 부족","count":22},{"cause":"가격 불만","count":12},{"cause":"기타","count":5}],"encoding":{"label":"cause","value":"count"},"options":{"locale":"ko-KR","rankLabels":true,"unit":"건"},"card":{"title":"고객 불만 원인","subtitle":"원인별 건수와 누적 비중","takeaway":"상위 2개 원인이 전체의 73%예요","legend":[{"label":"건수","color":"neutral"},{"label":"누적","color":"ink","shape":"line"}]}}
  },
  {
    name: "타임라인", use: "프로젝트 일정을 막대로",
    spec: {"type":"timeline","data":[{"task":"요구사항 정리","start":"2026-11-02","end":"2026-11-06","team":"기획"},{"task":"화면 설계","start":"2026-11-05","end":"2026-11-13","team":"디자인"},{"task":"개발","start":"2026-11-10","end":"2026-11-27","team":"개발"},{"task":"테스트","start":"2026-11-24","end":"2026-12-02","team":"개발"},{"task":"교육 자료","start":"2026-11-23","end":"2026-12-01","team":"기획"},{"task":"오픈","start":"2026-12-03","end":"2026-12-04","team":"전체"}],"encoding":{"label":"task","start":"start","end":"end","group":"team"},"options":{"locale":"ko-KR","highlight":"개발"},"card":{"title":"프로젝트 일정","subtitle":"11월 2일부터 12월 4일까지","takeaway":"개발이 17일로 가장 길어요","legend":"auto"}}
  }
];
