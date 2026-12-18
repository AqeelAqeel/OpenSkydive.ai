const comparison = document.querySelector('#comparison');
const play = comparison.querySelector('.play');
const slider = comparison.querySelector('input');
const time = comparison.querySelector('.time');
const turn = comparison.querySelector('.turn');
const live = comparison.querySelector('.live');
const reply = turn.querySelector('.reply');
const liveTrack = live.querySelector('.seek-track');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const duration = Number(slider.max);
const hold = 2000;
const replyInterval = 1600;
const frameInterval = 200;
const frameCount = 15;
const stoppedAt = (frameCount - 1) * frameInterval;
let frame = null;
let start, lastTime, lastSample;

// Both agents see the same 24-second clip. The door is wide open from 0:14 to 0:16.
function preview(lane, seconds, result) {
  const opening = Math.max(0, Math.min(1, (seconds - 11) / 3, (19 - seconds) / 3));
  const angle = 115 * opening * (0.77 + 0.23 * opening ** 6);
  lane.querySelector('.door').style.transform = 'rotateY(' + (-angle) + 'deg)';
  lane.querySelector('.daylight').style.opacity = opening;
  lane.querySelector('.door-state').textContent = opening === 0 ? 'Door closed' :
    opening === 1 ? 'Door open' : 'Door ajar';
  lane.querySelector('.timestamp').textContent = '0:' + String(Math.floor(seconds)).padStart(2, '0');
  lane.querySelector('.result').textContent = result;
}

// Drag at four clip seconds per second, then ease to a stop as the door opens.
function clipTime(ms) {
  if (ms <= 2000) return 4 + ms / 250;
  const remaining = Math.max(0, stoppedAt - ms) / (stoppedAt - 2000);
  return 14 - 2 * remaining ** 1.6;
}

function draw(ms) {
  if (ms === lastTime) return;
  lastTime = ms;
  slider.value = ms;
  slider.parentElement.style.setProperty('--elapsed', ms / duration * 100 + '%');
  const seconds = (ms / 1000).toFixed(2);
  time.textContent = seconds + ' s';
  slider.setAttribute('aria-valuetext', seconds + ' seconds');

  // The pointer and wait bar follow the display clock between video observations.
  liveTrack.style.setProperty('--position', clipTime(ms) / 24 * 100 + '%');
  if (ms < 2 * replyInterval) {
    reply.style.setProperty('--progress', (ms % replyInterval) / replyInterval);
  }
  const sample = Math.floor(ms / frameInterval);
  if (sample === lastSample) return;
  lastSample = sample;

  const jump = ms < replyInterval ? 4 : ms < 2 * replyInterval ? 20 : 8;
  reply.hidden = jump === 8;
  turn.querySelector('.seek-track').style.setProperty('--position', jump / 24 * 100 + '%');
  preview(turn, jump, jump === 4 ? 'Took a screenshot at 0:04' :
    jump === 20 ? '0:20 · Jumped past the door' : '0:08 · Missed the open door');

  const count = Math.min(sample + 1, frameCount);
  live.querySelector('.frame-count').textContent = 'Frame ' + count + ' of ' + frameCount;
  live.classList.toggle('dragging', ms < stoppedAt);
  preview(live, clipTime(sample * frameInterval), ms < 2000 ? 'Dragging the timeline…' :
    ms < stoppedAt ? 'Slowing down as the door opens…' : '0:14 · Door open!');
}

function stop() {
  cancelAnimationFrame(frame);
  frame = null;
  play.classList.remove('playing');
  play.lastElementChild.textContent = 'Play';
}

function tick(now) {
  if (now - start >= duration + hold && !reducedMotion.matches) start = now;
  const ms = Math.min(duration, Math.max(0, Math.round(now - start)));
  draw(ms);
  if (ms === duration && reducedMotion.matches) return stop();
  frame = requestAnimationFrame(tick);
}

function run() {
  if (Number(slider.value) === duration) draw(0);
  start = performance.now() - Number(slider.value);
  play.classList.add('playing');
  play.lastElementChild.textContent = 'Pause';
  frame = requestAnimationFrame(tick);
}

play.addEventListener('click', () => frame === null ? run() : stop());
slider.addEventListener('pointerdown', stop);
slider.addEventListener('input', () => {
  stop();
  draw(Number(slider.value));
});
reducedMotion.addEventListener('change', stop);
draw(0);
comparison.querySelector('.transport').hidden = false;
if (!reducedMotion.matches) run();
