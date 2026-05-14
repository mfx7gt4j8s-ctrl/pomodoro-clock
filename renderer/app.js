const WORK_MINUTES = 25;
const REST_MINUTES = 5;
const CIRCUMFERENCE = 2 * Math.PI * 90; // 565.48

const timerEl = document.getElementById('timer');
const statusEl = document.getElementById('status');
const progressEl = document.getElementById('progress');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const countEl = document.getElementById('count');
const closeBtn = document.getElementById('close-btn');

let totalSeconds = WORK_MINUTES * 60;
let remainingSeconds = totalSeconds;
let isRunning = false;
let isWork = true;
let interval = null;
let completedCount = 0;

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateDisplay() {
  timerEl.textContent = formatTime(remainingSeconds);
  const progress = 1 - remainingSeconds / totalSeconds;
  progressEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
}

function setTheme(work) {
  isWork = work;
  statusEl.textContent = work ? '工作时间' : '休息时间';
  statusEl.className = 'status' + (work ? '' : 'rest');
  progressEl.className = 'progress-ring__fg' + (work ? '' : 'rest');
}

function tick() {
  if (remainingSeconds <= 0) {
    clearInterval(interval);
    interval = null;
    isRunning = false;

    if (isWork) {
      completedCount++;
      countEl.textContent = completedCount;
      window.electronAPI.notify('番茄钟', '工作结束！休息一下吧 ☕');
      switchToRest();
    } else {
      window.electronAPI.notify('番茄钟', '休息结束！继续工作吧 💪');
      switchToWork();
    }
    return;
  }

  remainingSeconds--;
  updateDisplay();
}

function switchToWork() {
  setTheme(true);
  totalSeconds = WORK_MINUTES * 60;
  remainingSeconds = totalSeconds;
  updateDisplay();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

function switchToRest() {
  setTheme(false);
  totalSeconds = REST_MINUTES * 60;
  remainingSeconds = totalSeconds;
  updateDisplay();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

startBtn.addEventListener('click', () => {
  if (isRunning) return;
  isRunning = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  interval = setInterval(tick, 1000);
});

pauseBtn.addEventListener('click', () => {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(interval);
  interval = null;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
});

resetBtn.addEventListener('click', () => {
  clearInterval(interval);
  interval = null;
  isRunning = false;
  setTheme(true);
  totalSeconds = WORK_MINUTES * 60;
  remainingSeconds = totalSeconds;
  updateDisplay();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
});

closeBtn.addEventListener('click', () => {
  window.electronAPI.closeWindow();
});

// 初始化
updateDisplay();
