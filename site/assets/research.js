const list = document.querySelector('.playlist');
const choices = [...list.querySelectorAll('button')];
const recordings = choices.map(choice => document.getElementById(choice.getAttribute('aria-controls')));
const players = document.querySelectorAll('video');
players.forEach(video => video.addEventListener('play', () => {
  for (const player of players) if (player !== video) player.pause();
}));
function showClip(index) {
  recordings.forEach((item, i) => {
    item.hidden = i !== index;
    if (item.hidden) item.querySelector('video')?.pause();
    choices[i].setAttribute('aria-pressed', String(!item.hidden));
  });
}
choices.forEach((button, i) => button.addEventListener('click', () => {
  showClip(i);
  history.replaceState(null, '', '#' + recordings[i].id);
}));
function showLinkedClip() {
  const index = recordings.findIndex(item => '#' + item.id === location.hash);
  if (index >= 0) {
    showClip(index);
    recordings[index].scrollIntoView({block: 'nearest'});
  } else if (location.hash === '#captures') {
    showClip(0);
  }
}
list.hidden = false;
showClip(0);
showLinkedClip();
window.addEventListener('hashchange', showLinkedClip);
window.addEventListener('load', () => requestAnimationFrame(showLinkedClip), {once: true});
