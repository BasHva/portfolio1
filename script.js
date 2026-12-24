/* ═══════════════════════════════════════════
   BAS WITMOND — PORTFOLIO  v3
   ═══════════════════════════════════════════ */


/* ────────────────────────────────────────────
   FIT NAME TO VIEWPORT WIDTH
   ──────────────────────────────────────────── */
const heroName = document.getElementById('heroName');
const heroWrap = document.getElementById('heroWrap');

// Breedte van de letters zelf (op mobiel de breedste regel: WITMOND)
function nameWidth() {
    const r = document.createRange();
    r.selectNodeContents(heroName);
    return r.getBoundingClientRect().width;
}

function fitName() {
    if (!heroName || !heroWrap) return;
    const maxW = heroName.clientWidth;
    let lo = 8, hi = 600;
    for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        heroName.style.fontSize = mid + 'px';
        if (nameWidth() <= maxW) lo = mid; else hi = mid;
    }
    heroName.style.fontSize = lo + 'px';
}

// Alleen opnieuw passen als de breedte verandert (niet bij in-/uitklappen adresbalk)
let _fitW = 0;
function refit() {
    if (window.innerWidth === _fitW) return;
    _fitW = window.innerWidth;
    fitName();
}

document.fonts.ready.then(fitName);
window.addEventListener('resize', refit);
window.addEventListener('orientationchange', () => setTimeout(fitName, 250));
refit();


/* ────────────────────────────────────────────
   LOADER → split reveal
   ──────────────────────────────────────────── */
const loader    = document.getElementById('loader');
const loaderBar = document.getElementById('loaderBar');
const nav       = document.getElementById('nav');

let prog = 0;
const fillTick = setInterval(() => {
    prog += 12 + Math.random() * 22;
    if (prog >= 100) {
        prog = 100;
        clearInterval(fillTick);
        loaderBar.style.width = '100%';

        setTimeout(() => {
            loader.classList.add('done');
            document.body.classList.remove('loading');
            nav.classList.add('vis');
            fitName();

            // Name starts in accent (lime), matching the loader panels
            heroName.style.color = 'var(--accent)';

            // Trigger per-letter clip-path reveal
            setTimeout(() => {
                heroWrap.classList.add('revealed');

                // After all letters revealed (~1.5s), fade name from lime → text
                setTimeout(() => {
                    heroName.style.transition = 'color 0.5s ease, opacity 0.1s linear';
                    heroName.style.color = 'var(--text)';
                    // Remove inline styles after transition so hover works normally
                    setTimeout(() => {
                        heroName.style.transition = '';
                        heroName.style.color = '';
                    }, 600);
                }, 1500);

                // Draw the horizontal rule (fires with hero-sub fadeUp at 1.8s)
                setTimeout(() => {
                    const rule = document.querySelector('.hero-rule');
                    if (rule) rule.classList.add('draw');
                }, 1800);

            }, 150);

            // Start wave animation after letters have revealed (~1.2s)
            setTimeout(() => {
                heroName.classList.add('wave');
            }, 1600);

            // Typewriter op hero subtitel
            const heroDisc = document.querySelector('.hero-disc');
            if (heroDisc) {
                const full = heroDisc.textContent.trim();
                heroDisc.textContent = '';
                setTimeout(() => {
                    let i = 0;
                    const iv = setInterval(() => {
                        heroDisc.textContent = full.slice(0, ++i);
                        if (i >= full.length) clearInterval(iv);
                    }, 48);
                }, 1900);
            }

        }, 350);
    }
    loaderBar.style.width = prog + '%';
}, 90);


/* ────────────────────────────────────────────
   CURSOR — dot + lagging ring
   ──────────────────────────────────────────── */
const cDot  = document.getElementById('cDot');
const cRing = document.getElementById('cRing');

let mx = -300, my = -300;
let rx = -300, ry = -300;

document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cDot.style.left = mx + 'px';
    cDot.style.top  = my + 'px';
});

(function lerpRing() {
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    cRing.style.left = rx + 'px';
    cRing.style.top  = ry + 'px';
    requestAnimationFrame(lerpRing);
})();

document.querySelectorAll('a, button, .stag, .nc').forEach(el => {
    el.addEventListener('mouseenter', () => { cDot.classList.add('hov'); cRing.classList.add('hov'); });
    el.addEventListener('mouseleave', () => { cDot.classList.remove('hov'); cRing.classList.remove('hov'); });
});


/* ────────────────────────────────────────────
   MAGNETIC BUTTONS
   ──────────────────────────────────────────── */
document.querySelectorAll('.magnetic').forEach(el => {
    const P = 0.4;
    el.addEventListener('mousemove', e => {
        const r  = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top  + r.height / 2);
        el.style.transform = `translate(${dx * P}px, ${dy * P}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
});


/* ────────────────────────────────────────────
   PROJECT CARDS — tilt + custom cursor
   ──────────────────────────────────────────── */
const cRingLabel = document.getElementById('cRingLabel');

document.querySelectorAll('.pcard').forEach(card => {
    const media  = card.querySelector('.pcard-media');
    const isLime = !!card.querySelector('.pph-lime');
    const hClass = isLime ? 'card-lime' : 'card-hov';

    card.addEventListener('mouseenter', () => {
        cDot.classList.add(hClass);
        cRing.classList.add(hClass);
    });

    card.addEventListener('mousemove', e => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - 0.5;
        const y = (e.clientY - r.top)  / r.height - 0.5;
        media.style.transform =
            `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
        cDot.classList.remove('card-hov', 'card-lime');
        cRing.classList.remove('card-hov', 'card-lime');
        media.style.transform = '';
    });
});


/* ────────────────────────────────────────────
   HERO MOUSE PARALLAX
   ──────────────────────────────────────────── */
let pTargetX = 0, pTargetY = 0, pCurX = 0, pCurY = 0;
let heroScrollOffset = 0;
let heroVisible = true;

const heroEl = document.getElementById('hero');
if (heroEl) {
    new IntersectionObserver(entries => {
        heroVisible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(heroEl);
}

document.addEventListener('mousemove', e => {
    if (!heroVisible) return;
    pTargetX = (e.clientX / window.innerWidth  - 0.5) * 14;
    pTargetY = (e.clientY / window.innerHeight - 0.5) *  6;
});

(function animParallax() {
    if (heroVisible) {
        pCurX += (pTargetX - pCurX) * 0.05;
        pCurY += (pTargetY - pCurY) * 0.05;
        if (heroName) {
            heroName.style.transform =
                `translate(${pCurX * 0.4}px, calc(${pCurY * 0.4}px + ${heroScrollOffset}px))`;
        }
    }
    requestAnimationFrame(animParallax);
})();

const scrollProg = document.getElementById('scrollProg');

window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    const vh = window.innerHeight;

    if (sy <= vh * 1.2) {
        heroScrollOffset = sy * 0.22;
        if (heroName) heroName.style.opacity = Math.max(0, 1 - (sy / vh) * 1.9).toString();
    }

    nav.classList.toggle('scrolled', sy > 40);

    if (scrollProg) {
        const total = document.body.scrollHeight - vh;
        scrollProg.style.height = Math.min(100, (sy / total) * 100) + '%';
    }
}, { passive: true });


/* ────────────────────────────────────────────
   SCROLL IMAGE SHRINK
   ──────────────────────────────────────────── */
const simgJourney = document.getElementById('simgJourney');
const simgFrame   = document.getElementById('simgFrame');
window.addEventListener('scroll', () => {
    if (!simgJourney || !simgFrame) return;
    const rect = simgJourney.getBoundingClientRect();
    const vh   = window.innerHeight;
    // p: 0 = sectie onderaan viewport, 1 = sectie bovenaan viewport
    const p    = Math.max(0, Math.min(1, -rect.top / rect.height));
    simgFrame.style.transform = `scale(${1 - p * 0.52})`;
}, { passive: true });






/* ────────────────────────────────────────────
   SPLIT TEXT REVEAL
   ──────────────────────────────────────────── */
