// Pinta uma gravura antiga nas cores do jornal.
//
//   node ferramentas/gravura.js entrada.jpg src/img/edicoes/002.jpg
//   node ferramentas/gravura.js entrada.jpg saida.webp --silhueta
//
// Normal: papel dourado e tinta preta (bom para cenas).
// --silhueta: tinta dourada e papel transparente (bom para figuras recortadas).
// Para recortar antes, use --recorte=x0,y0,x1,y1 em frações (ex.: 0,0,1,0.88 tira a legenda de baixo).

import sharp from "sharp";

const [entrada, saida, ...opcoes] = process.argv.slice(2);
if (!entrada || !saida) {
  console.log("uso: node ferramentas/gravura.js entrada saida [--silhueta] [--recorte=x0,y0,x1,y1] [--largura=1400]");
  process.exit(1);
}

const opcao = (nome) => opcoes.find((o) => o.startsWith(`--${nome}`))?.split("=")[1];
const silhueta = opcoes.includes("--silhueta");
const largura = Number(opcao("largura") || 1400);
const ouro = [0xc4, 0xa0, 0x5a];
const tinta = [0x14, 0x11, 0x0d];

let img = sharp(entrada);
const meta = await img.metadata();

if (opcao("recorte")) {
  const [x0, y0, x1, y1] = opcao("recorte").split(",").map(Number);
  img = img.extract({
    left: Math.round(meta.width * x0),
    top: Math.round(meta.height * y0),
    width: Math.round(meta.width * (x1 - x0)),
    height: Math.round(meta.height * (y1 - y0)),
  });
}

const { data, info } = await img
  .resize({ width: largura, withoutEnlargement: true })
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });

// o papel de gravura velha quase nunca é branco: pega o tom mais comum entre os claros
const contagem = new Array(256).fill(0);
for (const v of data) contagem[v]++;
let papel = 128;
for (let i = 128; i < 256; i++) if (contagem[i] > contagem[papel]) papel = i;
const claro = papel - 4;
const escuro = 45;

const canais = silhueta ? 4 : 3;
const saidaPx = Buffer.alloc(info.width * info.height * canais);

for (let i = 0; i < data.length; i++) {
  const t = Math.max(0, Math.min(1, (data[i] - escuro) / (claro - escuro)));
  if (silhueta) {
    saidaPx.set([...ouro, Math.round((1 - t) * 255)], i * 4);
  } else {
    for (let c = 0; c < 3; c++) saidaPx[i * 3 + c] = Math.round(tinta[c] + (ouro[c] - tinta[c]) * t);
  }
}

let final = sharp(saidaPx, { raw: { width: info.width, height: info.height, channels: canais } });
final = saida.endsWith(".webp") ? final.webp({ quality: 82 }) : final.jpeg({ quality: 78, mozjpeg: true });
await final.toFile(saida);

console.log(`${saida} (${info.width}x${info.height}, papel em ${papel})`);
