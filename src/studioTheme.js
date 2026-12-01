export const velvetOptions = [
  ['plum', 'Binafsha'], ['navy', 'To‘q ko‘k'], ['pine', 'Zumrad'], ['wine', 'Bordo'],
];

export const fontOptions = [
  ['classic', 'Klassik'], ['orbitron', 'Orbitron'], ['oxanium', 'Oxanium'], ['rajdhani', 'Rajdhani'],
];

export function studioTheme(input) {
  const choose = (value, options) => options.some(([id]) => id === value) ? value : options[0][0];
  return { velvet: choose(input?.velvet, velvetOptions), font: choose(input?.font, fontOptions) };
}
