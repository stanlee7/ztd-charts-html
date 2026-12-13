// 공공기관 기업지원 아이디어 카드. 카드마다 프롬프트 재료와 작은 미리보기(demo)가 있어요. 기관, 기업, 금액은 전부 가상이에요.
(function () {
  function h(tag, props) {
    const e = document.createElement(tag);
    const p = props || {};
    Object.keys(p).forEach((k) => {
      const v = p[k];
      if (v == null) return;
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
  const ORG = "○○테크노파크";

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

  // 공용 체크리스트(진행률 막대 + 결과 문장)
  function checklist(el, items, checkedCount, judge) {
    const bar = h("span", { class: "fill" });
    const out = h("p", { class: "result" });
    const list = h("div", { class: "chk" });
    function update() {
      const boxes = list.querySelectorAll("input");
      const done = [].filter.call(boxes, (b) => b.checked).length;
      bar.style.width = Math.round((done / boxes.length) * 100) + "%";
      const r = judge(done, boxes.length);
      out.className = "result " + r[0];
      out.textContent = r[1];
    }
    items.forEach((t, k) => list.append(h("label", {}, h("input", Object.assign({ type: "checkbox", onchange: update }, k < checkedCount ? { checked: "" } : {})), t)));
    el.append(h("div", { class: "prog" }, bar), list, out);
    update();
  }

  // 아주 가벼운 3D 캔버스. 드래그로 돌려 보고, pick을 주면 바닥 위 물체를 끌어 옮길 수 있어요.
  function scene3d(el, opt) {
    const cv = h("canvas", { class: "c3d", role: "img", "aria-label": opt.label });
    const ctx = cv.getContext("2d");
    let yaw = opt.yaw == null ? 0.75 : opt.yaw, pitch = opt.pitch == null ? 0.62 : opt.pitch, W = 0, H = 0, k = 1;
    const cy = opt.cy || 0.62;
    const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    function proj(x, y, z) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const rx = x * c - y * s, ry = x * s + y * c;
      return [W / 2 + rx * k, H * cy + ry * k * Math.sin(pitch) - z * k * Math.cos(pitch), ry * Math.cos(pitch) + z * Math.sin(pitch)];
    }
    function ground(px, py) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const rx = (px - W / 2) / k, ry = (py - H * cy) / (k * Math.sin(pitch));
      return [rx * c + ry * s, -rx * s + ry * c];
    }
    let items = [];
    const api = {
      box(x, y, z, w, d, hh, color, alpha) {
        const P = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [x, y, z + hh], [x + w, y, z + hh], [x + w, y + d, z + hh], [x, y + d, z + hh]];
        const F = [[[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 2, 3], [0, 0, -1]], [[0, 1, 5, 4], [0, -1, 0]], [[3, 2, 6, 7], [0, 1, 0]], [[0, 3, 7, 4], [-1, 0, 0]], [[1, 2, 6, 5], [1, 0, 0]]];
        const c = Math.cos(yaw), s = Math.sin(yaw);
        F.forEach((f) => {
          const n = f[1];
          const nry = n[0] * s + n[1] * c;
          const facing = nry * Math.cos(pitch) + n[2] * Math.sin(pitch);
          if (facing <= 0.0001) return;
          const pts = f[0].map((i) => proj(P[i][0], P[i][1], P[i][2]));
          const nrx = n[0] * c - n[1] * s;
          const shade = n[2] > 0 ? 1 : 0.72 + 0.14 * nrx;
          items.push({ t: "f", pts, depth: pts.reduce((a, p) => a + p[2], 0) / 4, color, shade, alpha: alpha == null ? 1 : alpha });
        });
      },
      line(a, b, color, width) {
        const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
        items.push({ t: "l", pts: [p, q], depth: (p[2] + q[2]) / 2 + 0.01, color, width: width || 1.5 });
      },
      ring(x, y, r, color, fill) {
        const pts = [];
        for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push(proj(x + r * Math.cos(a), y + r * Math.sin(a), 0)); }
        items.push({ t: "g", pts, depth: -1e9, color, fill });
      },
      text(x, y, z, str) { const p = proj(x, y, z); items.push({ t: "x", pts: [p], depth: 1e9, str }); }
    };
    function draw() {
      const cw = cv.clientWidth, ch = cv.clientHeight;
      if (!cw || !ch) return;
      const dpr = window.devicePixelRatio || 1;
      if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
      W = cw; H = ch; k = Math.min(W, H * 1.6) / (opt.size || 30);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      items = [];
      // 바닥 격자
      const g = opt.grid || 0;
      if (g) {
        for (let i = -g; i <= g; i += opt.gridStep || 5) {
          api.line([i, -g, 0], [i, g, 0], "#e6eaef", 1);
          api.line([-g, i, 0], [g, i, 0], "#e6eaef", 1);
        }
        items.forEach((it) => { it.depth = -1e8; });
      }
      opt.draw(api);
      items.sort((a, b) => a.depth - b.depth);
      items.forEach((it) => {
        ctx.beginPath();
        it.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        if (it.t === "f") {
          ctx.closePath();
          const rgb = hex(it.color).map((v) => Math.round(v * it.shade));
          ctx.fillStyle = "rgba(" + rgb.join(",") + "," + it.alpha + ")";
          ctx.fill();
          ctx.strokeStyle = "rgba(17,24,39,.18)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        } else if (it.t === "l") {
          ctx.strokeStyle = it.color; ctx.lineWidth = it.width; ctx.stroke();
        } else if (it.t === "g") {
          if (it.fill) { ctx.fillStyle = it.fill; ctx.fill(); }
          ctx.setLineDash([4, 3]); ctx.strokeStyle = it.color; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
        } else if (it.t === "x") {
          ctx.font = "600 11px system-ui, sans-serif"; ctx.fillStyle = "#111827"; ctx.textAlign = "center";
          ctx.fillText(it.str, it.pts[0][0], it.pts[0][1] - 4);
        }
      });
    }
    let drag = null;
    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      const pt = ground(e.clientX - r.left, e.clientY - r.top);
      const handle = opt.pick ? opt.pick(pt) : null;
      drag = { x: e.clientX, y: e.clientY, handle, last: pt };
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (drag.handle) {
        const r = cv.getBoundingClientRect();
        const pt = ground(e.clientX - r.left, e.clientY - r.top);
        opt.move(drag.handle, pt[0] - drag.last[0], pt[1] - drag.last[1]);
        drag.last = pt;
      } else {
        yaw += (e.clientX - drag.x) * 0.01;
        pitch = Math.max(0.2, Math.min(1.25, pitch + (e.clientY - drag.y) * 0.005));
        drag.x = e.clientX; drag.y = e.clientY;
      }
      draw();
    });
    const end = () => { if (drag && drag.handle && opt.drop) opt.drop(drag.handle); drag = null; };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(cv);
    el.append(cv);
    requestAnimationFrame(draw);
    return { draw, spin(d) { yaw += d; draw(); } };
  }

  window.IDEA_FORMS = ["계산기", "체크리스트", "문서 생성기", "대시보드", "칸반 보드", "FAQ 챗봇", "일정 달력", "설문과 투표", "비교표", "퀴즈", "플래시카드", "타이머", "미니 게임", "카드뉴스 메이커", "지도와 배치도", "발표 슬라이드", "3D 뷰어"];
  window.IDEA_JOBS = ["사업 운영", "성과와 사후관리", "예산과 정산", "기획과 대외보고", "장비와 시설", "교육과 행사", "총무와 감사"];

  const VIS = "정확한 치수는 계산하지 않는 시각화용이에요. 실제 배치는 행사장 도면과 안전 기준으로 확인하세요.";
  const RULE = "가상 예시예요. 기관 규정과 사업 공고로 바꾸세요";

  window.IDEAS = [
    // 사업 운영
    {
      job: "사업 운영", form: "체크리스트", title: "공고문 필수 항목 체크리스트",
      desc: "지원사업 공고를 올리기 전에 빠진 항목이 없는지 담당자가 스스로 점검할 때",
      who: "지원사업 공고문을 만들고 결재를 올리는 사업 담당자",
      input: "공고문 항목 목록, 사업명, 점검 날짜",
      output: "진행률이 보이는 점검표와 빠진 항목 목록",
      features: ["체크하면 진행률 막대가 채워짐", "빠진 항목만 모아 보여 주기", "점검 결과를 결재 메모 문장으로 복사"],
      custom: "우리 기관 공고문 양식 순서, 사업별 추가 항목",
      note: "필수 항목 목록은 " + RULE,
      demo: (el) => checklist(el, ["사업 목적과 지원 내용", "신청 자격과 제외 대상", "지원 규모와 기업 부담 조건", "신청 기간과 접수 방법", "제출 서류 목록", "평가 기준과 선정 절차", "문의처 안내"], 4,
        (d, n) => d === n ? ["good", "필수 항목을 다 넣었어요. 결재 올려도 돼요"] : ["bad", "빠진 항목 " + (n - d) + "개, 채우고 다시 확인해요"])
    },
    {
      job: "사업 운영", form: "대시보드", title: "신청 접수 현황 대시보드",
      desc: "접수 기간 중에 분야별 신청 건수와 목표 대비 달성률을 한 화면으로 볼 때",
      who: "접수 기간 동안 매일 현황을 보고하는 사업 담당자와 팀장",
      input: "접수 날짜, 신청 기업 분야, 서류 보완 여부, 목표 접수 건수",
      output: "누적 접수 수, 목표 달성률, 분야별 막대",
      features: ["주차를 바꾸면 숫자와 막대가 다시 계산", "목표의 절반에 못 미치면 빨간색", "현황을 보고용 한 줄 문장으로 복사"],
      custom: "분야 이름, 목표 건수, 보고 시간",
      demo: (el) => {
        const data = {
          "1주차": [["제조", 9], ["ICT", 6], ["바이오", 3], ["기타", 2]],
          "2주차": [["제조", 18], ["ICT", 12], ["바이오", 6], ["기타", 4]],
          "3주차": [["제조", 27], ["ICT", 19], ["바이오", 11], ["기타", 6]]
        };
        const goal = 60;
        const sel = h("select", { "aria-label": "주차" }, Object.keys(data).map((v) => h("option", { text: v })));
        sel.value = "2주차";
        const kpis = h("div", { class: "kpis" });
        const list = h("div", { class: "bars-s" });
        function draw() {
          const rows = data[sel.value];
          const total = rows.reduce((a, r) => a + r[1], 0), p = total / goal;
          kpis.innerHTML = "";
          [["누적 접수", total + "건", ""], ["목표", goal + "건", ""], ["달성률", Math.round(p * 100) + "%", p < 0.5 ? "bad" : ""]].forEach((k) =>
            kpis.append(h("div", { class: "kpi " + k[2] }, h("small", { text: k[0] }), h("b", { text: k[1] }))));
          const max = Math.max.apply(null, rows.map((r) => r[1]));
          list.innerHTML = "";
          rows.forEach((r) => list.append(h("div", { class: "bl" }, h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + (r[1] / max) * 100 + "%" })), h("em", { text: r[1] + "건" }))));
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "기준" }), sel, h("span", { class: "hint", text: "목표 60건(가상)" })), kpis, list);
        draw();
      }
    },
    {
      job: "사업 운영", form: "비교표", title: "선정 평가 점수 집계표",
      desc: "평가위원 점수를 모아 기업별 평균과 순위, 선정 여부를 바로 정리할 때",
      who: "선정 평가회를 운영하고 결과를 정리하는 사업 담당자",
      input: "신청 기업(가명), 평가위원별 점수, 선정 기준 점수",
      output: "기업별 평균 점수와 순위, 선정 기준 통과 표시",
      features: ["최고점과 최저점 빼고 평균 켜고 끄기", "기준 점수를 바꾸면 선정 여부가 다시 표시", "결과 표를 결과 보고서에 붙일 형식으로 복사"],
      custom: "평가위원 수, 평가 항목, 기준 점수, 동점 처리 방법",
      note: "평균 내는 방법과 기준 점수는 " + RULE,
      demo: (el) => {
        const rows = [["가나정밀", [82, 78, 90, 85, 60]], ["다라소프트", [75, 80, 72, 95, 77]], ["마바바이오", [68, 71, 66, 74, 70]]];
        const trim = h("input", { type: "checkbox", checked: "", "aria-label": "최고점과 최저점 빼기" });
        const cut = h("select", { "aria-label": "선정 기준 점수" }, ["70", "75", "80"].map((v) => h("option", { value: v, text: v + "점 이상" })));
        cut.value = "75";
        const tb = h("tbody");
        function draw() {
          const scored = rows.map((r) => {
            let s = r[1].slice().sort((a, b) => a - b);
            if (trim.checked) s = s.slice(1, -1);
            return [r[0], s.reduce((a, b) => a + b, 0) / s.length];
          }).sort((a, b) => b[1] - a[1]);
          const c = num(cut.value);
          tb.innerHTML = "";
          scored.forEach((r, i) => tb.append(h("tr", { class: r[1] >= c ? "win" : "over" },
            h("td", { text: (i + 1) + "위" }), h("td", { text: "(주)" + r[0] }), h("td", { text: r[1].toFixed(1) }), h("td", { text: r[1] >= c ? "선정" : "미선정" }))));
        }
        trim.addEventListener("change", draw);
        cut.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("label", { class: "inline" }, trim, "최고 최저 빼기"), cut),
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["순위", "기업(가명)", "평균", "결과"].map((t) => h("th", { text: t })))), tb),
          h("p", { class: "hint", text: "평가위원 5명 가상 점수예요" }));
        draw();
      }
    },
    {
      job: "사업 운영", form: "문서 생성기", title: "선정 결과 안내문 생성기",
      desc: "선정과 미선정 기업에 보낼 결과 안내문을 기업마다 빠르게 만들 때",
      who: "평가가 끝난 뒤 신청 기업에 결과를 알리는 사업 담당자",
      input: "기업명, 사업명, 결과(선정, 미선정), 다음 일정",
      output: "메일이나 문자로 붙일 결과 안내문 본문",
      features: ["결과를 고르면 문장 톤과 다음 안내가 바뀜", "기업 목록을 넣으면 안내문 여러 장 한 번에", "버튼 한 번으로 복사"],
      custom: "안내문 양식, 협약 일정, 이의 신청 안내 문구",
      demo: (el) => {
        const co = h("select", { "aria-label": "기업" }, ["(주)가나정밀", "(주)다라소프트", "(주)마바바이오"].map((v) => h("option", { text: v })));
        const res = h("select", { "aria-label": "결과" }, ["선정", "미선정"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        function draw() {
          out.innerHTML = "";
          const ok = res.value === "선정";
          out.append(h("b", { text: "[" + ORG + "] 시제품 제작 지원사업 결과 안내" }), h("br"),
            co.value + " 담당자님, 신청해 주셔서 감사해요.", h("br"),
            ok ? "평가 결과 지원 대상으로 선정되었어요. 협약 서류는 다음 주 금요일까지 제출해 주세요."
              : "아쉽지만 이번 평가에서는 선정되지 않았어요. 평가 의견은 요청하시면 따로 보내 드려요.", h("br"),
            ok ? "협약 안내 자료를 첨부로 보내 드려요." : "다음 공고도 기다리고 있을게요.");
        }
        [co, res].forEach((x) => x.addEventListener("change", draw));
        el.append(h("div", { class: "form2" }, h("label", {}, "기업(가명)", co), h("label", {}, "결과", res)), out);
        draw();
      }
    },
    {
      job: "사업 운영", form: "FAQ 챗봇", title: "신청 기업 문의 FAQ 챗봇",
      desc: "접수 기간에 몰리는 자격, 서류, 마감 문의를 공고문 기준 답변으로 먼저 받을 때",
      who: "같은 문의 전화를 하루에 수십 통 받는 사업 담당자와 신청 기업",
      input: "질문 키워드와 답변 목록(자격, 서류, 마감, 기업 부담, 결과 발표)",
      output: "채팅 모양의 자동 답변과 담당자 연결 안내",
      features: ["키워드가 들어가면 맞는 답변", "모르는 질문은 담당 부서 안내", "자주 묻는 질문 버튼"],
      custom: "공고문 내용, 답변 문장, 담당 부서 이름",
      note: "답변 내용은 " + RULE,
      demo: (el) => {
        const faq = [[["자격", "대상", "신청할 수"], "신청 자격은 공고문의 신청 자격 항목에 있어요. 관내 사업장이 있는 중소기업이 대상이에요(가상 예시)."],
          [["서류", "제출", "첨부"], "사업계획서, 사업자등록증 사본, 확약서를 내 주세요. 양식은 공고문 첨부에 있어요."],
          [["마감", "기간", "언제까지"], "접수 마감은 공고문에 적힌 날짜 오후 6시예요. 마감 직전엔 접속이 몰리니 미리 내 주세요."],
          [["부담", "자부담", "현금"], "기업 부담금 비율은 사업마다 달라요. 공고문의 지원 규모 항목을 확인해 주세요."],
          [["결과", "발표", "선정"], "결과는 평가가 끝난 뒤 개별 메일로 알려 드려요."]];
        const log = h("div", { class: "chat" }, h("p", { class: "bot", text: ORG + " 지원사업 안내예요. 자격, 서류, 마감을 물어보세요." }));
        const inp = h("input", { type: "text", placeholder: "예: 서류 뭐 내요", "aria-label": "질문" });
        function ask(text) {
          const q = (text || inp.value).trim();
          if (!q) return;
          const hit = faq.find((f) => f[0].some((kw) => q.indexOf(kw) > -1));
          log.append(h("p", { class: "me", text: q }), h("p", { class: "bot", text: hit ? hit[1] : "그 내용은 사업 담당 부서로 문의해 주세요. 연락처는 공고문에 있어요." }));
          log.scrollTop = log.scrollHeight;
          inp.value = "";
        }
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
        el.append(log, h("div", { class: "row" }, inp, h("button", { type: "button", class: "mini", text: "보내기", onclick: () => ask() })),
          h("div", { class: "row" }, ["마감 언제까지예요", "자부담 있어요"].map((t) => h("button", { type: "button", class: "mini ghost", text: t, onclick: () => ask(t) }))));
      }
    },
    // 성과와 사후관리
    {
      job: "성과와 사후관리", form: "칸반 보드", title: "사후관리 점검 칸반",
      desc: "협약 기업의 중간 점검과 결과 보고가 어디까지 왔는지 한눈에 볼 때",
      who: "협약 기업 수십 곳의 사후관리를 맡은 성과관리 담당자",
      input: "기업명(가명), 점검 종류, 예정일, 담당자",
      output: "점검 예정, 점검 중, 완료 세 칸 보드",
      features: ["새 점검 추가", "눌러서 다음 단계로", "기한이 지난 점검은 빨간색으로 맨 위에"],
      custom: "점검 단계 이름, 점검 종류, 기한 경고 기준",
      demo: (el) => kanban(el, ["점검 예정", "점검 중", "완료"], [
        { t: "(주)가나정밀 결과 보고", c: 0, hot: true }, { t: "(주)다라소프트 중간 점검", c: 0 }, { t: "(주)마바바이오 현장 확인", c: 1 }, { t: "(주)사아식품 결과 보고", c: 2 }],
        "점검 추가", (n) => ({ t: "새 점검 " + n, c: 0 }))
    },
    {
      job: "성과와 사후관리", form: "계산기", title: "성과지표 달성률 계산기",
      desc: "지원 기업의 매출과 고용 실적을 목표와 비교해 달성률을 바로 잡을 때",
      who: "연말 성과 보고 자료를 만드는 성과관리 담당자",
      input: "성과지표 이름, 목표값, 실적값",
      output: "지표별 달성률과 전체 평균 달성률",
      features: ["지표 여러 줄 추가", "목표에 못 미친 지표는 빨간색", "결과를 보고서 표 형식으로 복사"],
      custom: "성과지표 목록, 단위, 달성 판정 기준",
      demo: (el) => {
        const sT = h("input", { type: "number", value: "500", "aria-label": "매출 목표 백만 원" });
        const sA = h("input", { type: "number", value: "430", "aria-label": "매출 실적 백만 원" });
        const jT = h("input", { type: "number", value: "10", "aria-label": "고용 목표 명" });
        const jA = h("input", { type: "number", value: "12", "aria-label": "고용 실적 명" });
        const out = h("div", { class: "bars-s" });
        function calc() {
          const a = num(sT.value) ? num(sA.value) / num(sT.value) : 0, b = num(jT.value) ? num(jA.value) / num(jT.value) : 0;
          out.innerHTML = "";
          [["매출", a], ["고용", b], ["평균", (a + b) / 2]].forEach((r) => out.append(h("div", { class: "bl" + (r[1] < 1 ? " bad" : "") },
            h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + Math.min(r[1] * 100, 100) + "%" })), h("em", { text: Math.round(r[1] * 100) + "%" }))));
        }
        [sT, sA, jT, jA].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form2" }, h("label", {}, "매출 목표(백만 원)", sT), h("label", {}, "매출 실적", sA), h("label", {}, "고용 목표(명)", jT), h("label", {}, "고용 실적", jA)), out);
        calc();
      }
    },
    {
      job: "성과와 사후관리", form: "설문과 투표", title: "지원 기업 만족도 설문",
      desc: "사업이 끝난 뒤 지원 기업에 5점 척도 만족도를 받고 평균을 바로 볼 때",
      who: "만족도 조사 결과를 성과 보고에 넣는 성과관리 담당자",
      input: "문항 목록, 5점 척도 응답, 자유 의견",
      output: "문항별 평균 점수와 전체 평균",
      features: ["점수를 누르면 다음 문항으로", "문항별 평균 막대", "결과를 엑셀에 붙일 표로 복사"],
      custom: "문항, 척도 이름, 응답자 구분(분야, 규모)",
      demo: (el) => {
        const qs = ["신청 절차가 쉬웠나요?", "담당자 안내가 도움이 됐나요?", "지원 내용이 경영에 도움이 됐나요?"];
        const ans = qs.map(() => []);
        let i = 0;
        const q = h("p", { class: "q" });
        const sc = h("div", { class: "scale" });
        const out = h("div", { class: "bars-s" });
        function draw() {
          q.textContent = "문항 " + (i + 1) + ". " + qs[i];
          sc.innerHTML = "";
          for (let s = 1; s <= 5; s++) sc.append(h("button", { type: "button", text: s, "aria-label": s + "점", onclick: () => { ans[i].push(s); i = (i + 1) % qs.length; draw(); } }));
          out.innerHTML = "";
          ans.forEach((a, k) => {
            const avg = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
            out.append(h("div", { class: "bl" }, h("span", { text: "문항" + (k + 1) }), h("i", {}, h("b", { style: "width:" + avg * 20 + "%" })), h("em", { text: a.length ? avg.toFixed(1) : "-" })));
          });
        }
        el.append(q, sc, h("div", { class: "scale-lab" }, h("span", { text: "매우 아니다" }), h("span", { text: "매우 그렇다" })), out);
        draw();
      }
    },
    // 예산과 정산
    {
      job: "예산과 정산", form: "대시보드", title: "사업비 집행률 대시보드",
      desc: "월별로 비목별 집행률을 보고 연말에 못 쓰고 남을 돈을 미리 잡을 때",
      who: "사업비 집행을 관리하는 예산 담당자와 사업 팀장",
      input: "월, 비목, 예산액, 누계 집행액, 월별 계획 집행률",
      output: "전체 집행률 도넛, 비목별 막대, 계획보다 늦은 비목 경고",
      features: ["월을 바꾸면 숫자가 다시 계산", "계획보다 15%p 넘게 늦은 비목은 빨간색", "비목별 남은 예산 표"],
      custom: "비목 이름, 월별 계획 집행률, 금액 단위",
      note: "계획 집행률은 " + RULE,
      demo: (el) => {
        const plan = { "9월": 60, "10월": 70, "11월": 80 };
        const data = {
          "9월": [["인건비", 10, 6], ["운영비", 4, 2.2], ["지원금", 20, 9]],
          "10월": [["인건비", 10, 7], ["운영비", 4, 2.6], ["지원금", 20, 11]],
          "11월": [["인건비", 10, 8], ["운영비", 4, 3.3], ["지원금", 20, 13]]
        };
        const sel = h("select", { "aria-label": "월" }, Object.keys(data).map((v) => h("option", { text: v })));
        sel.value = "10월";
        const box = h("div", { class: "dash" });
        function draw() {
          const rows = data[sel.value], pl = plan[sel.value] / 100;
          const bud = rows.reduce((a, r) => a + r[1], 0), use = rows.reduce((a, r) => a + r[2], 0), p = use / bud;
          const C = 2 * Math.PI * 34;
          box.innerHTML = "";
          box.append(h("div", {
            class: "donut", html: "<svg viewBox='0 0 90 90' role='img' aria-label='전체 집행률'><circle cx='45' cy='45' r='34' fill='none' stroke='#e3e8ee' stroke-width='12'/>" +
              "<circle cx='45' cy='45' r='34' fill='none' stroke='" + (p < pl - 0.15 ? "#d6336c" : "#0a7cff") + "' stroke-width='12' stroke-dasharray='" + (C * p).toFixed(1) + " " + C.toFixed(1) + "' transform='rotate(-90 45 45)'/>" +
              "<text x='45' y='50' text-anchor='middle' font-size='15' font-weight='800' fill='#111827'>" + Math.round(p * 100) + "%</text></svg>"
          }));
          const list = h("div", { class: "bars-s" });
          rows.forEach((r) => {
            const q = r[2] / r[1];
            list.append(h("div", { class: "bl" + (q < pl - 0.15 ? " bad" : "") }, h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + Math.min(q * 100, 100) + "%" })), h("em", { text: Math.round(q * 100) + "%" })));
          });
          list.append(h("span", { class: "hint", text: "예산 " + bud + "억 중 " + use.toFixed(1) + "억, 계획 " + plan[sel.value] + "%" }));
          box.append(list);
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "기준 월" }), sel), box);
        draw();
      }
    },
    {
      job: "예산과 정산", form: "계산기", title: "정부지원금과 기업부담금 계산기",
      desc: "총사업비를 넣으면 정부지원금과 기업부담금(현금, 현물)을 바로 나눠 볼 때",
      who: "협약 전에 기업에 부담금을 안내하는 예산 담당자와 사업 담당자",
      input: "총사업비, 정부지원 비율, 기업부담금 중 현금 비율",
      output: "정부지원금, 기업부담금 현금과 현물 금액",
      features: ["비율 슬라이더를 움직이면 바로 다시 계산", "지원 한도를 넘으면 경고", "결과를 기업 안내 문장으로 복사"],
      custom: "사업별 지원 비율, 지원 한도, 현금 부담 최소 비율",
      note: "지원 비율, 한도, 현금 비율은 " + RULE,
      demo: (el) => {
        const tot = h("input", { type: "number", value: "4000", step: "100", "aria-label": "총사업비 만 원" });
        const gov = h("input", { type: "range", min: "50", max: "90", step: "5", value: "70", "aria-label": "정부지원 비율" });
        const cash = h("input", { type: "range", min: "0", max: "100", step: "10", value: "50", "aria-label": "기업부담금 중 현금 비율" });
        const gl = h("span", { class: "hint" }), cl = h("span", { class: "hint" });
        const out = h("div", { class: "result" });
        const limit = 3000;
        function calc() {
          const T = num(tot.value) * 1e4, g = num(gov.value) / 100, c = num(cash.value) / 100;
          gl.textContent = "정부 " + gov.value + "%";
          cl.textContent = "현금 " + cash.value + "%";
          const G = T * g, B = T - G;
          out.innerHTML = "";
          out.className = "result" + (G > limit * 1e4 ? " bad" : "");
          if (G > limit * 1e4) { out.textContent = "정부지원금 " + won(G) + ", 한도 3천만 원(가상)을 넘어요"; return; }
          out.append(h("strong", { text: "정부지원 " + won(G) }), h("span", { text: "기업 현금 " + won(B * c) }), h("span", { text: "기업 현물 " + won(B * (1 - c)) }));
        }
        [tot, gov, cash].forEach((x) => x.addEventListener("input", calc));
        el.append(h("label", {}, "총사업비(만 원)", tot), h("div", { class: "row" }, gl, gov), h("div", { class: "row" }, cl, cash), out,
          h("p", { class: "hint", text: "비율과 한도는 가상 예시, 사업 공고로 바꾸세요" }));
        calc();
      }
    },
    {
      job: "예산과 정산", form: "체크리스트", title: "정산 증빙 체크리스트",
      desc: "기업이 낸 정산 서류를 건마다 빠짐없이 확인하고 보완 요청을 정리할 때",
      who: "협약 기업의 사업비 정산을 검토하는 정산 담당자",
      input: "집행 건, 증빙 종류 목록, 보완 사유",
      output: "증빙 완료 또는 보완 요청 안내",
      features: ["집행 건마다 증빙 체크", "빠진 증빙을 모아 보완 요청 문장 만들기", "기업별 정산 진행률 표"],
      custom: "비목별 필요 증빙, 보완 요청 양식",
      note: "필요 증빙 목록은 " + RULE,
      demo: (el) => {
        el.append(h("p", { class: "q", text: "(주)가나정밀 시제품 재료비 1건" }));
        checklist(el, ["세금계산서나 카드 전표", "거래 명세서", "검수 확인서", "계좌 이체 확인증", "사업 기간 안 집행 확인", "사업 목적과 관련 있는지 메모"], 3,
          (d, n) => d === n ? ["good", "증빙 완료, 정산 인정으로 넘겨요"] : ["bad", "보완 요청 " + (n - d) + "건, 기업에 안내해요"]);
      }
    },
    // 기획과 대외보고
    {
      job: "기획과 대외보고", form: "문서 생성기", title: "공문 본문 생성기",
      desc: "협조 요청, 자료 제출, 결과 통보 공문 본문을 틀에 맞춰 빨리 쓸 때",
      who: "공문을 자주 기안하는 기획 담당자와 사업 담당자",
      input: "공문 종류, 수신, 제목, 요청 내용, 기한, 붙임",
      output: "번호가 매겨진 공문 본문",
      features: ["종류를 고르면 문장 틀이 바뀜", "기한과 붙임을 넣으면 자동으로 끝 문장 추가", "버튼 한 번으로 복사"],
      custom: "기관 공문 서식, 자주 쓰는 수신처, 끝맺음 문구",
      demo: (el) => {
        const tp = h("select", { "aria-label": "공문 종류" }, ["협조 요청", "자료 제출", "결과 통보"].map((v) => h("option", { text: v })));
        const subj = h("input", { type: "text", value: "지원 기업 현황 자료", "aria-label": "제목 핵심어" });
        const out = h("div", { class: "doc" });
        const body = {
          "협조 요청": (s) => "2. 우리 기관에서 추진하는 " + s + " 관련하여 아래와 같이 협조를 요청하오니 적극 협조하여 주시기 바랍니다.",
          "자료 제출": (s) => "2. 요청하신 " + s + "를 붙임과 같이 제출합니다.",
          "결과 통보": (s) => "2. " + s + " 결과를 붙임과 같이 알려 드리니 업무에 참고하시기 바랍니다."
        };
        function draw() {
          const s = subj.value || "○○";
          out.innerHTML = "";
          out.append(h("b", { text: "제목: " + s + " " + tp.value }), h("br"),
            "1. 귀 기관의 무궁한 발전을 기원합니다.", h("br"), body[tp.value](s), h("br"),
            tp.value === "협조 요청" ? "3. 회신 기한: 다음 주 금요일까지" : "붙임 " + s + " 1부. 끝.");
        }
        tp.addEventListener("change", draw);
        subj.addEventListener("input", draw);
        el.append(h("div", { class: "form2" }, h("label", {}, "종류", tp), h("label", {}, "제목 핵심어", subj)), out);
        draw();
      }
    },
    {
      job: "기획과 대외보고", form: "문서 생성기", title: "보도자료 초안 생성기",
      desc: "사업 성과나 행사 소식을 보도자료 틀(제목, 부제, 리드, 본문)로 바로 뽑을 때",
      who: "홍보와 대외 보고를 맡은 기획 담당자",
      input: "소식 종류, 핵심 숫자, 강조할 점, 기관 관계자 한마디",
      output: "제목, 부제, 리드문, 본문 3문단 초안",
      features: ["소식 종류를 고르면 제목 틀이 바뀜", "숫자를 넣으면 리드문에 자동 반영", "제목 후보 3개 같이 보여 주기"],
      custom: "기관 보도자료 양식, 자주 쓰는 표현, 금지 표현",
      demo: (el) => {
        const tp = h("select", { "aria-label": "소식 종류" }, ["성과 발표", "행사 개최", "모집 공고"].map((v) => h("option", { text: v })));
        const n = h("input", { type: "number", value: "35", min: "0", "aria-label": "핵심 숫자 기업 수" });
        const out = h("div", { class: "doc" });
        const title = { "성과 발표": (k) => ORG + ", 지원 기업 " + k + "곳 매출 성장 이끌어", "행사 개최": (k) => ORG + ", 지역 기업 " + k + "곳과 기술 교류회 열어", "모집 공고": (k) => ORG + ", 시제품 제작 지원 기업 " + k + "곳 모집" };
        const lead = { "성과 발표": "올해 지원사업에 참여한 기업들의 성과를 모아 발표했다고 밝혔다.", "행사 개최": "지역 기업과 연구기관이 함께하는 기술 교류회를 열었다고 밝혔다.", "모집 공고": "시제품 제작을 돕는 지원사업 참여 기업을 모집한다고 밝혔다." };
        function draw() {
          const k = num(n.value);
          out.innerHTML = "";
          out.append(h("b", { text: title[tp.value](k) }), h("br"), "- 가상 예시 부제, 핵심 성과 한 줄 -", h("br"), ORG + "는 " + lead[tp.value], h("br"), ORG + " 관계자는 \"앞으로도 지역 기업과 함께하겠다\"고 말했다.");
        }
        tp.addEventListener("change", draw);
        n.addEventListener("input", draw);
        el.append(h("div", { class: "form2" }, h("label", {}, "소식 종류", tp), h("label", {}, "기업 수", n)), out);
        draw();
      }
    },
    {
      job: "기획과 대외보고", form: "일정 달력", title: "요구자료 마감 달력",
      desc: "상급기관, 의회, 내부 보고 요구자료 마감일을 달력에 찍어 겹치는 주를 미리 볼 때",
      who: "외부 요구자료와 정기 보고를 챙기는 기획 담당자",
      input: "날짜, 요구 기관 구분, 자료 이름, 담당 부서",
      output: "구분별 색으로 표시된 월간 마감 달력",
      features: ["날짜를 눌러 구분 바꾸기", "한 주에 마감이 3건 넘으면 경고", "이번 주 마감 목록 인쇄"],
      custom: "요구 기관 구분과 색, 담당 부서 목록, 공휴일",
      demo: (el) => {
        const types = ["", "상급기관", "의회", "내부 보고"];
        const plan = { 3: 1, 6: 3, 10: 2, 11: 1, 13: 3, 17: 1, 20: 3, 24: 2, 25: 1, 27: 3 };
        const grid = h("div", { class: "cal" });
        const info = h("p", { class: "hint" });
        ["일", "월", "화", "수", "목", "금", "토"].forEach((d) => grid.append(h("b", { text: d })));
        function draw() {
          grid.querySelectorAll("button").forEach((b) => b.remove());
          for (let d = 1; d <= 28; d++) {
            const t = plan[d] || 0;
            grid.append(h("button", { type: "button", class: t ? "m" + t : "", text: d, title: types[t] || "마감 없음", onclick: () => { plan[d] = ((plan[d] || 0) + 1) % 4; draw(); } }));
          }
          const weeks = [0, 0, 0, 0];
          Object.keys(plan).forEach((d) => { if (plan[d]) weeks[Math.floor((d - 1) / 7)]++; });
          const busy = weeks.map((c, i) => c >= 3 ? (i + 1) + "주차" : null).filter(Boolean);
          info.textContent = busy.length ? busy.join(", ") + " 마감이 몰려요, 날짜를 누르면 구분이 바뀌어요" : "몰리는 주 없음, 날짜를 누르면 구분이 바뀌어요";
          info.classList.toggle("bad", busy.length > 0);
        }
        el.append(grid, h("div", { class: "legend" }, h("span", { class: "m1", text: "상급기관" }), h("span", { class: "m2", text: "의회" }), h("span", { class: "m3", text: "내부 보고" })), info);
        draw();
      }
    },
    {
      job: "기획과 대외보고", form: "발표 슬라이드", title: "분기 업무보고 슬라이드",
      desc: "분기 업무보고 때 사업별 실적과 다음 분기 계획을 몇 장으로 띄울 때",
      who: "분기마다 업무보고 자료를 만드는 기획 담당자",
      input: "사업별 실적, 집행률, 다음 분기 주요 일정, 이슈",
      output: "화면 넘김이 되는 보고 슬라이드 5장",
      features: ["화살표 키와 버튼으로 넘기기", "사업별 실적을 막대로 보여 주기", "전체 화면 버튼"],
      custom: "보고 순서, 기관 보고 양식, 강조 색",
      demo: (el) => slides(el, [
        "<small>분기 업무보고</small><h4>" + ORG + " 3분기 실적</h4><p>가상 데이터로 만든 예시예요</p>",
        "<small>사업별 지원 기업 수</small><div class='mbars'><span style='height:80%'></span><span style='height:55%'></span><span style='height:30%'></span></div><p>시제품 40곳, 마케팅 28곳, 인증 15곳</p>",
        "<small>다음 분기</small><h4>시제품 2차 공고, 성과 교류회</h4><p>11월 공고, 12월 교류회</p>",
        "<small>이슈</small><h4>운영비 집행 지연</h4><p>대응: 10월 안에 위탁 계약 마무리</p>"], "dark")
    },
    // 장비와 시설
    {
      job: "장비와 시설", form: "일정 달력", title: "공용장비 예약표",
      desc: "기업이 쓰는 공용장비를 요일별로 예약받고 겹침 없이 운영할 때",
      who: "공용장비 예약을 받고 이용 기업을 안내하는 장비 담당자",
      input: "장비 이름, 날짜, 시간대, 이용 기업(가명)",
      output: "장비와 요일 칸에 예약이 표시된 주간 예약표와 가동률",
      features: ["칸을 눌러 예약하고 다시 눌러 취소", "장비별 이번 주 가동률", "예약 확정 안내 문장 복사"],
      custom: "장비 목록, 예약 단위(반나절, 하루), 점검일",
      demo: (el) => {
        const days = ["월", "화", "수", "목", "금"];
        const eq = [["3D 프린터", [1, 1, 0, 1, 0]], ["정밀 측정기", [0, 1, 0, 0, 0]], ["레이저 가공기", [1, 0, 1, 1, 1]]];
        const tb = h("tbody");
        const info = h("p", { class: "hint" });
        function draw() {
          tb.innerHTML = "";
          eq.forEach((e) => tb.append(h("tr", {}, h("th", { text: e[0] }), e[1].map((v, k) => h("td", {}, h("button", {
            type: "button", class: v ? "on" : "", text: v ? "예약" : "", "aria-label": e[0] + " " + days[k] + "요일",
            onclick: () => { e[1][k] = v ? 0 : 1; draw(); }
          }))))));
          info.textContent = eq.map((e) => e[0] + " " + Math.round(e[1].reduce((a, b) => a + b, 0) / 5 * 100) + "%").join(", ");
        }
        el.append(h("table", { class: "tbl vac" }, h("thead", {}, h("tr", {}, h("th", { text: "장비", style: "width:34%" }), days.map((d) => h("th", { text: d })))), tb), info);
        draw();
      }
    },
    {
      job: "장비와 시설", form: "계산기", title: "장비 이용료 계산기",
      desc: "기업이 장비 이용을 문의할 때 장비와 시간, 기업 구분으로 이용료를 바로 안내할 때",
      who: "장비 이용 견적을 안내하는 장비 담당자",
      input: "장비, 이용 시간, 기업 구분(관내, 관외), 할인 조건",
      output: "기본 이용료, 할인 금액, 최종 이용료",
      features: ["장비를 고르면 시간당 단가가 바뀜", "기업 구분에 따라 할인 적용", "결과를 견적 안내 문장으로 복사"],
      custom: "장비별 단가, 할인 구분과 비율, 최소 이용 시간",
      note: "단가와 할인 비율은 " + RULE,
      demo: (el) => {
        const price = { "3D 프린터": 20000, "정밀 측정기": 50000, "레이저 가공기": 35000 };
        const eq = h("select", { "aria-label": "장비" }, Object.keys(price).map((v) => h("option", { text: v })));
        const hr = h("input", { type: "number", value: "4", min: "1", "aria-label": "이용 시간" });
        const kind = h("select", { "aria-label": "기업 구분" }, [["관내 중소기업", "0.3"], ["관외 기업", "0"]].map((v) => h("option", { value: v[1], text: v[0] })));
        const out = h("div", { class: "result" });
        function calc() {
          const base = price[eq.value] * num(hr.value), dc = base * num(kind.value);
          out.innerHTML = "";
          out.append(h("strong", { text: "최종 " + won(base - dc) }), h("span", { text: "기본 " + won(base) }), h("span", { text: "할인 " + won(dc) }));
        }
        [eq, hr, kind].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "장비", eq), h("label", {}, "시간", hr), h("label", {}, "구분", kind)), out,
          h("p", { class: "hint", text: "단가와 관내 할인 30%는 가상 예시예요" }));
        calc();
      }
    },
    {
      job: "장비와 시설", form: "지도와 배치도", title: "입주 공간 배치도",
      desc: "창업 보육 공간의 호실별 입주 상태를 평면 한 장으로 보고 공실을 안내할 때",
      who: "입주 기업 공간을 관리하는 시설 담당자",
      input: "호실 번호, 입주 기업(가명), 상태(공실, 입주, 계약 협의)",
      output: "상태가 색으로 보이는 층 배치도와 입주율",
      features: ["호실을 눌러 상태 바꾸기", "공실만 모아 보기", "층별 입주율 계산"],
      custom: "층 평면 모양, 호실 번호, 상태 이름",
      demo: (el) => {
        const st = ["공실", "입주", "계약 협의"];
        const rooms = [["201호", "z1", 1], ["202호", "z2", 1], ["203호", "z3", 0], ["204호", "z4", 2], ["205호", "z5", 1], ["206호", "z6", 0]];
        const map = h("div", { class: "site" });
        const info = h("p", { class: "hint" });
        function draw() {
          map.innerHTML = "";
          rooms.forEach((z) => map.append(h("button", { type: "button", class: "zn " + z[1] + " s" + z[2], onclick: () => { z[2] = (z[2] + 1) % 3; draw(); } },
            h("b", { text: z[0] }), h("small", { text: st[z[2]] }))));
          map.append(h("div", { class: "road", text: "복도, 계단과 승강기" }));
          const used = rooms.filter((z) => z[2] === 1).length, empty = rooms.filter((z) => z[2] === 0).map((z) => z[0]);
          info.textContent = "입주율 " + Math.round(used / rooms.length * 100) + "%, 공실: " + (empty.join(", ") || "없음") + ", 호실을 누르면 상태가 바뀌어요";
        }
        el.append(map, info);
        draw();
      }
    },
    // 교육과 행사
    {
      job: "교육과 행사", form: "타이머", title: "기업 발표회 진행 타이머",
      desc: "투자 유치 발표회나 성과 발표회에서 기업마다 발표와 질의 시간을 크게 띄울 때",
      who: "발표회를 진행하는 행사 담당자",
      input: "발표 순서, 기업(가명), 발표 시간, 질의응답 시간",
      output: "크게 보이는 남은 시간과 다음 순서",
      features: ["시작, 정지, 처음부터", "1분 남으면 빨간색", "다음 순서 버튼과 실제 걸린 시간 기록"],
      custom: "발표 순서, 기본 시간, 끝날 때 알림 방식",
      demo: (el) => {
        const agenda = [["(주)가나정밀 발표", 300], ["(주)가나정밀 질의응답", 180], ["(주)다라소프트 발표", 300]];
        let ai = 0, left = agenda[0][1], timer = null;
        const title = h("p", { class: "q" });
        const disp = h("div", { class: "clock" });
        const draw = () => {
          title.textContent = "순서 " + (ai + 1) + ". " + agenda[ai][0];
          disp.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
          disp.classList.toggle("bad", left <= 60);
        };
        const stop = () => { clearInterval(timer); timer = null; start.textContent = "시작"; };
        const start = h("button", {
          type: "button", class: "mini", text: "시작", onclick: () => {
            if (timer) return stop();
            start.textContent = "정지";
            timer = setInterval(() => { left = Math.max(0, left - 1); draw(); if (!left) stop(); }, 1000);
          }
        });
        const nextBtn = h("button", { type: "button", class: "mini ghost", text: "다음 순서", onclick: () => { stop(); ai = (ai + 1) % agenda.length; left = agenda[ai][1]; draw(); } });
        const reset = h("button", { type: "button", class: "mini ghost", text: "처음부터", onclick: () => { stop(); left = agenda[ai][1]; draw(); } });
        el.append(title, disp, h("div", { class: "row center" }, reset, nextBtn, start));
        draw();
      }
    },
    {
      job: "교육과 행사", form: "설문과 투표", title: "교육 주제 수요 조사",
      desc: "다음 분기 기업 교육 주제를 정하기 전에 기업 담당자 의견을 빨리 모을 때",
      who: "기업 대상 교육을 기획하는 교육 담당자",
      input: "교육 주제 후보, 응답 기업 분야, 희망 시기",
      output: "주제별 득표 막대와 1위 주제",
      features: ["버튼 한 번으로 투표", "가장 많이 받은 주제 강조", "결과를 기획안에 붙일 문장으로 복사"],
      custom: "주제 후보, 응답자 구분, 마감일",
      demo: (el) => {
        el.append(h("p", { class: "q", text: "다음 분기에 가장 듣고 싶은 교육은?" }));
        bars(el, ["AI 업무 활용", "사업계획서 쓰기", "수출 마케팅", "재무와 세무 기초"], "주제를 누르면 1표씩 올라가요");
      }
    },
    {
      job: "교육과 행사", form: "카드뉴스 메이커", title: "교육 모집 카드뉴스",
      desc: "기업 대상 교육 모집 소식을 홈페이지와 메신저에 올릴 카드로 바로 만들 때",
      who: "교육과 행사 홍보물을 만드는 교육 담당자",
      input: "교육 제목, 일시, 대상, 배경색",
      output: "정사각 카드 미리보기와 이미지 저장",
      features: ["입력하는 대로 바로 미리보기", "기관 색 3가지 중 고르기", "1080 크기 PNG로 내려받기"],
      custom: "기관 색, 로고 자리, 신청 방법 문구",
      demo: (el) => {
        const t = h("input", { type: "text", value: "AI로 사업계획서 초안 쓰기", "aria-label": "교육 제목" });
        const card = h("div", { class: "cn" }, h("small", { text: "지역 기업 무료 교육" }), h("strong"), h("span", { text: ORG }));
        const colors = ["#0a7cff", "#0f8a4b", "#111827"];
        const sw = h("div", { class: "sw" });
        colors.forEach((c) => sw.append(h("button", { type: "button", style: "background:" + c, "aria-label": "배경색 " + c, onclick: () => { card.style.background = c; } })));
        const draw = () => { card.querySelector("strong").textContent = t.value || "교육 제목을 적어 보세요"; };
        t.addEventListener("input", draw);
        card.style.background = colors[0];
        el.append(h("div", { class: "cn-wrap" }, card, h("div", { class: "cn-side" }, h("label", {}, "교육 제목", t), h("span", { class: "hint", text: "배경색" }), sw)));
        draw();
      }
    },
    {
      job: "교육과 행사", form: "3D 뷰어", title: "행사장 부스 배치 3D",
      desc: "기업 전시회나 교류회 전에 무대와 부스 자리를 블록으로 끌어다 놓아 볼 때",
      who: "행사장 배치를 짜는 행사 담당자",
      input: "행사장 크기, 무대 위치, 부스 목록과 크기",
      output: "블록을 끌어 옮기는 3D 배치 모형과 겹침 경고",
      features: ["부스 블록을 끌어다 놓기", "무대나 다른 부스와 겹치면 빨간색", "배치 결과를 이미지로 저장"],
      custom: "행사장 모양, 부스 수와 크기, 출입구 위치",
      three: true,
      demo: (el) => {
        const info = h("p", { class: "hint" });
        const blocks = [
          { n: "부스 A", x: -13, y: 6, w: 5, d: 4, h: 2.5, c: "#0a7cff" },
          { n: "부스 B", x: -4, y: 8, w: 5, d: 4, h: 2.5, c: "#0a7cff" },
          { n: "등록 데스크", x: 7, y: 8, w: 6, d: 3, h: 1.2, c: "#0f8a4b" }
        ];
        const stage = { x: -8, y: -14, w: 16, d: 7 };
        const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
        const clash = (b) => hit(b, stage) || blocks.some((o) => o !== b && hit(b, o));
        const v = scene3d(el, {
          label: "행사장 부스 배치 3D 모형", size: 46, grid: 16, gridStep: 4, cy: 0.52,
          draw(api) {
            api.box(stage.x, stage.y, 0, stage.w, stage.d, 1.5, "#9aa4b2");
            api.text(0, -10.5, 3, "무대");
            blocks.forEach((b) => { api.box(b.x, b.y, 0, b.w, b.d, b.h, clash(b) ? "#d6336c" : b.c); api.text(b.x + b.w / 2, b.y + b.d / 2, b.h + 1, b.n); });
            const bad = blocks.filter(clash).map((b) => b.n);
            info.textContent = bad.length ? bad.join(", ") + " 자리가 겹쳐요" : "블록을 끌어 옮기고, 빈 곳을 끌면 돌아가요";
            info.classList.toggle("bad", bad.length > 0);
          },
          pick(pt) { return blocks.slice().reverse().find((b) => pt[0] >= b.x && pt[0] <= b.x + b.w && pt[1] >= b.y && pt[1] <= b.y + b.d) || null; },
          move(b, dx, dy) { b.x = Math.max(-16, Math.min(16 - b.w, b.x + dx)); b.y = Math.max(-16, Math.min(16 - b.d, b.y + dy)); }
        });
        el.append(info);
        v.draw();
      }
    },
    // 총무와 감사
    {
      job: "총무와 감사", form: "퀴즈", title: "청렴과 정보보호 퀴즈",
      desc: "부서 교육 끝에 지원 업무에서 자주 헷갈리는 청렴과 정보보호 상황을 5분 퀴즈로 확인할 때",
      who: "부서 자체 교육을 맡은 총무 담당자",
      input: "문제, 보기, 정답, 해설",
      output: "보기를 누르면 정답 표시, 마지막에 점수",
      features: ["보기를 누르면 맞음과 틀림 색 표시", "해설 보기", "최종 점수와 다시 풀기"],
      custom: "문제 목록, 통과 점수, 교육 이름",
      note: "정답과 해설은 기관 행동강령과 보안 지침으로 바꾸세요",
      demo: (el) => {
        const qs = [
          ["지원 기업이 감사 표시로 선물을 보내왔다면?", ["고맙게 받는다", "돌려보내고 기관 절차대로 알린다", "팀원끼리 나눈다"], 1, "받지 않고 돌려보낸 뒤 절차대로 알리는 게 기본이에요."],
          ["신청 기업 사업계획서를 AI 채팅에 넣고 싶다면?", ["그대로 붙여 넣는다", "기업명과 숫자를 빼거나 가상으로 바꾼다", "개인 메일로 보내서 쓴다"], 1, "기업 정보는 빼거나 가상으로 바꾼 뒤에 써요."],
          ["평가위원이 신청 기업과 아는 사이라면?", ["평가 전에 알리고 빠진다", "공정하게 하면 괜찮다", "점수만 낮게 준다"], 0, "이해관계가 있으면 미리 알리고 평가에서 빠져요."]];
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
      job: "총무와 감사", form: "플래시카드", title: "기업지원 업무 용어 플래시카드",
      desc: "새로 온 직원이 지원사업 용어를 첫 달 안에 익힐 때",
      who: "전입 직원과 신규 직원, 이를 돕는 총무 담당자",
      input: "용어와 뜻 목록",
      output: "앞면은 용어, 뒷면은 뜻인 넘김 카드",
      features: ["눌러서 뒤집기", "아는 카드와 모르는 카드 나누기", "모르는 카드만 다시 보기"],
      custom: "우리 기관에서 자주 쓰는 용어와 약어",
      note: "뜻풀이는 쉬운 설명이에요. 정확한 정의는 기관 규정으로 확인하세요",
      demo: (el) => flash(el, [
        ["협약", "지원 기관과 선정 기업이 지원 내용, 기간, 의무를 정해 맺는 약속 문서"],
        ["기업부담금", "총사업비 중 기업이 직접 내는 몫. 현금과 현물로 나뉘기도 해요"],
        ["정산", "사업이 끝난 뒤 쓴 돈이 계획과 증빙에 맞는지 확인해 금액을 확정하는 일"],
        ["사후관리", "지원이 끝난 기업의 성과와 의무 이행을 일정 기간 계속 확인하는 일"]], "알아요")
    },
    {
      job: "총무와 감사", form: "미니 게임", title: "감사 지적 사례 찾기 게임",
      desc: "감사 대비 교육 쉬는 시간에 지적받기 쉬운 집행 사례를 빨리 골라내는 게임",
      who: "감사 대응 교육을 재미있게 끝내고 싶은 총무 담당자",
      input: "지적 사례와 정상 사례 문구",
      output: "제한 시간 안에 지적 사례만 골라 누르는 게임과 점수",
      features: ["시작 버튼과 제한 시간", "지적 사례를 누르면 +1, 정상 사례를 누르면 -1", "부서별 최고 점수 기록"],
      custom: "사례 문구, 제한 시간, 부서 이름",
      note: "사례는 일반 예시예요. 기관 감사 지적 기준으로 바꾸세요",
      demo: (el) => {
        const all = [["사업 기간 밖 지출", 1], ["검수 확인서 첨부", 0], ["증빙 없는 지출", 1], ["계획 변경 사전 승인", 0], ["목적과 상관없는 구매", 1], ["카드 전표 보관", 0], ["같은 업체 쪼개기 계약", 1], ["기한 안 결과 보고", 0], ["평가위원 회피 확인", 0]];
        const grid = h("div", { class: "hz" });
        const out = h("p", { class: "result" });
        let score = 0, left = 0, timer = null;
        function deal() {
          grid.innerHTML = "";
          all.slice().sort(() => Math.random() - 0.5).forEach((c) => grid.append(h("button", {
            type: "button", text: c[0], disabled: timer ? null : "", onclick: (e) => {
              if (!timer || e.currentTarget.dataset.done) return;
              e.currentTarget.dataset.done = "1";
              e.currentTarget.classList.add(c[1] ? "hit" : "miss");
              score += c[1] ? 1 : -1;
              show();
              if (grid.querySelectorAll(".hit").length === 4) finish();
            }
          })));
        }
        const show = () => { out.className = "result"; out.textContent = "남은 " + left + "초, 점수 " + score; };
        function finish() { clearInterval(timer); timer = null; out.className = "result good"; out.textContent = "끝! 점수 " + score + " / 4"; btn.textContent = "다시"; grid.querySelectorAll("button").forEach((b) => (b.disabled = true)); }
        const btn = h("button", {
          type: "button", class: "mini", text: "시작", onclick: () => {
            clearInterval(timer);
            score = 0; left = 15; timer = setInterval(() => { left--; show(); if (left <= 0) finish(); }, 1000);
            deal(); show();
          }
        });
        el.append(grid, h("div", { class: "row" }, btn, out));
        deal();
        out.textContent = "시작을 누르고 지적 사례 4개를 찾으세요";
      }
    }
  ];
  window.IDEA_VIS_NOTE = VIS;
})();
