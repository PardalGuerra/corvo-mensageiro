import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (config) {
  // no GitHub Pages o site fica em /corvo-mensageiro/; isto corrige os links do HTML
  config.addPlugin(HtmlBasePlugin);

  // muda a cada build, para o navegador não ficar com css/js velho
  config.addGlobalData("versao", Date.now().toString(36));

  config.addPassthroughCopy({ "src/css": "css", "src/img": "img", "src/js": "js" });

  // só os pesos de fonte que a gente usa
  const fontes = [
    "unifrakturmaguntia/files/unifrakturmaguntia-latin-400-normal.woff2",
    "spectral/files/spectral-latin-400-normal.woff2",
    "spectral/files/spectral-latin-400-italic.woff2",
    "spectral/files/spectral-latin-600-normal.woff2",
    "im-fell-english/files/im-fell-english-latin-400-normal.woff2",
    "im-fell-english/files/im-fell-english-latin-400-italic.woff2",
    "im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2",
  ];
  for (const f of fontes) {
    config.addPassthroughCopy({ [`node_modules/@fontsource/${f}`]: `fonts/${f.split("/").pop()}` });
  }

  // aspas curvas e travessões no texto das edições
  config.amendLibrary("md", (md) => md.set({ typographer: true }));

  config.addCollection("edicoes", (api) =>
    api
      .getFilteredByGlob("src/edicoes/*.md")
      .sort((a, b) => a.data.numero - b.data.numero)
  );

  config.addCollection("figuras", (api) =>
    api.getFilteredByGlob("src/figuras/*.md").sort((a, b) => a.data.nome.localeCompare(b.data.nome))
  );

  config.addFilter("porUrl", (lista, url) => lista.find((item) => item.url === url));

  config.addFilter("daEdicao", (figuras, numero) =>
    figuras.filter((f) => (f.data.edicoes || []).includes(numero))
  );

  // o .md de cada edição tem o caso em cima e o conto embaixo do <!-- conto -->
  config.addFilter("caso", (html) => html.split("<!-- conto -->")[0]);
  config.addFilter("conto", (html) => html.split("<!-- conto -->")[1] || "");

  // "Severo Vasquim" -> "SV", "Odília II" -> "O"
  config.addFilter("iniciais", (nome) => {
    const partes = nome.split(" ").filter((p) => !/^[IVX]+$/.test(p));
    return partes[0][0] + (partes.length > 1 ? partes.at(-1)[0] : "");
  });

  return {
    dir: { input: "src", output: "_site" },
  };
}
