/* ========= 유틸 ========= */
const svgNS = "http://www.w3.org/2000/svg";
const $ = (n, a = {}) => {
  const el = document.createElementNS(svgNS, n);
  for (const k in a) el.setAttribute(k, a[k]);
  return el;
};
const add = (p, n, a) => p.appendChild($(n, a));

/* ========= 캔버스 / 레이아웃 상수 (16:9 기준) ========= */
const W = 1920, H = 1080;
const PAD = 5;
const TOP_H = 85;                // 상단 높이
const COLS = 9, ROWS = 5;
const GAP = 10;
const TOP_GAP = 0;

const CARD_HEAD_H = 43;          // 헤더 높이(얇게)
const BODY_ROWS = 6;
const QTY_W = 62;                // 수량 열 너비
const CARD_BORDER = 1;           // 카드 외곽선 굵기
const ROW_STROKE = 1;            // 셀 경계선 굵기

/* 그리드 영역 계산 */
const grid = {
  x: PAD,
  y: PAD + TOP_H + TOP_GAP,
  w: W - PAD * 2,
  h: H - (PAD + TOP_H) - PAD
};
const cellW = (grid.w - GAP * (COLS - 1)) / COLS;
const cellH = (grid.h - GAP * (ROWS - 1)) / ROWS;

/* ========= 데이터(임시) ========= */
const DATA = {
  1:[["2/MV 6 CTR OTR",14],["10/MV 6 CTR INR",15]],
  2:[],3:[],
  4:[["2/MV 4 SET OTR",35],["10/MV 4 SET OTR",36]],
  5:[],6:[],
  7:[["4/LEG REST SUB",111]],
  8:[],9:[["2/CV RECL INR LH",61]],
  10:[["2/CV RECL OTR",110],["1/CV RECL OTR",111]],
  11:[["7/MV CONN BRKT",113],["8/MV 4 OTR/INR",114],["2/MV S/BRKT",1]],
  12:[],13:[],14:[],
  15:[["1/GN7 MOTOR",207],["2/GN7 MOTOR",208]],
  16:[],
  17:[["1/GN7 LINK BRKT",144],["2/GN7 LINK BRKT",144]],
  18:[],
  19:[],
  20:[["8/DL3 RELAX",113],["1/DL3 PWR BASE",111]],
  21:[],22:[],23:[],
  24:[["2/MQ4 MNL BASE",199],["3/MQ4 RELAX",13],["4/MQ4 RELAX",55]],
  25:[["4/DL3 NOR",258]],
  26:[["2/ME CHILD",40],["9/ME CHILD",37]],
  27:[],
  28:[["2/MQ4 RELAX",120],["9/MQ4 RELAX",117],["9/MQ4 RELAX",2],["8/SV INR BASE",34]],
  29:[["1/TK C/FRAME",36],["2/TK C/FRAME",38]],
  30:[["3/SV PWR LH TILT",155],["10/SV PWR RH",154]],
  31:[["10/SV HARNESS",99],["8/SV MNL BASE",67],["1/SV MNL BASE",101]],
  32:[["1/CT PWR BASE",2],["3/TK PWR BASE",67],["4/SV C/FRAME",77]],
  33:[["4/SV C/FRAME",20],["11/SV C/FRAME",19],["3/SV C/FRAME",90],["10/SV C/FRAME",93]],
  34:[],
  35:[["1/MQ4 C/FRAME",70],["2/MQ4 C/FRAME",69]],
  36:[["3/Y400 C/FRAME",86],["4/Y400 C/FRAME",87],["7/Y400 C/FRAME",10],["8/Y400 C/FRAME",8]],
  37:[["4/Y400 C/FRAME",4],["3/Y400 C/FRAME",4],["2/Y401 C/FRAME",116]],
  38:[["3/YB C/FRAME",42],["4/YB C/FRAME",41]],
  39:[],
  40:[["4/Y400 RECL",5],["11/Y400 RECL",5]],
  41:[["1/MV LEG BASE",68],["9/MV LEG BASE",69]],
  42:[],43:[],
  44:[["1/MV CUSH",53],["8/MV CUSH",53]],
  45:[["1/MV CUSH",7],["8/MV CUSH",9]],
};