function splitReveal(el) {
    const parts = el.innerHTML.split(/(<br\s*\/?>)/i);
    el.innerHTML = parts.map(part => {
        if (/^<br/i.test(part)) return part;
        return part.trim().split(/\s+/).filter(Boolean).map(word =>
            `<span class="word-wrap"><span class="word-inner">${word}</span></span>`
        ).join(' ');
    }).join('');
}

const splitObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.word-inner').forEach((inner, i) => {
            setTimeout(() => inner.classList.add('up'), i * 90);
        });
        splitObs.unobserve(entry.target);
    });
}, { threshold: 0.2 });

document.querySelectorAll('.split-reveal').forEach(el => {
    splitReveal(el);
    splitObs.observe(el);
});


/* ────────────────────────────────────────────
   SCROLL REVEAL
   ──────────────────────────────────────────── */
const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.querySelectorAll('.ri')];
        const idx     = siblings.indexOf(entry.target);
        const isPcard = entry.target.classList.contains('pcard');
        setTimeout(() => entry.target.classList.add('in'), idx * (isPcard ? 150 : 85));
        revealObs.unobserve(entry.target);
    });
}, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.ri').forEach(el => revealObs.observe(el));


/* ────────────────────────────────────────────
   PROJECT OVERLAY
   ──────────────────────────────────────────── */
