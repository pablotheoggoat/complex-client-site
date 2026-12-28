'use strict';
const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const anchors = [...nav.querySelectorAll('a')];
const sections = anchors.map(a => document.querySelector(a.hash));
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
function trackSection() {
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 110) index = i;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  anchors.forEach((a,i) => {
    if (i === index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', trackSection, {passive:true});
window.addEventListener('resize', trackSection);
trackSection();
document.querySelector('.status').addEventListener('click', () => {
  document.getElementById('alpha').open = true;
});
const slides = [
  ['launcher.png','Play','Play screen with the sunset backdrop and in-game keyboard shortcuts'],
  ['capture.png','Capture studio','Capture preferences with replay duration, quality and frame rate controls'],
  ['settings.png','Settings','Desktop preferences with accent colours, backdrops and launch settings']
];
const modal = document.getElementById('lightbox');
const choices = document.querySelectorAll('[data-index]');
const opener = document.getElementById('enlarge');
let active = 0;
function selectSlide(n) {
  active = (n + slides.length) % slides.length;
  const [file,label,description] = slides[active];
  for (const root of [opener, modal]) {
    const img = root.querySelector('img');
    img.src = file;
    img.alt = description;
  }
  choices.forEach((button,index) => button.setAttribute('aria-pressed',String(index === active)));
  document.getElementById('number').textContent = '0'+(active+1)+' / 03   ·   '+label;
  document.getElementById('big-caption').textContent = label;
}
choices.forEach(button => button.addEventListener('click', () => selectSlide(+button.dataset.index)));
document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => selectSlide(active + Number(button.dataset.step))));
opener.addEventListener('click', () => {selectSlide(active);modal.showModal()});
document.getElementById('close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => {if(e.target === modal) modal.close()});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
  if (modal.open || e.target.closest('#gallery')) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectSlide(active + (e.key === 'ArrowLeft' ? -1 : 1));
      if (e.target.closest('.choices')) choices[active].focus();
    }
  }
});
