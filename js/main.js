/* Mokra Doces — interações da landing page */
{
  /* ------------------------------------------------------------
     WhatsApp
     O link curto (wa.me/message/...) NÃO aceita mensagem pré-preenchida:
     ele sempre abre com a mensagem padrão configurada no WhatsApp Business.
     Para cada botão abrir já com o texto do produto ("Oi Bru! ... brownie de Nutella"),
     preencha o número abaixo (só dígitos, com 55 + DDD). Ex.: '5531999999999'
     ------------------------------------------------------------ */
  const WA_NUMERO = '5531989546284'; // +55 31 98954-6284 (WhatsApp de encomendas)
  const WA_LINK = 'https://wa.me/5531989546284';

  /* Sempre abre no início do site: o navegador não restaura a última posição
     e um #endereço antigo (ex.: #faq) não puxa a página para baixo ao atualizar */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  const vaiProTopo = () => scrollTo({ top: 0, left: 0, behavior: 'instant' });
  vaiProTopo();
  addEventListener('load', vaiProTopo);
  addEventListener('pageshow', e => { if (e.persisted) vaiProTopo(); });

  /* Intro com a marca: aparece sempre que a página abre; clique pula; some se o usuário pede menos movimento */
  const intro = document.getElementById('intro');
  if (intro) {
    const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tira = () => { if (!intro.isConnected) return; vaiProTopo(); intro.remove(); document.documentElement.classList.remove('intro-on'); };
    if (semMovimento) {
      tira();
    } else {
      document.documentElement.classList.add('intro-on');
      intro.addEventListener('animationend', e => { if (e.animationName === 'intro-sai') tira(); });
      intro.addEventListener('click', () => intro.classList.add('rapido'));
      setTimeout(tira, 4500); // garantia, caso a animação não dispare
    }
  }

  for (const a of document.querySelectorAll('[data-wa]')) {
    a.target = '_blank';
    a.rel = 'noopener';
    atualizaWa(a);
  }
  function atualizaWa(a) {
    a.href = WA_NUMERO
      ? `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(a.dataset.wa)}`
      : WA_LINK;
  }

  /* Menu mobile */
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu-mobile');
  const topo = document.querySelector('.topo');
  const abreMenu = abrir => {
    btn.setAttribute('aria-expanded', String(abrir));
    btn.textContent = abrir ? 'Fechar' : 'Menu';
    menu.hidden = !abrir;
  };
  btn.addEventListener('click', () => abreMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abreMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { abreMenu(false); btn.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.topo')) abreMenu(false); });

  /* Sombra no cabeçalho depois de rolar */
  const marcaTopo = () => topo.classList.toggle('rolou', scrollY > 40);
  addEventListener('scroll', marcaTopo, { passive: true });
  marcaTopo();

  /* Entrada suave dos elementos */
  /* Depois de aparecer, o elemento volta às transições próprias (hover rápido, sem atraso) */
  const aparece = el => {
    el.classList.add('in');
    setTimeout(() => {
      el.classList.remove('rv', 'in');
    }, 1300);
  };
  const revela = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const obsRevela = new IntersectionObserver(entradas => {
      for (const en of entradas) {
        if (en.isIntersecting) { aparece(en.target); obsRevela.unobserve(en.target); }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revela.forEach(el => obsRevela.observe(el));
  } else {
    revela.forEach(aparece);
  }

  /* Abas dos bolos (teclado: setas esquerda/direita) */
  const abas = [...document.querySelectorAll('[role="tab"]')];
  const ativa = aba => {
    for (const t of abas) {
      const sel = t === aba;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
    }
  };
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => ativa(aba));
    aba.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const prox = abas[(i + d + abas.length) % abas.length];
      ativa(prox); prox.focus();
    });
  });

  /* Carrosséis (docinhos e, no celular, brownies): o card escolhido fica no centro, maior e mais alto; dá a volta sem fim */
  const POS = { 0: { x: 0, y: '-12px', s: 1.06, o: 1, v: 0, z: 3 }, 1: { x: 0.84, y: '8px', s: 0.86, o: 1, v: 0.3, z: 2 }, 2: { x: 1.27, y: '16px', s: 0.7, o: 1, v: 0.6, z: 1 } };
  document.querySelectorAll('.carrossel-box').forEach(box => {
    const car = box.querySelector('.carrossel');
    const cards = [...car.querySelectorAll('.card-d')];
    const avisoCar = box.querySelector('.car-aviso');
    const total = cards.length;
    const lado = new Array(total).fill(0);
    let escolhido = 0;
    const mostra = (i, avisa = true) => {
      escolhido = (i + total) % total;
      cards.forEach((card, k) => {
        let d = (k - escolhido + total) % total;
        if (d > total / 2) d -= total;
        const p = (Math.abs(d) === 2 && total < 5 ? null : POS[Math.abs(d)]) || { x: 1.6, y: '16px', s: 0.6, o: 0, v: 1, z: 0 };
        const salta = avisa && Math.abs(d - lado[k]) > total / 2; // passou de uma ponta à outra
        lado[k] = d;
        if (salta) card.classList.add('salto');
        card.style.setProperty('--x', Math.sign(d) * p.x);
        card.style.setProperty('--y', p.y);
        card.style.setProperty('--s', p.s);
        card.style.setProperty('--o', p.o);
        card.style.setProperty('--v', p.v);
        card.style.setProperty('--z', p.z);
        if (salta) { void card.offsetWidth; card.classList.remove('salto'); }
        card.classList.toggle('ativo', d === 0);
        card.querySelector('a').tabIndex = d === 0 ? 0 : -1;
      });
      if (avisa && avisoCar) avisoCar.textContent = cards[escolhido].querySelector('h3').textContent;
    };
    box.querySelectorAll('.seta').forEach(b => b.addEventListener('click', () => mostra(escolhido + Number(b.dataset.dir))));
    car.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); mostra(escolhido + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostra(escolhido - 1); }
    });
    /* Arrastar com o dedo ou o mouse; um clique num card do lado traz ele para o centro */
    let inicioX = null, arrastou = false;
    car.addEventListener('pointerdown', e => { inicioX = e.clientX; arrastou = false; });
    addEventListener('pointerup', e => {
      if (inicioX === null) return;
      const dx = e.clientX - inicioX; inicioX = null;
      if (Math.abs(dx) > 40) { arrastou = true; mostra(escolhido + (dx < 0 ? 1 : -1)); }
    });
    addEventListener('pointercancel', () => { inicioX = null; });
    car.addEventListener('dragstart', e => e.preventDefault());
    car.addEventListener('click', e => {
      if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; return; }
      const k = cards.indexOf(e.target.closest('.card-d'));
      if (k >= 0 && k !== escolhido) mostra(k);
    }, true);
    mostra(0, false);
  });

  /* Ano no rodapé */
  document.getElementById('ano').textContent = new Date().getFullYear();
}