const projectData = [
    {
        num: '01',
        title: 'Aviko',
        meta: 'Webdesign · Figma · 2026',
        tags: ['Webdesign', 'Figma', 'Live op aviko.nl'],
        role: 'Webdesigner · Figma',
        desc: 'Webdesign voor de officiële website van Aviko. In\u00A0Figma ontwierp ik de landingspagina en de promotiepagina voor de Super Crunch kleinverpakkingen. Mijn\u00A0ontwerpen zijn door Aviko gebruikt voor aviko.nl.',
        heroImage: 'projects/aviko-mockup-neonstrip-clean.jpg',
        heroPlain: true,
        liveUrl: 'https://www.aviko.nl',
        workPlain: true,
        workImages: ['projects/1-aviko-producten-strip.jpg', 'projects/2-aviko-recepten-strip.jpg', 'projects/3-aviko-over-aviko-strip.jpg', 'projects/4-aviko-altijd-aviko-zoom.jpg', 'projects/aviko-promo-s1-hero-video.jpg', 'projects/aviko-promo-s2-kleinverpakking.jpg', 'projects/aviko-promo-s3-commercial.jpg', 'projects/aviko-promo-s4-frietlovers.jpg', 'projects/aviko-promo-s5-footer.jpg'],
        workImageLabels: ['Producten', 'Recepten', 'Over Aviko', 'Altijd Aviko & footer', 'Promotiepagina: hero met video', 'Promotiepagina: Super Crunch kleinverpakking', 'Promotiepagina: commercial', 'Promotiepagina: voor grote frietlovers', 'Promotiepagina: footer'],
        workCenterLast: true,
        heroLabel: 'Homepage',
        typography: {
            name: 'Oswald',
            specimen: 'Past altijd',
            fontStack: "'Oswald', 'Arial Narrow', sans-serif",
            weights: [
                { label: 'Bold',    value: 700 },
                { label: 'Medium',  value: 500 },
                { label: 'Regular', value: 400 }
            ],
            body: {
                name: 'Figtree',
                usage: 'Bodytekst & navigatie',
                fontStack: "'Figtree', sans-serif",
                sample: 'Ontdek de kleinverpakking.',
                weights: [
                    { label: 'Regular',  value: 400 },
                    { label: 'Semibold', value: 600 },
                    { label: 'Bold',     value: 700 }
                ]
            }
        },
        colorPalette: [
            { hex: '#271D76', name: 'Aviko Blue' },
            { hex: '#0D002F', name: 'Dark Blue' },
            { hex: '#FFD600', name: 'Aviko Yellow' },
            { hex: '#FFF3C6', name: 'Butter Yellow' },
            { hex: '#CBCBFF', name: 'Lilac' },
            { hex: '#FFFFFF', name: 'White' }
        ],
        quote: 'Een goed ontwerp past altijd, net als Aviko.',
        quoteDesc: 'Ik\u00A0ontwierp binnen de huisstijl van Aviko, met de kleuren, typografie en toon van het merk als basis. Zo voelt elke pagina direct als\u00A0Aviko.',
        tasks: [
            {
                label: 'Landingspagina',
                desc: 'Ontwerp van de landingspagina van aviko.nl in Figma. De\u00A0campagne \'Past altijd\' vormt de opening, gevolgd door de producten, recepten en het verhaal van Aviko. Het\u00A0ontwerp sluit aan op de huisstijl van Aviko: Aviko Blue, Aviko Yellow, Butter Yellow en Lilac.'
            },
            {
                label: 'Promotie kleinverpakkingen',
                desc: 'Ontwerp van de promotiepagina voor de nieuwe Super Crunch kleinverpakkingen voor de airfryer. De\u00A0verpakkingen staan centraal, met een duidelijke call-to-action naar het productaanbod.'
            },
            {
                label: 'Live op aviko.nl',
                desc: 'Mijn\u00A0ontwerpen zijn door Aviko gebruikt voor de officiële website aviko.nl. Ik\u00A0was verantwoordelijk voor het volledige ontwerp, van de eerste opzet tot het uitgewerkte design in Figma.'
            },
            {
                label: 'Samenwerking & feedback',
                desc: 'Gedurende het project stond ik in nauw contact met Aviko. Ik\u00A0leverde meerdere ontwerpen en varianten aan, ontving daarop gerichte feedback en verwerkte die in nieuwe iteraties. Deze\u00A0cyclus van ontwerpen, terugkoppeling en aanscherpen herhaalde zich tot het eindresultaat volledig aansloot op de wensen van Aviko.'
            }
        ],
        en: {
            desc: 'Web design for Aviko\'s official website. In\u00A0Figma, I designed the landing page and the promotion page for the Super Crunch small packs. Aviko used my designs for aviko.nl.',
            quote: 'Good design always fits, just like Aviko.',
            quoteDesc: 'I\u00A0designed within Aviko\'s brand identity, using the brand\'s colours, typography and tone as the foundation, so every page instantly feels like\u00A0Aviko.',
            role: 'Web designer · Figma',
            tasks: [
                { label: 'Landing page', desc: 'Design of the aviko.nl landing page in Figma. The\u00A0\'Past altijd\' campaign opens the page, followed by the products, recipes and the Aviko story. The\u00A0design follows Aviko\'s brand identity: Aviko Blue, Aviko Yellow, Butter Yellow and Lilac.' },
                { label: 'Small pack promotion', desc: 'Design of the promotion page for the new Super Crunch small packs for the air fryer. The\u00A0packs take centre stage, with a clear call to action to the product range.' },
                { label: 'Live on aviko.nl', desc: 'Aviko used my designs for their official website aviko.nl. I\u00A0was responsible for the full design, from the initial layout to the finished design in Figma.' },
                { label: 'Collaboration & feedback', desc: 'Throughout the project I worked in close contact with Aviko. I\u00A0delivered multiple designs and variations, received focused feedback and incorporated it into new iterations. This\u00A0cycle of designing, reviewing and refining repeated until the final result fully matched Aviko\'s requirements.' }
            ]
        }
    },
    {
        num: '02',
        title: 'Borstkankeronderzoek',
        meta: 'Toegankelijk & responsive webdesign · 2026',
        tags: ['Toegankelijkheid', 'Responsive', 'Front-end', 'Rijksoverheid'],
        role: 'Webdesigner & front-end developer · Figma',
        desc: 'Een toegankelijke, digitale keuzewand van de Rijksoverheid over het bevolkingsonderzoek borstkanker. Ik\u00A0heb hem ontworpen in Figma en zelf gebouwd: eerst voor de iPad in de wand, daarna responsive voor alle\u00A0devices.',
        heroImage: 'projects/rivm-g1-start.jpg',
        heroPlain: true,
        heroLabel: 'Startpagina · desktop',
        workPlain: true,
        workImages: ['projects/rivm-h2-geluid.jpg', 'projects/rivm-h3-ene-kant.jpg', 'projects/rivm-h4-andere-kant.jpg', 'projects/rivm-keuzewand-podium.jpg', 'projects/rivm-s5-staand-start.jpg', 'projects/rivm-s6-staand-geluid.jpg', 'projects/rivm-s7-staand-ene-kant.jpg', 'projects/rivm-s8-staand-andere-kant.jpg'],
        workImageLabels: ['Desktop: startpagina met geluid', 'Desktop: de ene kant', 'Desktop: de andere kant', 'De keuzewand met iPad', 'iPad staand: startpagina', 'iPad staand: startpagina met geluid', 'iPad staand: de ene kant', 'iPad staand: de andere kant'],
        typography: {
            name: 'Rijksoverheid Sans Heading',
            specimen: 'Wel of niet?',
            fontStack: "'Rijksoverheid Sans Heading', 'Rijksoverheid Sans', 'Source Sans 3', sans-serif",
            weights: [
                { label: 'Regular', value: 400 },
                { label: 'Italic',  value: 400, style: 'italic' },
                { label: 'Bold',    value: 700 }
            ],
            body: {
                name: 'Rijksoverheid Sans Text',
                usage: 'Bodytekst & uitleg',
                fontStack: "'Rijksoverheid Sans Text', 'Rijksoverheid Sans', 'Source Sans 3', sans-serif",
                sample: 'Jij beslist of je meedoet of niet.',
                weights: [
                    { label: 'Regular', value: 400 },
                    { label: 'Italic',  value: 400, style: 'italic' },
                    { label: 'Bold',    value: 700 }
                ]
            }
        },
        colorPalette: [
            { hex: '#F9DACD', name: 'Porcelain Blush' },
            { hex: '#EAB8AA', name: 'Nude Rosé' },
            { hex: '#D38D82', name: 'Dusty Rose' },
            { hex: '#C65F55', name: 'Terracotta' },
            { hex: '#903F2F', name: 'Cognac' },
            { hex: '#662118', name: 'Espresso' }
        ],
        quote: 'Toegankelijkheid is geen extra, het is de basis.',
        quoteDesc: 'Bij elke keuze vroeg ik me af: kan echt iedereen dit gebruiken? Ook vanuit een rolstoel, en ook als je het scherm niet kunt\u00A0zien.',
        tasks: [
            {
                label: 'De keuzewand',
                desc: 'Met de keuzewand zet de Rijksoverheid de voor- en nadelen van het bevolkingsonderzoek borstkanker naast elkaar. Bezoekers draaien blokken met veelgestelde vragen en zien zo steeds twee kanten van het verhaal. De\u00A0wand is bedoeld om te informeren, niet om over te halen.'
            },
            {
                label: 'Ontwerp in Figma',
                desc: 'Ik\u00A0heb alle schermen ontworpen in Figma: de startpagina met negen vragen en per vraag de ene en de andere kant, net als de draaibare blokken van de fysieke wand. Kleuren, typografie en vormen sluiten aan op de keuzewand zelf.'
            },
            {
                label: 'Volledig zelf gebouwd',
                desc: 'Na\u00A0het ontwerp heb ik de complete website zelf gecodeerd. Bezoekers kiezen een vraag, lezen de ene kant en draaien met \u2018Bekijk de andere kant\u2019 naar de andere kant. Daarnaast heeft de website een taalkeuze en een geluidsoptie die alle teksten voorleest.'
            },
            {
                label: 'Toegankelijk voor iedereen',
                desc: 'Toegankelijkheid stond bij dit project voorop. De\u00A0website draait op een staande iPad die laag in de keuzewand hangt, zodat mensen in een rolstoel er goed bij kunnen. Zij doorlopen op de iPad precies dezelfde vragen en antwoorden als op de wand. Voor mensen die blind of slechtziend zijn is alles voorleesbaar: alle teksten zijn ingesproken en met één tik af te spelen.'
            },
            {
                label: 'Landelijk ingezet',
                desc: 'Ik\u00A0heb de website opgeleverd aan de Rijksoverheid, die de keuzewand met de iPad vervolgens door het hele land heeft ingezet, onder meer in Landgraaf, Enschede en Bergen op Zoom.'
            },
            {
                label: 'Van iPad naar alle devices',
                desc: 'De\u00A0website is eerst ontworpen voor de staande iPad in de keuzewand. Daarna heb ik hem volledig responsive gemaakt voor alle devices, van telefoon en tablet tot desktop, zodat hij ook op de website van de Rijksoverheid kan komen.'
            }
        ],
        en: {
            desc: 'An accessible, digital decision wall for the Dutch government about breast cancer screening. I\u00A0designed it in Figma and built it myself: first for the iPad in the wall, then responsive for all\u00A0devices.',
            quote: 'Accessibility isn\'t an extra, it\'s the foundation.',
            quoteDesc: 'With every choice I asked myself: can truly everyone use this? From a wheelchair too, and even if you can\'t see the\u00A0screen.',
            role: 'Web designer & front-end developer · Figma',
            tasks: [
                { label: 'The decision wall', desc: 'With the decision wall, the Dutch government sets out the pros and cons of breast cancer screening side by side. Visitors turn blocks with frequently asked questions and see two sides of the story each time. The\u00A0wall is meant to inform, not to persuade.' },
                { label: 'Design in Figma', desc: 'I\u00A0designed every screen in Figma: the home page with nine questions and, for each question, one side and the other, just like the rotating blocks of the physical wall. Colours, typography and shapes match the wall itself.' },
                { label: 'Fully built by me', desc: 'After the design, I\u00A0coded the complete website myself. Visitors choose a question, read one side and turn to the other with \u2018See the other side\u2019. The\u00A0website also offers a language choice and a sound option that reads all text aloud.' },
                { label: 'Accessible to everyone', desc: 'Accessibility came first in this project. The\u00A0website runs on a portrait iPad that hangs low in the decision wall, so wheelchair users can easily reach it. They go through exactly the same questions and answers on the iPad as on the wall. For people who are blind or visually impaired, everything can be read aloud: all text has been voiced and plays with a single tap.' },
                { label: 'Used nationwide', desc: 'I\u00A0delivered the website to the Dutch government, which then used the decision wall with the iPad across the country, including in Landgraaf, Enschede and Bergen op Zoom.' },
                { label: 'From iPad to every device', desc: 'The\u00A0website was first designed for the portrait iPad in the decision wall. I\u00A0then made it fully responsive for every device, from phone and tablet to desktop, so it can also be published on the Dutch government\'s website.' }
            ]
        }
    },
    {
        num: '03',
        title: 'Écht Gezellig',
        meta: 'Webdesign · Co-design & feedback · 2026',
        tags: ['Webdesign', 'Co-design', 'Design feedback', 'Horeca'],
        role: 'Webdesigner · co-design & feedback',
        desc: 'Website voor Écht Gezellig, de campagne van KHN, CNV en De\u00A0Horecabond voor een veilige horeca. Mijn\u00A0ontwerpen zijn deels overgenomen en ik\u00A0gaf feedback vóór de\u00A0livegang.',
        heroImage: 'projects/echt-gezellig-hero3.jpg',
        heroPlain: true,
        heroLabel: 'Homepage',
        liveUrl: 'https://www.echt-gezellig.nl/nl',
        workPlain: true,
        workImages: ['projects/eg-d1-campagne.jpg', 'projects/eg-a4-gedragscode.jpg', 'projects/eg-b3-regels.jpg', 'projects/eg-b4-einde.jpg', 'projects/eg-b5-kaart.jpg', 'projects/eg-a3-provincie.jpg', 'projects/eg-a6-meedoen.jpg'],
        workImageLabels: ['Campagnebeeld', 'Gedragscode', 'Gedragscode: de afspraken', 'Gedragscode: de laatste afspraken', 'Écht Gezellig in kaart', 'Horecazaken per provincie', 'Ook meedoen? & footer'],
        workCenterLast: true,
        typography: {
            name: 'Open Sans',
            specimen: 'Écht gezellig',
            fontStack: "'Open Sans', sans-serif",
            weights: [
                { label: 'Bold',     value: 700 },
                { label: 'Semibold', value: 600 },
                { label: 'Regular',  value: 400 }
            ],
            body: {
                name: 'Open Sans',
                usage: 'Bodytekst & gedragscode',
                fontStack: "'Open Sans', sans-serif",
                sample: 'We laten elkaar uitpraten.',
                weights: [
                    { label: 'Regular',  value: 400 },
                    { label: 'Italic',   value: 400, style: 'italic' },
                    { label: 'Semibold', value: 600 }
                ]
            }
        },
        colorPalette: [
            { hex: '#5C1015', name: 'Bordeaux' },
            { hex: '#870612', name: 'Cherry Wine' },
            { hex: '#FF4938', name: 'Coral Spark' },
            { hex: '#F0E6CB', name: 'Warm Linen' },
            { hex: '#FFFFD6', name: 'Vanilla Cream' },
            { hex: '#ECECEC', name: 'Tile Grey' }
        ],
        quote: 'Gezelligheid begint bij je veilig voelen.',
        quoteDesc: 'Een\u00A0serieus onderwerp, verteld in een warme en herkenbare stijl. Bij elk element vroeg ik me af: voelt iedereen zich hier welkom, gasten én\u00A0personeel?',
        tasks: [
            {
                label: 'De campagne',
                desc: 'Écht Gezellig is een initiatief van KHN, CNV en De\u00A0Horecabond, onderdeel van de landelijke aanpak van grensoverschrijdend gedrag in de horeca. Bijna één op de vijf horecamedewerkers krijgt te maken met ongewenst gedrag. Zaken die meedoen, onderschrijven een gedragscode en zijn te herkennen aan de sticker op de\u00A0deur.'
            },
            {
                label: 'Meeontwerpen',
                desc: 'Ik\u00A0mocht meehelpen met het ontwerpen van de website. Binnen de campagnestijl van bordeauxrood, crème en koraal met handgeschreven accenten werkte ik schermen uit, zoals een kaart met deelnemende horecazaken en de gedragscode als bonnetjes op een\u00A0tegelwand.'
            },
            {
                label: 'Elementen overgenomen',
                desc: 'Ik\u00A0heb niet de officiële ontwerpen gemaakt, maar een deel van mijn ontwerpelementen is wel overgenomen in de website die nu live\u00A0staat.'
            },
            {
                label: 'Feedback vóór livegang',
                desc: 'Voordat de officiële website live ging, heb ik feedback gegeven op de definitieve ontwerpen. Zo\u00A0droeg ik ook in de laatste fase bij aan het\u00A0eindresultaat.'
            }
        ],
        en: {
            desc: 'Website for Écht Gezellig, the campaign by KHN, CNV and De\u00A0Horecabond for a safe hospitality industry. Parts of my designs were adopted and I\u00A0gave feedback before\u00A0launch.',
            quote: 'Good times start with feeling safe.',
            quoteDesc: 'A\u00A0serious subject, told in a warm and familiar style. With every element I asked myself: does everyone feel welcome here, guests and\u00A0staff\u00A0alike?',
            role: 'Web designer · co-design & feedback',
            tasks: [
                { label: 'The campaign', desc: 'Écht Gezellig is an initiative by KHN, CNV and De\u00A0Horecabond, part of the national approach to transgressive behaviour in the Dutch hospitality industry. Nearly one in five hospitality workers experiences unwanted behaviour. Venues that take part sign a code of conduct and can be recognised by the sticker on the\u00A0door.' },
                { label: 'Co-designing', desc: 'I\u00A0was given the chance to help design the website. Within the campaign style of burgundy, cream and coral with hand-lettered accents, I\u00A0worked out screens such as a map of participating venues and the code of conduct as receipts on a tiled\u00A0wall.' },
                { label: 'Elements adopted', desc: 'I\u00A0did not create the official designs, but some of my design elements were adopted in the website that is now\u00A0live.' },
                { label: 'Feedback before launch', desc: 'Before the official website went live, I\u00A0gave feedback on the final designs, contributing to the end result in the final phase as\u00A0well.' }
            ]
        }
    },
    {
        num: '04',
        title: 'Morning Brew',
        meta: 'UI Design · Figma · 2026',
        tags: ['UI Design', 'Figma', '2026'],
        role: 'UI Designer · Figma',
        desc: 'Een conceptuele website voor koffieshop The Morning Brew, ontworpen voor persona Mark. In\u00A0Figma ontwierp ik de volledige UI, van visuele identiteit tot klikbaar\u00A0prototype.',
        titleFit: true,
        heroImage: 'projects/brew-hero.jpg',
        heroPlain: true,
        heroLabel: 'Landingspagina',
        workPlain: true,
        workImages: ['projects/brew-a1-favorieten.jpg', 'projects/brew-a2-verhaal.jpg', 'projects/brew-a3-footer.jpg', 'projects/brew-a4-dashboard.jpg'],
        workImageLabels: ['Jouw favorieten', 'Productdetail & ons verhaal', 'Ons verhaal & footer', 'Dashboard in nachtmodus'],
        typography: {
            name: 'Unigeo64',
            specimen: 'Golden Roast',
            weights: [
                { label: 'Regular',  value: 400 },
                { label: 'Semibold', value: 600 },
                { label: 'Bold',     value: 700 }
            ],
            body: {
                name: 'Inter',
                usage: 'Subteksten & bodytekst',
                fontStack: 'Inter, sans-serif',
                weights: [
                    { label: 'Light',   value: 300 },
                    { label: 'Regular', value: 400 },
                    { label: 'Medium',  value: 500 }
                ]
            }
        },
        colorPalette: [
            { hex: '#FCEED4', name: 'Morning Cream', pct: '30%' },
            { hex: '#2A4636', name: 'Forest Green',  pct: '60%' },
            { hex: '#C9978E', name: 'Rosé Blush',    pct: '10%' }
        ],
        figmaUrl: 'https://www.figma.com/proto/56PuBSNeadvWzfTWBmmXkg/The-Morning-Brew?node-id=340-2&viewport=3699%2C-1500%2C0.09&t=w3V0kCYAK7mDqrBn-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1',
        tasks: [
            {
                label: 'Persona & visuele identiteit',
                desc: 'Mark is 34, houdt van kwaliteit en gaat niet voor de goedkoopste koffie. Ik maakte een visuele identiteit die daarbij past: crème, donkergroen en een vleugje mauve roze. De interface voelt premium maar niet overdreven. Glassmorphism-kaarten over sfeervolle productfoto\'s versterken dat gevoel van kwaliteit.'
            },
            {
                label: 'Kleurpsychologie & layout',
                desc: 'Alle kleur- en layoutkeuzes zijn bewust gemaakt. Ik paste de 60-30-10 regel toe: 60% Forest Green als dominante kleur, 30% Morning Cream voor rust en lucht, en 10% Rosé Blush als accent op knoppen en sleutelmomenten. Voor de layout werkte ik met een 12-kolommengrid met vaste marges, zodat alle elementen strak uitgelijnd zijn en de pagina een professionele, geordende uitstraling krijgt. Gestalt-principes zoals nabijheid en groepering zorgen dat producten als set worden gelezen, niet als losse items.'
            },
            {
                label: 'Nachtmodus & dashboard',
                desc: 'Eén toggle, maar de hele sfeer verandert. De nachtmodus is functioneel en donker: overzicht staat centraal. Het dashboard laat het smaakprofiel van Mark zien in een radar-grafiek, met zijn laatste bestelling en een aanbeveling op basis van zijn voorkeuren. Het voelt als een eigen pagina, niet als een donkere versie van hetzelfde scherm.'
            },
            {
                label: 'Prototype & reflectie',
                desc: 'Het eindresultaat is een volledig klikbaar Figma-prototype met twee complete gebruikersflows. Dit project heb ik van concept tot prototype volledig zelfstandig opgezet en uitgewerkt. Wat ik leerde: kleur stuurt gedrag meer dan je denkt. Een gebruiker voelt de sfeer van een website voordat hij ook maar iets aanklikt.'
            }
        ],
        quote: 'Kleur is geen decoratie, het is communicatie.',
        quoteDesc: 'Bij elke keuze vroeg ik me af: wat voelt de gebruiker bij deze kleur? Niet wat ziet hij, maar wat voelt hij.',
        en: {
            desc: 'A conceptual website for coffee shop The Morning Brew, designed for persona Mark. In\u00A0Figma, I designed the full UI, from visual identity to clickable\u00A0prototype.',
            role: 'UI Designer · Figma',
            tasks: [
                { label: 'Persona & visual identity', desc: 'Mark is 34, values quality and doesn\'t go for the cheapest coffee. I created a visual identity to match: cream, dark green and a touch of mauve pink. The interface feels premium but not overdone. Glassmorphism cards over atmospheric product photos reinforce that sense of quality.' },
                { label: 'Color psychology & layout', desc: 'Every color and layout choice was deliberate. I applied the 60-30-10 rule: 60% Forest Green as the dominant color, 30% Morning Cream for breathing room, and 10% Rosé Blush as an accent on buttons and key interactions. For the layout I used a 12-column grid with fixed margins, keeping all elements tightly aligned and giving the page a professional, structured feel. Gestalt principles like proximity and grouping ensure products are read as a set, not individual items.' },
                { label: 'Night mode & dashboard', desc: 'One toggle, but the whole atmosphere changes. Night mode is functional and dark: overview takes center stage. The dashboard shows Mark\'s taste profile in a radar chart, with his last order and a recommendation based on his preferences. It feels like its own page, not a dark version of the same screen.' },
                { label: 'Prototype & reflection', desc: 'The end result is a fully clickable Figma prototype with two complete user flows. I set up and executed this project entirely independently from concept to prototype. What I learned: color drives behavior more than you think. A user feels the mood of a website before they click anything.' }
            ],
            quote: 'Color is not decoration, it\'s communication.',
            quoteDesc: 'With every choice I asked myself: what does the user feel with this color? Not what does he see, but what does he feel.'
        }
    },
    {
        num: '05',
        title: 'Infinite Scroll',
        meta: 'Webdesign · 2026',
        tags: [],
        role: 'Designer & Developer · Figma, HTML / CSS / JS',
        desc: 'Je weet dat je moet stoppen, toch scroll je door. Die greep van social media maakte ik voelbaar in een website die ik in Figma ontwierp en zelf bouwde, op basis van onderzoek, nieuwsartikelen en eigen\u00A0ervaring.',
        titleFit: true,
        heroImage: 'projects/greep-hero2.jpg',
        heroPlain: true,
        heroLabel: 'De overload, de startpagina en het eindscherm',
        liveUrl: 'https://bashva.github.io/socialmediaverslaving/',
        workPlain: true,
        workImages: ['projects/greep-d01-start.jpg', 'projects/greep-a01-intro.jpg', 'projects/greep-d03-feed.jpg', 'projects/greep-b03-gokautomaat.jpg', 'projects/greep-d05-waarschuwing.jpg', 'projects/greep-c05-overload.jpg', 'projects/greep-d07-niet-alleen.jpg', 'projects/greep-d08-einde.jpg'],
        workImageLabels: ['Startpagina', 'Het persoonlijke verhaal', 'Start van de feed', 'Waarom je niet kunt stoppen', 'Laatste waarschuwing', 'Overload', 'Je bent niet alleen', 'Verbinding verbroken'],
        workCenterLast: true,
        tasks: [
            {
                label: 'Concept & onderzoek',
                desc: 'Ik koos dit onderwerp omdat ik het zelf herken: \'s avonds scrollen en opeens is er een uur voorbij. Als basis gebruikte ik onderzoek over smartphoneverslaving, nieuwsartikelen over de technieken die sociale media platforms bewust inzetten en mijn eigen ervaringen. Ik werkte drie kleurpaletten uit en koos voor een donkere digitale sfeer die past bij dat gevoel van \'s nachts eindeloos door een feed gaan.'
            },
            {
                label: 'Visueel ontwerp in Figma',
                desc: 'In Figma ontwierp ik vijf visuele fases die de escalatie van scrollen laten voelen: rust, scrollen, verslaving, chaos en overload. Elke fase heeft een eigen kleurpalet en sfeer die steeds drukker en onrustiger wordt. Donkere achtergronden met paarse en roze accenten refereren aan schermlicht en notificaties in het donker. Ik was hier zowel conceptontwikkelaar als visueel ontwerper.'
            },
            {
                label: 'Ontwikkeling',
                desc: 'Ik bouwde de volledige website zelf in HTML, CSS en JavaScript. De feed begint rustig: gewone posts, normale snelheid. Hoe langer je scrollt, hoe meer likes, notificaties en content er verschijnen zonder dat je erom vraagt. Timing-functies in JavaScript laten de animaties geleidelijk sneller en drukker worden. De overgang is subtiel genoeg dat je hem niet ziet aankomen.'
            },
            {
                label: 'Publicatie & reflectie',
                desc: 'De website staat live op GitHub Pages. Bij test-sessies bleek dat gebruikers de overgang naar chaos eerder ervoeren dan ik had verwacht. Dat was precies het doel. Dit project liet me zien hoe bewust en hoe gevaarlijk design ingezet kan worden. De technieken die grote apps verslavend maken zijn niet geheim. Ik kon ze zelf inbouwen.'
            }
        ],
        quote: 'Jij denkt dat je scrollt, maar de interface stuurt jou.',
        quoteDesc: 'Dit project liet me zien hoe krachtig en gevaarlijk design kan zijn. De technieken die apps verslavend maken, kon ik zelf inbouwen.',
        en: {
            desc: 'You know you should stop, yet you keep scrolling. I made that grip of social media tangible in a website I designed in Figma and built myself, based on research, news articles and my own\u00A0experience.',
            role: 'Designer & Developer · Figma, HTML / CSS / JS',
            tasks: [
                { label: 'Concept & research', desc: 'I chose this topic because I recognize it myself: scrolling in the evening and suddenly an hour has passed. As a foundation I used research on smartphone addiction, news articles on the techniques social media platforms deliberately deploy, and my own experiences. I worked out three color palettes and chose a dark digital atmosphere that fits that feeling of endlessly scrolling through a feed at night.' },
                { label: 'Visual design in Figma', desc: 'In Figma I designed five visual phases that make the escalation of scrolling felt: rest, scrolling, addiction, chaos and overload. Each phase has its own color palette and atmosphere that grows increasingly busy and restless. Dark backgrounds with purple and pink accents reference screen light and notifications in the dark.' },
                { label: 'Development', desc: 'I built the entire website in HTML, CSS and JavaScript. The feed starts calm: regular posts, normal speed. The longer you scroll, the more likes, notifications and content appear without you asking for it. Timing functions in JavaScript let animations gradually become faster and more intense. The transition is subtle enough that you don\'t see it coming.' },
                { label: 'Publication & reflection', desc: 'The website is live on GitHub Pages. During test sessions, users experienced the transition to chaos earlier than I expected. That was exactly the goal. This project showed me how deliberately and dangerously design can be used. The techniques that make large apps addictive are no secret. I could build them myself.' }
            ],
            quote: 'You think you\'re scrolling, but the interface is directing you.',
            quoteDesc: 'This project showed me how powerful and dangerous design can be. The techniques that make apps addictive. I could build them myself.'
        },
        colorPalette: [
            { hex: '#0F0B1A', name: 'Diepte'            },
            { hex: '#7B3FA8', name: 'Dopamine Paars'    },
            { hex: '#E03B8A', name: 'Notificatie Roze'  },
            { hex: '#00CFCF', name: 'Scherm Cyaan'      }
        ],
        typography: {
            name: 'SF Pro Display',
            specimen: 'De Greep',
            weights: [
                { label: 'Bold',    value: 700 },
                { label: 'Regular', value: 400 },
                { label: 'Light',   value: 300 }
            ]
        },
    },
    {
        num: '06',
        title: 'Boekenzoeker',
        meta: 'UI Design · Adobe XD · 2024',
        tags: ['UI Design', 'Adobe XD', '2024'],
        role: 'Visual Interface Design · Adobe XD',
        desc: 'In opdracht van de Gemeente Amsterdam ontwierpen we vanuit school een iPad-kiosk voor de schoolbieb. Leerlingen van 12 tot 15 jaar vinden snel een passend boek en mailen hun\u00A0verlanglijst.',
        heroImage: 'projects/boek-mock-start.jpg',
        heroPlain: true,
        heroLabel: 'Startscherm',
        workPlain: true,
        workImages: ['projects/boek-a1-start.jpg', 'projects/boek-a2-boekenlijst.jpg', 'projects/boek-a3-boekinfo.jpg', 'projects/boek-a4-verlanglijst.jpg'],
        workImageLabels: ['Startscherm', 'Boekenlijst', 'Boekinfo', 'Verlanglijstje'],
        workVideoMock: { frame: 'projects/boek-mock-start.jpg', src: 'projects/boekenzoeker-web.mp4', label: 'Het prototype in actie' },
        workCenterLast: true,
        tasks: [
            {
                label: 'Opdracht & doelgroep',
                desc: 'Vanuit school kregen we van de Gemeente Amsterdam de opdracht om een zoekinterface te ontwerpen voor de schoolbieb, bedoeld voor leerlingen van klas 1 tot 3. De app draait op een vaste iPad bij de ingang. Mijn vertrekpunt was: hoe maak je zoeken naar een boek zo laagdrempelig dat je er nauwelijks over hoeft na te denken? Geen zoekbalk vol typen, maar gewoon een paar keuzes tikken en een persoonlijk lijstje krijgen.'
            },
            {
                label: 'Visuele stijl & substijl',
                desc: 'Ik werkte binnen de huisstijl van de Gemeente Amsterdam maar ontwikkelde daar een eigen substijl in die de doelgroep aanspreekt. Speelse illustraties, heldere kleuren en een apegidsfiguur geven de app een vriendelijk en uitnodigend karakter. Elke kleur- en lettertypekeuze is bewust gemaakt: herkenbaar genoeg voor de gemeente, aantrekkelijk genoeg voor een 13-jarige.'
            },
            {
                label: 'Schermontwerpen',
                desc: 'Ik ontwierp de volledige flow in Adobe XD: van boektype kiezen (e-book, normaal boek, luisterboek) en voorkeuren instellen, tot een gesorteerde resultatenlijst met boekcovers, een detailpagina per boek en een verlanglijst die je kunt mailen. Elk scherm moest zelfstandig begrijpelijk zijn omdat er geen instructie is bij het kiosk.'
            },
            {
                label: 'Prototype & presentatie',
                desc: 'Het eindresultaat is een volledig klikbaar prototype in Adobe XD dat de gehele gebruikersstroom doorloopt. Bij de beoordeling presenteerde ik mijn schermontwerpen en stilistische keuzes aan de hand van een stijlblad en een demonstratie van de interactie. Dit project leerde me hoe je een functioneel en een visueel ontwerp tegelijkertijd kunt opbouwen zonder dat een van de twee achterloopt.'
            }
        ],
        quote: 'Goed design vraagt geen uitleg.',
        quoteDesc: 'Een kiosk heeft geen handleiding. Als een leerling bij de ingang van de bieb staat en het niet meteen snapt, haakt hij af. Dat dwong me om elk scherm zo helder mogelijk te maken.',
        en: {
            desc: 'Commissioned by the Municipality of Amsterdam, we designed an iPad kiosk for the school library as a school project. Students aged 12 to 15 pick a few preferences, find a fitting book and email their wish\u00A0list.',
            role: 'Visual Interface Design · Adobe XD',
            tasks: [
                { label: 'Assignment & target group', desc: 'Through our school, the Municipality of Amsterdam asked us to design a search interface for the school library, aimed at students in years 1 to 3. The app runs on a fixed iPad at the entrance. My starting point: how do you make finding a book so accessible that you barely have to think about it? No typing in a search bar, just tap a few choices and get a personal list.' },
                { label: 'Visual style & sub-style', desc: 'I worked within the Municipality of Amsterdam\'s brand identity but developed my own sub-style that appeals to the target group. Playful illustrations, bright colors and a guide character give the app a friendly and inviting character. Every color and typeface choice was deliberate: recognizable enough for the municipality, attractive enough for a 13-year-old.' },
                { label: 'Screen designs', desc: 'I designed the full flow in Adobe XD: from choosing book type (e-book, physical book, audiobook) and setting preferences, to a sorted results list with book covers, a detail page per book and a wish list you can email. Every screen had to be independently understandable since there\'s no instruction at the kiosk.' },
                { label: 'Prototype & presentation', desc: 'The end result is a fully clickable prototype in Adobe XD covering the entire user flow. During the assessment I presented my screen designs and stylistic choices via a style sheet and an interaction demo. This project taught me how to build a functional and visual design simultaneously without either falling behind.' }
            ],
            quote: 'Good design needs no explanation.',
            quoteDesc: 'A kiosk has no manual. If a student at the library entrance doesn\'t immediately get it, they walk away. That forced me to make every screen as clear as possible.'
        },
        colorPalette: [
            { hex: '#EC0000', name: 'Amsterdam Rood' },
            { hex: '#7B9C67', name: 'Bibliotheek Groen' },
            { hex: '#FFFFFF', name: 'Wit' }
        ],
        typography: {
            name: 'Amsterdam Sans',
            specimen: 'Zoek een boek',
            weights: [
                { label: 'Bold',    value: 700 },
                { label: 'Regular', value: 400 }
            ]
        }
    }
];

