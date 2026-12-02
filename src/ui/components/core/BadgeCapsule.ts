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
  const borderClass = opts.borderColorClass || 'border-[var(--border-subtle)]';
  const extra = opts.extraClasses || '';

  const innerHTML = `
    <span class="flex items-center justify-center shrink-0">${opts.icon}</span>
    <span id="${opts.valueId}" class="font-mono font-black text-xs leading-none">${opts.initialValue}</span>
  `;

  const tag = opts.isButton ? 'button' : 'div';
  const tagType = opts.isButton ? 'type="button"' : '';

  return `
    <${tag} id="${opts.id}" ${tagType} ${titleAttr} ${i18nAttr} class="bg-[var(--surface-pill)] ${textClass} border ${borderClass} h-9 min-h-[36px] px-2.5 rounded-xl font-mono font-black text-xs shadow-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-transform ${extra}">
      ${innerHTML}
    </${tag}>
  `;
}
