// Marketing and auth pages are built as static HTML. Per-user layouts turn off server
// rendering, so they prerender an empty shell, and pages with runtime ids are not prerendered.
export const prerender = true;
export const trailingSlash = 'never';
