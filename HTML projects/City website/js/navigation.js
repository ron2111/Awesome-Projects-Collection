const toggle = document.querySelector('[aria-controls="primary-navigation"]');
const navigation = document.getElementById('primary-navigation');
const sectionLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'))
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);

function setMenuExpanded(expanded) {
    navigation.classList.toggle('in', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
}

toggle.addEventListener('click', () => {
    setMenuExpanded(toggle.getAttribute('aria-expanded') === 'false');
});

for (const { link } of sectionLinks) {
    link.addEventListener('click', () => setMenuExpanded(false));
}

function markCurrentSection() {
    let currentLink;
    for (const { link, section } of sectionLinks) {
        if (section.getBoundingClientRect().top <= 100) {
            currentLink = link;
        }
    }
    for (const { link } of sectionLinks) {
        link.parentElement.classList.toggle('active', link === currentLink);
    }
}

window.addEventListener('scroll', markCurrentSection, { passive: true });
markCurrentSection();