const projOverlay  = document.getElementById('projOverlay');
const poClose      = document.getElementById('poClose');
const poNum        = document.getElementById('poNum');
const poHeroR      = document.getElementById('poHeroR');
const poMeta       = document.getElementById('poMeta');
const poTitle      = document.getElementById('poTitle');
const poTags       = document.getElementById('poTags');
const poRole       = document.getElementById('poRole');
const poLiveBtn    = document.getElementById('poLiveBtn');
const poDesc       = document.getElementById('poDesc');
const poTasks      = document.getElementById('poTasks');
const poWork       = document.getElementById('poWork');
const poWorkImgs   = document.getElementById('poWorkImgs');
const poQuoteBlock = document.getElementById('poQuoteBlock');
const poQuoteText  = document.getElementById('poQuoteText');
const poQuoteSub   = document.getElementById('poQuoteSub');
const poProtoWrap  = document.getElementById('poProtoWrap');
const poProtoBtn   = document.getElementById('poProtoBtn');
const poProtoLabel = document.getElementById('poProtoLabel');
const poNext       = document.getElementById('poNext');
const poNextTitle  = document.getElementById('poNextTitle');

function makeBrowserFrame(imgSrc, cssClass, aspect, cover, fit, position) {
    const bodyClass = (aspect && cover) ? 'po-bc-body po-bc-body--fixed' : 'po-bc-body';
    const bodyStyle = aspect ? ` style="aspect-ratio:${aspect}"` : '';
    const imgStyles = [fit ? `object-fit:${fit}` : '', position ? `object-position:${position}` : ''].filter(Boolean).join(';');
    const imgStyle  = imgStyles ? ` style="${imgStyles}"` : '';
    return `<div class="po-browser">
        <div class="po-bc">
            <span class="po-bc-dot"></span>
            <span class="po-bc-dot"></span>
            <span class="po-bc-dot"></span>
            <div class="po-bc-url"></div>
        </div>
        <div class="${bodyClass}"${bodyStyle}>
            <img src="${imgSrc}" class="${cssClass}" alt=""${imgStyle}>
        </div>
    </div>`;
}

