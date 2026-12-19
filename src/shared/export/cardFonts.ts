import archivo from '../../assets/fonts/archivo.woff2?inline';
import geistMono from '../../assets/fonts/geist-mono.woff2?inline';

/** An image cannot use the fonts of the page, so the file carries them. Loaded only when a card is saved. */
export const cardFontCss = `@font-face{font-family:Archivo;src:url(${archivo}) format("woff2");font-weight:400 700;font-stretch:75% 125%}@font-face{font-family:"Geist Mono";src:url(${geistMono}) format("woff2");font-weight:100 900}`;
