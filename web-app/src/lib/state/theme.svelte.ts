// Light or dark. app.html applies the saved choice before the first paint; this keeps it in step
// with the page and saves a new choice in localStorage.

export type ThemeName = 'light' | 'dark';

const KEY = 'oplan-theme';

class Theme {
	current = $state<ThemeName>('light');

	/** Read the theme that app.html already applied before the first paint. */
	sync() {
		this.current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
	}

	set(name: ThemeName) {
		this.current = name;
		document.documentElement.classList.toggle('dark', name === 'dark');
		try {
			localStorage.setItem(KEY, name);
		} catch {
			// Private mode or blocked storage: the theme still applies for this visit.
		}
	}

	toggle() {
		this.set(this.current === 'dark' ? 'light' : 'dark');
	}
}

export const theme = new Theme();
