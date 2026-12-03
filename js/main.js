/* =========================================================
   YOUTH ACCESS BF — moteur d'animation
   GSAP + ScrollTrigger + SplitText + DrawSVG + Lenis + Barba
   Règles : skill motion-design-web (une vedette par écran,
   tout ce qui entre sort, sortie ≈ 60 % de l'entrée).
   ========================================================= */
(() => {
  'use strict';
  if (!window.gsap) return;                       // sans GSAP : site statique lisible
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  const MOTION = {
    micro: 0.18, entree: 0.8, hero: 1.1, sortie: 0.45, page: 0.6,
    cascade: 0.08, tempo: 0.12,                     // tempo « percussion »
    easeIn: 'power2.in', easeOut: 'power3.out', easeHero: 'expo.out',
  };
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ordinateur = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- 1. Défilement fluide ---------- */
  let lenis = null;
  if (!reduit && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -80 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const stopScroll = () => lenis?.stop();
  const startScroll = () => lenis?.start();

  /* ---------- 2. En-tête : fond au scroll, se cache en descendant ---------- */
  const header = $('.header');
  let dernierY = 0;
  const majHeader = (y) => {
    header.classList.toggle('scrolled', y > 30);
    header.classList.toggle('cache', y > 400 && y > dernierY && !document.body.classList.contains('menu-ouvert'));
    dernierY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => majHeader(scroll));
  else window.addEventListener('scroll', () => majHeader(window.scrollY), { passive: true });

  /* ---------- 3. Menu mobile : entrée ET sortie ---------- */
  const burger = $('.burger');
  const menu = $('.menu-mobile');
  let tlMenu = null;
  const fermerMenu = (vite) => {
    if (!tlMenu || menu.hidden) return Promise.resolve();
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-ouvert');
    return tlMenu.timeScale(vite ? 4 : 1.8).reverse().then(() => {
      menu.hidden = true; startScroll();
    });
  };
  if (burger && menu) {
    tlMenu = gsap.timeline({ paused: true, defaults: { ease: MOTION.easeOut } })
      .fromTo(menu, { clipPath: 'circle(0% at calc(100% - 44px) 42px)' },
        { clipPath: 'circle(150% at calc(100% - 44px) 42px)', duration: reduit ? 0.01 : 0.7, ease: 'power3.inOut' })
      .from($$('a', menu), { y: 40, opacity: 0, stagger: MOTION.cascade, duration: reduit ? 0.01 : 0.5 }, '-=0.3')
      .from($('.slogan', menu), { opacity: 0, duration: 0.4 }, '-=0.2');
    burger.addEventListener('click', () => {
      if (menu.hidden) {
        menu.hidden = false; stopScroll();
        burger.setAttribute('aria-expanded', 'true');
        document.body.classList.add('menu-ouvert');
        tlMenu.timeScale(1).play();
        $('a', menu).focus({ preventScroll: true });
      } else { fermerMenu(); burger.focus(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { fermerMenu(); burger.focus(); }
    });
  }

  /* ---------- 4. Écran d'intro (1re visite seulement) ---------- */
  function intro() {
    const el = $('.preloader');
    if (!el) return Promise.resolve();
    if (reduit || sessionStorage.getItem('ya-intro')) { el.remove(); return Promise.resolve(); }
    sessionStorage.setItem('ya-intro', '1');
    stopScroll();
    const pct = $('.pct', el), c = { v: 0 };
    const split = SplitText.create($('.slogan', el), { type: 'words' });
    const tl = gsap.timeline({ defaults: { ease: MOTION.easeOut } });
    tl.from($('.emb img', el), { scale: 0.6, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' })
      .from($$('.arc', el), { drawSVG: 0, duration: 1, stagger: 0.15, ease: 'power2.inOut' }, 0.1)
      .from(split.words, { y: 18, opacity: 0, stagger: MOTION.tempo, duration: 0.5 }, 0.6)
      .to(c, { v: 100, duration: 1.6, ease: 'power1.inOut', onUpdate: () => { pct.textContent = Math.round(c.v) + ' %'; } }, 0)
      .to($('.box', el), { y: -30, opacity: 0, duration: MOTION.sortie, ease: MOTION.easeIn }, '+=0.15')
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power4.inOut' }, '-=0.15')
      .add(() => { el.remove(); startScroll(); });
    return new Promise((r) => tl.eventCallback('onComplete', r));
  }

  /* ---------- 5. Animations d'une page (dans un contexte nettoyable) ---------- */
  let ctx = null;
  function initPage(scope) {
    ctx?.revert();
    ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Hero : titre en lignes masquées, puis texte, boutons, visuel
      const hero = $('.hero', scope);
      if (hero) {
        const titre = $('h1', hero);
        const tl = gsap.timeline({ defaults: { ease: MOTION.easeHero, duration: reduit ? 0.01 : MOTION.hero } });
        if (titre) {
          gsap.set(titre, { opacity: 1 });
          SplitText.create(titre, {
            type: 'lines', mask: 'lines', autoSplit: true,
            onSplit: (self) => gsap.from(self.lines, { yPercent: 110, stagger: MOTION.tempo, duration: reduit ? 0.01 : MOTION.hero, ease: MOTION.easeHero }),
          });
        }
        tl.fromTo($$('[data-hero="texte"]', hero), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: MOTION.entree, stagger: MOTION.cascade }, 0.35)
          .fromTo($$('[data-hero="bouton"]', hero), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: MOTION.entree, stagger: MOTION.cascade }, 0.55)
          .fromTo($$('[data-hero="visuel"]', hero), { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3 }, 0.2);
        const traits = $$('.visuel .draw', hero);
        if (traits.length && !reduit) tl.from(traits, { drawSVG: 0, duration: 1.4, stagger: 0.1, ease: 'power2.inOut' }, 0.4);
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          tl.from($$('.visuel .perso', hero), { y: 30, opacity: 0, stagger: MOTION.tempo, duration: 0.6, ease: 'back.out(2)' }, 0.8);
          // personnages qui « dansent » sur le tempo
          $$('.visuel .perso', hero).forEach((p, i) => gsap.to(p, {
            y: -10, duration: 0.48, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 + i * MOTION.tempo,
          }));
          gsap.to($$('.visuel .orbite', hero), { rotate: 360, svgOrigin: '250 250', duration: 40, ease: 'none', repeat: -1 });
          gsap.to($('.visuel', hero), {
            yPercent: 10, ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
          });
          gsap.to($$('.blob', hero), { yPercent: -25, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
          // Fond photo : fondu enchaîné lent entre les images + léger zoom (effet Ken Burns)
          const fonds = $$('.hero-fond', hero);
          if (fonds.length) {
            gsap.fromTo($('.hero-fonds', hero), { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out' });
            fonds.forEach((f) => gsap.fromTo(f, { scale: 1 }, { scale: 1.12, duration: 14, ease: 'none', repeat: -1, yoyo: true }));
            if (fonds.length > 1) {
              const boucle = gsap.timeline({ repeat: -1, delay: 5 });
              fonds.forEach((f, i) => {
                const suivant = fonds[(i + 1) % fonds.length];
                boucle.to(f, { opacity: 0, duration: 2, ease: 'sine.inOut' }, i * 7)
                  .to(suivant, { opacity: 1, duration: 2, ease: 'sine.inOut' }, i * 7);
              });
              boucle.to({}, { duration: 0.01 }, fonds.length * 7);   // chaque image reste ~5 s avant la boucle suivante
            }
            gsap.to($('.hero-fonds', hero), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
          }
        });
      }

      // Révélations au scroll (règle unique data-reveal), cascade au tempo
      const items = $$('[data-reveal]', scope);
      if (items.length) {
        if (reduit) gsap.set(items, { opacity: 1, y: 0 });
        else ScrollTrigger.batch(items, {
          start: 'top 88%', once: true,
          onEnter: (lot) => gsap.to(lot, { opacity: 1, y: 0, duration: MOTION.entree, ease: MOTION.easeOut, stagger: MOTION.tempo, overwrite: true }),
        });
      }

      // Titres de section : lignes qui montent
      $$('[data-split]', scope).forEach((el) => {
        if (reduit) return;
        SplitText.create(el, {
          type: 'lines', mask: 'lines', autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, {
            yPercent: 105, duration: MOTION.entree, ease: MOTION.easeOut, stagger: MOTION.cascade,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }),
        });
      });

      // Manifeste : les mots s'allument au fil du défilement
      $$('[data-scroll-text]', scope).forEach((el) => {
        if (reduit) return;
        SplitText.create(el, {
          type: 'words', autoSplit: true,
          onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.14 }, {
            opacity: 1, stagger: 0.05, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
          }),
        });
      });

      // Tracés SVG au scroll
      $$('[data-draw]', scope).forEach((svg) => {
        if (reduit) return;
        gsap.from($$('.draw', svg), {
          drawSVG: 0, duration: 1.4, stagger: 0.12, ease: 'power2.inOut',
          scrollTrigger: { trigger: svg, start: 'top 85%', once: true },
        });
      });

      // Compteurs calculés à partir des offres présentes dans la page (data-offre = statut)
      $$('[data-count-auto]', scope).forEach((el) => {
        const offres = $$('[data-offre]', scope), t = el.dataset.countAuto;
        const n = t === 'total' ? offres.length : offres.filter((o) => (o.dataset.offre === 'Disponible') === (t === 'dispo')).length;
        el.dataset.count = n; el.textContent = n;
      });
      $$('[data-annee]', scope).forEach((el) => { el.textContent = new Date().getFullYear(); });

      // Compteurs (chiffres réels uniquement)
      $$('[data-count]', scope).forEach((el) => {
        const fin = +el.dataset.count;
        if (reduit) { el.textContent = fin; return; }
        const o = { v: 0 };
        el.textContent = '0';
        gsap.to(o, {
          v: fin, duration: 1.6, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => { el.textContent = Math.round(o.v); },
        });
      });

      // Bandeau défilant : accélère et change de sens avec le scroll
      $$('.marquee', scope).forEach((m) => {
        const piste = $('.piste', m);
        piste.innerHTML += piste.innerHTML;          // boucle sans couture
        if (reduit) return;
        const boucle = gsap.to(piste, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
        ScrollTrigger.create({
          trigger: m, start: 'top bottom', end: 'bottom top',
          onUpdate: (self) => {
            const v = self.getVelocity() / 300;
            gsap.to(boucle, { timeScale: gsap.utils.clamp(-6, 6, (self.direction || 1) * (1 + Math.abs(v))), duration: 0.3, overwrite: true });
            gsap.to(boucle, { timeScale: self.direction || 1, duration: 1.2, delay: 0.3, overwrite: false });
          },
        });
      });

      // Section épinglée : les 4 semaines de l'informatique
      const pin = $('[data-pin]', scope);
      if (pin) {
        const cartes = $$('.semaine', pin);
        const barre = $('.progress i', pin);
        mm.add('(prefers-reduced-motion: no-preference) and (min-height: 560px)', () => {
          gsap.set(cartes.slice(1), { yPercent: 110, opacity: 0 });
          const tl = gsap.timeline({
            scrollTrigger: { trigger: pin, start: 'top top', end: '+=' + cartes.length * 70 + '%', pin: true, scrub: 0.6, anticipatePin: 1 },
          });
          cartes.forEach((c, i) => {
            if (i === 0) return;
            tl.to(cartes[i - 1], { scale: 0.9, opacity: 0.25, y: -30, duration: 1 }, i - 1)
              .to(c, { yPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, i - 1);
          });
          if (barre) tl.fromTo(barre, { scaleX: 0.25 }, { scaleX: 1, ease: 'none', duration: cartes.length - 1 }, 0);
          return () => gsap.set(cartes, { clearProps: 'all' });
        });
        mm.add('(prefers-reduced-motion: reduce), (max-height: 559px)', () => {
          $('.semaines', pin).classList.add('sans-pin');
          return () => $('.semaines', pin).classList.remove('sans-pin');
        });
      }

      // Univers Danse : mouvements amples et courbes
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        $$('[data-danse]', scope).forEach((el, i) => gsap.from(el, {
          y: 60, rotate: i % 2 ? 4 : -4, opacity: 0, duration: 1, ease: 'sine.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }));
        // Univers Informatique : apparitions nettes par masque
        $$('[data-info]', scope).forEach((el) => gsap.from(el, {
          clipPath: 'inset(0 100% 0 0)', duration: 0.8, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }));
        gsap.to($$('.pulse', scope), { scale: 1.12, transformOrigin: '50% 50%', duration: 0.24, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 0.24 });
        gsap.to($$('.blink', scope), { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)' });
        // Cartes univers : décor en parallaxe
        $$('.carte-u .deco', scope).forEach((d) => gsap.fromTo(d, { yPercent: 12 }, {
          yPercent: -8, ease: 'none', scrollTrigger: { trigger: d.closest('.carte-u'), start: 'top bottom', end: 'bottom top', scrub: true },
        }));
      });

      // Filtres (catalogue, actualités) : sortie rapide, entrée en cascade
      $$('[data-filtres]', scope).forEach((barre) => mm.add('(min-width: 0px)', () => {
        const grille = $(barre.dataset.filtres, scope);
        const vide = grille?.parentElement.querySelector('.vide');
        const clic = (e) => {
          const b = e.target.closest('button[data-filtre]'); if (!b || !grille) return;
          $$('button', barre).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          const f = b.dataset.filtre, items = $$('[data-cat]', grille);
          const garder = items.filter((i) => f === 'tout' || i.dataset.cat === f);
          const partants = items.filter((i) => !i.hidden && !garder.includes(i));
          const suite = () => {
            items.forEach((i) => { i.hidden = !garder.includes(i); });
            if (vide) vide.hidden = garder.length > 0;
            gsap.fromTo(garder, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: reduit ? 0.01 : 0.45, stagger: MOTION.cascade, ease: MOTION.easeOut, overwrite: true });
            ScrollTrigger.refresh();
          };
          if (partants.length && !reduit) gsap.to(partants, { opacity: 0, y: -12, duration: 0.2, ease: MOTION.easeIn, overwrite: true, onComplete: suite });
          else suite();
        };
        barre.addEventListener('click', clic);
        return () => barre.removeEventListener('click', clic);
      }));

      // Frise de l'histoire et ligne des valeurs : se tracent au défilement
      const frise = $('[data-frise]', scope);
      if (frise) {
        const trait = $('.frise-ligne i', frise);
        if (reduit) gsap.set(trait, { scaleY: 1 });
        else gsap.fromTo(trait, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: frise, start: 'top 70%', end: 'bottom 65%', scrub: 0.5 } });
      }
      const valeurs = $('[data-valeurs]', scope);
      if (valeurs) {
        const trait = $('.valeurs-ligne i', valeurs), cartesV = $$('.valeur', valeurs);
        const marque = (p) => cartesV.forEach((c, i) => c.classList.toggle('atteinte', p >= i / (cartesV.length - 1) - 0.02));
        if (reduit) { gsap.set(trait, { scale: 1 }); marque(1); }
        else {
          mm.add('(min-width: 821px)', () => { gsap.fromTo(trait, { scaleX: 0, scaleY: 1 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: valeurs, start: 'top 75%', end: 'bottom 70%', scrub: 0.5, onUpdate: (s) => marque(s.progress) } }); });
          mm.add('(max-width: 820px)', () => { gsap.fromTo(trait, { scaleY: 0, scaleX: 1 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: valeurs, start: 'top 70%', end: 'bottom 60%', scrub: 0.5, onUpdate: (s) => marque(s.progress) } }); });
        }
      }

      // Acquis : carte du Burkina, repères liés aux cartes (dans les deux sens)
      const acquis = $('[data-acquis]', scope);
      if (acquis) mm.add('(min-width: 0px)', () => {
        const reperes = $$('.repere', acquis), cartesA = $$('.acquis-carte', acquis);
        const activer = (lieu, anime) => {
          reperes.forEach((r) => r.classList.toggle('actif', r.dataset.lieu === lieu));
          cartesA.forEach((c) => c.classList.toggle('actif', c.dataset.lieu === lieu));
          const r = reperes.find((x) => x.dataset.lieu === lieu);
          if (anime && r && !reduit) {
            gsap.fromTo($('.onde', r), { scale: 1, opacity: 1, transformOrigin: '50% 50%' }, { scale: 3.4, opacity: 0, duration: 1, ease: 'power2.out' });
            gsap.fromTo($('.point', r), { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
          }
        };
        const off = [];
        const ecoute = (el, ev, fn) => { el.addEventListener(ev, fn); off.push(() => el.removeEventListener(ev, fn)); };
        [...reperes, ...cartesA].forEach((el) => {
          const go = () => activer(el.dataset.lieu, true);
          ecoute(el, 'click', go); ecoute(el, 'focus', go);
          if (ordinateur) ecoute(el, 'mouseenter', go);
          ecoute(el, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });
        const pays = $('.pays', acquis), points = $$('.repere .point, .repere .halo', acquis);
        if (reduit) activer('saaba', false);
        else {
          gsap.timeline({ scrollTrigger: { trigger: acquis, start: 'top 72%', once: true } })
            .from(pays, { drawSVG: 0, duration: 1.6, ease: 'power2.inOut' })
            .from(pays, { fillOpacity: 0, duration: 0.8 }, '-=0.6')
            .from(points, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: MOTION.tempo, ease: 'back.out(2.5)' }, '-=0.3')
            .add(() => activer('saaba', true));
          gsap.to($$('.halo', acquis), { scale: 2.2, opacity: 0, transformOrigin: '50% 50%', duration: 1.8, ease: 'sine.out', repeat: -1, stagger: 0.9, delay: 2.4 });
        }
        return () => off.forEach((f) => f());
      });

      // Pastilles du visuel : bulle d'info au survol (et au focus clavier)
      const pastilles = $$('.visuel .pastille', scope);
      if (pastilles.length) mm.add('(min-width: 0px)', () => {
        const visuel = pastilles[0].closest('.visuel');
        const bulle = document.createElement('div');
        bulle.className = 'bulle'; bulle.setAttribute('aria-hidden', 'true');
        visuel.append(bulle);
        let actif = null;
        const montre = (p) => {
          actif = p;
          const ok = p.dataset.statut === 'Disponible';
          bulle.innerHTML = `<em class="${ok ? '' : 'bientot'}">${p.dataset.statut}</em><b>${p.dataset.titre}</b><span>${p.dataset.texte}</span>`;
          const r = p.getBoundingClientRect(), v = visuel.getBoundingClientRect();
          const enHaut = r.top + r.height / 2 < v.top + v.height / 2;       // pastille du haut : bulle dessous
          const x = gsap.utils.clamp(110, v.width - 110, r.left - v.left + r.width / 2);
          const y = enHaut ? r.bottom - v.top + 10 : r.top - v.top - 10;
          gsap.set(bulle, { x, y, xPercent: -50, yPercent: enHaut ? 0 : -100 });
          gsap.fromTo(bulle, { autoAlpha: 0, y: y + (enHaut ? -8 : 8), scale: 0.94 },
            { autoAlpha: 1, y, scale: 1, duration: reduit ? 0.01 : 0.28, ease: MOTION.easeOut, overwrite: true });
          if (!reduit) gsap.to(p, { scale: 1.08, transformOrigin: '50% 50%', duration: MOTION.micro, ease: MOTION.easeOut, overwrite: 'auto' });
        };
        const cache = (p) => {
          if (actif !== p) return;
          actif = null;
          gsap.to(bulle, { autoAlpha: 0, duration: reduit ? 0.01 : MOTION.micro, ease: MOTION.easeIn, overwrite: true });
          gsap.to(p, { scale: 1, duration: MOTION.micro, ease: MOTION.easeIn, overwrite: 'auto' });
        };
        const ecoute = pastilles.map((p) => {
          const e = () => montre(p), s = () => cache(p);
          p.addEventListener('mouseenter', e); p.addEventListener('focus', e);
          p.addEventListener('mouseleave', s); p.addEventListener('blur', s);
          return () => { p.removeEventListener('mouseenter', e); p.removeEventListener('focus', e); p.removeEventListener('mouseleave', s); p.removeEventListener('blur', s); };
        });
        return () => { ecoute.forEach((f) => f()); bulle.remove(); };
      });

      // Boutons magnétiques (ordinateur seulement)
      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        $$('.btn-magnet', scope).forEach((b) => {
          const x = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' });
          const y = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
          const bouge = (e) => {
            const r = b.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.35);
          };
          const sort = () => { x(0); y(0); };
          b.addEventListener('mousemove', bouge); b.addEventListener('mouseleave', sort);
          return () => { b.removeEventListener('mousemove', bouge); b.removeEventListener('mouseleave', sort); };
        });
      });
    }, scope);

    // Contact : formation choisie depuis une autre page (?formation=cuisine)
    const choix = $('#formation', scope), voulu = new URLSearchParams(location.search).get('formation');
    if (choix && voulu && [...choix.options].some((o) => o.value === voulu)) choix.value = voulu;

    // Recalcul quand les images sont chargées
    const imgs = $$('img', scope).filter((i) => !i.complete);
    Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(() => ScrollTrigger.refresh());
  }

  /* ---------- 5 bis. Actualités : une seule source, data/actualites.json ---------- */
  let actusP = null;
  const chargerActus = () => (actusP ||= fetch('data/actualites.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : [])).catch(() => []));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dateFr = (d) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const FLECHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const carteActu = (a) => `<a class="actu" href="article.html?id=${encodeURIComponent(a.id)}" data-cat="${esc(a.categorie)}" data-reveal>`
    + (a.image ? `<span class="actu-img"><img src="${esc(a.image)}" alt="" loading="lazy" width="600" height="400"></span>` : '<span class="actu-img sans"><img src="img/embleme.webp" alt="" width="324" height="266"></span>')
    + `<span class="actu-corps"><span class="actu-meta"><span class="actu-cat">${esc(a.categorie)}</span><time datetime="${esc(a.date)}">${dateFr(a.date)}</time></span>`
    + `<h3>${esc(a.titre)}</h3><p>${esc(a.extrait)}</p><span class="lien">Lire la suite ${FLECHE}</span></span></a>`;

  async function preparerContenu(scope) {
    const liste = $('[data-actus]', scope), art = $('[data-article]', scope);
    if (!liste && !art) return;
    const data = (await chargerActus()).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (liste) {
      const n = +liste.dataset.actus || data.length;
      liste.innerHTML = data.length ? data.slice(0, n).map(carteActu).join('') : '<p class="actus-attente">Aucune actualité pour le moment.</p>';
    }
    if (art) {
      const a = data.find((x) => x.id === new URLSearchParams(location.search).get('id'));
      const titre = $('[data-art="titre"]', scope), meta = $('[data-art="meta"]', scope);
      if (!a) {
        titre.textContent = 'Article introuvable';
        $('[data-art="contenu"]', scope).innerHTML = '<p>Cet article n’existe pas ou a été retiré.</p>';
        $('.partage', scope)?.remove();
        return;
      }
      titre.textContent = a.titre;
      meta.textContent = `${a.categorie} · ${dateFr(a.date)}`;
      document.title = `${a.titre} · YOUTH ACCESS BF`;
      $('[data-art="image"]', scope).innerHTML = a.image ? `<figure class="article-img"><img src="${esc(a.image)}" alt="" width="900" height="560"></figure>` : '';
      $('[data-art="contenu"]', scope).innerHTML = (a.contenu || []).map((p) => `<p>${esc(p)}</p>`).join('');
      const url = location.href, texte = `${a.titre} · YOUTH ACCESS BF`;
      $('[data-partage="whatsapp"]', scope).href = 'https://wa.me/?text=' + encodeURIComponent(texte + ' ' + url);
      $('[data-partage="facebook"]', scope).href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
      const copier = $('[data-partage="copier"]', scope);
      copier.onclick = async () => {
        try { await navigator.clipboard.writeText(url); copier.textContent = 'Lien copié ✓'; }
        catch { copier.textContent = 'Copie impossible'; }
        setTimeout(() => { copier.textContent = 'Copier le lien'; }, 2000);
      };
    }
  }

  /* ---------- 6. Curseur personnalisé (ordinateur) ---------- */
  if (ordinateur && !reduit) {
    const rond = document.createElement('div'); rond.className = 'curseur-rond';
    const point = document.createElement('div'); point.className = 'curseur-point';
    document.body.append(rond, point);
    const rx = gsap.quickTo(rond, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(rond, 'y', { duration: 0.45, ease: 'power3' });
    const px = gsap.quickTo(point, 'x', { duration: 0.08 });
    const py = gsap.quickTo(point, 'y', { duration: 0.08 });
    window.addEventListener('mousemove', (e) => {
      rx(e.clientX); ry(e.clientY); px(e.clientX); py(e.clientY);
      gsap.to([rond, point], { opacity: 1, duration: 0.3, overwrite: 'auto' });
    });
    document.addEventListener('mouseleave', () => gsap.to([rond, point], { opacity: 0, duration: 0.3 }));
    document.addEventListener('mouseover', (e) => {
      const actif = e.target.closest('a, button, input, select, textarea, label');
      gsap.to(rond, { scale: actif ? 1.7 : 1, backgroundColor: actif ? 'rgba(244,123,32,.12)' : 'rgba(0,0,0,0)', duration: 0.3 });
    });
  }

  /* ---------- 7. Lien actif dans le menu ---------- */
  function majLiens(ns) {
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === ns) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* ---------- 8. Transitions entre pages (Barba) ---------- */
  const viaServeur = location.protocol.startsWith('http');
  if (window.barba && viaServeur) {
    barba.init({
      preventRunning: true,
      prevent: ({ el }) => el.hasAttribute('data-no-barba') || el.getAttribute('href')?.startsWith('#'),
      transitions: [{
        name: 'rideau',
        async leave({ current }) {                 // SORTIE : la page part, le rideau couvre
          await fermerMenu(true);
          stopScroll();
          if (reduit) return gsap.to(current.container, { opacity: 0, duration: 0.2 });
          await gsap.timeline()
            .to(current.container, { y: -40, opacity: 0, duration: MOTION.sortie, ease: MOTION.easeIn })
            .to('.curtain .c1, .curtain .c2', { scaleY: 1, transformOrigin: 'bottom', duration: MOTION.page, ease: 'power4.inOut', stagger: 0.1 }, 0.05)
            .to('.curtain .c3', { scaleY: 1, transformOrigin: 'bottom', duration: 0.5, ease: 'power4.inOut' }, '-=0.35')
            .fromTo('.curtain .c3 img', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, '-=0.1');
        },
        beforeEnter({ current, next }) {
          ctx?.revert(); ctx = null;
          current.container.remove();               // l'ancienne page ne doit plus décaler les déclencheurs
          ScrollTrigger.getAll().forEach((t) => t.kill());
          window.scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true });
          majLiens(next.container.dataset.navActif || next.namespace);
          header.classList.remove('cache');
          const t = next.html.match(/<title>([\s\S]*?)<\/title>/i);
          if (t) document.title = t[1].trim();
        },
        async enter({ next }) {                    // ENTRÉE : le rideau découvre, la page joue son hero
          if (reduit) { gsap.from(next.container, { opacity: 0, duration: 0.2 }); }
          else {
            gsap.set(next.container, { opacity: 1, y: 0 });
            await gsap.timeline()
              .to('.curtain .c3 img', { opacity: 0, scale: 0.9, duration: 0.25, ease: MOTION.easeIn })
              .to('.curtain span', { scaleY: 0, transformOrigin: 'top', duration: MOTION.page, ease: 'power4.inOut', stagger: { each: 0.08, from: 'end' } });
          }
          // aucun transform résiduel : sinon les sections épinglées (position:fixed) ne tiennent plus
          gsap.set(next.container, { clearProps: 'transform,translate,opacity' });
          await preparerContenu(next.container);
          initPage(next.container);
          ScrollTrigger.refresh();
          const h1 = $('h1', next.container);
          if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
          startScroll();
        },
      }],
    });
  }

  /* ---------- Formulaire de contact : ouvre la messagerie ---------- */
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('#form-contact'); if (!f) return;
    e.preventDefault();
    const d = new FormData(f);
    const formation = $('#formation', f)?.selectedOptions[0]?.text || '';
    const corps = ['Structure : ' + d.get('structure'), 'Nom : ' + d.get('nom'), 'Téléphone : ' + d.get('tel'), 'E-mail : ' + d.get('email'), 'Formation : ' + formation, '', d.get('message')].join('\n');
    const dest = f.dataset.email || '';
    location.href = 'mailto:' + dest + '?subject=' + encodeURIComponent('Demande de formation - ' + d.get('structure')) + '&body=' + encodeURIComponent(corps);
  });

  /* ---------- Démarrage ---------- */
  const conteneur = $('[data-barba="container"]');
  majLiens(conteneur?.dataset.navActif || conteneur?.dataset.barbaNamespace);
  const page = $('[data-barba="container"]') || document;
  gsap.set(page, { opacity: 1 });
  Promise.all([intro(), preparerContenu(page)]).then(() => initPage(page));
})();