/* ========= 랜덤 선택 함수 (요청대로 분리) ========= */
/** 데이터가 있는 행 인덱스들 중 랜덤 선택. 없으면 null 반환 */
function pickRandomDataRow(items, limit) {
  const idxs = [];
  for (let i = 0; i < limit; i++) {
    if (items[i]) idxs.push(i);
  }
  if (idxs.length === 0) return null;
  const r = Math.floor(Math.random() * idxs.length);
  return idxs[r];
}

/* ========= SVG 루트 ========= */
const svg = document.getElementById("board");

// ===== 그라디언트 정의 =====
const defs = add(svg, "defs", {});
const grad = add(defs, "linearGradient", {
  id: "bgGradient",
  x1: "0%", y1: "0%", x2: "0%", y2: "100%"   // 위→아래 방향
});

// 상단 색 (짙은 회색)
add(grad, "stop", { offset: "0%", "stop-color": "#292929" });
// 하단 색 (거의 검정)
add(grad, "stop", { offset: "100%", "stop-color": "#0D0D0D" });

// ===== 배경 사각형 =====
add(svg, "rect", {
  x: 0, y: 0,
  width: W, height: H,
  fill: "url(#bgGradient)"   // 정의한 그라디언트 사용
});


/* 상단 바 (버튼/제목/시계) */
(function topbar(){
  const bx = PAD + 8, by = PAD + 14, bH = 56, bW = 180, gap = 14;

  // 버튼1
  add(svg, "rect", { x:bx - 9, y:by, width:bW, height:bH, fill:"var(--btn-blue)" });
  add(svg, "text", {
    x: bx + bW/2 - 9, y: by + bH/2, "text-anchor":"middle", fill:"#fff",
    "font-weight":"800", "font-size":22, dy: 2
  }).textContent = "어제 야간 실적";

  // 버튼2
  const bx2 = bx + bW + gap;
  add(svg, "rect", { x:bx2 - 9, y:by, width:bW, height:bH, fill:"var(--btn-sky)" });
  add(svg, "text", {
    x: bx2 + bW/2 - 9, y: by + bH/2, "text-anchor":"middle", fill:"#fff",
    "font-weight":"800", "font-size":22, dy: 2
  }).textContent = "금일 주간 실적";

  // 제목
  const t = add(svg, "text", {
    x: W/2, y: PAD + TOP_H/2, "text-anchor":"middle",
    "font-weight":"900", "font-size":42, fill:"#fff", dy: 4
  });
  t.textContent = "DMI 실시간 생산현황 시스템";

  // 시계
  add(svg, "text", {
    id: "clock", x: W - 18 + 9, y: PAD + TOP_H/2.5 + 20, "text-anchor":"end",
    "font-weight":"700", "font-size":24, fill:"#fff",
    "font-family":"Consolas, Roboto Mono, monospace"
  }).textContent = "0000-00-00 00:00:00";
})();

