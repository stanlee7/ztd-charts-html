// ztd-charts-html: React 없이 HTML에서 ztd-charts JSON spec을 그리는 래퍼
// ztd-charts (MIT, Junhan2) 위에 얹은 얇은 층입니다.
import React from "react";
import { createRoot } from "react-dom/client";
import { Chart, registerMap, validateSpec } from "ztd-charts";
import { krSido } from "ztd-charts/geo/kr-sido";

registerMap(krSido);

const DEFAULTS = { theme: "light", locale: "ko-KR" };
const roots = new WeakMap();

function resolveEl(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) throw new Error("[ztd-charts-html] 요소를 찾지 못했어요: " + target);
  return el;
}

function parseSpec(spec) {
  if (typeof spec !== "string") return spec;
  return JSON.parse(spec.trim());
}

function showError(el, msg) {
  el.innerHTML = "";
  const box = document.createElement("div");
  box.setAttribute("role", "alert");
  box.style.cssText =
    "padding:12px 14px;border:1px solid #f3b4b4;background:#fff5f5;color:#9b1c1c;border-radius:8px;font:13px/1.5 system-ui,sans-serif;white-space:pre-wrap";
  box.textContent = "차트를 그리지 못했어요\n" + msg;
  el.appendChild(box);
}

function render(target, spec, options) {
  const el = resolveEl(target);
  const opts = Object.assign({}, DEFAULTS, options || {});
  let parsed;
  try {
    parsed = parseSpec(spec);
  } catch (e) {
    showError(el, "JSON 형식이 맞지 않아요: " + e.message);
    console.error("[ztd-charts-html] JSON 오류", e);
    return null;
  }
  const check = validateSpec(parsed, { lang: "ko" });
  if (!check.valid) {
    const msg = check.errors.map((i) => (i.path ? i.path + ": " : "") + i.message).join("\n");
    showError(el, msg);
    console.error("[ztd-charts-html] spec 오류\n" + msg);
    return null;
  }
  if (check.warnings && check.warnings.length) console.warn("[ztd-charts-html] spec 경고", check.warnings);

  let root = roots.get(el);
  if (!root) {
    el.textContent = "";
    root = createRoot(el);
    roots.set(el, root);
  }
  const props = { spec: parsed, theme: opts.theme, locale: opts.locale };
  if (opts.width) props.width = opts.width;
  if (opts.height) props.height = opts.height;
  if (opts.animate === false) props.animate = false;
  if (opts.onClick) props.onClick = opts.onClick;
  if (opts.onHover) props.onHover = opts.onHover;
  root.render(React.createElement(Chart, props));
  return {
    element: el,
    update(nextSpec, nextOptions) {
      return render(el, nextSpec, Object.assign({}, opts, nextOptions || {}));
    },
    unmount() {
      root.unmount();
      roots.delete(el);
    },
  };
}

function scan(scope) {
  const base = scope ? resolveEl(scope) : document;
  const nodes = base.querySelectorAll("[data-ztd-chart]:not([data-ztd-rendered])");
  const out = [];
  nodes.forEach((el) => {
    const src = el.getAttribute("data-ztd-chart");
    const text = src && src.trim().startsWith("{") ? src : el.textContent;
    el.setAttribute("data-ztd-rendered", "");
    const opts = {};
    if (el.dataset.theme) opts.theme = el.dataset.theme;
    if (el.dataset.locale) opts.locale = el.dataset.locale;
    out.push(render(el, text, opts));
  });
  return out;
}

const api = { render, scan, version: "0.1.0", defaults: DEFAULTS };

if (typeof window !== "undefined") {
  window.ZtdCharts = api;
  // spec 글자가 그려지기 전에 잠깐 보이지 않게
  try {
    const st = document.createElement("style");
    st.textContent = "[data-ztd-chart]:not([data-ztd-rendered]){font-size:0;color:transparent;overflow:hidden;min-height:120px}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => scan());
  else scan();
}

export default api;
