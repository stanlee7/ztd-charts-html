// 건설 현장 아이디어 카드. 카드마다 프롬프트 재료와 작은 미리보기(demo)가 있어요. 데이터는 전부 가상이에요.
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
  const SITE = "○○ 물류센터 신축";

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

  window.IDEA_FORMS = ["계산기", "체크리스트", "퀴즈", "문서 생성기", "칸반 보드", "타이머", "플래시카드", "비교표", "일정 달력", "설문과 투표", "미니 게임", "카드뉴스 메이커", "FAQ 챗봇", "지도와 배치도", "발표 슬라이드", "대시보드", "3D 뷰어"];
  window.IDEA_JOBS = ["공무", "공정관리", "안전", "품질", "원가와 견적", "설계와 BIM", "구매와 자재", "인사와 교육"];

  const VIS = "정확한 치수나 구조 계산은 하지 않는 시각화용이에요. 실제 값은 도면과 설계도서로 확인하세요.";

  window.IDEAS = [
    // 공무
    {
      job: "공무", form: "문서 생성기", title: "일일 작업일보 생성기",
      desc: "공무 담당자가 퇴근 전에 오늘 작업과 내일 계획을 10분 안에 정리할 때",
      who: "매일 작업일보를 쓰는 현장 공무 담당자",
      input: "날짜, 날씨, 출력 인원, 공종별 금일 작업과 명일 작업",
      output: "결재에 바로 올릴 작업일보 본문",
      features: ["날씨와 공종을 고르면 문장이 자동으로 채워짐", "어제 일보를 불러와 고쳐 쓰기", "버튼 한 번으로 복사와 인쇄"],
      custom: "일보 양식 순서, 공종 목록, 현장명",
      demo: (el) => {
        const wx = h("select", { "aria-label": "날씨" }, ["맑음", "흐림", "비"].map((v) => h("option", { text: v })));
        const ppl = h("input", { type: "number", value: "42", min: "0", "aria-label": "출력 인원" });
        const work = h("select", { "aria-label": "공종" }, ["골조", "철근", "설비"].map((v) => h("option", { text: v })));
        const out = h("div", { class: "doc" });
        const today = { "골조": "A동 3층 벽체 거푸집 설치", "철근": "A동 3층 슬래브 철근 배근", "설비": "B동 1층 배관 슬리브 설치" };
        const next = { "골조": "A동 3층 슬래브 거푸집 설치", "철근": "A동 3층 슬래브 검측 요청", "설비": "B동 2층 배관 설치" };
        function draw() {
          out.innerHTML = "";
          out.append(h("b", { text: SITE + " 작업일보" }), h("br"),
            "날씨 " + wx.value + ", 출력 " + num(ppl.value) + "명", h("br"),
            "금일: " + today[work.value], h("br"),
            "명일: " + (wx.value === "비" ? "우천으로 실내 작업 위주, " : "") + next[work.value]);
        }
        [wx, ppl, work].forEach((x) => x.addEventListener("input", draw));
        el.append(h("div", { class: "form3" }, h("label", {}, "날씨", wx), h("label", {}, "인원", ppl), h("label", {}, "공종", work)), out);
        draw();
      }
    },
    {
      job: "공무", form: "계산기", title: "기성 계산기",
      desc: "월말 기성 청구 전에 공종별 진척률로 이번 달 기성 금액을 미리 잡아 볼 때",
      who: "기성 청구 자료를 만드는 공무 담당자",
      input: "공종별 계약 금액, 전회 누계 진척률, 금회 누계 진척률",
      output: "금회 기성 금액과 누계 기성 금액",
      features: ["공종 여러 줄 추가", "진척률을 바꾸면 바로 다시 계산", "공종별 결과 표를 엑셀에 붙일 형식으로 복사"],
      custom: "공종 목록, 공제와 유보 항목, 금액 단위",
      note: "공제, 유보, 물가 변동 같은 항목은 회사 기준과 계약 조건으로 바꾸세요",
      demo: (el) => {
        const amt = h("input", { type: "number", value: "1200", step: "100", "aria-label": "계약 금액(백만 원)" });
        const prev = h("input", { type: "number", value: "35", min: "0", max: "100", "aria-label": "전회 누계 %" });
        const now = h("input", { type: "number", value: "48", min: "0", max: "100", "aria-label": "금회 누계 %" });
        const out = h("div", { class: "result" });
        function calc() {
          const a = num(amt.value) * 1e6, p = Math.min(num(prev.value), 100), n = Math.min(num(now.value), 100);
          out.innerHTML = "";
          out.className = "result" + (n < p ? " bad" : "");
          if (n < p) { out.textContent = "금회 누계가 전회보다 작아요"; return; }
          out.append(h("strong", { text: "금회 기성 " + won(a * (n - p) / 100) }), h("span", { text: "누계 " + won(a * n / 100) }));
        }
        [amt, prev, now].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "계약(백만 원)", amt), h("label", {}, "전회 누계 %", prev), h("label", {}, "금회 누계 %", now)), out,
          h("p", { class: "hint", text: "공제와 유보는 회사 기준으로 바꾸세요" }));
        calc();
      }
    },
    {
      job: "공무", form: "FAQ 챗봇", title: "현장 FAQ 챗봇",
      desc: "처음 온 근로자와 협력사 직원이 출입, 장비, 보호구를 묻는 전화를 줄일 때",
      who: "같은 문의를 하루에 여러 번 받는 공무 담당자와 신규 근로자",
      input: "질문 키워드와 답변 목록(출입, 장비, 보호구, 주차, 식당)",
      output: "채팅 모양의 자동 답변",
      features: ["키워드가 들어가면 맞는 답변", "모르는 질문은 공무 담당 연락처 안내", "자주 묻는 질문 버튼"],
      custom: "출입 절차, 장비 반입 신청 방법, 보호구 지급 장소, 연락처",
      note: "답변 내용은 예시라 현장 규칙과 회사 기준으로 바꾸세요",
      demo: (el) => {
        const faq = [[["출입", "게이트", "등록"], "첫날은 정문 게이트에서 출입 등록 후 안전교육을 받고 들어가요."], [["장비", "반입", "크레인"], "장비 반입은 하루 전까지 공무팀에 신청서를 내 주세요."], [["보호구", "안전모", "안전화"], "안전모와 안전대는 가설 사무실 1층에서 받아요. 안전화는 개인 지참이에요."], [["주차", "식당", "점심"], "주차는 현장 밖 임시 주차장, 점심은 함바 식당 11시 30분부터예요."]];
        const log = h("div", { class: "chat" }, h("p", { class: "bot", text: "현장 안내예요. 출입, 장비, 보호구를 물어보세요." }));
        const inp = h("input", { type: "text", placeholder: "예: 안전모 어디서 받아요", "aria-label": "질문" });
        function ask(text) {
          const q = (text || inp.value).trim();
          if (!q) return;
          const hit = faq.find((f) => f[0].some((kw) => q.indexOf(kw) > -1));
          log.append(h("p", { class: "me", text: q }), h("p", { class: "bot", text: hit ? hit[1] : "그건 공무팀에 물어봐 주세요. 내선 000번이에요." }));
          log.scrollTop = log.scrollHeight;
          inp.value = "";
        }
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
        el.append(log, h("div", { class: "row" }, inp, h("button", { type: "button", class: "mini", text: "보내기", onclick: () => ask() })));
      }
    },
    // 공정관리
    {
      job: "공정관리", form: "대시보드", title: "공정률 대시보드",
      desc: "공정 담당자가 동별로 계획 대비 실적을 막대 한 장으로 보여 줄 때",
      who: "주간 공정을 챙기는 공정관리 담당자와 현장 소장",
      input: "동, 공종, 계획 공정률, 실적 공정률",
      output: "계획 대비 실적 막대와 전체 공정률 요약",
      features: ["동을 바꾸면 막대가 다시 그려짐", "계획보다 많이 늦은 공종은 빨간색", "숫자 요약 3칸(계획, 실적, 차이)"],
      custom: "동 이름, 공종 목록, 지연 경고 기준",
      demo: (el) => {
        const data = {
          "A동": [["토공", 100, 100], ["골조", 70, 64], ["마감", 25, 12], ["설비", 40, 35]],
          "B동": [["토공", 100, 100], ["골조", 55, 52], ["마감", 10, 8], ["설비", 30, 18]]
        };
        const sel = h("select", { "aria-label": "동" }, Object.keys(data).map((v) => h("option", { text: v })));
        const kpis = h("div", { class: "kpis" });
        const chart = h("div", { class: "svgbox" });
        function draw() {
          const rows = data[sel.value];
          const plan = rows.reduce((a, r) => a + r[1], 0) / rows.length, act = rows.reduce((a, r) => a + r[2], 0) / rows.length;
          kpis.innerHTML = "";
          [["계획", plan.toFixed(1) + "%", ""], ["실적", act.toFixed(1) + "%", ""], ["차이", (act - plan).toFixed(1) + "%p", act - plan < -5 ? "bad" : ""]].forEach((k) =>
            kpis.append(h("div", { class: "kpi " + k[2] }, h("small", { text: k[0] }), h("b", { text: k[1] }))));
          let s = "<svg viewBox='0 0 300 118' class='chart' role='img' aria-label='" + sel.value + " 공종별 계획 대비 실적'>";
          s += "<line x1='10' y1='96' x2='290' y2='96' stroke='#d5dae1'/>";
          rows.forEach((r, i) => {
            const x = 22 + i * 70, hp = r[1] * 0.82, ha = r[2] * 0.82;
            const late = r[1] - r[2] >= 10;
            s += "<rect x='" + x + "' y='" + (96 - hp) + "' width='18' height='" + hp + "' rx='2' fill='#cfd6de'/>";
            s += "<rect x='" + (x + 21) + "' y='" + (96 - ha) + "' width='18' height='" + ha + "' rx='2' fill='" + (late ? "#d6336c" : "#0a7cff") + "'/>";
            s += "<text x='" + (x + 20) + "' y='110' font-size='10' text-anchor='middle' fill='#5b6472'>" + r[0] + "</text>";
          });
          s += "</svg>";
          chart.innerHTML = s;
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "동" }), sel, h("span", { class: "hint", text: "회색 계획, 파랑 실적" })), kpis, chart);
        draw();
      }
    },
    {
      job: "공정관리", form: "발표 슬라이드", title: "주간 공정 보고 슬라이드",
      desc: "주간 공정회의 때 지난주 실적과 이번 주 계획을 몇 장으로 띄울 때",
      who: "매주 공정 보고 자료를 만드는 공정관리 담당자",
      input: "지난주 실적, 동별 공정률, 이번 주 주요 작업, 이슈",
      output: "화면 넘김이 되는 보고 슬라이드 5장",
      features: ["방향키와 클릭으로 넘기기", "동별 공정률을 막대로 보여 주기", "전체 화면 버튼"],
      custom: "보고 순서, 회의 양식, 현장명",
      demo: (el) => slides(el, [
        "<small>주간 공정 보고</small><h4>" + SITE + " 11월 4주차</h4><p>지난주 실적과 이번 주 계획</p>",
        "<small>동별 공정률</small><div class='mbars'><span style='height:62%'></span><span style='height:48%'></span><span style='height:20%'></span></div><p>A동 62%, B동 48%, 부대동 20%</p>",
        "<small>이번 주</small><h4>A동 4층 슬래브 타설</h4><p>B동 철골 반입, 외부 비계 해체 준비</p>",
        "<small>이슈</small><h4>B동 자재 반입 1일 지연</h4><p>대응: 주말 작업으로 만회</p>"])
    },
    {
      job: "공정관리", form: "타이머", title: "공정회의 타이머",
      desc: "협력사가 모두 모인 공정회의가 길어지지 않게 안건별 시간을 띄울 때",
      who: "공정회의를 진행하는 공정관리 담당자",
      input: "안건 이름, 안건별 시간(분)",
      output: "크게 보이는 남은 시간과 다음 안건",
      features: ["시작, 정지, 초기화", "1분 남으면 빨간색", "다음 안건 버튼과 안건별 실제 걸린 시간 기록"],
      custom: "안건 목록, 기본 시간, 끝날 때 알림 방식",
      demo: (el) => {
        const agenda = [["A동 골조 진행", 300], ["B동 자재 반입", 180], ["다음 주 위험 작업", 240]];
        let ai = 0, left = agenda[0][1], timer = null;
        const title = h("p", { class: "q" });
        const disp = h("div", { class: "clock" });
        const draw = () => {
          title.textContent = "안건 " + (ai + 1) + ". " + agenda[ai][0];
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
        const nextBtn = h("button", { type: "button", class: "mini ghost", text: "다음 안건", onclick: () => { stop(); ai = (ai + 1) % agenda.length; left = agenda[ai][1]; draw(); } });
        const reset = h("button", { type: "button", class: "mini ghost", text: "처음부터", onclick: () => { stop(); left = agenda[ai][1]; draw(); } });
        el.append(title, disp, h("div", { class: "row center" }, reset, nextBtn, start));
        draw();
      }
    },
    {
      job: "공정관리", form: "3D 뷰어", title: "공정 단계별 3D 시뮬레이션",
      desc: "주차를 슬라이더로 넘기면 동별 골조가 층별로 올라가는 모습을 보여 줄 때",
      who: "발주처나 협력사에 공정 흐름을 설명하는 공정관리 담당자",
      input: "동 이름, 층수, 주차별 완료 층",
      output: "주차 슬라이더에 맞춰 층이 쌓이는 3D 모형",
      features: ["주차 슬라이더로 골조 층 올리기", "이번 주 올라가는 층은 강조색", "마우스로 돌려 보기와 재생 버튼"],
      custom: "동 배치, 층수, 주차별 공정표",
      three: true,
      demo: (el) => {
        const wk = h("input", { type: "range", min: "1", max: "12", value: "6", "aria-label": "주차" });
        const info = h("span", { class: "hint" });
        const floorsAt = (w, lag) => Math.max(0, Math.min(8, Math.floor((w - lag) * 0.8)));
        const v = scene3d(el, {
          label: "동별 골조 3D 모형", size: 40, grid: 14, cy: 0.8,
          draw(api) {
            const w = num(wk.value);
            [["A동", -11, 0], ["B동", 3, 2]].forEach((b) => {
              const n = floorsAt(w, b[2]), nPrev = floorsAt(w - 1, b[2]);
              for (let f = 0; f < 8; f++) {
                if (f < n) api.box(b[1], -4, f * 1.3, 8, 8, 1.22, f >= nPrev ? "#0a7cff" : "#9aa4b2");
              }
              if (n < 8) api.box(b[1], -4, n * 1.3, 8, 8, (8 - n) * 1.3, "#cfd6de", 0.18);
              api.text(b[1] + 4, 0, 8 * 1.3 + 1, b[0] + " " + n + "층");
            });
          }
        });
        const upd = () => { info.textContent = wk.value + "주차, 파랑이 이번 주 올라간 층"; v.draw(); };
        wk.addEventListener("input", upd);
        let play = null;
        const btn = h("button", {
          type: "button", class: "mini", text: "재생", onclick: () => {
            if (play) { clearInterval(play); play = null; btn.textContent = "재생"; return; }
            btn.textContent = "멈춤";
            play = setInterval(() => { wk.value = num(wk.value) >= 12 ? 1 : num(wk.value) + 1; upd(); }, 600);
          }
        });
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "주차" }), wk, btn), info);
        upd();
      }
    },
    {
      job: "공정관리", form: "3D 뷰어", title: "현장 가설 배치 3D 모형",
      desc: "착공 전에 가설 사무실, 야적장, 크레인 자리를 블록으로 끌어다 놓아 볼 때",
      who: "가설 계획을 짜는 공정관리 담당자와 현장 소장",
      input: "부지 크기, 건물 자리, 가설 시설 목록과 크기",
      output: "블록을 끌어 옮기는 3D 배치 모형과 겹침 경고",
      features: ["블록을 끌어다 놓기", "건물이나 다른 블록과 겹치면 빨간색", "배치 결과를 이미지로 저장"],
      custom: "부지 모양, 가설 시설 종류와 크기, 출입구 위치",
      three: true,
      demo: (el) => {
        const info = h("p", { class: "hint" });
        const blocks = [
          { n: "가설 사무실", x: -13, y: 6, w: 6, d: 4, h: 3, c: "#0a7cff" },
          { n: "자재 야적장", x: 4, y: 7, w: 8, d: 5, h: 0.6, c: "#e8590c" },
          { n: "크레인", x: -2, y: -12, w: 2, d: 2, h: 12, c: "#f59f00" }
        ];
        const bldg = { x: -6, y: -6, w: 12, d: 10 };
        const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
        const clash = (b) => hit(b, bldg) || blocks.some((o) => o !== b && hit(b, o));
        const v = scene3d(el, {
          label: "가설 배치 3D 모형", size: 46, grid: 16, gridStep: 4, cy: 0.52,
          draw(api) {
            api.box(bldg.x, bldg.y, 0, bldg.w, bldg.d, 7, "#9aa4b2");
            api.text(0, -1, 8.5, "본 건물");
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
    // 안전
    {
      job: "안전", form: "체크리스트", title: "TBM 체크리스트",
      desc: "작업 전 안전점검(TBM) 때 반장이 빠뜨리는 항목 없이 확인할 때",
      who: "매일 아침 TBM을 진행하는 작업 반장과 안전 담당자",
      input: "작업 내용, 확인 항목 목록, 참석 인원",
      output: "진행률이 보이는 체크리스트와 완료 기록",
      features: ["체크하면 진행률 막대가 채워짐", "다 체크해야 작업 시작 표시", "날짜별 TBM 기록 저장"],
      custom: "공종별 확인 항목, 반 이름, 서명 칸",
      note: "확인 항목은 예시라 회사 안전 기준으로 바꾸세요",
      demo: (el) => checklist(el, ["오늘 작업 내용 공유", "작업별 위험요인 공유", "보호구 착용 서로 확인", "근로자 건강 상태 확인", "작업중지 요청 방법 안내"], 2,
        (d, n) => d === n ? ["good", "TBM 완료, 작업 시작해도 돼요"] : ["", "남은 항목 " + (n - d) + "개, 다 확인하고 시작해요"])
    },
    {
      job: "안전", form: "계산기", title: "위험성평가 계산기",
      desc: "작업별 위험을 빈도와 강도로 매겨 등급과 대책 우선순위를 정할 때",
      who: "위험성평가표를 쓰는 안전 담당자와 공종 담당자",
      input: "작업 이름, 위험요인, 빈도 점수, 강도 점수",
      output: "빈도 x 강도 점수, 위험 등급, 감소 대책 칸",
      features: ["칸을 누르거나 점수를 고르면 바로 등급 표시", "등급별 색 구분", "평가표를 인쇄용 표로 정리"],
      custom: "점수 단계(3단계나 5단계), 등급 구간, 대책 문구",
      note: "등급 구간은 예시예요. 회사 위험성평가 기준으로 바꾸세요",
      demo: (el) => {
        let f = 3, s = 4;
        const mx = h("div", { class: "mx" });
        const out = h("p", { class: "result" });
        const grade = (v) => v >= 15 ? ["bad", "높음, 작업 전 대책 필수"] : v >= 8 ? ["mid", "보통, 대책 세우고 작업"] : ["good", "낮음, 현재 관리 유지"];
        function draw() {
          mx.innerHTML = "";
          mx.append(h("b", { text: "빈도/강도" }));
          for (let c = 1; c <= 5; c++) mx.append(h("b", { text: c }));
          for (let r = 5; r >= 1; r--) {
            mx.append(h("b", { text: r }));
            for (let c = 1; c <= 5; c++) {
              const g = grade(r * c)[0];
              mx.append(h("button", { type: "button", class: g + (r === f && c === s ? " on" : ""), text: r * c, "aria-label": "빈도 " + r + " 강도 " + c, onclick: () => { f = r; s = c; draw(); } }));
            }
          }
          const g = grade(f * s);
          out.className = "result " + (g[0] === "mid" ? "" : g[0]);
          out.textContent = "빈도 " + f + " x 강도 " + s + " = " + (f * s) + "점, " + g[1];
        }
        el.append(mx, out, h("p", { class: "hint", text: "등급 구간은 예시, 회사 기준으로 바꾸세요" }));
        draw();
      }
    },
    {
      job: "안전", form: "카드뉴스 메이커", title: "안전 슬로건 카드뉴스",
      desc: "이번 달 안전 슬로건을 게시판과 단톡방에 올릴 카드로 바로 만들 때",
      who: "현장 안전 공지를 만드는 안전 담당자",
      input: "슬로건, 이번 달 중점 위험, 배경색",
      output: "정사각 카드 미리보기와 이미지 저장",
      features: ["입력하는 대로 바로 미리보기", "주의 색 3가지 중 고르기", "1080 크기 PNG로 내려받기"],
      custom: "현장 색, 글자 크기, 현장명 자리",
      demo: (el) => {
        const t = h("input", { type: "text", value: "안전대 고리 걸고 시작하자", "aria-label": "슬로건" });
        const card = h("div", { class: "cn" }, h("small", { text: "11월 안전 슬로건" }), h("strong"), h("span", { text: SITE }));
        const colors = ["#0a7cff", "#111827", "#c2410c"];
        const sw = h("div", { class: "sw" });
        colors.forEach((c) => sw.append(h("button", { type: "button", style: "background:" + c, "aria-label": "배경색 " + c, onclick: () => { card.style.background = c; } })));
        const draw = () => { card.querySelector("strong").textContent = t.value || "슬로건을 적어 보세요"; };
        t.addEventListener("input", draw);
        card.style.background = colors[0];
        el.append(h("div", { class: "cn-wrap" }, card, h("div", { class: "cn-side" }, h("label", {}, "슬로건", t), h("span", { class: "hint", text: "배경색" }), sw)));
        draw();
      }
    },
    {
      job: "안전", form: "3D 뷰어", title: "타워크레인 작업 반경 3D 확인",
      desc: "크레인 작업 반경 안에 어떤 동과 시설이 들어가는지 돌려 보며 확인할 때",
      who: "인양 작업 계획을 검토하는 안전 담당자와 장비 담당자",
      input: "크레인 위치, 작업 반경, 주변 건물과 시설 위치",
      output: "반경 원과 붐 회전이 보이는 3D 모형, 반경 안 시설 목록",
      features: ["반경 슬라이더로 원 크기 바꾸기", "반경 안에 든 시설은 빨간색", "붐 회전 재생과 마우스로 돌려 보기"],
      custom: "크레인 대수와 위치, 반경, 통제 구역 표시",
      note: "작업 반경과 인양 하중은 장비 제원과 회사 기준으로 확인하세요",
      three: true,
      demo: (el) => {
        const rad = h("input", { type: "range", min: "8", max: "22", value: "14", "aria-label": "작업 반경" });
        const info = h("p", { class: "hint" });
        let boom = 0.4;
        const sites = [["A동", -16, -6, 8, 8, 8], ["B동", 6, -14, 8, 7, 6], ["가설 사무실", 8, 8, 6, 4, 3], ["야적장", -12, 10, 7, 5, 0.6]];
        const dist = (s) => { const cx = Math.max(s[1], Math.min(0, s[1] + s[3])), cy = Math.max(s[2], Math.min(0, s[2] + s[4])); return Math.hypot(cx, cy); };
        const v = scene3d(el, {
          label: "타워크레인 작업 반경 3D", size: 52, grid: 24, gridStep: 6, pitch: 0.7,
          draw(api) {
            const r = num(rad.value);
            api.ring(0, 0, r, "#d6336c", "rgba(214,51,108,.07)");
            const inside = [];
            sites.forEach((s) => { const isIn = dist(s) <= r; if (isIn) inside.push(s[0]); api.box(s[1], s[2], 0, s[3], s[4], s[5], isIn ? "#d6336c" : "#9aa4b2"); });
            api.box(-0.8, -0.8, 0, 1.6, 1.6, 18, "#f59f00");
            const ex = Math.cos(boom) * r, ey = Math.sin(boom) * r;
            api.line([-Math.cos(boom) * 5, -Math.sin(boom) * 5, 18.5], [ex, ey, 18.5], "#c2410c", 3);
            api.line([ex, ey, 18.5], [ex, ey, 4], "#5b6472", 1);
            info.textContent = "반경 " + r + "m 안: " + (inside.join(", ") || "없음");
          }
        });
        let play = null;
        const btn = h("button", {
          type: "button", class: "mini", text: "붐 돌리기", onclick: () => {
            if (play) { clearInterval(play); play = null; btn.textContent = "붐 돌리기"; return; }
            btn.textContent = "멈춤";
            play = setInterval(() => { boom += 0.08; v.draw(); }, 50);
          }
        });
        rad.addEventListener("input", v.draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "반경" }), rad, btn), info);
        v.draw();
      }
    },
    // 품질
    {
      job: "품질", form: "칸반 보드", title: "하자 처리 칸반",
      desc: "준공 전 하자 접수부터 조치, 확인까지 어디서 멈췄는지 볼 때",
      who: "하자를 접수하고 협력사에 조치를 요청하는 품질 담당자",
      input: "하자 위치, 내용, 담당 협력사, 사진",
      output: "접수, 조치 중, 확인 완료 세 칸 보드",
      features: ["새 하자 추가", "눌러서 다음 단계로", "급한 하자는 맨 위에 빨간색으로"],
      custom: "처리 단계 이름, 협력사 목록, 긴급 기준",
      demo: (el) => kanban(el, ["접수", "조치 중", "확인 완료"], [
        { t: "B동 2층 창호 누수", c: 0, hot: true }, { t: "A동 계단 마감 들뜸", c: 0 }, { t: "주차장 바닥 균열 보수", c: 1 }, { t: "외벽 도장 얼룩", c: 2 }],
        "하자 추가", (n) => ({ t: "새 하자 " + n, c: 0 }))
    },
    {
      job: "품질", form: "체크리스트", title: "철근 배근 검측 체크",
      desc: "타설 전 검측 요청 전에 철근 배근 상태를 스스로 먼저 확인할 때",
      who: "검측을 준비하는 공종 담당자와 품질 담당자",
      input: "검측 부위, 확인 항목, 사진",
      output: "검측 요청 가능 또는 보완 후 재확인 안내",
      features: ["항목별 체크와 사진 메모", "빠진 항목 수 표시", "검측 요청서 문장으로 복사"],
      custom: "부위별 검측 항목, 허용 기준, 검측자 이름",
      note: "기준값은 설계도서와 회사 품질 기준으로 넣으세요",
      demo: (el) => {
        el.append(h("p", { class: "q", text: "A동 3층 슬래브" }));
        checklist(el, ["철근 규격 도면과 일치", "배근 간격 확인", "피복 두께와 스페이서", "이음과 정착 길이", "개구부 보강근"], 3,
          (d, n) => d === n ? ["good", "검측 요청해도 돼요"] : ["bad", "보완 " + (n - d) + "건, 고친 뒤 다시 확인"]);
      }
    },
    {
      job: "품질", form: "설문과 투표", title: "우천 타설 판단 투표",
      desc: "비 예보가 있을 때 내일 타설을 진행할지 관계자 의견을 빨리 모을 때",
      who: "타설 일정을 정해야 하는 품질 담당자와 공정 담당자",
      input: "타설 부위, 예보, 선택지(진행, 오전만, 연기)",
      output: "선택지별 득표 막대와 판단 메모",
      features: ["버튼 한 번으로 투표", "예보를 고르면 확인 사항 안내", "결과를 단톡방에 붙일 문장으로 복사"],
      custom: "선택지, 참여자 목록, 판단 기준 문구",
      note: "강우량이나 기온 같은 판단 기준은 시방서와 회사 기준으로 바꾸세요",
      demo: (el) => {
        const fc = h("select", { "aria-label": "예보" }, ["비 없음", "오후 비", "종일 비"].map((v) => h("option", { text: v })));
        const tip = h("p", { class: "hint" });
        const tips = { "비 없음": "예정대로 준비, 보양재만 챙겨요", "오후 비": "오전 타설 가능 여부와 보양 계획 확인", "종일 비": "연기 검토, 기준은 회사 기준으로 확인" };
        const upd = () => { tip.textContent = tips[fc.value]; };
        fc.addEventListener("change", upd);
        el.append(h("p", { class: "q", text: "내일 A동 3층 슬래브 타설, 어떻게 할까요?" }), h("div", { class: "row" }, h("span", { class: "hint", text: "예보" }), fc));
        bars(el, ["예정대로 진행", "오전만 타설", "하루 연기"], "선택지를 누르면 1표씩 올라가요");
        el.append(tip);
        upd();
      }
    },
    // 원가와 견적
    {
      job: "원가와 견적", form: "비교표", title: "협력사 견적 비교표",
      desc: "협력사 견적을 3곳 이상 받고 가격과 기술, 안전을 같이 따져 정할 때",
      who: "협력사 선정 자료를 만드는 원가 담당자",
      input: "협력사 이름, 견적 금액, 기술 점수, 안전 점수",
      output: "가중치를 곱한 총점 표와 1위 협력사",
      features: ["가격 비중 슬라이더로 가중치 바꾸기", "1위 협력사 강조", "선정 사유를 보고용 문장으로 복사"],
      custom: "평가 기준, 가중치, 점수 매기는 방식",
      note: "평가 기준과 가중치는 회사 협력사 선정 기준으로 바꾸세요",
      demo: (el) => {
        const rows = [["가 협력사", 9, 6, 7], ["나 협력사", 6, 9, 8], ["다 협력사", 8, 7, 6]];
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
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["협력사", "가격", "기술", "안전", "총점"].map((t) => h("th", { text: t })))), tb));
        draw();
      }
    },
    {
      job: "원가와 견적", form: "계산기", title: "콘크리트 물량 계산기",
      desc: "슬래브나 기초 크기만 넣고 타설 물량과 레미콘 대수를 바로 잡을 때",
      who: "물량을 검토하는 원가 담당자와 공사 담당자",
      input: "가로, 세로, 두께, 할증률, 차량 1대 적재량",
      output: "콘크리트 물량(㎥)과 필요한 레미콘 대수",
      features: ["부위 여러 개를 더해 총 물량", "할증률과 적재량 바꾸기", "결과를 발주 요청 문장으로 복사"],
      custom: "부위 목록, 할증률, 차량 적재량",
      note: "할증률과 차량 적재량은 예시라 현장과 회사 기준으로 바꾸세요",
      demo: (el) => {
        const L = h("input", { type: "number", value: "30", step: "1", "aria-label": "가로 m" });
        const B = h("input", { type: "number", value: "20", step: "1", "aria-label": "세로 m" });
        const T = h("input", { type: "number", value: "0.25", step: "0.05", "aria-label": "두께 m" });
        const out = h("div", { class: "result" });
        function calc() {
          const v = num(L.value) * num(B.value) * num(T.value) * 1.02;
          out.innerHTML = "";
          out.append(h("strong", { text: "물량 " + v.toFixed(1) + "㎥" }), h("span", { text: "레미콘 약 " + Math.ceil(v / 6) + "대" }));
        }
        [L, B, T].forEach((x) => x.addEventListener("input", calc));
        el.append(h("div", { class: "form3" }, h("label", {}, "가로 m", L), h("label", {}, "세로 m", B), h("label", {}, "두께 m", T)), out,
          h("p", { class: "hint", text: "할증 2%, 1대 6㎥ 가정, 현장 기준으로 바꾸세요" }));
        calc();
      }
    },
    {
      job: "원가와 견적", form: "대시보드", title: "실행예산 집행 대시보드",
      desc: "월별로 공종 실행예산을 얼마나 썼는지 한 화면으로 보며 초과를 미리 잡을 때",
      who: "실행예산을 관리하는 원가 담당자와 현장 소장",
      input: "월, 공종, 실행예산, 누계 집행 금액",
      output: "전체 집행률 도넛, 공종별 집행률 막대, 초과 경고",
      features: ["월을 바꾸면 숫자가 다시 계산", "90%를 넘은 공종은 빨간색", "공종별 남은 예산 표"],
      custom: "공종 목록, 경고 기준 비율, 금액 단위",
      demo: (el) => {
        const data = {
          "9월": [["골조", 40, 22], ["철근", 25, 15], ["가설", 10, 6]],
          "10월": [["골조", 40, 30], ["철근", 25, 21], ["가설", 10, 8]],
          "11월": [["골조", 40, 35], ["철근", 25, 24], ["가설", 10, 9.5]]
        };
        const sel = h("select", { "aria-label": "월" }, Object.keys(data).map((v) => h("option", { text: v })));
        sel.value = "10월";
        const box = h("div", { class: "dash" });
        function draw() {
          const rows = data[sel.value];
          const bud = rows.reduce((a, r) => a + r[1], 0), use = rows.reduce((a, r) => a + r[2], 0), p = use / bud;
          const C = 2 * Math.PI * 34;
          box.innerHTML = "";
          box.append(h("div", {
            class: "donut", html: "<svg viewBox='0 0 90 90' role='img' aria-label='전체 집행률'><circle cx='45' cy='45' r='34' fill='none' stroke='#e3e8ee' stroke-width='12'/>" +
              "<circle cx='45' cy='45' r='34' fill='none' stroke='" + (p >= 0.9 ? "#d6336c" : "#0a7cff") + "' stroke-width='12' stroke-dasharray='" + (C * p).toFixed(1) + " " + C.toFixed(1) + "' transform='rotate(-90 45 45)'/>" +
              "<text x='45' y='50' text-anchor='middle' font-size='15' font-weight='800' fill='#111827'>" + Math.round(p * 100) + "%</text></svg>"
          }));
          const list = h("div", { class: "bars-s" });
          rows.forEach((r) => {
            const q = r[2] / r[1];
            list.append(h("div", { class: "bl" + (q >= 0.9 ? " bad" : "") }, h("span", { text: r[0] }), h("i", {}, h("b", { style: "width:" + Math.min(q * 100, 100) + "%" })), h("em", { text: Math.round(q * 100) + "%" })));
          });
          list.append(h("span", { class: "hint", text: "실행 " + bud + "억 중 " + use + "억 집행" }));
          box.append(list);
        }
        sel.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "기준 월" }), sel), box);
        draw();
      }
    },
    // 설계와 BIM
    {
      job: "설계와 BIM", form: "지도와 배치도", title: "현장 가설 배치도",
      desc: "가설 사무실, 자재 야적장, 출입 동선을 평면 한 장으로 공유할 때",
      who: "현장 배치 계획을 그리는 설계 담당자와 공무 담당자",
      input: "구역 이름, 위치, 상태(작업 중, 통제, 비어 있음)",
      output: "구역별 상태가 색으로 보이는 배치도와 차량 동선",
      features: ["구역을 눌러 상태 바꾸기", "차량 동선 켜고 끄기", "오늘 통제 구역 목록"],
      custom: "부지 모양, 구역 이름, 출입구 위치",
      demo: (el) => {
        const st = ["비어 있음", "작업 중", "통제"];
        const zones = [["가설 사무실", "z1", 0], ["A동", "z2", 1], ["B동", "z3", 1], ["자재 야적장", "z4", 0], ["크레인", "z5", 2], ["정문", "z6", 0]];
        const map = h("div", { class: "site" });
        const info = h("p", { class: "hint" });
        let path = false;
        function draw() {
          map.innerHTML = "";
          map.classList.toggle("path", path);
          zones.forEach((z) => map.append(h("button", { type: "button", class: "zn " + z[1] + " s" + z[2], onclick: () => { z[2] = (z[2] + 1) % 3; draw(); } },
            h("b", { text: z[0] }), h("small", { text: st[z[2]] }))));
          map.append(h("div", { class: "road", text: path ? "차량 동선: 정문에서 야적장, 크레인 앞까지" : "공사용 도로" }));
          const stop = zones.filter((z) => z[2] === 2).map((z) => z[0]);
          info.textContent = "통제 구역: " + (stop.join(", ") || "없음") + ", 구역을 누르면 상태가 바뀌어요";
        }
        el.append(map, h("div", { class: "row" }, h("button", { type: "button", class: "mini ghost", text: "차량 동선 보기", onclick: () => { path = !path; draw(); } }), info));
        draw();
      }
    },
    {
      job: "설계와 BIM", form: "칸반 보드", title: "설계 변경 요청 칸반",
      desc: "현장에서 올라온 설계 질의와 변경 요청이 어디까지 처리됐는지 볼 때",
      who: "설계 질의와 변경을 관리하는 설계 담당자",
      input: "요청 제목, 도면 번호, 요청자, 긴급도",
      output: "요청, 검토 중, 반영 완료 세 칸 보드",
      features: ["새 요청 추가", "눌러서 다음 단계로", "도면 번호로 찾기"],
      custom: "처리 단계 이름, 요청 양식, 긴급 기준",
      demo: (el) => kanban(el, ["요청", "검토 중", "반영 완료"], [
        { t: "A동 덕트와 보 간섭", c: 0, hot: true }, { t: "B동 출입구 폭 변경", c: 0 }, { t: "외벽 마감재 변경", c: 1 }, { t: "주차장 배수구 위치", c: 2 }],
        "요청 추가", (n) => ({ t: "새 요청 " + n, c: 0 }))
    },
    {
      job: "설계와 BIM", form: "발표 슬라이드", title: "BIM 간섭 검토 회의 슬라이드",
      desc: "간섭 검토 결과를 공종별 건수와 조치 계획으로 회의 때 띄울 때",
      who: "BIM 간섭 검토 회의를 준비하는 설계 담당자",
      input: "층별 간섭 건수, 공종 조합, 조치 담당과 기한",
      output: "눌러서 넘기는 검토 회의 슬라이드",
      features: ["클릭과 방향키로 넘기기", "층별 간섭 건수 막대", "조치 담당과 기한 표 장"],
      custom: "공종 조합, 슬라이드 순서, 현장명",
      demo: (el) => slides(el, [
        "<small>간섭 검토</small><h4>A동 3층 간섭 검토 결과</h4><p>" + SITE + ", 가상 데이터</p>",
        "<small>층별 간섭 건수</small><div class='mbars'><span style='height:35%'></span><span style='height:60%'></span><span style='height:95%'></span></div><p>1층 4건, 2층 7건, 3층 12건</p>",
        "<small>조치 계획</small><h4>덕트 높이 조정 8건</h4><p>설비 협력사, 다음 주 금요일까지</p>"], "dark")
    },
    {
      job: "설계와 BIM", form: "3D 뷰어", title: "층별 매스 3D 뷰어",
      desc: "층수와 층고를 바꾸면 건물 높이가 바로 바뀌는 매스를 돌려 보며 설명할 때",
      who: "초기 검토 때 건물 규모를 보여 주는 설계 담당자",
      input: "층수, 층고, 바닥 크기",
      output: "마우스로 돌려 보는 층별 매스와 대략 높이",
      features: ["층수 슬라이더와 층고 선택", "마우스로 돌려 보기", "층 하나를 눌러 강조"],
      custom: "건물 모양, 층별 용도 색, 지하층 표시",
      three: true,
      demo: (el) => {
        const fl = h("input", { type: "range", min: "1", max: "15", value: "6", "aria-label": "층수" });
        const fh = h("select", { "aria-label": "층고" }, ["3.0", "4.5", "6.0"].map((v) => h("option", { value: v, text: v + "m" })));
        fh.value = "4.5";
        const out = h("p", { class: "result" });
        const v = scene3d(el, {
          label: "층별 매스 3D", size: 52, grid: 15, cy: 0.84,
          draw(api) {
            const n = num(fl.value), ht = num(fh.value) * 0.3;
            for (let f = 0; f < n; f++) api.box(-8, -6, f * ht, 16, 12, ht * 0.92, f === n - 1 ? "#0a7cff" : f % 2 ? "#b9c3cf" : "#cfd6de");
          }
        });
        const upd = () => { out.textContent = num(fl.value) + "층 x 층고 " + fh.value + "m = 약 " + (num(fl.value) * num(fh.value)).toFixed(1) + "m, 끌어서 돌려 보세요"; v.draw(); };
        fl.addEventListener("input", upd);
        fh.addEventListener("change", upd);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "층수" }), fl, fh), out);
        upd();
      }
    },
    {
      job: "설계와 BIM", form: "3D 뷰어", title: "철근 배근 3D 보기",
      desc: "슬래브 철근 간격과 상부근, 하부근 배치를 입체로 돌려 보며 설명할 때",
      who: "신입 공사 담당자에게 배근을 설명하는 설계 담당자와 품질 담당자",
      input: "슬래브 크기, 철근 간격, 상부근과 하부근 여부",
      output: "간격에 따라 철근 개수가 바뀌는 3D 배근 모형",
      features: ["간격을 바꾸면 철근 줄 수가 바뀜", "상부근 켜고 끄기", "마우스로 돌려 보기"],
      custom: "부재 종류(보, 기둥, 벽), 철근 색, 표시할 정보",
      three: true,
      demo: (el) => {
        const gap = h("select", { "aria-label": "철근 간격" }, ["150", "200", "300"].map((v) => h("option", { value: v, text: v + "mm" })));
        gap.value = "200";
        const top = h("input", { type: "checkbox", checked: "", "aria-label": "상부근 보기" });
        const info = h("span", { class: "hint" });
        const v = scene3d(el, {
          label: "슬래브 철근 배근 3D", size: 4.2, pitch: 0.75,
          draw(api) {
            const s = num(gap.value) / 1000, L = 3, Hs = 0.25;
            api.box(-L / 2, -L / 2, 0, L, L, Hs, "#cfd6de", 0.12);
            const n = Math.floor(L / s) + 1;
            const layer = (z, color) => {
              for (let i = 0; i < n; i++) {
                const p = -L / 2 + i * s;
                api.line([p, -L / 2, z], [p, L / 2, z], color, 1.6);
                api.line([-L / 2, p, z + 0.02], [L / 2, p, z + 0.02], color, 1.6);
              }
            };
            layer(0.05, "#c2410c");
            if (top.checked) layer(0.19, "#0a7cff");
            info.textContent = "3m 한 방향 " + n + "줄" + (top.checked ? ", 주황 하부근 파랑 상부근" : ", 주황 하부근");
          }
        });
        gap.addEventListener("change", v.draw);
        top.addEventListener("change", v.draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "간격" }), gap, h("label", { class: "inline" }, top, "상부근")), info);
        v.draw();
      }
    },
    // 구매와 자재
    {
      job: "구매와 자재", form: "일정 달력", title: "자재 반입 일정 달력",
      desc: "철근, 레미콘, 철골 반입 날짜를 달력에 찍어 게이트 혼잡을 미리 피할 때",
      who: "자재 반입 일정을 협력사와 맞추는 구매 담당자",
      input: "날짜, 자재 종류, 수량, 협력사",
      output: "자재별 색으로 표시된 월간 반입 달력",
      features: ["날짜를 눌러 자재 넣기", "같은 날 반입이 몰리면 경고", "이번 주 반입 목록 인쇄"],
      custom: "자재 종류와 색, 하루 반입 한도, 공휴일",
      demo: (el) => {
        const types = ["", "철근", "레미콘", "철골"];
        const plan = { 4: 1, 7: 2, 11: 1, 12: 2, 15: 3, 19: 2, 22: 1, 26: 3 };
        const grid = h("div", { class: "cal" });
        const info = h("p", { class: "hint" });
        ["일", "월", "화", "수", "목", "금", "토"].forEach((d) => grid.append(h("b", { text: d })));
        function draw() {
          grid.querySelectorAll("button").forEach((b) => b.remove());
          for (let d = 1; d <= 28; d++) {
            const t = plan[d] || 0;
            grid.append(h("button", { type: "button", class: t ? "m" + t : "", text: d, title: types[t] || "반입 없음", onclick: () => { plan[d] = ((plan[d] || 0) + 1) % 4; draw(); } }));
          }
          const cnt = [1, 2, 3].map((t) => types[t] + " " + Object.values(plan).filter((v) => v === t).length + "일");
          info.textContent = cnt.join(", ") + ", 날짜를 누르면 자재가 바뀌어요";
        }
        el.append(grid, h("div", { class: "legend" }, h("span", { class: "m1", text: "철근" }), h("span", { class: "m2", text: "레미콘" }), h("span", { class: "m3", text: "철골" })), info);
        draw();
      }
    },
    {
      job: "구매와 자재", form: "문서 생성기", title: "자재 발주 요청서 생성기",
      desc: "현장에서 필요한 자재를 골라 구매팀에 보낼 발주 요청서를 바로 만들 때",
      who: "자재 발주를 요청하는 공사 담당자와 받는 구매 담당자",
      input: "자재, 규격, 수량, 납품 희망일, 하차 위치",
      output: "메일이나 메신저에 붙일 발주 요청서 본문",
      features: ["자재를 고르면 규격 목록이 바뀜", "납품일이 너무 가까우면 경고", "버튼 한 번으로 복사"],
      custom: "자재 목록과 규격, 요청서 양식, 결재 라인",
      demo: (el) => {
        const spec = { "철근": ["D13", "D16", "D22"], "레미콘": ["25-24-150", "25-27-150"], "거푸집 합판": ["12mm", "18mm"] };
        const unit = { "철근": "톤", "레미콘": "㎥", "거푸집 합판": "장" };
        const mat = h("select", { "aria-label": "자재" }, Object.keys(spec).map((v) => h("option", { text: v })));
        const sp = h("select", { "aria-label": "규격" });
        const qty = h("input", { type: "number", value: "12", min: "0", "aria-label": "수량" });
        const out = h("div", { class: "doc" });
        function fill() { sp.innerHTML = ""; spec[mat.value].forEach((s) => sp.append(h("option", { text: s }))); draw(); }
        function draw() {
          out.textContent = "[발주 요청] " + SITE + " / " + mat.value + " " + sp.value + " " + num(qty.value) + unit[mat.value] + " / 납품 희망: 다음 주 화요일 오전 / 하차 위치: 자재 야적장 2번";
        }
        mat.addEventListener("change", fill);
        [sp, qty].forEach((x) => x.addEventListener("input", draw));
        el.append(h("div", { class: "form3" }, h("label", {}, "자재", mat), h("label", {}, "규격", sp), h("label", {}, "수량", qty)), out);
        fill();
      }
    },
    {
      job: "구매와 자재", form: "비교표", title: "레미콘 공장 비교표",
      desc: "레미콘 공장 후보를 거리, 운반 시간, 단가로 비교해 공급처를 정할 때",
      who: "레미콘 공급처를 정하는 구매 담당자",
      input: "공장 이름, 거리, 예상 운반 시간, 단가 지수",
      output: "운반 시간 기준을 넘는 공장 표시와 추천 공장",
      features: ["운반 시간 기준 바꾸기", "기준 초과 공장은 빨간색", "기준 안에서 가장 싼 공장 강조"],
      custom: "비교 기준, 운반 시간 한도, 단가 표시 방식",
      note: "운반 시간 한도는 시방서와 회사 기준으로 확인하세요",
      demo: (el) => {
        const rows = [["가 공장", 12, 35, 100], ["나 공장", 25, 70, 94], ["다 공장", 8, 25, 104]];
        const lim = h("select", { "aria-label": "운반 시간 한도" }, ["60", "90"].map((v) => h("option", { value: v, text: v + "분 이내" })));
        const tb = h("tbody");
        function draw() {
          const L = num(lim.value);
          const ok = rows.filter((r) => r[2] <= L);
          const best = ok.length ? Math.min.apply(null, ok.map((r) => r[3])) : -1;
          tb.innerHTML = "";
          rows.forEach((r) => tb.append(h("tr", { class: r[2] > L ? "over" : r[3] === best ? "win" : "" },
            h("td", { text: r[0] }), h("td", { text: r[1] + "km" }), h("td", { text: r[2] + "분" }), h("td", { text: r[3] }))));
        }
        lim.addEventListener("change", draw);
        el.append(h("div", { class: "row" }, h("span", { class: "hint", text: "기준" }), lim),
          h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, ["공장", "거리", "운반", "단가 지수"].map((t) => h("th", { text: t })))), tb),
          h("p", { class: "hint", text: "한도는 예시, 시방서와 회사 기준으로 확인" }));
        draw();
      }
    },
    // 인사와 교육
    {
      job: "인사와 교육", form: "퀴즈", title: "신규 근로자 안전교육 퀴즈",
      desc: "신규 채용 안전교육이 끝날 때 꼭 알아야 할 내용을 5분 퀴즈로 확인할 때",
      who: "신규 근로자 교육을 맡은 교육 담당자와 안전 담당자",
      input: "문제, 보기, 정답, 해설",
      output: "보기를 누르면 정답 표시, 마지막에 점수",
      features: ["보기를 누르면 맞음과 틀림 색 표시", "해설 보기", "최종 점수와 다시 풀기"],
      custom: "문제 목록, 통과 점수, 교육 이름",
      note: "문제와 정답은 회사 안전교육 자료 기준으로 바꾸세요",
      demo: (el) => {
        const qs = [
          ["작업 중 위험을 발견하면?", ["혼자 고치고 계속한다", "작업을 멈추고 관리자에게 알린다", "작업 끝나고 말한다"], 1, "위험하면 먼저 멈추고 알리는 게 기본이에요."],
          ["높은 곳에서 작업할 때 안전대는?", ["허리에 차기만 한다", "필요할 때만 건다", "걸이에 고리를 걸고 작업한다"], 2, "차기만 하면 소용없어요. 고리를 걸어야 해요."],
          ["안전모 턱끈은?", ["단단히 맨다", "느슨하게 둔다", "더우면 푼다"], 0, "떨어지는 물체에 벗겨지지 않게 단단히 매요."]];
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
      job: "인사와 교육", form: "미니 게임", title: "위험 찾기 미니 게임",
      desc: "교육 쉬는 시간에 현장 사진 속 위험 요소를 빨리 찾는 게임으로 분위기를 띄울 때",
      who: "안전교육을 재미있게 끝내고 싶은 교육 담당자",
      input: "위험 상황과 안전 상황 문구 또는 사진",
      output: "제한 시간 안에 위험만 골라 누르는 게임과 점수",
      features: ["시작 버튼과 제한 시간", "위험을 누르면 +1, 안전을 누르면 -1", "반별 최고 점수 기록"],
      custom: "상황 문구나 현장 사진, 제한 시간, 반 이름",
      demo: (el) => {
        const all = [["안전대 미체결", 1], ["안전모 착용", 0], ["개구부 덮개 없음", 1], ["작업 구역 통제", 0], ["자재 과다 적재", 1], ["소화기 비치", 0], ["턱끈 풀린 안전모", 1], ["안전 통로 확보", 0], ["TBM 실시", 0]];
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
        out.textContent = "시작을 누르고 위험 4개를 찾으세요";
      }
    },
    {
      job: "인사와 교육", form: "플래시카드", title: "건설 용어 플래시카드",
      desc: "신입 직원과 사무직이 현장 용어를 출퇴근길에 외울 때",
      who: "현장 배치 첫 달 신입 직원과 이를 돕는 교육 담당자",
      input: "용어와 뜻 목록",
      output: "앞면은 용어, 뒷면은 뜻인 넘김 카드",
      features: ["눌러서 뒤집기", "외운 카드와 모르는 카드 나누기", "모르는 카드만 다시 보기"],
      custom: "우리 현장에서 자주 쓰는 용어와 약어",
      demo: (el) => flash(el, [
        ["TBM", "작업 전 안전점검. 작업 시작 전에 반원이 모여 위험과 대책을 나누는 짧은 회의"],
        ["기성", "공사가 진행된 만큼 청구하는 금액. 보통 달마다 진척률로 계산"],
        ["검측", "타설이나 다음 공정 전에 시공 상태가 도면대로인지 확인하는 검사"],
        ["피복 두께", "철근 바깥에서 콘크리트 표면까지의 두께. 철근을 녹과 불로부터 보호"]], "알아요")
    }
  ];
  window.IDEA_VIS_NOTE = VIS;
})();