/* ========= 카드 ========= */
function drawCard(idx){
  const col = (idx - 1) % COLS;
  const row = Math.floor((idx - 1) / COLS);
  const x = grid.x + col * (cellW + GAP);
  const y = grid.y + row * (cellH + GAP);
  const g = add(svg, "g", { transform: `translate(${x},${y})` });

  const highlights = []; // 이 카드의 하이라이트 레이어들
  const items = DATA[idx] || [];

  // 카드 외곽
  add(g, "rect", {
    x:0, y:0, width:cellW, height:cellH,
    fill:"var(--card-fill)", stroke:"var(--card-border)", "stroke-width":CARD_BORDER
  });

  // 헤더 (데이터 있으면 초록 / 없으면 검정)
  const hasData = items.length > 0;
  const headFill = hasData ? "var(--head-green)" : "var(--head-black)";
  add(g, "rect", { x:0, y:0, width:cellW, height:CARD_HEAD_H, fill: headFill });
  add(g, "line", {
    x1:0, y1:CARD_HEAD_H-0.5, x2:cellW, y2:CARD_HEAD_H-0.5,
    stroke:"var(--head-sep)", "stroke-width":2
  });

  // 설비 제목
  add(g, "text", {
    x:cellW/2, y:CARD_HEAD_H/2, "text-anchor":"middle",
    "font-weight":"800", "font-size":20, fill:"#fff", dy:"2"
  }).textContent = `ROBOT-${idx}`;

  // 바디
  const bodyY = CARD_HEAD_H, bodyH = cellH - CARD_HEAD_H;
  add(g, "rect", {
    x:0, y:bodyY, width:cellW, height:bodyH,
    fill:"var(--row-empty)", stroke:"var(--card-border)", "stroke-width":CARD_BORDER
  });

  // 행들
  const innerPad = 6;
  const rowH = (bodyH - innerPad * (BODY_ROWS + 1)) / BODY_ROWS;
  const nameW = cellW - QTY_W - innerPad * 2;

  for (let r = 0; r < BODY_ROWS; r++) {
    const it = items[r];
    const ry = bodyY + innerPad + r * (rowH + innerPad);
    const fill = it ? "var(--row-fill)" : "var(--row-empty)";
    const fullW = nameW + QTY_W;

    // 하이라이트
    const hl = add(g, "rect", {
      x: innerPad, y: ry, width: fullW, height: rowH,
      fill: "#ffeb3b", "fill-opacity": 0.25,
      stroke: "#f59e0b", "stroke-width": 5,
      visibility: "hidden"
    });
    highlights.push(hl);

    // 이름 칸
    add(g, "rect", {
      x:innerPad, y:ry, width:nameW, height:rowH,
      fill, stroke:"var(--grid)", "stroke-width":ROW_STROKE
    });
    // 수량 칸
    add(g, "rect", {
      x:innerPad + nameW, y:ry, width:QTY_W, height:rowH,
      fill: it ? "#fff" : "var(--row-empty)",
      stroke:"var(--grid)", "stroke-width":ROW_STROKE
    });

    if (it) {
      // 텍스트(이름)
      add(g, "text", {
        x: innerPad + 6, y: ry + rowH/2, "text-anchor":"start",
        "font-weight":"700", "font-size":13, fill:"#000", dy:"1"
      }).textContent = it[0];
      // 텍스트(수량)
      add(g, "text", {
        x: innerPad + nameW + QTY_W/2, y: ry + rowH/2, "text-anchor":"middle",
        "font-weight":"900", "font-size":13,
        "font-family":"Consolas, Roboto Mono, monospace", fill:"#000", dy:"1"
      }).textContent = it[1];
    }

    // 클릭 히트영역 (데이터 있는 행만 활성)
    const hit = add(g, "rect", {
      x: innerPad, y: ry, width: fullW, height: rowH,
      fill:"#000", "fill-opacity":0,
      cursor: it ? "pointer" : "default",
      "pointer-events": it ? "auto" : "none"
    });
    if (it) {
      hit.addEventListener("click", () => {
        // 이 카드의 모든 하이라이트 끄고 현재만 켬
        // highlights.forEach(h => h.setAttribute("visibility", "hidden"));
        // hl.setAttribute("visibility", "visible");
      });
    }
  }

  // 초기 하이라이트: 데이터가 있는 행 중 랜덤 1개, 없으면 아무것도 X
  const randRow = pickRandomDataRow(items, BODY_ROWS);
  if (randRow !== null) {
    highlights.forEach((h, i) => h.setAttribute("visibility", i === randRow ? "visible" : "hidden"));
  }
}

/* 전체 카드 */
for (let i = 1; i <= 45; i++) drawCard(i);

/* 시계 갱신 */
(function tick(){
  const pad = n => String(n).padStart(2,"0");
  const d = new Date();
  const s = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const el = document.getElementById("clock");
  if (el) el.textContent = s;
  setTimeout(tick, 1000);
})();
