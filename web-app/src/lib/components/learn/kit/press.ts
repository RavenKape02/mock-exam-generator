/** The shortest a press shows, in ms: a quick tap would otherwise end before the eye sees it. */
const SHOWN = 50;

/**
 * Attach to a `.key` (app.css): it goes down as the finger lands, not on release. The state is a
 * `data-down` attribute, not a class, so a change to the element's own classes can't cut it short.
 */
export function press(node: HTMLElement) {
	let timer: ReturnType<typeof setTimeout>;
	let since = 0;

	function up() {
		window.removeEventListener('pointerup', up);
		window.removeEventListener('pointercancel', up);
		timer = setTimeout(
			() => node.removeAttribute('data-down'),
			Math.max(0, SHOWN - (performance.now() - since))
		);
	}

	function down(event: PointerEvent) {
		if (event.button !== 0) return;
		clearTimeout(timer);
		since = performance.now();
		node.setAttribute('data-down', '');
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	}

	node.addEventListener('pointerdown', down);
	return () => {
		clearTimeout(timer);
		node.removeEventListener('pointerdown', down);
		window.removeEventListener('pointerup', up);
		window.removeEventListener('pointercancel', up);
	};
}