function makeLaptopVideoTile(vm) {
    return `<div class="po-work-tile po-vmock-tile">
        <div class="po-vmock">
            <img class="po-work-plain" src="${vm.frame}" alt="Laptop-mockup" loading="lazy">
            <div class="po-vmock-screen">
                <video class="po-vmock-video" src="${vm.src}" muted loop playsinline preload="metadata" aria-label="${vm.label || 'Video van het prototype'}"></video>
                <span class="po-vmock-notch"></span>
                <span class="po-vmock-play" aria-hidden="true"></span>
                <div class="po-vmock-bar">
                    <button class="po-vmock-btn" type="button" aria-label="Afspelen of pauzeren"></button>
                    <input class="po-vmock-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Tijdlijn van de video">
                    <span class="po-vmock-time">0:00 / 0:00</span>
                </div>
            </div>
        </div>
        ${vm.label ? `<p class="po-work-label">${vm.label}</p>` : ''}
    </div>`;
}

function initLaptopVideos(root) {
    const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    root.querySelectorAll('.po-vmock-screen').forEach(scr => {
        const v = scr.querySelector('video');
        const bar = scr.querySelector('.po-vmock-bar');
        const btn = scr.querySelector('.po-vmock-btn');
        const seek = scr.querySelector('.po-vmock-seek');
        const time = scr.querySelector('.po-vmock-time');
        let userPaused = false, dragging = false, hideT;
        const sync = () => scr.classList.toggle('is-paused', v.paused);
        const paint = () => {
            const d = v.duration || 0, c = v.currentTime || 0;
            if (!dragging) seek.value = d ? Math.round(c / d * 1000) : 0;
            seek.style.setProperty('--p', (seek.value / 10) + '%');
            time.textContent = fmt(dragging && d ? seek.value / 1000 * d : c) + ' / ' + fmt(d);
        };
        const toggle = () => {
            if (v.paused) { userPaused = false; v.play().catch(() => {}); }
            else { userPaused = true; v.pause(); }
        };
        const wake = () => {
            scr.classList.add('show-bar'); clearTimeout(hideT);
            hideT = setTimeout(() => scr.classList.remove('show-bar'), 2500);
        };
        v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
        ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(ev => v.addEventListener(ev, paint));
        scr.addEventListener('click', e => { if (!bar.contains(e.target)) toggle(); wake(); });
        scr.addEventListener('mousemove', wake);
        scr.addEventListener('touchstart', wake, { passive: true });
        btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
        const seekTo = () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; };
        seek.addEventListener('input', () => { dragging = true; seekTo(); paint(); wake(); });
        seek.addEventListener('change', () => { dragging = false; seekTo(); paint(); });
        seek.addEventListener('click', e => e.stopPropagation());
        bar.addEventListener('click', e => e.stopPropagation());
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(es => es.forEach(e => {
                if (e.isIntersecting && !userPaused) v.play().catch(() => {});
                else if (!e.isIntersecting) v.pause();
            }), { threshold: 0.4 }).observe(scr);
        }
        paint();
    });
}

