// Every viewer-facing line on the landing page lives here, verbatim from
// design/landing/design-package.md. Components wire these in and never paraphrase them.
//
// EXAMS is the one switch for availability: when PSHS NCE opens, set its `open` to true.
// The hero label, the phone hero, the What's inside badges and the FAQ all follow it.
// Each entry also carries the What's inside card copy: the audience line, an optional
// note (empty means none), and the four subject names as the design package prints them.
// No generated image or video names an exam, so no asset needs regenerating.

export type ExamId = 'UPCAT' | 'PSHS NCE';

export const EXAMS: Record<
	ExamId,
	{ open: boolean; audience: string; note: string; subjects: readonly string[] }
> = {
	UPCAT: {
		open: true,
		audience: 'For Grade 12 students.',
		note: '',
		subjects: ['Math', 'Science', 'Reading Comprehension', 'Language Proficiency']
	},
	'PSHS NCE': {
		open: false,
		audience: 'For Grade 6 pupils.',
		note: 'Its question bank is still being prepared.',
		subjects: ['Science', 'Math', 'English', 'Abstract Reasoning']
	}
};

const openExams = (Object.keys(EXAMS) as ExamId[]).filter((id) => EXAMS[id].open);
const soonExams = (Object.keys(EXAMS) as ExamId[]).filter((id) => !EXAMS[id].open);
const allOpen = soonExams.length === 0;

/** "UPCAT" or "UPCAT and PSHS NCE" */
const openList = openExams.join(' and ');

/** Small label above the hero headline. */
export const EXAM_LABEL = allOpen
	? `${openList} mock exams`
	: `${openList} mock exams · ${soonExams.join(' and ')} coming soon`;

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
		title: `Free ${openList} mock exams.`,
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
		title: "Every exam is new. Only questions you haven't seen yet."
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
	title: `Free ${openList} mock exams.`,
	sub: "Nothing to buy. Nothing to ask your parents for. Every exam uses questions you haven't seen yet."
} as const;

export const TRY_QUESTION = {
	heading: 'Try one question from our UPCAT bank',
	itemNumber: 7,
	check: 'Check answer',
	right: (topic: string) => `Correct. This was a ${topic} question.`,
	wrong: (key: string, topic: string) => `Not this one. The answer is ${key}. Topic: ${topic}.`,
	after:
		'In a mock exam, your results show every topic like this. Your next exam gives you more of the ones you missed.'
} as const;

export const HOW_IT_WORKS = {
	heading: 'How it works',
	intro: 'The loop many UPCAT takers already use. We just set it up for you.',
	steps: [
		{
			title: 'Take a mock exam.',
			text: 'Pick the full UPCAT or one subject, with 10 to 60 questions per subject. Shade your answers like on the real answer sheet. The timer is there if you want it.'
		},
		{
			title: 'Check your mistakes.',
			text: 'See your score for each subject and each topic. You know right away where you lost points.'
		},
		{
			title: 'Take another.',
			text: 'Your next exam gives you more questions from the topics you missed, and none you have seen before.'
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
			text: "Each mock is built from questions you haven't answered yet. You can't memorise your way through it."
		},
		{
			title: 'It follows your weak topics.',
			text: 'Miss a lot of Geometry, and your next exam gives you more Geometry.'
		},
		{
			title: 'Checked questions.',
			text: 'Questions come from a hand-checked bank, plus new ones that a second check has to pass first.'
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
		'Two entrance exams, four subjects each. A full mock exam has 60 questions per subject. You can answer up to 1,200 questions a day.',
	badge: (open: boolean) => (open ? 'Open now' : 'Coming soon')
} as const;

const pshsFaq = EXAMS['PSHS NCE'].open
	? null
	: {
			q: 'When is PSHS NCE coming?',
			a: 'Its question bank is still being prepared. We will open it when the questions are ready.'
		};

export const FAQ = {
	heading: 'Questions students ask',
	items: [
		{
			q: 'Is it really free?',
			a: "Yes. There is nothing to buy and no trial that runs out. You don't need to ask your parents for money."
		},
		{
			q: 'Is this the real UPCAT?',
			a: 'No. We are not part of UP, PSHS or DOST. The mock exams follow the same four subjects and the same kind of answer sheet, so practice feels close to test day.'
		},
		{
			q: 'Will it teach me the lessons?',
			a: 'No. It is the practice-test half of your review. Use it beside your books and notebooks to find what to study next.'
		},
		{
			q: 'Do I need to download anything?',
			a: 'No. It runs in your browser, on a phone or a computer. There is no PDF or app to find.'
		},
		{
			q: 'Where do the questions come from?',
			a: 'From a question bank that people checked by hand, plus new questions that must pass a second check before you see them.'
		},
		{
			q: 'What do you need from me?',
			a: 'Only an email and a password. No name, school or phone number.'
		},
		...(pshsFaq ? [pshsFaq] : [])
	]
} as const;

export const CLOSING = {
	line: 'Your first mock exam is free. So is every one after it.',
	sub: 'Start now, and see your weak topics after one exam.'
} as const;

export const FOOTER = {
	blurb: `Free ${openList} mock exams for Filipino students${allOpen ? '' : `, with ${soonExams.join(' and ')} coming soon`}. Not affiliated with UP, PSHS or DOST.`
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
