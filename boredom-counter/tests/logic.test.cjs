const fs = require("fs");
const vm = require("vm");
const html = fs.readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) throw new Error("Cannot find inline application script");

function createHarness() {
  const elements = {
    "#count": { textContent: "0" },
    "#message": { textContent: "" },
    "#countButton": { addEventListener(type, handler) { this.handler = handler; } }
  };
  const timers = [];
  const context = {
    document: { querySelector(selector) { return elements[selector]; } },
    window: {
      setTimeout(callback, delay) {
        timers.push({ callback, delay });
        return timers.length;
      }
    }
  };

  vm.runInNewContext(scriptMatch[1], context);

  return {
    elements,
    click(times = 1) {
      for (let i = 0; i < times; i += 1) elements["#countButton"].handler();
    },
    advance2s() {
      const timer = timers.shift();
      if (!timer || timer.delay !== 2000) throw new Error("Expected a 2000 ms reset timer");
      timer.callback();
    }
  };
}

const INITIAL = "按按看按鈕，堅持是你最大的原動力";
const SUPERVISOR = "看阿，螢幕前的這位英雄，成功點了100下螢幕";
const ETERNAL = "當然，英雄也可以選擇回味這段旅程";
const results = [];

function check(name, condition) {
  results.push({ name, pass: Boolean(condition) });
}

const app = createHarness();
check("initial state", app.elements["#count"].textContent === "0" && app.elements["#message"].textContent === INITIAL);

app.click(10);
check("first 10 does not activate supervisor message", app.elements["#count"].textContent === "10" && app.elements["#message"].textContent === INITIAL);
app.click(10);
check("20 threshold before unlock", app.elements["#message"].textContent === "好的開始是成功的一半");
app.click(30);
check("50 threshold before unlock", app.elements["#message"].textContent === "你永不放棄的行為令人敬佩");
app.click(30);
check("80 threshold before unlock", app.elements["#message"].textContent === "成功路上的里程碑");

app.click(20);
check("first 100 activates flag and immediately shows supervisor message", app.elements["#count"].textContent === "100" && app.elements["#message"].textContent === SUPERVISOR);
app.click(1);
check("extra click blocked during 100 reset delay", app.elements["#count"].textContent === "100" && app.elements["#message"].textContent === SUPERVISOR);

app.advance2s();
check("reset to zero preserves supervisor message", app.elements["#count"].textContent === "0" && app.elements["#message"].textContent === SUPERVISOR);
app.click(1);
check("after unlock at 1 shows supervisor message", app.elements["#count"].textContent === "1" && app.elements["#message"].textContent === SUPERVISOR);
app.click(9);
check("after unlock at 10 shows supervisor message", app.elements["#count"].textContent === "10" && app.elements["#message"].textContent === SUPERVISOR);
app.click(10);
check("after unlock at 20 shows supervisor message", app.elements["#count"].textContent === "20" && app.elements["#message"].textContent === SUPERVISOR);
app.click(30);
check("after unlock at 50 shows supervisor message", app.elements["#count"].textContent === "50" && app.elements["#message"].textContent === SUPERVISOR);
app.click(30);
check("after unlock at 80 shows supervisor message", app.elements["#count"].textContent === "80" && app.elements["#message"].textContent === SUPERVISOR);
app.click(20);
check("second 100 retains supervisor message", app.elements["#count"].textContent === "100" && app.elements["#message"].textContent === SUPERVISOR);
app.advance2s();
check("second reset retains supervisor message", app.elements["#count"].textContent === "0" && app.elements["#message"].textContent === ETERNAL);

const refreshed = createHarness();
check("new page load resets count and flag", refreshed.elements["#count"].textContent === "0" && refreshed.elements["#message"].textContent === INITIAL);

console.log(JSON.stringify(results, null, 2));
const failed = results.filter(result => !result.pass);
console.log("\n" + results.length + " tests, " + failed.length + " failed.");
if (failed.length > 0) process.exit(1);