function makeBrowserVideoFrame(videoSrc) {
    return `<div class="po-browser po-browser-video">
        <div class="po-bc">
            <span class="po-bc-dot"></span>
            <span class="po-bc-dot"></span>
            <span class="po-bc-dot"></span>
            <div class="po-bc-url"></div>
        </div>
        <div class="po-bc-body">
            <video class="po-work-video" src="${videoSrc}" controls preload="metadata"></video>
        </div>
    </div>`;
}

function makePhoneFrame(imgSrc) {
    return `<div class="po-phone-mock">
        <div class="po-phone-top"><div class="po-phone-island"></div></div>
        <div class="po-phone-screen"><img src="${imgSrc}" alt=""></div>
        <div class="po-phone-bottom"><div class="po-phone-home"></div></div>
    </div>`;
}

function makeWorkPhoneFrame(imgSrc) {
    return `<div class="po-work-phone">
        <div class="po-wp-top"><div class="po-wp-island"></div></div>
        <div class="po-wp-screen"><img src="${imgSrc}" alt=""></div>
        <div class="po-wp-bottom"><div class="po-wp-home"></div></div>
    </div>`;
}

let _openProjectIdx = null;

function openProject(idx) {
    const p = projectData[idx];
    if (!p || !projOverlay) return;
    _openProjectIdx = idx;

    const en = (_lang === 'en' && p.en) ? p.en : null;
    const pt = (nl, key) => (en && en[key] != null) ? en[key] : nl;
    const ptasks = (en && en.tasks) ? en.tasks : (p.tasks || []);

    poNum.textContent   = p.num;
    const ghost = document.getElementById('poNumGhost');
    if (ghost) ghost.textContent = p.num;
    poTitle.textContent = p.title;
    poTitle.classList.toggle('po-title--long', p.title.length > 16 && !p.title.includes(' '));
    poTitle.classList.toggle('po-title--fit', !!p.titleFit);
    poRole.textContent  = pt(p.role, 'role');
    poDesc.textContent  = pt(p.desc, 'desc');
    if (poMeta) poMeta.textContent = p.meta || '';

    if (poHeroR) {
        if (p.heroImage) {
            poHeroR.innerHTML = p.heroPlain
                ? `<figure class="po-hero-fig"><img class="po-hero-plain" src="${p.heroImage}" alt="${p.title}">${p.heroLabel ? `<figcaption class="po-work-label">${p.heroLabel}</figcaption>` : ''}</figure>`
                : p.mockupType === 'phone'
                    ? makePhoneFrame(p.heroImage)
                    : makeBrowserFrame(p.heroImage, '');
        } else {
            poHeroR.innerHTML = '';
        }
    }

    if (poTags) {
        poTags.innerHTML = (p.tags || []).map(t => `<span class="po-tag">${t}</span>`).join('');
    }

    if (poLiveBtn) {
        poLiveBtn.style.display = p.liveUrl ? 'inline-flex' : 'none';
        if (p.liveUrl) poLiveBtn.href = p.liveUrl;
    }

    if (poTasks) {
        const procSec = poTasks.closest('.po-process');
        if (procSec) procSec.style.display = ptasks.length ? '' : 'none';
        poTasks.innerHTML = ptasks.map((t, i) => `
            <div class="po-proc-item">
                <span class="po-proc-num">0${i + 1}</span>
                <h3 class="po-proc-heading">${t.label}</h3>
                <p class="po-proc-body">${t.desc}</p>
            </div>`).join('');
    }

    if (poWork && poWorkImgs) {
        const imgs = p.workImages || [];
        if (imgs.length || p.workVideo || p.workVideoMock || p.boothImage) {
            poWork.style.display = '';
            if (p.mockupType === 'phone') {
                poWorkImgs.className = 'po-work-grid phone-grid';
                poWorkImgs.innerHTML = imgs.map(src => makeWorkPhoneFrame(src)).join('');
            } else {
                poWorkImgs.className = (p.constrainGrid ? 'po-work-grid constrained' : 'po-work-grid') + (p.workCenterLast ? ' po-work-grid--center-last' : '');
                if (p.gridAspect) poWorkImgs.style.setProperty('--grid-aspect', p.gridAspect);
                else poWorkImgs.style.removeProperty('--grid-aspect');
                const videoHtml = p.workVideo ? makeBrowserVideoFrame(p.workVideo) : '';
                const imgsHtml = imgs.map((src, i) => {
                    const label  = (p.workImageLabels  || [])[i];
                    const aspect = (p.workImageAspects || [])[i];
                    const cover  = (p.workImageCovers  || [])[i];
                    const fit      = (p.workImageFits      || [])[i];
                    const position = (p.workImagePositions || [])[i];
                    const frame    = p.workPlain
                        ? `<img class="po-work-plain" src="${src}" alt="${p.title} ${label || ''}" loading="lazy">`
                        : makeBrowserFrame(src, 'po-work-img', aspect, cover, fit, position);
                    const wide = (p.workImageWide || [])[i] ? ' po-work-tile--wide' : '';
                    return label
                        ? `<div class="po-work-tile${wide}">${frame}<p class="po-work-label">${label}</p></div>`
                        : frame;
                }).join('');
                const expoHtml = p.boothImage
                    ? `<div class="po-work-expo">${makeBrowserFrame(p.boothImage, 'po-work-img')}<p class="po-work-caption">${pt(p.boothCaption || '', 'boothCaption')}</p></div>`
                    : '';
                const vmockHtml = p.workVideoMock ? makeLaptopVideoTile(p.workVideoMock) : '';
                poWorkImgs.innerHTML = videoHtml + imgsHtml + vmockHtml + expoHtml;
                if (p.workVideoMock) initLaptopVideos(poWorkImgs);
            }
        } else {
            poWork.style.display = 'none';
        }
    }

    const poDesignEl = document.getElementById('poDesignEl');
    const poTypoGrid = document.getElementById('poTypoGrid');
    if (poDesignEl && poTypoGrid) {
        if (p.typography) {
            poDesignEl.style.display = '';
            const t = p.typography;
            poTypoGrid.innerHTML = `
                <div class="po-type-card">
                    <div class="po-type-left">
                        <span class="po-type-name">${t.name}</span>
                        <div class="po-type-big"${t.fontStack ? ` style="font-family:${t.fontStack}"` : ''}>${t.specimen}</div>
                    </div>
                    <div class="po-type-right">
                        <div class="po-type-scale">
                            ${t.weights.map(w => `
                                <div class="po-type-scale-row">
                                    <span class="po-type-wlabel">${w.label}</span>
                                    <span class="po-type-wsample" style="font-weight:${w.value}${w.style ? `;font-style:${w.style}` : ''}${t.fontStack ? `;font-family:${t.fontStack}` : ''}">${t.specimen}</span>
                                </div>`).join('')}
                        </div>
                        ${t.tagline ? `<div class="po-type-rule"></div><p class="po-type-tagline">${t.tagline}</p><p class="po-type-desc">${t.desc || ''}</p>` : ''}
                    </div>
                </div>
                ${t.body ? `
                <div class="po-type-body-row">
                    <div class="po-type-body-meta">
                        <span class="po-type-name">${t.body.name}</span>
                        <span class="po-type-usage">${t.body.usage}</span>
                    </div>
                    ${t.body.weights.map(w => `
                        <div class="po-type-body-col">
                            <span class="po-type-wlabel">${w.label}</span>
                            <span class="po-type-wsample" style="font-weight:${w.value}${w.style ? `;font-style:${w.style}` : ''};font-family:${t.body.fontStack}">${t.body.sample || 'Premium single origin coffee.'}</span>
                        </div>`).join('')}
                </div>` : ''}`;
        } else {
            poDesignEl.style.display = 'none';
            if (poTypoGrid) poTypoGrid.innerHTML = '';
        }
    }

    const poPaletteGrid = document.getElementById('poPaletteGrid');
    if (poPaletteGrid) {
        if (p.colorPalette && p.colorPalette.length) {
            if (poDesignEl) poDesignEl.style.display = '';
            poPaletteGrid.innerHTML = p.colorPalette.map(c => `
                <div class="po-swatch">
                    <div class="po-swatch-color" style="background:${c.hex}">
                        ${c.pct ? `<span class="po-swatch-pct">${c.pct}</span>` : ''}
                    </div>
                    <span class="po-swatch-hex">${c.hex}</span>
                    <span class="po-swatch-name">${c.name}</span>
                </div>`).join('');
        } else {
            if (poPaletteGrid) poPaletteGrid.innerHTML = '';
        }
    }

    if (poQuoteBlock) {
        if (p.quote) {
            poQuoteBlock.style.display = '';
            poQuoteText.textContent = pt(p.quote, 'quote');
            poQuoteSub.textContent  = pt(p.quoteDesc || '', 'quoteDesc');
        } else {
            poQuoteBlock.style.display = 'none';
        }
    }

    if (poProtoWrap && poProtoBtn) {
        if (p.figmaUrl) {
            poProtoWrap.style.display = '';
            poProtoBtn.href = p.figmaUrl;
            if (poProtoLabel) poProtoLabel.textContent = p.protoLabel || 'Bekijk prototype';
        } else {
            poProtoWrap.style.display = 'none';
        }
    }

    if (poNext && poNextTitle) {
        const nextIdx = (idx + 1) % projectData.length;
        poNextTitle.textContent = projectData[nextIdx].title.toUpperCase();
        poNext.onclick = () => {
            const poContent = projOverlay.querySelector('.po-content');
            const poScroll  = projOverlay.querySelector('.po-scroll');
            poContent.classList.add('po-exit');

            setTimeout(() => {
                if (poScroll) poScroll.scrollTop = 0;
                poContent.classList.remove('po-exit');
                poContent.classList.add('po-enter');
                openProject(nextIdx);
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    poContent.classList.remove('po-enter');
                }));
            }, 250);
        };
    }

    const poScroll = projOverlay.querySelector('.po-scroll');
    if (poScroll) poScroll.scrollTop = 0;

    // Scroll reveal — bidirectioneel
    if (window._revealObserver) window._revealObserver.disconnect();
    setTimeout(() => {
        const scrollEl = projOverlay.querySelector('.po-scroll');
        if (!scrollEl) return;

        const selectors = [
            '.po-split-hd',
            '.po-proc-item',
            '.po-work-tile, .po-work-grid > .po-browser, .po-browser-video',
            '.po-work-expo',
            '.po-swatch',
            '.po-type-card',
            '.po-type-body-row',
            '.po-quote-block',
            '.po-proto-wrap',
            '.po-next'
        ];
        const animEls = projOverlay.querySelectorAll(selectors.join(', '));

        animEls.forEach((el, i) => {
            el.classList.add('po-reveal');
            el.style.setProperty('--ri', i % 4);
        });

        window._revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const el = entry.target;
                if (entry.isIntersecting) {
                    el.classList.add('is-visible');
                    el.classList.remove('is-past');
                } else {
                    const above = entry.boundingClientRect.top < entry.rootBounds.top;
                    if (above) {
                        el.classList.add('is-past');
                        el.classList.remove('is-visible');
                    } else {
                        el.classList.remove('is-visible', 'is-past');
                    }
                }
            });
        }, { root: scrollEl, threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        animEls.forEach(el => window._revealObserver.observe(el));
    }, 400);

    projOverlay.classList.add('open');
    projOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => poClose && poClose.focus(), 600);
}

