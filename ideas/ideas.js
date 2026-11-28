// 아이디어 카드 24장. 카드마다 프롬프트 재료와 작은 미리보기(demo)가 있어요.
(function () {
  function h(tag, props) {
    const e = document.createElement(tag);
    const p = props || {};
    Object.keys(p).forEach((k) => {
      const v = p[k];
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "style") e.style.cssText = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    for (let i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach((c) => {
        if (c != null) e.append(c instanceof Node ? c : String(c));
      });
    }
    return e;
  }
  const won = (n) => Math.round(n).toLocaleString("ko-KR") + "원";
  const num = (s) => Number(String(s).replace(/[^0-9.]/g, "")) || 0;

  // 공용 칸반
  function kanban(el, cols, items, addLabel, newItem) {
    const board = h("div", { class: "kb" });
    function draw() {
      board.innerHTML = "";
      cols.forEach((name, ci) => {
        const col = h("div", { class: "kb-col" }, h("b", { text: name }));
        items.filter((it) => it.c === ci).forEach((it) => {
          col.append(h("button", {
            type: "button", class: "kb-item" + (it.hot ? " hot" : ""), text: it.t, title: "눌러서 다음 칸으로",
            onclick: () => { it.c = (it.c + 1) % cols.length; draw(); }
          }));
        });
        board.append(col);
      });
    }
    draw();
    el.append(board);
    if (addLabel) {
      let n = 1;
      el.append(h("div", { class: "row" },
        h("button", { type: "button", class: "mini", text: addLabel, onclick: () => { items.unshift(newItem(n++)); draw(); } }),
        h("span", { class: "hint", text: "카드를 누르면 다음 칸으로" })));
    } else {
      el.append(h("p", { class: "hint", text: "카드를 누르면 다음 칸으로 옮겨져요" }));
    }
  }

  // 공용 슬라이드
  function slides(el, list, cls) {
    let i = 0;
    const stage = h("div", { class: "sl " + (cls || "") });
    const dots = h("div", { class: "dots" });
    const counter = h("span", { class: "hint" });
    function draw() {
      stage.innerHTML = list[i];
      dots.innerHTML = "";
      list.forEach((_, k) => dots.append(h("i", { class: k === i ? "on" : "" })));
      counter.textContent = (i + 1) + " / " + list.length;
    }
    const go = (d) => { i = (i + d + list.length) % list.length; draw(); };
    stage.addEventListener("click", () => go(1));
    el.append(stage, h("div", { class: "row" },
      h("button", { type: "button", class: "mini ghost", text: "이전", onclick: () => go(-1) }),
      dots, counter,
      h("button", { type: "button", class: "mini", text: "다음", onclick: () => go(1) })));
    draw();
  }

  // 공용 넘김 카드
  function flash(el, pairs, knownLabel) {
    let i = 0, back = false, known = 0;
    const card = h("button", { type: "button", class: "fc" });
    const info = h("span", { class: "hint" });
    function draw() {
      card.classList.toggle("back", back);
      card.innerHTML = "";
      card.append(h("small", { text: back ? "뒷면" : "앞면, 눌러서 뒤집기" }), h("strong", { text: pairs[i][back ? 1 : 0] }));
      info.textContent = knownLabel + " " + known + "장";
    }
    card.addEventListener("click", () => { back = !back; draw(); });
    const next = () => { i = (i + 1) % pairs.length; back = false; draw(); };
    el.append(card, h("div", { class: "row" },
      h("button", { type: "button", class: "mini ghost", text: "다음 카드", onclick: next }),
      h("button", { type: "button", class: "mini", text: knownLabel, onclick: () => { known++; next(); } }),
      info));
    draw();
  }

  // 공용 투표 막대
  function bars(el, options, buttonsLabel) {
    const votes = options.map(() => 0);
    const box = h("div", { class: "bars" });
    function draw() {
      const total = votes.reduce((a, b) => a + b, 0) || 1;
      const max = Math.max.apply(null, votes);
      box.innerHTML = "";
      options.forEach((o, k) => {
        const pct = Math.round((votes[k] / total) * 100);
        box.append(h("button", {
          type: "button", class: "bar" + (votes[k] && votes[k] === max ? " top" : ""),
          onclick: () => { votes[k]++; draw(); }
        }, h("span", { class: "fill", style: "width:" + pct + "%" }), h("span", { class: "lab", text: o }), h("span", { class: "pct", text: votes[k] + "표" })));
      });
    }
    el.append(box, h("p", { class: "hint", text: buttonsLabel }));
    draw();
  }

  window.IDEA_FORMS = ["계산기", "체크리스트", "퀴즈", "문서 생성기", "칸반 보드", "타이머", "플래시카드", "비교표", "일정 달력", "설문과 투표", "미니 게임", "카드뉴스 메이커", "FAQ 챗봇", "지도와 배치도", "발표 슬라이드"];
  window.IDEA_JOBS = ["기획", "영업", "마케팅", "인사", "재무와 회계", "총무", "교육", "고객지원"];

  window.IDEAS = [
    // 기획
    {
      job: "기획", form: "칸반 보드", title: "프로젝트 칸반 보드",
      desc: "기획자가 주간 회의 때 일의 진행 상태를 한눈에 맞출 때",
      who: "프로젝트를 여러 개 동시에 굴리는 기획 담당자와 팀원",
      input: "할 일 이름, 담당자, 마감일",
      output: "할 일, 진행 중, 완료 세 칸으로 나뉜 보드",
      features: ["카드를 눌러 다음 칸으로 옮기기", "마감일이 지난 카드는 빨간색으로 표시", "담당자별로 걸러 보기"],
      custom: "칸 이름, 담당자 목록, 회사 색",
      demo: (el) => kanban(el, ["할 일", "진행 중", "완료"], [
        { t: "시장 조사 정리", c: 0 }, { t: "킥오프 일정 잡기", c: 0, hot: true },
        { t: "요구사항 문서", c: 1 }, { t: "예산안 초안", c: 2 }])
    },
    {
      job: "기획", form: "발표 슬라이드", title: "주간 보고 슬라이드",
      desc: "팀장이 월요일 회의 전에 지난주 숫자와 이번 주 계획을 몇 장으로 보여 줄 때",
      who: "매주 보고 자료를 만드는 기획 담당자와 팀장",
      input: "지난주 한 일, 핵심 숫자 3개, 이번 주 계획",
      output: "화면 넘김이 되는 발표 슬라이드 5장",
      features: ["방향키와 클릭으로 넘기기", "핵심 숫자를 막대 그래프로 보여 주기", "전체 화면 버튼"],
      custom: "슬라이드 순서, 보고 양식, 회사 로고 자리",
      demo: (el) => slides(el, [
        "<small>주간 보고</small><h4>11월 4주차 기획팀</h4><p>지난주 결과와 이번 주 계획</p>",
        "<small>핵심 숫자</small><div class='mbars'><span style='height:45%'></span><span style='height:70%'></span><span style='height:90%'></span></div><p>신청 수 3주 연속 증가</p>",
        "<small>이번 주</small><h4>할 일 3가지</h4><p>예산 확정, 업체 선정, 일정 공유</p>"])
    },
    {
      job: "기획", form: "비교표", title: "외주 업체 비교표",
      desc: "견적을 3곳 이상 받고 어디로 정할지 근거를 남길 때",
      who: "외주 업체를 골라 보고해야 하는 기획 담당자",
      input: "업체 이름, 가격, 기간, 품질 점수",
      output: "기준별 점수에 가중치를 곱한 총점 표와 1위 업체",
      features: ["가격 중시와 품질 중시 가중치 바꾸기", "1위 업체 강조", "비교 결과를 보고용 문장으로 복사"],
      custom: "비교 기준, 가중치 비율, 점수 매기는 방식",
      demo: (el) => {
        const rows = [["가 업체", 9, 6], ["나 업체", 6, 9], ["다 업체", 7, 7]];
        const sel = h("select", {}, h("option", { value: "0.7", text: "가격 중시" }), h("option", { value: "0.5", text: "반반" }), h("option", { value: "0.3", text: "품질 중시" }));
        const tb = h("tbody");
        function draw() {
          const w = Number(sel.value);
          const scored = rows.map((r) => [r[0], r[1], r[2], r[1] * w + r[2] * (1 - w)]);
          const best = Math.max.apply(null, scored.map((r) => r[3]));
          tb.innerHTML = "";
          scored.forEach((r) => tb.append(h("tr", { class: r[3] === best ? "win" : "" },
            h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { text: r[2] }), h("td", { text: r[3].toFixed(1) }))));
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "기준" }), sel),
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["업체", "가격", "품질", "총점"].map((t) => h("th", { text: t })))), tb));
        draw();
      }
    },
    // 영업
    {
      job: "영업", form: "계산기", title: "견적 계산기",
      desc: "영업 담당자가 통화 중에 수량과 할인율을 넣고 바로 금액을 불러 줄 때",
      who: "전화나 미팅 중에 견적을 바로 말해야 하는 영업 담당자",
      input: "품목, 수량, 단가, 할인율",
      output: "공급가, 부가세, 합계 금액",
      features: ["품목 여러 줄 추가", "수량이나 할인율을 바꾸면 바로 다시 계산", "견적 내용을 메일에 붙일 글로 복사"],
      custom: "품목 목록과 단가, 할인 규칙, 견적 번호 형식",
      demo: (el) => {
        const q = h("input", { type: "number", value: "20", min: "0", "aria-label": "수량" });
        const p = h("input", { type: "number", value: "35000", min: "0", step: "1000", "aria-label": "단가" });
        const d = h("select", { "aria-label": "할인율" }, ["0", "5", "10", "15"].map((v) => h("option", { value: v, text: v + "% 할인" })));
        const out = h("div", { class: "result" });
        function calc() {
          const supply = num(q.value) * num(p.value) * (1 - Number(d.value) / 100);
          out.innerHTML = "";
          out.append(h("span", { text: "공급가 " + won(supply) }), h("span", { text: "부가세 " + won(supply * 0.1) }), h("strong", { text: "합계 " + won(supply * 1.1) }));
        }
        [q, p, d].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "수량", q), h("label", {}, "단가", p), h("label", {}, "할인", d)), out);
        calc();
      }
    },
    {
      job: "영업", form: "문서 생성기", title: "미팅 후 감사 메일 생성기",
      desc: "고객 미팅이 끝나고 10분 안에 후속 메일을 보내고 싶을 때",
      who: "하루에 미팅이 여러 건 있는 영업 담당자",
      input: "고객 담당자 이름, 미팅 요약 한 줄, 다음 단계",
      output: "바로 붙여 넣을 감사 메일 본문",
      features: ["다음 단계를 고르면 마지막 문단이 바뀜", "정중한 말투와 간결한 말투 고르기", "버튼 한 번으로 복사"],
      custom: "서명, 회사 소개 한 줄, 자주 쓰는 다음 단계",
      demo: (el) => {
        const name = h("input", { type: "text", value: "김하늘", "aria-label": "담당자 이름" });
        const step = h("select", { "aria-label": "다음 단계" }, ["견적서 전달", "시연 일정", "계약서 검토"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const tail = { "견적서 전달": "말씀하신 조건으로 견적서를 내일까지 보내 드리겠습니다.", "시연 일정": "다음 주 중 편하신 시간에 시연 일정을 잡아 주시면 맞추겠습니다.", "계약서 검토": "계약서 초안을 첨부드리니 검토 후 의견 주시면 반영하겠습니다." };
        function draw() { out.textContent = (name.value || "담당자") + "님, 오늘 귀한 시간 내주셔서 감사합니다. " + tail[step.value]; }
        [name, step].forEach((x) => x.addEventListener("input", draw));
        el.append(h("div", { class: "form2" }, h("label", {}, "이름", name), h("label", {}, "다음 단계", step)), out);
        draw();
      }
    },
    {
      job: "영업", form: "플래시카드", title: "반론 대응 연습 카드",
      desc: "신입 영업 사원이 고객이 자주 하는 거절 멘트에 답을 외울 때",
      who: "고객 반론에 아직 말문이 막히는 신입 영업 사원",
      input: "고객 반론 문장과 모범 답변",
      output: "앞면은 반론, 뒷면은 답변인 넘김 카드",
      features: ["눌러서 뒤집기", "카드 순서 섞기", "외운 카드 표시와 남은 장수"],
      custom: "우리 제품에 자주 나오는 반론 목록과 답변 문구",
      demo: (el) => flash(el, [
        ["너무 비싸요", "한 달 기준으로 나누면 담당자 한 명 야근 몇 시간 값입니다. 절감 시간부터 같이 계산해 볼까요?"],
        ["지금 쓰는 게 있어요", "바꾸시라는 게 아니라, 지금 도구로 안 되는 한 가지만 비교해 보시면 됩니다."],
        ["나중에 연락 주세요", "좋습니다. 다음 분기 예산 잡으실 때 쓰시게 비교 자료 한 장 먼저 드릴게요."]], "외웠어요")
    },
    // 마케팅
    {
      job: "마케팅", form: "카드뉴스 메이커", title: "카드뉴스 메이커",
      desc: "마케터가 SNS 카드뉴스 초안을 디자이너 없이 먼저 잡아 볼 때",
      who: "SNS 채널을 운영하는 마케팅 담당자",
      input: "제목, 본문 한두 줄, 배경색",
      output: "1080 x 1080 정사각 카드 미리보기와 이미지 저장",
      features: ["입력하는 대로 바로 미리보기", "브랜드 색 3가지 중 고르기", "1080 크기 PNG로 내려받기"],
      custom: "브랜드 색, 글자 크기, 로고 자리",
      demo: (el) => {
        const t = h("input", { type: "text", value: "회의 시간 절반으로 줄이는 3가지", "aria-label": "카드 제목" });
        const card = h("div", { class: "cn" }, h("small", { text: "1080 x 1080" }), h("strong"), h("span", { text: "01 / 05" }));
        const colors = ["#0a7cff", "#111827", "#e8590c"];
        const sw = h("div", { class: "sw" });
        colors.forEach((c) => sw.append(h("button", { type: "button", style: "background:" + c, "aria-label": "배경색 " + c, onclick: () => { card.style.background = c; } })));
        const draw = () => { card.querySelector("strong").textContent = t.value || "제목을 적어 보세요"; };
        t.addEventListener("input", draw);
        card.style.background = colors[0];
        el.append(h("div", { class: "cn-wrap" }, card, h("div", { class: "cn-side" }, h("label", {}, "제목", t), h("span", { class: "hint", text: "배경색" }), sw)));
        draw();
      }
    },
    {
      job: "마케팅", form: "일정 달력", title: "콘텐츠 발행 달력",
      desc: "한 달 콘텐츠를 채널별로 언제 올릴지 팀과 맞출 때",
      who: "여러 채널에 콘텐츠를 올리는 마케팅 팀",
      input: "날짜, 채널, 콘텐츠 제목",
      output: "월간 달력에 채널 색으로 표시된 발행 일정",
      features: ["날짜를 눌러 일정 넣기", "채널별 색 구분", "이번 달 발행 수와 주간 목표 대비 표시"],
      custom: "채널 이름과 색, 주간 발행 목표",
      demo: (el) => {
        const set = new Set([3, 6, 10, 13, 17, 24]);
        const grid = h("div", { class: "cal" });
        const info = h("p", { class: "hint" });
        ["일", "월", "화", "수", "목", "금", "토"].forEach((d) => grid.append(h("b", { text: d })));
        function draw() {
          grid.querySelectorAll("button").forEach((b) => b.remove());
          for (let d = 1; d <= 28; d++) {
            grid.append(h("button", { type: "button", class: set.has(d) ? "on" : "", text: d, onclick: () => { set.has(d) ? set.delete(d) : set.add(d); draw(); } }));
          }
          info.textContent = "이번 달 발행 " + set.size + "건, 날짜를 눌러 넣고 빼기";
        }
        el.append(grid, info);
        draw();
      }
    },
    {
      job: "마케팅", form: "설문과 투표", title: "광고 문구 투표",
      desc: "광고 문구 후보를 팀원에게 빠르게 물어보고 하나로 정할 때",
      who: "광고 문구 후보를 여러 개 뽑아 둔 마케팅 담당자",
      input: "문구 후보 2개에서 4개, 투표 질문",
      output: "후보별 득표 막대와 1위 문구",
      features: ["버튼 한 번으로 투표", "득표율 막대 바로 반영", "결과 초기화와 결과 복사"],
      custom: "후보 개수, 투표 질문, 회사 색",
      demo: (el) => bars(el, ["A안 퇴근이 30분 빨라져요", "B안 보고서 쓰는 시간 절반", "C안 오늘 배워 내일 씀"], "문구를 누르면 1표씩 올라가요")
    },
    // 인사
    {
      job: "인사", form: "체크리스트", title: "신규 입사자 온보딩 체크리스트",
      desc: "입사 첫 주에 해야 할 일을 신입과 담당자가 같이 확인할 때",
      who: "신규 입사자와 온보딩을 챙기는 인사 담당자",
      input: "할 일 목록, 담당 부서, 기한",
      output: "진행률이 보이는 체크리스트",
      features: ["체크하면 진행률 막대가 채워짐", "첫날, 첫 주, 첫 달로 묶어 보기", "남은 일만 보기"],
      custom: "회사 온보딩 단계, 담당 부서 이름, 기한",
      demo: (el) => {
        const items = ["계정과 메일 발급", "노트북 받기", "팀 소개 미팅", "보안 교육 듣기", "멘토와 점심"];
        const bar = h("span", { class: "fill" });
        const label = h("span", { class: "hint" });
        const list = h("div", { class: "chk" });
        function update() {
          const boxes = list.querySelectorAll("input");
          const done = [].filter.call(boxes, (b) => b.checked).length;
          bar.style.width = Math.round((done / boxes.length) * 100) + "%";
          label.textContent = "진행 " + done + " / " + boxes.length;
        }
        items.forEach((t, k) => list.append(h("label", {}, h("input", Object.assign({ type: "checkbox", onchange: update }, k < 1 ? { checked: "" } : {})), t)));
        el.append(h("div", { class: "prog" }, bar), label, list);
        update();
      }
    },
    {
      job: "인사", form: "설문과 투표", title: "익명 펄스 설문",
      desc: "매주 팀 분위기를 1분 안에 가볍게 물어볼 때",
      who: "구성원 만족도를 자주 살피고 싶은 인사 담당자와 팀장",
      input: "질문 3개, 1점에서 5점 답",
      output: "질문별 평균 점수와 응답 수",
      features: ["점수 버튼으로 답하기", "평균과 응답 수 바로 계산", "결과를 CSV 파일로 저장"],
      custom: "질문 문구, 점수 척도, 익명 안내 문구",
      demo: (el) => {
        const scores = [4, 3, 4];
        const out = h("p", { class: "result" });
        const row = h("div", { class: "scale" });
        function draw() {
          const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
          out.textContent = "응답 " + scores.length + "명, 평균 " + avg.toFixed(1) + "점";
        }
        [1, 2, 3, 4, 5].forEach((n) => row.append(h("button", { type: "button", text: n, onclick: (e) => { scores.push(n); row.querySelectorAll("button").forEach((b) => b.classList.remove("on")); e.currentTarget.classList.add("on"); draw(); } })));
        el.append(h("p", { class: "q", text: "이번 주 업무량은 적당했나요?" }), row, h("div", { class: "scale-lab" }, h("span", { text: "전혀 아니다" }), h("span", { text: "매우 그렇다" })), out);
        draw();
      }
    },
    {
      job: "인사", form: "일정 달력", title: "팀 휴가 달력",
      desc: "팀장이 같은 날 휴가가 몰리지 않게 미리 볼 때",
      who: "팀원 휴가를 승인하는 팀장과 인사 담당자",
      input: "이름, 휴가 날짜",
      output: "주간 휴가표와 겹치는 날 경고",
      features: ["칸을 눌러 휴가 표시", "같은 날 2명 이상이면 경고", "사람별 휴가 사용일 세기"],
      custom: "팀원 이름, 동시 휴가 허용 인원, 공휴일",
      demo: (el) => {
        const names = ["민준", "서연", "지호"];
        const days = ["월", "화", "수", "목", "금"];
        const off = { "0-4": 1, "1-2": 1 };
        const tbl = h("table", { class: "tbl vac" });
        const warn = h("p", { class: "hint" });
        function draw() {
          tbl.innerHTML = "";
          tbl.append(h("tr", {}, h("th"), days.map((d, j) => h("th", { class: names.filter((_, i) => off[i + "-" + j]).length > 1 ? "clash" : "", text: d }))));
          names.forEach((n, i) => tbl.append(h("tr", {}, h("td", { text: n }), days.map((_, j) => h("td", {},
            h("button", { type: "button", class: off[i + "-" + j] ? "on" : "", "aria-label": n + " " + days[j], text: off[i + "-" + j] ? "휴가" : "", onclick: () => { off[i + "-" + j] = !off[i + "-" + j]; draw(); } }))))));
          const clash = days.filter((_, j) => names.filter((_, i) => off[i + "-" + j]).length > 1);
          warn.textContent = clash.length ? clash.join(", ") + "요일에 휴가가 겹쳐요" : "겹치는 날 없음, 칸을 눌러 보세요";
          warn.classList.toggle("bad", clash.length > 0);
        }
        el.append(tbl, warn);
        draw();
      }
    },
    // 재무와 회계
    {
      job: "재무와 회계", form: "체크리스트", title: "경비 정산 체크",
      desc: "직원이 정산을 올리기 전에 빠진 서류가 없는지 스스로 확인할 때",
      who: "경비 정산을 올리는 직원과 반려를 줄이고 싶은 회계 담당자",
      input: "사용 금액, 사용 항목, 첨부 서류 여부",
      output: "통과 또는 보완 필요 안내",
      features: ["금액 기준을 넘으면 사전 품의 안내", "필수 항목 체크", "결과 요약을 결재 메모로 복사"],
      custom: "금액 기준, 필수 서류, 계정 과목 목록",
      demo: (el) => {
        const amt = h("input", { type: "number", value: "180000", step: "10000", "aria-label": "사용 금액" });
        const list = h("div", { class: "chk" });
        ["영수증 사진 첨부", "사용 목적 적기", "참석자 이름 적기"].forEach((t, k) => list.append(h("label", {}, h("input", Object.assign({ type: "checkbox" }, k < 2 ? { checked: "" } : {})), t)));
        const out = h("p", { class: "result" });
        function check() {
          const miss = [].filter.call(list.querySelectorAll("input"), (b) => !b.checked).length;
          const over = num(amt.value) > 300000;
          out.className = "result " + (miss || over ? "bad" : "good");
          out.textContent = over ? "30만 원 초과, 사전 품의서가 필요해요" : miss ? "보완 필요, 빠진 항목 " + miss + "개" : "통과, 정산 올려도 돼요";
        }
        el.addEventListener("input", check);
        el.addEventListener("change", check);
        el.append(h("label", { class: "inline" }, "사용 금액", amt), list, out);
        check();
      }
    },
    {
      job: "재무와 회계", form: "계산기", title: "부가세 계산기",
      desc: "합계 금액만 알 때 공급가와 부가세를 바로 나눌 때",
      who: "세금계산서와 영수증을 다루는 회계 담당자와 실무자",
      input: "금액, 부가세 포함 여부",
      output: "공급가, 부가세, 합계",
      features: ["부가세 포함과 별도 전환", "천 단위 쉼표 자동", "원 단위 끝자리 버림과 반올림 고르기"],
      custom: "세율, 끝자리 처리 방식",
      demo: (el) => {
        const a = h("input", { type: "number", value: "1100000", step: "10000", "aria-label": "금액" });
        const mode = h("select", { "aria-label": "포함 여부" }, h("option", { value: "in", text: "부가세 포함" }), h("option", { value: "out", text: "부가세 별도" }));
        const out = h("div", { class: "result" });
        function calc() {
          const v = num(a.value);
          const supply = mode.value === "in" ? Math.round(v / 1.1) : v;
          const tax = mode.value === "in" ? v - supply : Math.round(v * 0.1);
          out.innerHTML = "";
          out.append(h("span", { text: "공급가 " + won(supply) }), h("span", { text: "부가세 " + won(tax) }), h("strong", { text: "합계 " + won(supply + tax) }));
        }
        [a, mode].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form2" }, h("label", {}, "금액", a), h("label", {}, "기준", mode)), out);
        calc();
      }
    },
    {
      job: "재무와 회계", form: "비교표", title: "예산 대비 실적표",
      desc: "월말에 부서별 예산을 얼마나 썼는지 한 장으로 볼 때",
      who: "부서 예산을 관리하는 재무 담당자와 부서장",
      input: "부서, 예산, 실적 금액",
      output: "부서별 집행률 막대와 초과 경고",
      features: ["실적을 바꾸면 집행률 다시 계산", "90%를 넘으면 색이 바뀜", "맨 아래 합계 줄"],
      custom: "부서 목록, 경고 기준 비율, 금액 단위",
      demo: (el) => {
        const rows = [["영업", 500, 310], ["마케팅", 400, 380], ["인사", 200, 120]];
        const tb = h("tbody");
        rows.forEach((r) => {
          const inp = h("input", { type: "number", value: r[2], step: "10", "aria-label": r[0] + " 실적" });
          const bar = h("span", { class: "fill" });
          const pct = h("span", { class: "pct" });
          const upd = () => { const p = Math.round((num(inp.value) / r[1]) * 100); bar.style.width = Math.min(p, 100) + "%"; pct.textContent = p + "%"; bar.parentNode.classList.toggle("bad", p >= 90); };
          inp.addEventListener("input", upd);
          tb.append(h("tr", {}, h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", {}, inp), h("td", { class: "rate" }, h("span", { class: "prog sm" }, bar), pct)));
          upd();
        });
        el.append(h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["부서", "예산", "실적", "집행률"].map((t) => h("th", { text: t })))), tb), h("p", { class: "hint", text: "단위 만 원, 실적 숫자를 바꿔 보세요" }));
      }
    },
    // 총무
    {
      job: "총무", form: "지도와 배치도", title: "회의실 배치도",
      desc: "총무 담당자가 지금 비어 있는 회의실을 층 지도에서 바로 알려 줄 때",
      who: "회의실 문의를 자주 받는 총무 담당자와 직원",
      input: "회의실 이름, 층 위치, 수용 인원",
      output: "층 배치도에 사용 중과 빈 방을 색으로 표시",
      features: ["방을 눌러 사용 상태 바꾸기", "인원 기준으로 쓸 수 있는 방만 보기", "오늘 예약 목록"],
      custom: "층 구조, 회의실 이름, 수용 인원",
      demo: (el) => {
        const rooms = [["대회의실 12명", "a", true], ["소회의실 A 4명", "b", false], ["소회의실 B 4명", "c", true], ["포커스룸 2명", "d", false], ["라운지", "e", false]];
        const map = h("div", { class: "floor" });
        const info = h("p", { class: "hint" });
        function draw() {
          map.innerHTML = "";
          rooms.forEach((r) => map.append(h("button", { type: "button", class: "rm " + r[1] + (r[2] ? " busy" : ""), onclick: () => { r[2] = !r[2]; draw(); } },
            h("b", { text: r[0] }), h("small", { text: r[2] ? "사용 중" : "비어 있음" }))));
          map.append(h("div", { class: "hall", text: "복도" }));
          info.textContent = "빈 방 " + rooms.filter((r) => !r[2]).length + "곳, 방을 누르면 상태가 바뀌어요";
        }
        el.append(map, info);
        draw();
      }
    },
    {
      job: "총무", form: "미니 게임", title: "당번 뽑기 룰렛",
      desc: "청소나 간식 당번을 다 같이 보는 앞에서 공정하게 정할 때",
      who: "사무실 당번과 행사 순서를 정하는 총무 담당자",
      input: "이름 목록",
      output: "돌아가다 멈추는 당번 결과",
      features: ["이름을 줄바꿈으로 붙여 넣기", "이미 뽑힌 사람 빼기 옵션", "뽑기 기록 남기기"],
      custom: "이름 목록, 당번 종류, 효과음 켜고 끄기",
      demo: (el) => {
        const names = ["민준", "서연", "지호", "하은", "도윤", "수아"];
        const wheel = h("div", { class: "roul" });
        const cells = names.map((n) => h("span", { text: n }));
        cells.forEach((c) => wheel.append(c));
        const out = h("p", { class: "result" });
        let busy = false;
        const btn = h("button", {
          type: "button", class: "mini", text: "돌리기", onclick: () => {
            if (busy) return;
            busy = true;
            let step = 0;
            const total = 12 + Math.floor(Math.random() * names.length);
            out.textContent = "돌아가는 중";
            (function tick() {
              cells.forEach((c, k) => c.classList.toggle("on", k === step % names.length));
              if (step++ < total) setTimeout(tick, 40 + step * 8);
              else { busy = false; out.textContent = "이번 주 당번은 " + names[(step - 1) % names.length] + "님"; }
            })();
          }
        });
        el.append(wheel, h("div", { class: "row" }, btn, out));
        out.textContent = "버튼을 눌러 보세요";
      }
    },
    {
      job: "총무", form: "타이머", title: "회의 타이머",
      desc: "회의가 길어지지 않게 안건별 남은 시간을 화면에 띄울 때",
      who: "회의 진행을 맡은 총무 담당자와 회의 주관자",
      input: "안건 이름, 안건별 시간(분)",
      output: "크게 보이는 남은 시간과 다음 안건",
      features: ["시작, 정지, 초기화", "1분 남으면 빨간색", "다음 안건으로 넘기기"],
      custom: "기본 시간, 안건 목록, 끝날 때 알림 방식",
      demo: (el) => {
        let left = 300, timer = null;
        const disp = h("div", { class: "clock" });
        const draw = () => { disp.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0"); disp.classList.toggle("bad", left <= 60); };
        const stop = () => { clearInterval(timer); timer = null; start.textContent = "시작"; };
        const start = h("button", {
          type: "button", class: "mini", text: "시작", onclick: () => {
            if (timer) return stop();
            start.textContent = "정지";
            timer = setInterval(() => { left = Math.max(0, left - 1); draw(); if (!left) stop(); }, 1000);
          }
        });
        const preset = (m) => h("button", { type: "button", class: "mini ghost", text: m + "분", onclick: () => { stop(); left = m * 60; draw(); } });
        el.append(h("p", { class: "q", text: "안건 1. 다음 달 행사 장소" }), disp, h("div", { class: "row center" }, preset(1), preset(5), preset(10), start));
        draw();
      }
    },
    // 교육
    {
      job: "교육", form: "퀴즈", title: "사내 교육 퀴즈",
      desc: "교육 담당자가 교육이 끝날 때 이해도를 5분 퀴즈로 확인할 때",
      who: "사내 교육을 운영하는 교육 담당자와 수강 직원",
      input: "문제, 보기, 정답, 해설",
      output: "보기를 누르면 정답 표시, 마지막에 점수",
      features: ["보기를 누르면 맞음과 틀림 색 표시", "해설 보기", "최종 점수와 다시 풀기"],
      custom: "문제 목록, 통과 점수, 교육 이름",
      demo: (el) => {
        const qs = [
          ["외부 메일로 고객 명단을 보내도 될까요?", ["된다", "암호를 걸면 된다", "보안 담당 승인 후 사내 방법으로"], 2, "개인정보는 승인된 사내 방법으로만 보내요."],
          ["회의록은 언제 공유하면 좋을까요?", ["회의 당일", "다음 주", "필요할 때"], 0, "기억이 생생한 당일 공유가 기본이에요."]];
        let i = 0, score = 0;
        const box = h("div");
        function draw() {
          const q = qs[i];
          box.innerHTML = "";
          const exp = h("p", { class: "hint" });
          const opts = h("div", { class: "opts" });
          q[1].forEach((o, k) => opts.append(h("button", {
            type: "button", text: o, onclick: () => {
              if (opts.dataset.done) return;
              opts.dataset.done = "1";
              if (k === q[2]) score++;
              opts.children[q[2]].classList.add("good");
              if (k !== q[2]) opts.children[k].classList.add("bad");
              exp.textContent = (k === q[2] ? "정답! " : "아쉬워요. ") + q[3] + " 점수 " + score + " / " + qs.length;
              exp.append(h("button", { type: "button", class: "mini ghost", text: "다음 문제", onclick: () => { i = (i + 1) % qs.length; if (!i) score = 0; draw(); } }));
            }
          })));
          box.append(h("p", { class: "q", text: "Q" + (i + 1) + ". " + q[0] }), opts, exp);
        }
        el.append(box);
        draw();
      }
    },
    {
      job: "교육", form: "플래시카드", title: "업무 용어 암기 카드",
      desc: "신입이 사내 약어와 업무 용어를 출퇴근길에 외울 때",
      who: "입사 첫 달 신입 사원과 이를 돕는 교육 담당자",
      input: "용어와 뜻 목록",
      output: "앞면은 용어, 뒷면은 뜻인 넘김 카드",
      features: ["눌러서 뒤집기", "외운 카드와 모르는 카드 나누기", "모르는 카드만 다시 보기"],
      custom: "우리 회사 약어와 용어 목록",
      demo: (el) => flash(el, [["KPI", "핵심 성과 지표. 일이 잘 되고 있는지 보는 숫자"], ["OKR", "목표와 핵심 결과. 분기마다 정하는 도전 목표"], ["ROI", "투자 대비 효과. 들인 돈에 비해 얼마를 얻었나"]], "알아요")
    },
    {
      job: "교육", form: "발표 슬라이드", title: "교육 오프닝 슬라이드",
      desc: "교육 시작 5분 동안 오늘의 목표와 순서, 약속을 화면에 띄울 때",
      who: "사내 교육이나 워크숍을 여는 교육 담당자",
      input: "교육 이름, 목표, 순서, 진행 약속",
      output: "눌러서 넘기는 오프닝 슬라이드",
      features: ["클릭과 방향키로 넘기기", "진행 점으로 지금 위치 표시", "쉬는 시간 카운트다운 장"],
      custom: "교육 이름, 순서, 회사 색",
      demo: (el) => slides(el, [
        "<small>오늘의 교육</small><h4>신입 사원 업무 기초</h4><p>14:00 시작, 3시간</p>",
        "<small>오늘의 목표</small><h4>보고서 한 장을 혼자 쓴다</h4><p>끝나면 내 초안 1개가 남아요</p>",
        "<small>진행 약속</small><h4>질문은 언제든 손 들기</h4><p>휴대폰은 무음, 쉬는 시간 10분</p>"], "dark")
    },
    // 고객지원
    {
      job: "고객지원", form: "FAQ 챗봇", title: "FAQ 챗봇",
      desc: "반복 문의를 줄이려 키워드에 맞는 답을 먼저 보여 줄 때",
      who: "같은 질문을 하루에 수십 번 받는 고객지원 담당자",
      input: "질문 키워드와 답변 목록",
      output: "채팅 모양의 자동 답변",
      features: ["키워드가 들어가면 맞는 답변", "모르는 질문은 상담 연결 안내", "자주 묻는 질문 버튼"],
      custom: "키워드, 답변 문구, 상담 연결 번호와 운영 시간",
      demo: (el) => {
        const faq = [[["배송", "언제"], "주문 후 평일 기준 2일에서 3일 안에 도착해요."], [["환불", "취소", "반품"], "받으신 날부터 7일 안에 마이페이지에서 신청하실 수 있어요."], [["비밀번호", "로그인"], "로그인 화면의 비밀번호 찾기를 눌러 주세요."], [["시간", "운영"], "상담 시간은 평일 9시부터 18시까지예요."]];
        const log = h("div", { class: "chat" }, h("p", { class: "bot", text: "무엇을 도와드릴까요? 배송, 환불, 비밀번호를 물어보세요." }));
        const inp = h("input", { type: "text", placeholder: "예: 환불 어떻게 해요", "aria-label": "질문" });
        function ask(text) {
          const q = (text || inp.value).trim();
          if (!q) return;
          const hit = faq.find((f) => f[0].some((k) => q.indexOf(k) > -1));
          log.append(h("p", { class: "me", text: q }), h("p", { class: "bot", text: hit ? hit[1] : "잘 모르겠어요. 상담원 연결을 눌러 주세요." }));
          log.scrollTop = log.scrollHeight;
          inp.value = "";
        }
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
        el.append(log, h("div", { class: "row" }, inp, h("button", { type: "button", class: "mini", text: "보내기", onclick: () => ask() })));
      }
    },
    {
      job: "고객지원", form: "문서 생성기", title: "응대 답변 생성기",
      desc: "까다로운 문의에 답할 때 정중한 답변 초안을 빨리 잡을 때",
      who: "메일과 게시판 문의에 답하는 고객지원 담당자",
      input: "문의 유형, 고객 이름, 말투",
      output: "그대로 붙여 넣을 답변 초안",
      features: ["문의 유형별 문장 틀", "정중한 말투와 간단한 말투 바꾸기", "버튼 한 번으로 복사"],
      custom: "문의 유형, 보상 기준 문구, 서명",
      demo: (el) => {
        const type = h("select", { "aria-label": "문의 유형" }, ["배송 지연", "환불 요청", "제품 불량"].map((v) => h("option", { text: v })));
        const tone = h("select", { "aria-label": "말투" }, ["정중하게", "간단하게"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const body = { "배송 지연": "주문하신 상품이 늦어지고 있어 죄송합니다. 오늘 출고를 확인했고 내일 도착 예정입니다.", "환불 요청": "환불 요청을 접수했습니다. 상품 회수 후 3일 안에 결제 수단으로 환불됩니다.", "제품 불량": "불편을 드려 죄송합니다. 사진을 보내 주시면 바로 새 상품으로 교환해 드리겠습니다." };
        function draw() { out.textContent = (tone.value === "정중하게" ? "고객님, 소중한 의견 남겨 주셔서 감사합니다. " : "안녕하세요. ") + body[type.value]; }
        [type, tone].forEach((x) => x.addEventListener("input", draw));
        el.append(h("div", { class: "form2" }, h("label", {}, "유형", type), h("label", {}, "말투", tone)), out);
        draw();
      }
    },
    {
      job: "고객지원", form: "칸반 보드", title: "문의 처리 보드",
      desc: "들어온 문의가 어디까지 처리됐는지 팀이 같이 볼 때",
      who: "여러 명이 나눠 문의를 처리하는 고객지원 팀",
      input: "문의 제목, 긴급도, 담당자",
      output: "접수, 처리 중, 완료 세 칸 보드",
      features: ["새 문의 추가", "눌러서 다음 단계로", "긴급 문의를 맨 위에 빨간색으로"],
      custom: "처리 단계 이름, 긴급도 기준, 담당자 목록",
      demo: (el) => kanban(el, ["접수", "처리 중", "완료"], [
        { t: "결제 오류 문의", c: 0, hot: true }, { t: "주소 변경 요청", c: 0 }, { t: "쿠폰 적용 안 됨", c: 1 }, { t: "영수증 재발행", c: 2 }],
        "새 문의 추가", (n) => ({ t: "새 문의 " + n, c: 0 }))
    }
  ];
})();
