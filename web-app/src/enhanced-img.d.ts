// `?enhanced` imports with extra directives in front (for example `?imgSizes=50vw&enhanced`, which
// makes width-based srcsets like `<enhanced:img sizes>` does). The package only types `*?enhanced`.
declare module '*&enhanced' {
	import type { Picture } from 'vite-imagetools';

	const value: Picture;
	export default value;
}
