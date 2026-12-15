const fs = require("fs");
const vm = require("vm");
const html = fs.readFileSync("index.html", "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function createHarness() {
  const elements = {
    "#count": { textContent: "0" },
    "#message": { textContent: "" },
    "#countButton": { addEventListener(type, handler) { this.handler = handler; } }
  };
  const timers = [];
  const context = {
    document: { querySelector(selector) { return elements[selector]; } },
    window: { setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length; } }
  };
  vm.runInNewContext(script, context);
  return {
    elements, timers,
    click(n = 1) { for (let i = 0; i < n; i++) elements["#countButton"].handler(); },
    advance2s() { const timer = timers.shift(); if (!timer || timer.ms !== 2000) throw new Error("Missing 2s reset timer"); timer.fn(); }
  };
}

const supervisor = "主管你看他！他在摸魚！";
const h = createHarness();
const results = [];
function check(name, condition) { results.push({ name, pass: !!condition }); }
check("initial state", h.elements["#count"].textContent === "0" && h.elements["#message"].textContent === "按按看按鈕，反正你也沒事做");
h.click(10);
check("first 10 does not unlock supervisor message", h.elements["#message"].textContent !== supervisor);
h.click(10);
check("20 threshold before unlock", h.elements["#message"].textContent === "你挺無聊的");
h.click(30);
check("50 threshold before unlock", h.elements["#message"].textContent === "你不會想把這個計數器按爆吧");
h.click(30);
check("80 threshold before unlock", h.elements["#message"].textContent === "沒人告訴你按到100時有驚喜?");
h.click(20);
check("first 100 activates flag and shows supervisor message", h.elements["#count"].textContent === "100" && h.elements["#message"].textContent === supervisor);
h.click(1);
check("locked while waiting at 100", h.elements["#count"].textContent === "100");
h.advance2s();
check("reset to zero but supervisor message stays enabled", h.elements["#count"].textContent === "0" && h.elements["#message"].textContent === supervisor);
h.click(1);
check("after unlock at 1 keeps supervisor message", h.elements["#count"].textContent === "1" && h.elements["#message"].textContent === supervisor);
h.click(9);
check("after unlock at 10 keeps supervisor message", h.elements["#count"].textContent === "10" && h.elements["#message"].textContent === supervisor);
h.click(10);
check("after unlock at 20 keeps supervisor message", h.elements["#count"].textContent === "20" && h.elements["#message"].textContent === supervisor);
h.click(30);
check("after unlock at 50 keeps supervisor message", h.elements["#count"].textContent === "50" && h.elements["#message"].textContent === supervisor);
h.click(30);
check("after unlock at 80 keeps supervisor message", h.elements["#count"].textContent === "80" && h.elements["#message"].textContent === supervisor);
h.click(20);
check("second 100 keeps supervisor message", h.elements["#count"].textContent === "100" && h.elements["#message"].textContent === supervisor);
h.advance2s();
check("second reset keeps supervisor message", h.elements["#count"].textContent === "0" && h.elements["#message"].textContent === supervisor);
console.log(JSON.stringify(results, null, 2));
if (results.some(result => !result.pass)) process.exit(1);
