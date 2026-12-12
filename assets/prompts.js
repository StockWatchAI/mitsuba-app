'use strict';
const get = id => document.getElementById(id);
const prompts = [...document.querySelectorAll('dt')];
const themes = [...document.querySelectorAll('.tabs button')];
const copy = get('copy');
const label = copy.textContent;
let theme = 0, current = -1, remaining = [];
let resetCopy;

function show(index) {
  current = index;
  const item = prompts[index];
  get('number').textContent = themes[1 + Math.floor(index / 10)].textContent + '   /   ' + String(index + 1).padStart(2, '0');
  get('question').textContent = item.textContent;
  get('example').textContent = item.nextElementSibling.textContent;
  get('help').hidden = true;
  copy.textContent = label;
  get('language').hash = 'q' + (index + 1);
  try { history.replaceState(null, '', '#q' + (index + 1)); } catch {}
}

function draw() {
  if (!remaining.length) {
    remaining = prompts.map((_, i) => i).filter(i => !theme || Math.floor(i / 10) === theme - 1);
  }
  const choices = remaining.filter(i => i !== current);
  const next = choices[Math.floor(Math.random() * choices.length)];
  remaining.splice(remaining.indexOf(next), 1);
  show(next);
}

themes.forEach((button, i) => button.addEventListener('click', () => {
  if (theme !== i) remaining = [];
  theme = i;
  themes.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  draw();
}));
get('draw').addEventListener('click', draw);
copy.addEventListener('click', async () => {
  const question = get('question');
  try {
    await navigator.clipboard.writeText(question.textContent);
    copy.textContent = copy.dataset.done;
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => { copy.textContent = label; }, 1800);
  } catch {
    get('help').hidden = false;
    window.getSelection().selectAllChildren(question);
  }
});
const linked = /^#q([1-9]|[12]\d|30)$/.exec(location.hash);
if (linked) {
  show(Number(linked[1]) - 1);
  remaining = prompts.map((_, i) => i).filter(i => current !== i);
} else draw();
get('picker').hidden = false;
