const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

try {
  sessionStorage.setItem("corvo-aberto", "1");
} catch (e) {}

// texto, provas e gravura entram conforme a página desce
const alvos = document.querySelectorAll(
  ".caso > p, .caso blockquote, .conto-texto p, .ilustracao, .ficha, .lista-edicoes li"
);

if (calmo || !("IntersectionObserver" in window)) {
  alvos.forEach((el) => el.classList.add("visivel"));
} else {
  const obs = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("visivel");
        obs.unobserve(e.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  // na primeira visita espera a abertura do cabeçalho terminar
  const espera = document.documentElement.classList.contains("visto") ? 0 : 1500;
  setTimeout(() => alvos.forEach((el) => obs.observe(el)), espera);
}

// cinzas subindo devagar, como de uma fornalha longe
const tela = document.querySelector(".cinzas");

if (tela && !calmo) {
  const ctx = tela.getContext("2d");
  const total = innerWidth < 600 ? 22 : 48;
  let larg, alt, cinzas;

  const nova = (emQualquerAltura) => ({
    x: Math.random() * larg,
    y: emQualquerAltura ? Math.random() * alt : alt + 10,
    r: 0.4 + Math.random() * 1.4,
    sobe: 0.12 + Math.random() * 0.35,
    fase: Math.random() * Math.PI * 2,
    brilho: 0.15 + Math.random() * 0.45,
  });

  const ajusta = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    larg = innerWidth;
    alt = innerHeight;
    tela.width = larg * dpr;
    tela.height = alt * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  ajusta();
  cinzas = Array.from({ length: total }, () => nova(true));
  addEventListener("resize", ajusta);

  let t = 0;
  const desenha = () => {
    t += 0.01;
    ctx.clearRect(0, 0, larg, alt);
    for (const c of cinzas) {
      c.y -= c.sobe;
      c.x += Math.sin(t + c.fase) * 0.25;
      if (c.y < -10) Object.assign(c, nova(false));

      const pisca = 0.6 + Math.sin(t * 3 + c.fase) * 0.4;
      ctx.globalAlpha = c.brilho * pisca;
      ctx.fillStyle = "#e0b86a";
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(desenha);
  };
  requestAnimationFrame(desenha);
}
