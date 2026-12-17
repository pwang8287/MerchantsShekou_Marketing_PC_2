export function token(name: string) { return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim(); }
export const palette = () => Array.from({length:7}, (_,i)=>token(`color-channel-${i+1}`));
export const bubblePalette = () => Array.from({length:16}, (_,i)=>token(`color-bubble-${i+1}`));
export function themeTokens() { return { colorPrimary:token('color-primary'), colorText:token('color-text'), colorTextSecondary:token('color-muted'), colorBorder:token('color-border'), colorBgContainer:token('color-surface'), fontFamily:token('font-sans'), fontSize:fontSize('control'), fontSizeSM:fontSize('xs'), fontSizeLG:fontSize('sm'), fontSizeXL:fontSize('base'), fontSizeHeading1:fontSize('metric'), fontSizeHeading2:fontSize('xl'), fontSizeHeading3:fontSize('base'), fontSizeHeading4:fontSize('sm'), fontSizeHeading5:fontSize('sm'), lineHeight:1.5, borderRadius:4, controlHeight:36 }; }

export function fontSize(size:string){return Number.parseFloat(token(`font-size-${size}`))||12;}
