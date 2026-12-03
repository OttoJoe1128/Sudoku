export interface CapsuleOptions {
  id: string;
  icon: string;
  valueId: string;
  initialValue: string | number;
  textColorClass?: string;
  borderColorClass?: string;
  title?: string;
  i18nTitleKey?: string;
  extraClasses?: string;
  isButton?: boolean;
}

export function renderBadgeCapsule(opts: CapsuleOptions): string {
  const titleAttr = opts.title ? `title="${opts.title}"` : '';
  const i18nAttr = opts.i18nTitleKey ? `data-i18n-title="${opts.i18nTitleKey}"` : '';
  const textClass = opts.textColorClass || 'text-[var(--accent-gold-text)]';
  const extra = opts.extraClasses || '';

  const innerHTML = `
    <span class="flex items-center justify-center shrink-0 drop-shadow-sm">${opts.icon}</span>
    <span id="${opts.valueId}" class="font-mono font-black text-xs sm:text-sm leading-none drop-shadow-sm">${opts.initialValue}</span>
  `;

  const tag = opts.isButton ? 'button' : 'div';
  const tagType = opts.isButton ? 'type="button"' : '';

  return `
    <${tag} id="${opts.id}" ${tagType} ${titleAttr} ${i18nAttr} class="bg-transparent border-0 shadow-none px-1 sm:px-1.5 py-1 min-h-[36px] ${textClass} font-mono font-black text-xs sm:text-sm flex items-center justify-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-transform ${opts.isButton ? 'hover:scale-105' : ''} ${extra}">
      ${innerHTML}
    </${tag}>
  `;
}
