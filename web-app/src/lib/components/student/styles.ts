// Class strings for the reference's pill buttons and quiet card links, used with shadcn Button / <a>.

/** Ink pill button from design/reference (.btn.dark), sized for a 44px tap target. With large text on a
    phone its words wrap, so it is never wider than its card. */
export const pill =
	'h-auto min-h-11 max-w-full rounded-full px-5 text-center whitespace-normal has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 active:scale-[0.97] transition-[transform,background-color,box-shadow] duration-150 ease-spring';

/** Quiet text link in a card heading row (.link in the reference). */
export const cardLink =
	'-my-1.5 -mr-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground';
