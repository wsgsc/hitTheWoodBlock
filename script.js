const $ = id => document.getElementById(id);
const w = $('woodfish'), s = $('stick'), mc = $('meritCount'), mp = $('meritPopup'), r = $('ripple'), rb = $('resetBtn');
let m = 0, lt = 0;

const load = () => { const v = localStorage.getItem('m'); if(v) { m = parseInt(v); update(); } };
const save = () => localStorage.setItem('m', m);
const update = () => mc.textContent = m.toLocaleString();
const play = () => { const a = new Audio('fish.mp3'); a.volume = 1.0; a.play(); };

const knock = e => {
    if(e.cancelable) e.preventDefault();
    const t = Date.now();
    if(t - lt < 500) return;
    lt = t;
    m++;
    update();
    save();
    play();
    s.classList.add('hitting');
    setTimeout(() => s.classList.remove('hitting'), 500);
    w.classList.add('knock');
    setTimeout(() => w.classList.remove('knock'), 300);
    r.classList.remove('active');
    void r.offsetWidth;
    r.classList.add('active');
    mp.classList.remove('show');
    void mp.offsetWidth;
    mp.classList.add('show');
};

const reset = () => { if(m && confirm('确定要重置功德吗？')) { m = 0; update(); save(); } };

w.addEventListener('click', knock);
w.addEventListener('touchstart', knock, { passive: false });
w.addEventListener('contextmenu', e => e.preventDefault());
rb.addEventListener('click', reset);
window.addEventListener('load', load);
window.addEventListener('beforeunload', save);
