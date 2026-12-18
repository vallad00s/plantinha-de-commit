// O SVG é compartilhado com o cartão, que precisa abrir sem JavaScript no GitHub.
const leaf = (x, y, flip = false, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -size : size} ${size})">
    <path fill="#426d39" d="M0 0h-5v-3h-6v-4h-8v-5h-8v-6h-5v-5h11v3h10v4h7v7h4z"/>
    <path fill="#77a34d" d="M-3-4h-6v-4h-9v-5h-8v-5h7v3h9v5h7z"/>
    <path fill="#a5bd66" d="M-17-16h-7v-3h7z"/>
  </g>`;
function bloom(x, y, scale = 1, open = true) {
  let result = `<g transform="translate(${x} ${y}) scale(${scale})">`;
  for (const [i, [dx, dy]] of [
    [-13, -5],
    [0, -12],
    [13, -5],
    [-8, 8],
    [8, 9],
    [0, 0],
  ].entries()) {
    const color = open
      ? ['#a69ae8', '#beb1f6', '#8a79d5', '#b49ded', '#9684e1', '#cec1ff'][i]
      : '#9ab367';
    result += `<path fill="${color}" d="M${dx - 4} ${dy - 8}h8v4h4v8h-4v4h-8v-4h-4v-8h4z"/><rect x="${dx - 1}" y="${dy - 1}" width="3" height="3" fill="#eee5a3"/>`;
  }
  return result + '</g>';
}
export function plantMarkup(stage = 5) {
  stage = Math.max(0, Math.min(5, Number(stage) || 0));
  let plant =
    '<ellipse cx="110" cy="219" rx="61" ry="8" fill="#060e0c" opacity=".35"/>';
  if (stage > 0) {
    const top = stage === 1 ? 128 : stage === 2 ? 88 : 56;
    plant += `<path d="M108 162V${top}h5v106z" fill="#648846"/>`;
    plant += leaf(110, stage === 1 ? 139 : 123, false, stage === 1 ? 0.65 : 1);
    plant += leaf(112, stage === 1 ? 139 : 108, true, stage === 1 ? 0.65 : 1.1);
    if (stage >= 2)
      plant += leaf(110, 99, false, 0.8) + leaf(112, 85, true, 0.85);
    if (stage >= 3) {
      plant +=
        '<path d="M109 148L72 100l4-3 35 46 38-47 4 3-41 51z" fill="#648846"/>';
      plant +=
        leaf(85, 118, false, 1.1) +
        leaf(136, 121, true, 1.15) +
        leaf(100, 77, false, 0.9) +
        leaf(120, 65, true, 0.9);
      plant +=
        bloom(111, 51, 1.15, stage >= 4) +
        bloom(66, 92, 0.87, stage >= 5) +
        bloom(157, 91, 0.92, stage >= 5);
      if (stage === 5) plant += bloom(108, 104, 0.95);
    }
  }
  // O vaso vem depois das folhas para cobrir a parte de baixo do caule.
  plant += `
    <path d="M70 165h80v31h-4v13h-9v7H85v-7h-9v-13h-6z" fill="#a99bb8"/>
    <path d="M74 167h65v30h-5v10h-8v5H88v-8h-7v-13h-7z" fill="#ddd0c2"/>
    <path d="M80 175h46v23h-7v7H92v-7H80z" fill="#eee3c8"/>
    <path d="M65 153h90v7h5v13h-5v7H65v-7h-5v-13h5z" fill="#b5a7c2"/>
    <path d="M65 151h90v6h5v10h-7v6H67v-6h-7v-10h5z" fill="#eee3cf"/>
    <path d="M70 153h80v5h6v6h-8v4H72v-4h-8v-6h6z" fill="#665049"/>
    <path d="M77 154h64v4h9v5H72v-5h5z" fill="#382b2c"/>
    <path d="M79 155h17v4H79zm41 6h17v3h-17z" fill="#7c5d49"/>
  `;
  // Estes detalhes ficam por cima da terra, por isso são desenhados por último.
  if (stage === 0)
    plant +=
      '<path d="M104 157h5v-3h9v5h-4v5h-10z" fill="#d8b383"/><path d="M109 155h7v3h-7z" fill="#f0d7a9"/>';
  else plant += '<path d="M108 148h5v17h-5z" fill="#648846"/>';
  return plant;
}
export function plantSvg(stage, label = 'Hortênsia em um vaso de cerâmica') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 236" role="img" aria-label="${label}" shape-rendering="crispEdges">${plantMarkup(stage)}</svg>`;
}
