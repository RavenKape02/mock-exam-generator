// Per-user pages render only in the browser, where the Clerk session is. The build still
// writes an empty shell for each static path; the page fills in after sign-in.
export const ssr = false;
