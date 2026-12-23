// Every viewer-facing line on the landing page lives here. Components wire these in and never
// paraphrase them. Change a line only with the owner's approval, and only to say what the app does.
// design/landing/design-package.md keeps the first wording, as history.
//
// EXAMS is the one switch for availability: to show a level as coming soon, set its `open` to
// false. The hero label, the What's inside badges, the FAQ and the footer all follow it.
// The landing page is static, so this is set by hand to match the catalog's open levels.
// Each entry also carries the What's inside card copy: the level's name, the audience line,
// an optional note (empty means none), and the four subject names.
// No generated image or video names an exam, so no asset needs regenerating.

import type { ExamLevel } from '#lib/types.js';

export const EXAMS: Record<
	ExamLevel,
	{
		open: boolean;
		name: string;
		/** The name inside a sentence: "college", "high school" */
		short: string;
		audience: string;
		note: string;
		subjects: readonly string[];
	}
> = {
	college: {
		open: true,
		name: 'College entrance',
		short: 'college',
		audience: 'For Grade 12 students.',
		note: '',
		subjects: ['Math', 'Science', 'Reading Comprehension', 'Language Proficiency']
	},
	high_school: {
		open: true,
		name: 'High school entrance',
		short: 'high school',
		audience: 'For Grade 6 pupils.',
		note: '',
		subjects: ['Science', 'Math', 'English', 'Abstract Reasoning']
	}
};

const LEVEL_IDS = Object.keys(EXAMS) as ExamLevel[];
const openLevels = LEVEL_IDS.filter((id) => EXAMS[id].open);
const soonLevels = LEVEL_IDS.filter((id) => !EXAMS[id].open);

/** "college entrance" or "college and high school entrance" */
const entrance = (ids: ExamLevel[]) => `${ids.map((id) => EXAMS[id].short).join(' and ')} entrance`;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "college and high school entrance", for use inside a sentence */
export const OPEN_LEVELS = entrance(openLevels);
const SOON_LEVELS = soonLevels.length ? entrance(soonLevels) : '';

/** Small label above the hero headline (which already says "mock exams"); fits one line at 320px. */
export const EXAM_LABEL = SOON_LEVELS
	? `${capital(OPEN_LEVELS)} · ${capital(SOON_LEVELS)} coming soon`
	: capital(OPEN_LEVELS);

export const CTA = {
	primary: 'Start a free mock exam',
	micro: 'Free account. Just an email and a password.',
	tryFirst: 'Try one question first',
	logIn: 'Log in',
	signUp: 'Sign up'
} as const;

/**
 * Hero caption bands. Ranges are scroll progress 0..1 through the pinned hero,
 * timed to the approved footage (hero-v2): drawings pass in the first third,
 * the yellow oval rises in from about 0.30 and rests from about 0.90.
 * Starting points: the flick test may move them.
 */
export const HERO_BANDS = [
	{
		range: [0, 0.18],
		entrance: 'drift',
		label: EXAM_LABEL,
		title: 'Free mock entrance exams.',
		sub: 'Nothing to buy. Nothing to ask your parents for.'
	},
	{
		range: [0.21, 0.37],
		entrance: 'blur',
		title: 'No PDF to hunt for. No dead links. It runs right in your browser.'
	},
	{
		range: [0.41, 0.58],
		entrance: 'scatter',
		title: "Every exam is new. Questions you haven't seen come first."
	},
	{
		range: [0.62, 0.79],
		entrance: 'rise',
		title: 'See which topics you missed, subject by subject.'
	}
] as const;

export const HERO_SETTLE = {
	range: [0.84, 1],
	line: 'Take a mock exam. Check your mistakes. Take another.',
	sub: 'Each new exam gives you more questions from your weak topics.'
} as const;

/** Phones, portrait tablets, reduced motion, Save-Data, and a failed video. */
export const STATIC_HERO = {
	label: EXAM_LABEL,
	title: 'Free mock entrance exams.',
	sub: "Nothing to buy. Nothing to ask your parents for. Each exam starts with questions you haven't seen."
} as const;

export const TRY_QUESTION = {
	heading: 'Try one question from our college entrance bank',
	itemNumber: 7,
	check: 'Check answer',
	right: (topic: string) => `Correct. This was a ${topic} question.`,
	wrong: (key: string, topic: string) => `Not this one. The answer is ${key}. Topic: ${topic}.`,
	after:
		'In a mock exam, your results show every topic like this. Your next exam gives you more of the ones you missed.'
} as const;