function closeProject() {
    if (!projOverlay) return;
    _openProjectIdx = null;
    projOverlay.classList.remove('open');
    projOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (window._revealObserver) { window._revealObserver.disconnect(); window._revealObserver = null; }
}

if (poClose) poClose.addEventListener('click', closeProject);
const poBack = document.getElementById('poBack');
if (poBack) poBack.addEventListener('click', closeProject);

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && projOverlay && projOverlay.classList.contains('open')) closeProject();
});


document.querySelectorAll('.pcard[data-project]').forEach(card => {
    const idx = parseInt(card.dataset.project, 10);
    card.addEventListener('click', () => openProject(idx));
});





/* ────────────────────────────────────────────
   JAARTAL FOOTER — altijd het huidige jaar
   ──────────────────────────────────────────── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ────────────────────────────────────────────
   BACK TO TOP
   ──────────────────────────────────────────── */
const backTop = document.getElementById('backTop');
if (backTop) {
    backTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


/* ────────────────────────────────────────────
   MAILTO — garanteer dat mail-app opent
   ──────────────────────────────────────────── */
document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        window.location.href = link.getAttribute('href');
    });
});


/* ────────────────────────────────────────────
   LANGUAGE TOGGLE  NL ↔ EN
   ──────────────────────────────────────────── */
const langBtn = document.getElementById('langBtn');
let _lang = 'nl';

function setLang(lang) {
    _lang = lang;
    if (langBtn) langBtn.textContent = lang === 'nl' ? 'EN' : 'NL';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach(el => {
        if (!el.dataset.nl) el.dataset.nl = el.innerHTML;
        el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.nl;
    });
    if (typeof _openProjectIdx === 'number') openProject(_openProjectIdx);
}

if (langBtn) langBtn.addEventListener('click', () => setLang(_lang === 'nl' ? 'en' : 'nl'));


/* ────────────────────────────────────────────
   SMOOTH ANCHOR SCROLL
   ──────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        let t;
        try { t = document.querySelector(href); } catch { return; }
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: 'smooth' });
    });
});
