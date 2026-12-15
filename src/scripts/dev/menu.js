const header = document.querySelector('.page-header');
const toggle = header.querySelector('.page-header__nav-toggle');
const nav = header.querySelector('.page-header__nav');

function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('page-header--menu-open', open);
}

toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') === 'false');
});

nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('page-header--menu-open')) {
        setMenu(false);
        toggle.focus();
    }
});

const desktop = window.matchMedia('(min-width: 1020px)');
desktop.addEventListener('change', () => setMenu(false));