export const HOW_IT_WORKS = {
	heading: 'How it works',
	intro: 'The loop many entrance exam takers already use. We just set it up for you.',
	steps: [
		{
			title: 'Take a mock exam.',
			text: 'Pick a full mock exam or one subject, with 10 to 60 questions per subject. Shade your answers like on the real answer sheet. The timer is there if you want it.'
		},
		{
			title: 'Check your mistakes.',
			text: 'See your score for each subject and each topic, then retry the questions you got wrong.'
		},
		{
			title: 'Take another.',
			text: 'Your next exam gives you more questions from the topics you missed, with new questions before any repeats.'
		}
	]
} as const;

export const WHY_DIFFERENT = {
	heading: 'Practice makes perfect',
	intro:
		'You get better by answering many new questions, not by rereading the same few. Here, the questions keep coming.',
	points: [
		{
			title: 'A new exam every time.',
			text: "Each mock uses questions you haven't answered before it repeats any. When you've done them all, it brings back the ones you saw longest ago."
		},
		{
			title: 'It follows your weak topics.',
			text: 'Miss a lot of Geometry, and your next exam gives you more Geometry. Learn has short lessons on it too.'
		},
		{
			title: 'Checked questions.',
			text: 'Questions come from published reviewers, and each one was checked.'
		},
		{
			title: 'Free, with no catch.',
			text: 'No trial clock, no card, no ads. Your email and a password are all you need.'
		}
	]
} as const;

export const WHATS_INSIDE = {
	heading: "What's inside",
	intro:
		'Two levels, four subjects each. A full mock exam has 60 questions per subject. You can answer up to 1,200 questions a day.',
	badge: (open: boolean) => (open ? 'Open now' : 'Coming soon')
} as const;

const soonFaq = SOON_LEVELS
	? {
			q: `When is ${SOON_LEVELS} coming?`,
			a: 'Its question bank is still being prepared. We will open it when the questions are ready.'
		}
	: null;

export const FAQ = {
	heading: 'Questions students ask',
	items: [
		{
			q: 'Is it really free?',
			a: "Yes. There is nothing to buy and no trial that runs out. You don't need to ask your parents for money."
		},
		{
			q: 'Is this the real entrance exam?',
			a: 'No. We are not part of UP, PSHS or DOST. The mock exams follow the same four subjects and the same kind of answer sheet, so practice feels close to test day.'
		},
		{
			q: 'Will it teach me the lessons?',
			a: 'Yes, the main ideas. Learn has short lessons of about five minutes for every topic, with examples to try, and it brings back questions you got wrong. For the full lessons, keep your books and notebooks beside you.'
		},
		{
			q: 'Do I need to download anything?',
			a: 'No. It runs in your browser, on a phone or a computer. There is no PDF or app to find.'
		},
		{
			q: 'Where do the questions come from?',
			a: 'From published reviewer books and free online reviewers, and each one was checked. Your answer review shows where each question comes from, and the terms of use list every source. The lessons in Learn use our own examples.'
		},
		{
			q: 'What do you need from me?',
			a: 'Only an email and a password. No name, school or phone number.'
		},
		...(soonFaq ? [soonFaq] : [])
	]
} as const;

export const CLOSING = {
	line: 'Your first mock exam is free. So is every one after it.',
	sub: 'Start now, and see your weak topics after one exam.'
} as const;

export const FOOTER = {
	blurb: `Free ${OPEN_LEVELS} mock exams for Filipino students${SOON_LEVELS ? `, with ${SOON_LEVELS} coming soon` : ''}. Not affiliated with UP, PSHS or DOST.`
} as const;

/** Section ids, in page order. The oval strip links to these. */
export const SECTIONS = [
	{ id: 'top', name: 'Start' },
	{ id: 'try', name: 'Try a question' },
	{ id: 'how', name: 'How it works' },
	{ id: 'why', name: 'Practice makes perfect' },
	{ id: 'inside', name: "What's inside" },
	{ id: 'faq', name: 'Questions' },
	{ id: 'start', name: 'Start free' }
] as const;

/**
 * Where the chalk oval rests in the final frame of hero-scrub.mp4 (1920x1072),
 * as fractions of the frame. The signature overlay maps this through object-fit: cover.
 * Fitted from hero-end.png (filled-region moments): centre (0.638, 0.615), axes about
 * 388 x 215 px, tilted about -11deg (-12.5 covers the egg-shaped rim best on screen). w/h are the overlay box, sized so its rim covers the chalk halo.
 */
export const OVAL_IN_FRAME = {
	cx: 0.638,
	cy: 0.616,
	w: 0.222,
	h: 0.234,
	rotateDeg: -12.5
} as const;
