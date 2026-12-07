/* =========================================================
   HEXITO ENGENHARIA — site.js
   Um único script para todas as páginas.

   1. Cabeçalho: fica branco quando a página é rolada
   2. Menu no celular
   3. Submenu "Sobre nós"
   4. Vídeo do topo: pausar/continuar
   5. Filtros do portfólio
   6. Fotos em linhas (alturas parecidas, largura toda)
   7. Visualizador de fotos (abre ao clicar numa foto)
   8. Ano atual no rodapé

   Ícones: Font Awesome Free (CC BY 4.0) — https://fontawesome.com
   ========================================================= */
(() => {
  'use strict';

  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ICONES = {
    fechar: '<svg viewBox="0 0 384 512" aria-hidden="true"><path d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"/></svg>',
    anterior: '<svg viewBox="0 0 320 512" aria-hidden="true"><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',
    proxima: '<svg viewBox="0 0 320 512" aria-hidden="true"><path d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256 73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>'
  };


  /* 1. CABEÇALHO ------------------------------------------ */
  const cabecalho = document.querySelector('[data-cabecalho]');
  if (cabecalho) {
    const atualizar = () => cabecalho.classList.toggle('rolou', window.scrollY > 16);
    atualizar();
    window.addEventListener('scroll', atualizar, { passive: true });
  }


  /* 2. MENU NO CELULAR ------------------------------------ */
  const botaoMenu = document.querySelector('[data-menu-botao]');
  const menu = document.getElementById('menu');

  const definirMenu = (aberto) => {
    if (!botaoMenu || !cabecalho) return;
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    botaoMenu.querySelector('.visualmente-oculto').textContent = aberto ? 'Fechar menu' : 'Abrir menu';
    cabecalho.classList.toggle('menu-aberto', aberto);
    document.body.classList.toggle('sem-rolagem', aberto);
  };

  if (botaoMenu && menu) {
    botaoMenu.addEventListener('click', () => {
      definirMenu(botaoMenu.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', (evento) => {
      if (evento.target.closest('a')) definirMenu(false);
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (mq) => {
      if (mq.matches) definirMenu(false);
    });
  }


  /* 3. SUBMENU "SOBRE NÓS" -------------------------------- */
  const botoesSubmenu = document.querySelectorAll('[data-submenu-botao]');

  const fecharSubmenus = (exceto) => {
    botoesSubmenu.forEach((botao) => {
      if (botao === exceto) return;
      botao.setAttribute('aria-expanded', 'false');
      botao.parentElement.classList.remove('aberto');
    });
  };

  botoesSubmenu.forEach((botao) => {
    botao.addEventListener('click', () => {
      const abrir = botao.getAttribute('aria-expanded') !== 'true';
      fecharSubmenus(botao);
      botao.setAttribute('aria-expanded', String(abrir));
      botao.parentElement.classList.toggle('aberto', abrir);
    });
  });

  document.addEventListener('click', (evento) => {
    if (!evento.target.closest('.menu__item--grupo')) fecharSubmenus();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    const aberto = document.querySelector('[data-submenu-botao][aria-expanded="true"]');
    if (aberto) {
      fecharSubmenus();
      aberto.focus();
    } else if (botaoMenu && botaoMenu.getAttribute('aria-expanded') === 'true') {
      definirMenu(false);
      botaoMenu.focus();
    }
  });


  /* 4. VÍDEO DO TOPO -------------------------------------- */
  const video = document.querySelector('[data-video]');
  const botaoVideo = document.querySelector('[data-video-botao]');

  if (video && botaoVideo) {
    const rotulo = botaoVideo.querySelector('[data-video-rotulo]');
    let pausaManual = reduzirMovimento;

    const sincronizar = () => {
      botaoVideo.classList.toggle('pausado', video.paused);
      rotulo.textContent = video.paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    };

    if (reduzirMovimento) {
      video.removeAttribute('autoplay');
      video.pause();
    }

    botaoVideo.addEventListener('click', () => {
      if (video.paused) {
        pausaManual = false;
        video.play().catch(() => {});
      } else {
        pausaManual = true;
        video.pause();
      }
    });
    video.addEventListener('play', sincronizar);
    video.addEventListener('pause', sincronizar);
    sincronizar();

    // economiza bateria: pausa quando o vídeo sai da tela
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entrada]) => {
        if (pausaManual) return;
        if (entrada.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }, { threshold: 0.1 }).observe(video);
    }
  }


  /* 5. FILTROS DO PORTFÓLIO ------------------------------- */
  const filtros = document.querySelectorAll('[data-filtro]');
  const grupos = document.querySelectorAll('[data-grupo]');
  const ancora = document.querySelector('[data-portfolio-inicio]');

  if (filtros.length && grupos.length) {
    const aplicar = (id, rolar) => {
      const existe = Array.from(grupos).some((grupo) => grupo.dataset.grupo === id);
      const atual = existe ? id : 'todos';

      filtros.forEach((filtro) => {
        filtro.setAttribute('aria-pressed', String(filtro.dataset.filtro === atual));
      });
      grupos.forEach((grupo) => {
        grupo.hidden = atual !== 'todos' && grupo.dataset.grupo !== atual;
      });

      const endereco = atual === 'todos' ? location.pathname + location.search : '#' + atual;
      history.replaceState(null, '', endereco);

      if (rolar && ancora) {
        ancora.scrollIntoView({ behavior: reduzirMovimento ? 'auto' : 'smooth', block: 'start' });
      }
    };

    filtros.forEach((filtro) => {
      filtro.addEventListener('click', () => aplicar(filtro.dataset.filtro, true));
    });

    // abre já filtrado quando o link vem com #categoria (ex.: galeria.html#manutencao)
    const doEndereco = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      aplicar(id, false);
      if (id && ancora && Array.from(grupos).some((g) => g.dataset.grupo === id)) {
        ancora.scrollIntoView({ block: 'start' });
      }
    };
    doEndereco();
    window.addEventListener('hashchange', doEndereco);
  }


  /* 6. FOTOS EM LINHAS ------------------------------------
     Cada .foto tem --r (largura / altura da foto). O cálculo escolhe
     onde quebrar as linhas para que todas ocupem a largura inteira com
     alturas próximas de um valor-alvo, sem cortar as fotos. */
  const galerias = document.querySelectorAll('.fotos');

  const organizarFotos = (galeria) => {
    const largura = galeria.clientWidth;
    if (!largura) return;
    const itens = Array.from(galeria.children).filter((el) => el.classList.contains('foto'));
    if (!itens.length) return;

    const r = itens.map((el) => parseFloat(el.style.getPropertyValue('--r')) || 1);
    const gap = parseFloat(getComputedStyle(galeria).columnGap) || 8;
    const alvo = largura < 600 ? largura * 0.5 : Math.min(320, Math.max(180, largura * 0.26));
    const minimo = alvo * 0.6;
    const maximo = alvo * 1.7;
    const n = r.length;

    // custo[j] = menor custo para distribuir as j primeiras fotos
    const custo = new Array(n + 1).fill(Infinity);
    const corte = new Array(n + 1).fill(0);
    custo[0] = 0;
    for (let j = 1; j <= n; j++) {
      let soma = 0;
      for (let i = j - 1; i >= 0; i--) {
        soma += r[i];
        const altura = (largura - gap * (j - i - 1)) / soma;
        if (altura < minimo && i < j - 1) break;
        let c;
        if (altura > maximo) {
          if (j !== n) continue;
          c = 0.6; // a última linha pode ficar incompleta se precisar
        } else {
          c = Math.pow((altura - alvo) / alvo, 2);
        }
        if (custo[i] + c < custo[j]) {
          custo[j] = custo[i] + c;
          corte[j] = i;
        }
      }
    }

    const linhas = [];
    for (let j = n; j > 0; j = corte[j]) linhas.unshift([corte[j], j]);

    galeria.classList.add('fotos--js');
    linhas.forEach(([inicio, fim]) => {
      let soma = 0;
      for (let k = inicio; k < fim; k++) soma += r[k];
      let altura = (largura - gap * (fim - inicio - 1)) / soma;
      const completa = altura <= maximo;
      if (!completa) altura = alvo;
      for (let k = inicio; k < fim; k++) {
        const ultima = k === fim - 1 && completa;
        const larguraFoto = altura * r[k] - (ultima ? 2 : 0);
        itens[k].style.flex = (ultima ? '1 1 ' : '0 0 ') + larguraFoto.toFixed(2) + 'px';
        itens[k].style.height = altura.toFixed(2) + 'px';
      }
    });
  };

  if (galerias.length && 'ResizeObserver' in window) {
    const larguras = new WeakMap();
    const observador = new ResizeObserver((entradas) => {
      entradas.forEach((entrada) => {
        const galeria = entrada.target;
        const largura = Math.round(galeria.clientWidth);
        if (!largura || larguras.get(galeria) === largura) return;
        larguras.set(galeria, largura);
        organizarFotos(galeria);
      });
    });
    galerias.forEach((galeria) => observador.observe(galeria));
  }


  /* 7. VISUALIZADOR DE FOTOS ------------------------------ */
  const linksFotos = document.querySelectorAll('a[data-galeria]');

  if (linksFotos.length && typeof HTMLDialogElement === 'function') {
    const dialogo = document.createElement('dialog');
    dialogo.className = 'lightbox';
    dialogo.setAttribute('aria-label', 'Visualizador de fotos');
    dialogo.innerHTML =
      '<div class="lightbox__palco"><img class="lightbox__img" alt=""></div>' +
      '<div class="carimbo" aria-live="polite">' +
        '<p class="carimbo__titulo"></p>' +
        '<p class="carimbo__num"></p>' +
        '<p class="carimbo__cat"></p>' +
      '</div>' +
      '<button type="button" class="lightbox__botao lightbox__fechar" aria-label="Fechar">' + ICONES.fechar + '</button>' +
      '<button type="button" class="lightbox__botao lightbox__ant" aria-label="Foto anterior">' + ICONES.anterior + '</button>' +
      '<button type="button" class="lightbox__botao lightbox__prox" aria-label="Próxima foto">' + ICONES.proxima + '</button>';
    document.body.appendChild(dialogo);

    const palco = dialogo.querySelector('.lightbox__palco');
    const imagem = dialogo.querySelector('.lightbox__img');
    const titulo = dialogo.querySelector('.carimbo__titulo');
    const numero = dialogo.querySelector('.carimbo__num');
    const categoria = dialogo.querySelector('.carimbo__cat');
    const botaoAnterior = dialogo.querySelector('.lightbox__ant');
    const botaoProxima = dialogo.querySelector('.lightbox__prox');

    let lista = [];
    let indice = 0;
    let origem = null;

    // só navega pelas fotos visíveis (respeita o filtro do portfólio)
    const fotosDoGrupo = (nome) =>
      Array.from(document.querySelectorAll('a[data-galeria]'))
        .filter((link) => link.dataset.galeria === nome && !link.closest('[hidden]'));

    const mostrar = (novoIndice) => {
      indice = (novoIndice + lista.length) % lista.length;
      const link = lista[indice];
      const miniatura = link.querySelector('img');

      imagem.classList.remove('pronta');
      imagem.src = link.href;
      imagem.alt = miniatura ? miniatura.alt : '';
      const marcarPronta = () => imagem.classList.add('pronta');
      if (imagem.decode) imagem.decode().then(marcarPronta, marcarPronta);
      else imagem.onload = marcarPronta;

      titulo.textContent = link.dataset.titulo || imagem.alt;
      numero.textContent = 'Foto ' + (indice + 1) + ' de ' + lista.length;
      categoria.textContent = link.dataset.categoria || '';
      categoria.hidden = !link.dataset.categoria;
      botaoAnterior.hidden = botaoProxima.hidden = lista.length < 2;

      // carrega antes as vizinhas, para a troca ser imediata
      [1, -1].forEach((passo) => {
        const vizinha = lista[(indice + passo + lista.length) % lista.length];
        if (vizinha && vizinha !== link) new Image().src = vizinha.href;
      });
    };

    linksFotos.forEach((link) => {
      link.addEventListener('click', (evento) => {
        if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
        evento.preventDefault();
        origem = link;
        lista = fotosDoGrupo(link.dataset.galeria);
        mostrar(Math.max(0, lista.indexOf(link)));
        dialogo.showModal();
        document.documentElement.classList.add('lightbox-aberta');
      });
    });

    dialogo.addEventListener('close', () => {
      document.documentElement.classList.remove('lightbox-aberta');
      imagem.removeAttribute('src');
      if (origem) origem.focus({ preventScroll: true });
    });

    dialogo.querySelector('.lightbox__fechar').addEventListener('click', () => dialogo.close());
    botaoAnterior.addEventListener('click', () => mostrar(indice - 1));
    botaoProxima.addEventListener('click', () => mostrar(indice + 1));

    dialogo.addEventListener('keydown', (evento) => {
      if (evento.key === 'ArrowLeft') { evento.preventDefault(); mostrar(indice - 1); }
      if (evento.key === 'ArrowRight') { evento.preventDefault(); mostrar(indice + 1); }
    });

    // deslizar o dedo para trocar de foto
    let inicioX = null;
    let deslizou = false;
    palco.addEventListener('pointerdown', (evento) => {
      inicioX = evento.clientX;
      deslizou = false;
    });
    palco.addEventListener('pointerup', (evento) => {
      if (inicioX === null) return;
      const distancia = evento.clientX - inicioX;
      inicioX = null;
      if (Math.abs(distancia) > 50 && lista.length > 1) {
        deslizou = true;
        mostrar(indice + (distancia < 0 ? 1 : -1));
      }
    });

    // clicar fora da foto fecha
    palco.addEventListener('click', (evento) => {
      if (deslizou) { deslizou = false; return; }
      if (evento.target === palco) dialogo.close();
    });
  }


  /* 8. ANO NO RODAPÉ -------------------------------------- */
  document.querySelectorAll('[data-ano]').forEach((elemento) => {
    elemento.textContent = String(new Date().getFullYear());
  });
})();
