// IT 인프라 서비스 회사 아이디어 카드. 카드마다 프롬프트 재료와 작은 미리보기(demo)가 있어요. 회사와 고객은 전부 가상이에요.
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

  window.IDEA_FORMS = ["계산기", "체크리스트", "문서 생성기", "대시보드", "비교표", "칸반 보드", "FAQ 챗봇", "퀴즈", "플래시카드", "일정 달력", "설문과 투표", "미니 게임", "카드뉴스 메이커", "발표 슬라이드", "3D 뷰어"];
  window.IDEA_JOBS = ["기술영업과 제안", "기술지원", "서버와 네트워크 운영", "클라우드", "정보보안", "프로젝트 관리", "경영지원"];

  const VIS = "정확한 랙 설계나 전력, 발열 계산은 하지 않는 시각화용이에요. 실제 값은 장비 제원과 회사 기준으로 확인하세요.";
  const FAKE = "가상 예시, 회사 기준으로 바꾸세요";

  window.IDEAS = [
    // 기술영업과 제안
    {
      job: "기술영업과 제안", form: "계산기", title: "구축 견적 계산기",
      desc: "고객 미팅 자리에서 서버 대수와 구축 기간만 넣고 대략 견적을 바로 보여 줄 때",
      who: "고객사 미팅에서 개략 견적을 먼저 말해야 하는 기술영업 담당자",
      input: "장비 수량, 장비 대당 단가, 구축 일수, 엔지니어 일 단가, 유지보수 요율",
      output: "장비비, 구축비, 1년 유지보수비, 합계",
      features: ["숫자를 바꾸면 바로 다시 계산", "유지보수 요율과 일 단가를 따로 바꾸기", "항목별 금액을 견적서에 붙일 표로 복사"],
      custom: "장비 종류, 단가표, 유지보수 요율, 부가세 표시",
      note: "단가와 요율은 " + FAKE,
      demo: (el) => {
        const qty = h("input", { type: "number", value: "4", min: "0", "aria-label": "서버 대수" });
        const unit = h("input", { type: "number", value: "800", step: "50", "aria-label": "대당 단가(만 원)" });
        const days = h("input", { type: "number", value: "10", min: "0", "aria-label": "구축 일수" });
        const out = h("div", { class: "result" });
        const DAY = 60, RATE = 0.1;
        function calc() {
          const hw = num(qty.value) * num(unit.value) * 1e4, sv = num(days.value) * DAY * 1e4, mt = hw * RATE;
          out.innerHTML = "";
          out.append(h("span", { text: "장비 " + won(hw) }), h("span", { text: "구축 " + won(sv) }), h("span", { text: "유지보수 1년 " + won(mt) }), h("strong", { text: "합계 " + won(hw + sv + mt) }));
        }
        [qty, unit, days].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "서버 대수", qty), h("label", {}, "대당(만 원)", unit), h("label", {}, "구축 일수", days)), out,
          h("p", { class: "hint", text: "일 단가 60만 원, 유지보수 10% 가정, " + FAKE }));
        calc();
      }
    },
    {
      job: "기술영업과 제안", form: "문서 생성기", title: "제안서 요약 생성기",
      desc: "제안서 첫 장에 들어갈 고객 과제와 제안 요약을 몇 번 골라서 바로 쓸 때",
      who: "제안서 첫 장과 메일 본문을 매번 새로 쓰는 기술영업 담당자",
      input: "고객 유형, 고객 과제, 제안 구성, 기대 효과",
      output: "제안서 첫 장과 메일에 붙일 요약 문단",
      features: ["고객 유형과 과제를 고르면 문장이 채워짐", "짧은 판과 긴 판 바꾸기", "버튼 한 번으로 복사"],
      custom: "우리 회사 주력 솔루션, 고객 업종, 문체",
      demo: (el) => {
        const cust = h("select", { "aria-label": "고객" }, ["○○대학", "○○물류센터", "○○병원"].map((v) => h("option", { text: v })));
        const task = h("select", { "aria-label": "과제" }, ["노후 서버 교체", "백업 체계 구축", "네트워크 이중화"].map((v) => h("option", { text: v })));
        const len = h("select", { "aria-label": "길이" }, ["짧게", "길게"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const plan = { "노후 서버 교체": ["가상화 서버 3대로 통합", "장비 노후로 인한 장애 위험을 줄여요"], "백업 체계 구축": ["매일 자동 백업과 월 1회 복구 시험", "데이터를 잃어도 하루 안에 되살릴 수 있어요"], "네트워크 이중화": ["코어 스위치와 회선을 두 갈래로 구성", "장비 하나가 멈춰도 업무가 이어져요"] };
        function draw() {
          const p = plan[task.value];
          out.innerHTML = "";
          out.append(h("b", { text: "[제안 요약] " + cust.value + " " + task.value }), h("br"), "과제: " + task.value + ", 올해 안에 끝내야 해요.", h("br"), "제안: 다온인프라가 " + p[0] + "을 제안해요.");
          if (len.value === "길게") out.append(h("br"), "효과: " + p[1] + " 구축 뒤 1년 동안 정기 점검을 함께 드려요.");
        }
        [cust, task, len].forEach((x) => x.addEventListener("change", draw));
        el.append(h("div", { class: "form3" }, h("label", {}, "고객", cust), h("label", {}, "과제", task), h("label", {}, "길이", len)), out);
        draw();
      }
    },
    {
      job: "기술영업과 제안", form: "비교표", title: "솔루션 비교표",
      desc: "고객이 후보 솔루션 3개를 놓고 고민할 때 가격, 기능, 지원을 한 표로 비교해 줄 때",
      who: "고객에게 솔루션 선택 근거를 설명하는 기술영업 담당자",
      input: "솔루션 이름, 가격 점수, 기능 점수, 지원 점수",
      output: "가중치를 곱한 총점 표와 1위 솔루션",
      features: ["가격 비중 슬라이더로 가중치 바꾸기", "1위 솔루션 강조", "비교 결과를 고객 메일 문장으로 복사"],
      custom: "비교 항목, 가중치, 점수 매기는 방식",
      note: "점수와 가중치는 " + FAKE,
      demo: (el) => {
        const rows = [["가 백업", 9, 6, 7], ["나 백업", 6, 9, 8], ["다 백업", 8, 7, 6]];
        const w = h("input", { type: "range", min: "20", max: "80", value: "50", step: "10", "aria-label": "가격 비중" });
        const wl = h("span", { class: "hint" });
        const tb = h("tbody");
        function draw() {
          const pw = num(w.value) / 100, rest = (1 - pw) / 2;
          wl.textContent = "가격 " + w.value + "%";
          const scored = rows.map((r) => [r[0], r[1], r[2], r[3], r[1] * pw + r[2] * rest + r[3] * rest]);
          const best = Math.max.apply(null, scored.map((r) => r[4]));
          tb.innerHTML = "";
          scored.forEach((r) => tb.append(h("tr", { class: r[4] === best ? "win" : "" },
            h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { text: r[2] }), h("td", { text: r[3] }), h("td", { text: r[4].toFixed(1) }))));
        }
        w.addEventListener("input", draw);
        el.append(h("div", { class: "row" }, wl, w),
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["솔루션", "가격", "기능", "지원", "총점"].map((t) => h("th", { text: t })))), tb));
        draw();
      }
    },
    {
      job: "기술영업과 제안", form: "발표 슬라이드", title: "고객 제안 발표 슬라이드",
      desc: "고객 미팅에서 현황, 제안 구성, 일정을 몇 장으로 짧게 띄울 때",
      who: "고객 미팅에서 제안 내용을 발표하는 기술영업 담당자와 엔지니어",
      input: "고객 현황, 제안 구성, 일정, 기대 효과",
      output: "클릭과 방향키로 넘기는 제안 발표 슬라이드 5장",
      features: ["방향키와 클릭으로 넘기기", "현황 숫자를 막대로 보여 주기", "전체 화면 버튼"],
      custom: "발표 순서, 회사 로고 자리, 강조색",
      demo: (el) => slides(el, [
        "<small>제안 발표</small><h4>○○대학 노후 서버 교체 제안</h4><p>다온인프라, 가상 데이터</p>",
        "<small>현황</small><div class='mbars'><span style='height:90%'></span><span style='height:70%'></span><span style='height:35%'></span></div><p>7년 넘은 서버 9대, 5년 6대, 3년 3대</p>",
        "<small>제안 구성</small><h4>가상화 서버 3대 + 백업 1대</h4><p>서버 18대를 4대로 줄이고 관리 화면 하나로</p>",
        "<small>일정</small><h4>방학 기간 4주 구축</h4><p>1주 설치, 2주 이관, 1주 검수</p>"], "dark")
    },
    // 기술지원
    {
      job: "기술지원", form: "FAQ 챗봇", title: "헬프데스크 FAQ 챗봇",
      desc: "VPN, 비밀번호, 프린터처럼 하루에 몇 번씩 오는 같은 문의를 먼저 받아 줄 때",
      who: "같은 문의 전화를 하루에 여러 번 받는 기술지원 담당자와 고객사 직원",
      input: "질문 키워드와 답변 목록(VPN, 비밀번호, 프린터, 메일)",
      output: "채팅 모양의 자동 답변",
      features: ["키워드가 들어가면 맞는 답변", "모르는 질문은 티켓 접수 안내", "자주 묻는 질문 버튼"],
      custom: "고객사별 안내 문구, 접수 방법, 운영 시간",
      note: "답변 내용은 " + FAKE,
      demo: (el) => {
        const faq = [[["VPN", "vpn", "재택"], "VPN 프로그램을 다시 켜고 회사 계정으로 로그인해 보세요. 그래도 안 되면 화면을 찍어 티켓으로 보내 주세요."], [["비밀번호", "잠김", "로그인"], "비밀번호를 5번 틀리면 30분 잠겨요. 급하면 헬프데스크로 초기화를 요청하세요."], [["프린터", "인쇄", "출력"], "프린터 전원과 용지를 먼저 보고, 인쇄 대기열을 비운 뒤 다시 보내 보세요."], [["메일", "용량", "첨부"], "메일함 용량이 가득 차면 받기가 멈춰요. 지운편지함을 비우면 바로 풀려요."]];
        const log = h("div", { class: "chat" }, h("p", { class: "bot", text: "헬프데스크예요. VPN, 비밀번호, 프린터, 메일을 물어보세요." }));
        const inp = h("input", { type: "text", placeholder: "예: VPN이 안 붙어요", "aria-label": "질문" });
        function ask(text) {
          const q = (text || inp.value).trim();
          if (!q) return;
          const hit = faq.find((f) => f[0].some((kw) => q.indexOf(kw) > -1));
          log.append(h("p", { class: "me", text: q }), h("p", { class: "bot", text: hit ? hit[1] : "그건 티켓으로 접수해 주세요. 담당자가 확인해서 연락드려요." }));
          log.scrollTop = log.scrollHeight;
          inp.value = "";
        }
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
        el.append(log, h("div", { class: "row" }, inp, h("button", { type: "button", class: "mini", text: "보내기", onclick: () => ask() })));
      }
    },
    {
      job: "기술지원", form: "칸반 보드", title: "장애 티켓 칸반",
      desc: "고객사 문의와 장애 티켓이 지금 어디서 멈춰 있는지 팀이 한눈에 볼 때",
      who: "여러 고객사 티켓을 나눠 처리하는 기술지원팀",
      input: "고객사, 증상, 담당자, 긴급도",
      output: "접수, 처리 중, 완료 세 칸 보드",
      features: ["새 티켓 추가", "눌러서 다음 단계로", "긴급 티켓은 맨 위에 빨간색으로"],
      custom: "처리 단계 이름, 고객사 목록, 긴급 기준",
      demo: (el) => kanban(el, ["접수", "처리 중", "완료"], [
        { t: "○○물류센터 무선 끊김", c: 0, hot: true }, { t: "○○대학 메일 지연", c: 0 }, { t: "○○병원 백업 실패 알림", c: 1 }, { t: "프린터 드라이버 설치", c: 2 }],
        "티켓 추가", (n) => ({ t: "새 티켓 " + n, c: 0 }))
    },
    {
      job: "기술지원", form: "문서 생성기", title: "장애 통지문 생성기",
      desc: "장애가 나면 고객사에 보낼 발생, 조치 중, 복구 통지문을 몇 초 만에 만들 때",
      who: "장애 때 고객 연락을 맡는 기술지원 담당자",
      input: "고객사, 영향 서비스, 단계(발생, 조치 중, 복구 완료), 시각",
      output: "메일과 문자에 붙일 장애 통지문",
      features: ["단계를 고르면 문장이 바뀜", "발생 시각과 복구 시각으로 장애 시간 계산", "버튼 한 번으로 복사"],
      custom: "통지문 양식, 고객사 목록, 서명",
      demo: (el) => {
        const cust = h("select", { "aria-label": "고객사" }, ["○○대학", "○○물류센터", "○○병원"].map((v) => h("option", { text: v })));
        const svc = h("select", { "aria-label": "서비스" }, ["메일", "그룹웨어", "인터넷"].map((v) => h("option", { text: v })));
        const step = h("select", { "aria-label": "단계" }, ["발생", "조치 중", "복구 완료"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const body = {
          "발생": "오늘 14:10부터 {s} 접속이 원활하지 않아요. 원인을 확인하고 있고 30분 안에 다시 알려 드릴게요.",
          "조치 중": "{s} 장애 원인을 저장장치 응답 지연으로 확인했어요. 지금 조치 중이며 15:00까지 복구를 목표로 해요.",
          "복구 완료": "{s} 서비스가 14:52에 정상으로 돌아왔어요. 장애 시간은 42분이고, 원인과 재발 방지 대책은 내일 보고서로 드릴게요."
        };
        function draw() {
          out.innerHTML = "";
          out.append(h("b", { text: "[장애 " + step.value + "] " + cust.value + " " + svc.value }), h("br"), body[step.value].replace("{s}", svc.value), h("br"), "다온인프라 기술지원팀 드림");
        }
        [cust, svc, step].forEach((x) => x.addEventListener("change", draw));
        el.append(h("div", { class: "form3" }, h("label", {}, "고객사", cust), h("label", {}, "서비스", svc), h("label", {}, "단계", step)), out);
        draw();
      }
    },
    {
      job: "기술지원", form: "계산기", title: "SLA 가용률 계산기",
      desc: "월 장애 시간을 넣고 계약한 가용률을 지켰는지, 남은 여유가 얼마인지 볼 때",
      who: "월간 서비스 보고서를 쓰는 기술지원 담당자",
      input: "한 달 일수, 장애 시간(분), 목표 가용률",
      output: "이번 달 가용률, 허용 장애 시간, 남은 여유",
      features: ["장애 시간을 넣으면 바로 가용률 계산", "목표를 못 지키면 빨간색", "고객사별 월간 기록 표"],
      custom: "계약 가용률, 계획 점검 시간 제외 여부, 고객사 목록",
      note: "목표 가용률과 제외 기준은 " + FAKE,
      demo: (el) => {
        const days = h("select", { "aria-label": "한 달 일수" }, ["30", "31"].map((v) => h("option", { value: v, text: v + "일" })));
        const down = h("input", { type: "number", value: "42", min: "0", "aria-label": "장애 시간(분)" });
        const goal = h("select", { "aria-label": "목표 가용률" }, ["99.9", "99.5", "99.0"].map((v) => h("option", { value: v, text: v + "%" })));
        const out = h("div", { class: "result" });
        function calc() {
          const total = num(days.value) * 24 * 60, d = num(down.value), g = num(goal.value);
          const av = Math.max(0, (total - d) / total * 100), allow = total * (100 - g) / 100;
          out.innerHTML = "";
          out.className = "result" + (av < g ? " bad" : " good");
          out.append(h("span", { text: "가용률 " + av.toFixed(3) + "%" }), h("span", { text: "허용 " + Math.round(allow) + "분" }), h("span", { text: av < g ? "목표 못 지킴, " + Math.round(d - allow) + "분 초과" : "여유 " + Math.round(allow - d) + "분" }));
        }
        [days, down, goal].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "한 달", days), h("label", {}, "장애(분)", down), h("label", {}, "목표", goal)), out,
          h("p", { class: "hint", text: "계획 점검 시간 제외 여부는 계약서 기준으로 바꾸세요" }));
        calc();
      }
    },
    // 서버와 네트워크 운영
    {
      job: "서버와 네트워크 운영", form: "3D 뷰어", title: "서버 랙 3D 실장도",
      desc: "랙에 장비를 넣고 빼 보면서 남은 U 수와 대략 전력을 고객과 같이 볼 때",
      who: "전산실 장비 배치를 계획하는 서버 엔지니어와 기술영업 담당자",
      input: "랙 높이(U), 장비 이름과 높이, 대략 소비 전력",
      output: "돌려 보는 랙 3D 모형, 사용 U와 남은 U, 전력 합계",
      features: ["장비를 골라 넣고 빼기", "랙이 꽉 차면 경고", "마우스로 돌려 보기와 실장 목록 표"],
      custom: "랙 높이, 장비 종류와 색, 전력 한도",
      note: "장비 높이와 전력은 " + FAKE,
      three: true,
      demo: (el) => {
        const types = { "서버 1U": [1, 0.4, "#0a7cff"], "서버 2U": [2, 0.7, "#0873ad"], "스토리지 4U": [4, 1.1, "#c2410c"], "스위치 1U": [1, 0.2, "#0f8a4b"] };
        const RU = 24;
        const rack = [["스위치 1U"], ["서버 2U"], ["서버 2U"], ["스토리지 4U"]];
        const sel = h("select", { "aria-label": "장비" }, Object.keys(types).map((v) => h("option", { text: v })));
        const info = h("p", { class: "hint" });
        const used = () => rack.reduce((a, r) => a + types[r[0]][0], 0);
        const v = scene3d(el, {
          label: "서버 랙 3D 모형", size: 26, cy: 0.94, pitch: 0.5, yaw: 0.6,
          draw(api) {
            const u = 0.55;
            api.box(-3, -3, 0, 6, 6, RU * u + 0.4, "#9aa4b2", 0.15);
            let z = 0.2;
            rack.forEach((r) => { const t = types[r[0]]; api.box(-2.6, -2.8, z, 5.2, 5.4, t[0] * u - 0.06, t[2]); z += t[0] * u; });
            const n = used(), kw = rack.reduce((a, r) => a + types[r[0]][1], 0);
            info.textContent = "사용 " + n + "U / " + RU + "U, 남은 " + (RU - n) + "U, 전력 약 " + kw.toFixed(1) + "kW (가상)";
            info.classList.toggle("bad", n >= RU);
          }
        });
        const add = h("button", { type: "button", class: "mini", text: "넣기", onclick: () => { if (used() + types[sel.value][0] <= RU) rack.push([sel.value]); else info.textContent = "자리가 모자라요"; v.draw(); } });
        const rm = h("button", { type: "button", class: "mini ghost", text: "맨 위 빼기", onclick: () => { rack.pop(); v.draw(); } });
        el.append(h("div", { class: "row" }, sel, add, rm), info);
        v.draw();
      }
    },
    {
      job: "서버와 네트워크 운영", form: "대시보드", title: "고객사 서버 자원 대시보드",
      desc: "월간 점검 때 고객사 서버의 CPU, 메모리, 디스크 사용률을 한 화면으로 보여 줄 때",
      who: "여러 고객사 서버를 맡아 월간 점검 보고를 하는 서버 엔지니어",
      input: "고객사, 서버 이름, CPU, 메모리, 디스크 사용률",
      output: "사용률 막대, 평균 요약, 85%를 넘은 서버 경고",
      features: ["고객사와 항목을 바꾸면 막대가 다시 그려짐", "기준을 넘은 서버는 빨간색", "점검 보고서에 붙일 표 복사"],
      custom: "고객사 목록, 경고 기준, 표시할 항목",
      note: "경고 기준 85%는 " + FAKE,
      demo: (el) => {
        const data = {
          "○○대학": [["웹1", 42, 61, 70], ["웹2", 38, 58, 66], ["DB", 71, 88, 79], ["백업", 12, 30, 91]],
          "○○물류센터": [["웹1", 65, 72, 40], ["WMS", 89, 81, 62], ["DB", 55, 77, 86], ["파일", 20, 35, 58]]
        };
        const cust = h("select", { "aria-label": "고객사" }, Object.keys(data).map((v) => h("option", { text: v })));
        const met = h("select", { "aria-label": "항목" }, ["CPU", "메모리", "디스크"].map((v, i) => h("option", { value: String(i + 1), text: v })));
        const kpis = h("div", { class: "kpis" });
        const list = h("div", { class: "bars-s" });
        function draw() {
          const rows = data[cust.value], m = num(met.value);
          const avg = rows.reduce((a, r) => a + r[m], 0) / rows.length, hot = rows.filter((r) => r[m] >= 85).length;
          kpis.innerHTML = "";
          [["서버", rows.length + "대", ""], ["평균", avg.toFixed(0) + "%", ""], ["경고", hot + "대", hot ? "bad" : ""]].forEach((k) =>
            kpis.append(h("div", { class: "kpi " + k[2] }, h("small", { text: k[0] }), h("b", { text: k[1] }))));
          list.innerHTML = "";
          rows.forEach((r) => list.append(h("div", { class: "bl" + (r[m] >= 85 ? " bad" : "") }, h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + r[m] + "%" })), h("em", { text: r[m] + "%" }))));
        }
        [cust, met].forEach((x) => x.addEventListener("change", draw));
        el.append(h("div", { class: "row" }, cust, met), kpis, list);
        draw();
      }
    },
    {
      job: "서버와 네트워크 운영", form: "체크리스트", title: "장애 대응 첫 30분 체크리스트",
      desc: "장애 전화를 받은 직후 당황하지 않고 순서대로 확인할 때",
      who: "야간과 주말 당직을 서는 서버와 네트워크 엔지니어",
      input: "장애 증상, 확인 순서, 연락 대상",
      output: "진행률이 보이는 대응 체크리스트와 대응 기록",
      features: ["체크하면 진행률 막대가 채워짐", "체크한 시각이 자동으로 기록", "기록을 장애 보고서 문장으로 복사"],
      custom: "회사 장애 대응 절차, 연락 순서, 고객사별 특이사항",
      note: "대응 순서는 " + FAKE,
      demo: (el) => checklist(el, ["영향 범위 확인(서비스, 사용자 수)", "고객사 담당자에게 1차 통보", "로그와 화면 캡처 확보", "원인 조치 또는 우회 조치", "복구 확인과 상위 보고"], 2,
        (d, n) => d === n ? ["good", "첫 대응 끝, 장애 보고서를 쓰세요"] : ["bad", "남은 단계 " + (n - d) + "개, 순서대로 확인해요"])
    },
    {
      job: "서버와 네트워크 운영", form: "계산기", title: "IP 대역 계산기",
      desc: "고객사 신규 대역을 나눌 때 쓸 수 있는 주소 범위와 개수를 바로 확인할 때",
      who: "네트워크 설계와 IP 관리 대장을 맡는 네트워크 엔지니어",
      input: "IP 주소, 서브넷 크기(/24 같은 표기)",
      output: "네트워크 주소, 브로드캐스트 주소, 쓸 수 있는 범위와 개수",
      features: ["주소와 크기를 바꾸면 바로 계산", "잘못된 주소는 빨간색 안내", "IP 관리 대장에 붙일 한 줄 복사"],
      custom: "고객사별 대역 목록, 게이트웨이 규칙, 대장 양식",
      demo: (el) => {
        const ip = h("input", { type: "text", value: "192.168.10.77", "aria-label": "IP 주소" });
        const pre = h("select", { "aria-label": "서브넷" }, ["24", "25", "26", "27", "28", "29", "30"].map((v) => h("option", { value: v, text: "/" + v })));
        pre.value = "26";
        const out = h("div", { class: "result" });
        const toS = (n) => [24, 16, 8, 0].map((b) => (n >>> b) & 255).join(".");
        function calc() {
          const p = ip.value.trim().split(".").map(Number);
          out.innerHTML = "";
          if (p.length !== 4 || p.some((x) => !Number.isInteger(x) || x < 0 || x > 255)) { out.className = "result bad"; out.textContent = "주소 형식을 확인하세요(예: 192.168.10.77)"; return; }
          out.className = "result";
          const n = ((p[0] << 24) | (p[1] << 16) | (p[2] << 8) | p[3]) >>> 0, b = num(pre.value);
          const mask = (0xffffffff << (32 - b)) >>> 0, net = (n & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
          out.append(h("span", { text: "네트워크 " + toS(net) }), h("span", { text: "브로드캐스트 " + toS(bc) }),
            h("strong", { text: "사용 " + toS(net + 1) + " ~ " + toS(bc - 1) + ", " + (bc - net - 1) + "개" }));
        }
        ip.addEventListener("input", calc);
        pre.addEventListener("change", calc);
        el.append(h("div", { class: "form2" }, h("label", {}, "IP 주소", ip), h("label", {}, "서브넷", pre)), out,
          h("p", { class: "hint", text: "사설 대역 예시, 실제 고객사 주소는 넣지 마세요" }));
        calc();
      }
    },
    // 클라우드
    {
      job: "클라우드", form: "계산기", title: "클라우드 월 비용 계산기",
      desc: "고객이 클라우드로 옮기면 한 달에 얼마인지 물을 때 사양만 넣고 바로 답할 때",
      who: "클라우드 전환 상담을 하는 클라우드 엔지니어와 기술영업 담당자",
      input: "서버 수, vCPU, 메모리(GB), 스토리지(GB), 가동 시간",
      output: "서버, 스토리지, 합계 월 비용과 1년 비용",
      features: ["사양을 바꾸면 바로 다시 계산", "24시간과 업무 시간만 켜기 비교", "견적 메일에 붙일 표 복사"],
      custom: "클라우드 업체별 단가표, 환율, 할인 조건",
      note: "단가는 실제 요금이 아닌 " + FAKE,
      demo: (el) => {
        const cnt = h("input", { type: "number", value: "3", min: "0", "aria-label": "서버 수" });
        const cpu = h("select", { "aria-label": "vCPU" }, ["2", "4", "8"].map((v) => h("option", { value: v, text: v + " vCPU" })));
        cpu.value = "4";
        const hrs = h("select", { "aria-label": "가동 시간" }, [["730", "24시간"], ["220", "업무 시간만"]].map((v) => h("option", { value: v[0], text: v[1] })));
        const out = h("div", { class: "result" });
        function calc() {
          const n = num(cnt.value), c = num(cpu.value), hr = num(hrs.value);
          const server = n * c * 50 * hr, disk = n * 200 * 120, m = server + disk;
          out.innerHTML = "";
          out.append(h("span", { text: "서버 " + won(server) }), h("span", { text: "스토리지 " + won(disk) }), h("strong", { text: "월 " + won(m) }), h("span", { text: "1년 " + won(m * 12) }));
        }
        [cnt, cpu, hrs].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "서버 수", cnt), h("label", {}, "사양", cpu), h("label", {}, "가동", hrs)), out,
          h("p", { class: "hint", text: "vCPU 시간당 50원, 디스크 200GB 월 GB당 120원 가정, " + FAKE }));
        calc();
      }
    },
    {
      job: "클라우드", form: "비교표", title: "온프레미스 클라우드 총비용 비교표",
      desc: "고객이 장비를 살지 클라우드로 갈지 고민할 때 몇 년 쓰느냐에 따라 누적 비용을 비교할 때",
      who: "전환 제안서를 쓰는 클라우드 엔지니어와 기술영업 담당자",
      input: "방식별 초기 비용, 연간 운영 비용, 사용 기간",
      output: "기간별 누적 비용 표와 가장 싼 방식",
      features: ["사용 기간 슬라이더로 누적 비용 바꾸기", "가장 싼 방식 강조", "비교 결과를 제안서 문장으로 복사"],
      custom: "비교 방식, 비용 항목(인력, 전기, 회선), 기간",
      note: "금액은 " + FAKE,
      demo: (el) => {
        const rows = [["온프레미스", 120, 25], ["클라우드", 5, 55], ["하이브리드", 60, 38]];
        const yr = h("input", { type: "range", min: "1", max: "7", value: "3", "aria-label": "사용 기간" });
        const yl = h("span", { class: "hint" });
        const tb = h("tbody");
        function draw() {
          const y = num(yr.value);
          yl.textContent = y + "년 사용";
          const tot = rows.map((r) => r[1] + r[2] * y);
          const best = Math.min.apply(null, tot);
          tb.innerHTML = "";
          rows.forEach((r, i) => tb.append(h("tr", { class: tot[i] === best ? "win" : "" },
            h("td", { text: r[0] }), h("td", { text: r[1] }), h("td", { text: r[2] }), h("td", { text: tot[i] }))));
        }
        yr.addEventListener("input", draw);
        el.append(h("div", { class: "row" }, yl, yr),
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["방식", "초기", "연간", "누적"].map((t) => h("th", { text: t })))), tb),
          h("p", { class: "hint", text: "단위 백만 원, " + FAKE }));
        draw();
      }
    },
    {
      job: "클라우드", form: "플래시카드", title: "클라우드 용어 플래시카드",
      desc: "기술영업과 경영지원 직원이 고객과 엔지니어가 쓰는 클라우드 용어를 짬짬이 익힐 때",
      who: "클라우드 상담에 들어가기 전인 신입과 비엔지니어 직원",
      input: "용어와 쉬운 뜻 목록",
      output: "앞면은 용어, 뒷면은 쉬운 뜻인 넘김 카드",
      features: ["눌러서 뒤집기", "외운 카드와 모르는 카드 나누기", "모르는 카드만 다시 보기"],
      custom: "우리 회사가 자주 쓰는 용어와 약어",
      demo: (el) => flash(el, [
        ["IaaS", "서버, 저장장치, 네트워크를 빌려 쓰는 방식. 그 위에 설치와 관리는 우리가 해요"],
        ["가용 영역", "같은 지역 안에 떨어져 있는 데이터센터 묶음. 나눠 두면 한 곳이 멈춰도 버텨요"],
        ["스냅샷", "어느 순간의 디스크 상태를 찍어 둔 사본. 문제가 생기면 그 시점으로 되돌려요"],
        ["오토스케일링", "사용자가 몰리면 서버를 늘리고, 줄면 다시 줄이는 자동 조절"]], "알아요")
    },
    // 정보보안
    {
      job: "정보보안", form: "체크리스트", title: "월간 보안 점검 체크리스트",
      desc: "고객사 정기 방문 때 보안 기본 항목을 빠짐없이 보고 결과를 남길 때",
      who: "고객사 보안 점검을 맡는 보안 담당자와 엔지니어",
      input: "고객사, 점검 항목, 결과 메모",
      output: "진행률과 미흡 항목 수가 보이는 점검표",
      features: ["체크하면 진행률 막대가 채워짐", "미흡 항목에 메모 달기", "점검 결과를 보고서 표로 복사"],
      custom: "고객사별 점검 항목, 점검 주기, 보고 양식",
      note: "점검 항목은 " + FAKE,
      demo: (el) => {
        el.append(h("p", { class: "q", text: "○○병원 11월 점검" }));
        checklist(el, ["관리자 계정 비밀번호 주기 변경", "안 쓰는 포트와 서비스 닫기", "백신과 보안 패치 최신 상태", "백업 복구 시험 결과 확인", "퇴사자 계정 삭제"], 3,
          (d, n) => d === n ? ["good", "점검 완료, 보고서로 정리해요"] : ["bad", "미흡 " + (n - d) + "건, 조치 계획을 적어요"]);
      }
    },
    {
      job: "정보보안", form: "퀴즈", title: "피싱 메일 구분 퀴즈",
      desc: "보안 교육 끝에 고객사 직원이나 우리 직원이 수상한 메일을 가려내는지 5분 퀴즈로 볼 때",
      who: "사내와 고객사 보안 교육을 맡은 보안 담당자",
      input: "메일 예시, 보기, 정답, 해설",
      output: "보기를 누르면 정답 표시, 마지막에 점수",
      features: ["보기를 누르면 맞음과 틀림 색 표시", "해설 보기", "최종 점수와 다시 풀기"],
      custom: "우리 회사에 실제로 오는 유형을 흉내 낸 가상 메일, 통과 점수",
      demo: (el) => {
        const qs = [
          ["'계정이 정지됩니다, 지금 로그인하세요' 메일이 왔어요. 먼저 할 일은?", ["메일 속 링크로 로그인한다", "보낸 주소와 링크 주소를 확인한다", "답장으로 비밀번호를 보낸다"], 1, "급하게 만드는 메일일수록 주소부터 봐요."],
          ["거래처가 '계좌가 바뀌었다'고 메일을 보냈어요.", ["바로 새 계좌로 보낸다", "메일에 답장해 확인한다", "알던 전화번호로 직접 확인한다"], 2, "메일 답장은 같은 사기꾼에게 갈 수 있어요."],
          ["모르는 사람이 보낸 '견적서.zip' 첨부는?", ["열지 않고 보안 담당자에게 알린다", "일단 열어 본다", "동료에게 전달해 대신 열게 한다"], 0, "압축 파일 첨부는 악성코드가 자주 숨는 곳이에요."]];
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
      job: "정보보안", form: "미니 게임", title: "보안 위반 찾기 미니 게임",
      desc: "보안 교육 쉬는 시간에 사무실 장면 속 위반 행동을 빨리 찾는 게임으로 분위기를 띄울 때",
      who: "보안 교육을 재미있게 끝내고 싶은 보안 담당자와 경영지원 담당자",
      input: "위반 행동과 안전한 행동 문구",
      output: "제한 시간 안에 위반만 골라 누르는 게임과 점수",
      features: ["시작 버튼과 제한 시간", "위반을 누르면 +1, 안전을 누르면 -1", "팀별 최고 점수 기록"],
      custom: "우리 회사 보안 규칙, 제한 시간, 팀 이름",
      demo: (el) => {
        const all = [["모니터에 비밀번호 메모", 1], ["자리 비울 때 화면 잠금", 0], ["주운 USB 바로 꽂기", 1], ["2단계 인증 사용", 0], ["공용 와이파이로 서버 접속", 1], ["백신 최신 상태", 0], ["퇴사자 계정 그대로", 1], ["정기 백업", 0], ["방문객 출입 기록", 0]];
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
        out.textContent = "시작을 누르고 위반 4개를 찾으세요";
      }
    },
    // 프로젝트 관리
    {
      job: "프로젝트 관리", form: "일정 달력", title: "구축 프로젝트 일정 달력",
      desc: "장비 입고, 설치, 검수 날짜를 달력에 찍어 고객과 엔지니어 일정을 맞출 때",
      who: "여러 구축 프로젝트 일정을 챙기는 프로젝트 관리자",
      input: "날짜, 작업 종류(입고, 설치, 검수), 고객사, 담당 엔지니어",
      output: "작업별 색으로 표시된 월간 일정 달력",
      features: ["날짜를 눌러 작업 넣기", "같은 엔지니어 일정이 겹치면 경고", "이번 주 일정 목록 인쇄"],
      custom: "작업 종류와 색, 엔지니어 목록, 공휴일",
      demo: (el) => {
        const types = ["", "장비 입고", "설치", "검수"];
        const plan = { 3: 1, 6: 2, 7: 2, 10: 2, 13: 3, 17: 1, 20: 2, 24: 2, 27: 3 };
        const grid = h("div", { class: "cal" });
        const info = h("p", { class: "hint" });
        ["일", "월", "화", "수", "목", "금", "토"].forEach((d) => grid.append(h("b", { text: d })));
        function draw() {
          grid.querySelectorAll("button").forEach((b) => b.remove());
          for (let d = 1; d <= 28; d++) {
            const t = plan[d] || 0;
            grid.append(h("button", { type: "button", class: t ? "m" + t : "", text: d, title: types[t] || "일정 없음", onclick: () => { plan[d] = ((plan[d] || 0) + 1) % 4; draw(); } }));
          }
          const cnt = [1, 2, 3].map((t) => types[t] + " " + Object.values(plan).filter((v) => v === t).length + "일");
          info.textContent = cnt.join(", ") + ", 날짜를 누르면 작업이 바뀌어요";
        }
        el.append(grid, h("div", { class: "legend" }, h("span", { class: "m1", text: "장비 입고" }), h("span", { class: "m2", text: "설치" }), h("span", { class: "m3", text: "검수" })), info);
        draw();
      }
    },
    {
      job: "프로젝트 관리", form: "문서 생성기", title: "주간 보고 생성기",
      desc: "금요일마다 프로젝트 진척, 이슈, 다음 주 계획을 정해진 양식으로 빨리 쓸 때",
      who: "고객사와 사내에 주간 보고를 올리는 프로젝트 관리자",
      input: "프로젝트, 이번 주 진척률, 이번 주 한 일, 이슈, 다음 주 계획",
      output: "메일과 메신저에 붙일 주간 보고 본문",
      features: ["단계를 고르면 한 일과 다음 계획이 채워짐", "지난주 보고를 불러와 고쳐 쓰기", "버튼 한 번으로 복사"],
      custom: "보고 양식 순서, 프로젝트 목록, 받는 사람",
      demo: (el) => {
        const stage = h("select", { "aria-label": "단계" }, ["설치", "이관", "검수"].map((v) => h("option", { text: v })));
        const pct = h("input", { type: "number", value: "55", min: "0", max: "100", "aria-label": "진척률" });
        const issue = h("select", { "aria-label": "이슈" }, ["없음", "장비 입고 지연", "고객 일정 변경"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const done = { "설치": "서버 3대 랙 실장과 OS 설치", "이관": "업무 서버 2대 데이터 이관", "검수": "고객 담당자와 기능 검수 1차" };
        const next = { "설치": "가상화 구성과 백업 설정", "이관": "남은 서버 이관과 야간 전환", "검수": "검수 2차와 완료 확인서" };
        function draw() {
          out.innerHTML = "";
          out.append(h("b", { text: "[주간 보고] ○○대학 서버 교체, 진척 " + Math.min(num(pct.value), 100) + "%" }), h("br"),
            "이번 주: " + done[stage.value], h("br"),
            "이슈: " + (issue.value === "없음" ? "없음" : issue.value + ", 대응 방안 협의 중"), h("br"),
            "다음 주: " + next[stage.value]);
        }
        [stage, pct, issue].forEach((x) => x.addEventListener("input", draw));
        el.append(h("div", { class: "form3" }, h("label", {}, "단계", stage), h("label", {}, "진척 %", pct), h("label", {}, "이슈", issue)), out);
        draw();
      }
    },
    {
      job: "프로젝트 관리", form: "설문과 투표", title: "작업 시간대 투표",
      desc: "서비스를 멈춰야 하는 이관 작업 시간을 고객사 담당자들과 빨리 정할 때",
      who: "고객사와 작업 일정을 조율하는 프로젝트 관리자",
      input: "작업 내용, 예상 중단 시간, 선택지(평일 밤, 토요일, 일요일 새벽)",
      output: "선택지별 득표 막대와 결정 메모",
      features: ["버튼 한 번으로 투표", "중단 시간을 고르면 확인 사항 안내", "결과를 고객 메일 문장으로 복사"],
      custom: "선택지, 참여자 목록, 안내 문구",
      demo: (el) => {
        const dur = h("select", { "aria-label": "예상 중단 시간" }, ["1시간 이내", "3시간 정도", "반나절"].map((v) => h("option", { text: v })));
        const tip = h("p", { class: "hint" });
        const tips = { "1시간 이내": "평일 밤도 가능, 사전 공지만 챙겨요", "3시간 정도": "주말 작업 검토, 되돌리기 계획 준비", "반나절": "주말 권장, 고객사 비상 연락망 확인" };
        const upd = () => { tip.textContent = tips[dur.value]; };
        dur.addEventListener("change", upd);
        el.append(h("p", { class: "q", text: "○○물류센터 서버 이관, 언제 할까요?" }), h("div", { class: "row" }, h("span", { class: "hint", text: "중단 시간" }), dur));
        bars(el, ["평일 밤 22시 이후", "토요일 오전", "일요일 새벽"], "선택지를 누르면 1표씩 올라가요");
        el.append(tip);
        upd();
      }
    },
    // 경영지원
    {
      job: "경영지원", form: "대시보드", title: "소프트웨어 라이선스 대시보드",
      desc: "회사가 산 라이선스 수와 실제 사용 수, 갱신 날짜를 한 화면으로 보며 비용을 줄일 때",
      who: "라이선스 구매와 갱신을 챙기는 경영지원 담당자",
      input: "제품, 보유 수, 사용 수, 갱신일, 1개당 연 비용",
      output: "전체 사용률 도넛, 제품별 사용률 막대, 안 쓰는 라이선스 비용",
      features: ["부서를 바꾸면 숫자가 다시 계산", "사용률 60% 아래 제품은 빨간색", "갱신 30일 전 목록"],
      custom: "제품 목록, 부서, 경고 기준, 비용 단위",
      note: "비용은 " + FAKE,
      demo: (el) => {
        const data = {
          "전체": [["오피스", 60, 52, 15], ["백신", 60, 58, 3], ["설계툴", 10, 5, 120], ["원격", 20, 9, 8]],
          "기술지원": [["오피스", 20, 19, 15], ["백신", 20, 20, 3], ["설계툴", 2, 1, 120], ["원격", 15, 8, 8]]
        };
        const sel = h("select", { "aria-label": "부서" }, Object.keys(data).map((v) => h("option", { text: v })));
        const box = h("div", { class: "dash" });
        function draw() {
          const rows = data[sel.value];
          const own = rows.reduce((a, r) => a + r[1], 0), use = rows.reduce((a, r) => a + r[2], 0), p = use / own;
          const idle = rows.reduce((a, r) => a + (r[1] - r[2]) * r[3], 0);
          const C = 2 * Math.PI * 34;
          box.innerHTML = "";
          box.append(h("div", {
            class: "donut", html: "<svg viewBox='0 0 90 90' role='img' aria-label='전체 사용률'><circle cx='45' cy='45' r='34' fill='none' stroke='#e3e8ee' stroke-width='12'/>" +
              "<circle cx='45' cy='45' r='34' fill='none' stroke='#0a7cff' stroke-width='12' stroke-dasharray='" + (C * p).toFixed(1) + " " + C.toFixed(1) + "' transform='rotate(-90 45 45)'/>" +
              "<text x='45' y='50' text-anchor='middle' font-size='15' font-weight='800' fill='#111827'>" + Math.round(p * 100) + "%</text></svg>"
          }));
          const list = h("div", { class: "bars-s" });
          rows.forEach((r) => {
            const q = r[2] / r[1];
            list.append(h("div", { class: "bl" + (q < 0.6 ? " bad" : "") }, h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + q * 100 + "%" })), h("em", { text: Math.round(q * 100) + "%" })));
          });
          list.append(h("span", { class: "hint", text: "안 쓰는 라이선스 연 " + idle + "만 원(가상)" }));
          box.append(list);
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "부서" }), sel), box);
        draw();
      }
    },
    {
      job: "경영지원", form: "카드뉴스 메이커", title: "사내 공지 카드 메이커",
      desc: "보안의 날, 비밀번호 변경, 사무실 이전 같은 공지를 사내 메신저에 올릴 카드로 바로 만들 때",
      who: "사내 공지를 만드는 경영지원 담당자",
      input: "공지 제목, 날짜, 배경색",
      output: "정사각 카드 미리보기와 이미지 저장",
      features: ["입력하는 대로 바로 미리보기", "회사 색 3가지 중 고르기", "1080 크기 PNG로 내려받기"],
      custom: "회사 색, 로고 자리, 글자 크기",
      demo: (el) => {
        const t = h("input", { type: "text", value: "금요일은 비밀번호 바꾸는 날", "aria-label": "공지 제목" });
        const card = h("div", { class: "cn" }, h("small", { text: "12월 사내 공지" }), h("strong"), h("span", { text: "다온인프라 경영지원팀" }));
        const colors = ["#0a7cff", "#111827", "#0f8a4b"];
        const sw = h("div", { class: "sw" });
        colors.forEach((c) => sw.append(h("button", { type: "button", style: "background:" + c, "aria-label": "배경색 " + c, onclick: () => { card.style.background = c; } })));
        const draw = () => { card.querySelector("strong").textContent = t.value || "공지 제목을 적어 보세요"; };
        t.addEventListener("input", draw);
        card.style.background = colors[0];
        el.append(h("div", { class: "cn-wrap" }, card, h("div", { class: "cn-side" }, h("label", {}, "공지 제목", t), h("span", { class: "hint", text: "배경색" }), sw)));
        draw();
      }
    },
    {
      job: "경영지원", form: "체크리스트", title: "신규 입사자 준비 체크리스트",
      desc: "엔지니어가 입사하는 첫날 노트북, 계정, 보안 서약이 빠짐없이 준비됐는지 볼 때",
      who: "입사 준비를 맡는 경영지원 담당자와 팀장",
      input: "입사자 직무, 준비 항목, 담당자",
      output: "진행률이 보이는 준비 체크리스트",
      features: ["체크하면 진행률 막대가 채워짐", "직무를 고르면 항목이 바뀜", "준비 결과를 팀장에게 보낼 문장으로 복사"],
      custom: "직무별 준비 항목, 담당 부서, 입사 안내 문구",
      demo: (el) => checklist(el, ["노트북과 모니터 지급", "메일과 그룹웨어 계정 발급", "보안 서약서 받기", "원격 접속 권한 신청", "장비 대여 대장에 기록"], 3,
        (d, n) => d === n ? ["good", "준비 끝, 첫날 안내만 남았어요"] : ["", "남은 준비 " + (n - d) + "개"])
    }
  ];
  window.IDEA_VIS_NOTE = VIS;
})();
