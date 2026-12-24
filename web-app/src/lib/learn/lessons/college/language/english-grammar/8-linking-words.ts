import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/8-linking-words',
	steps: [
		{
			id: 'straight-or-turn',
			type: 'card',
			title: 'Straight on, or a turn?',
			body: [
				'Before you look at the options, cover the blank and read the two ideas. Does the second one go on in the same direction, or does it turn around?',
				'That one decision often removes two options. Then ask what is left: does it add, give a cause, or set a condition?'
			],
			board: [
				'adds: moreover, furthermore',
				'result: hence, consequently',
				'turns: nevertheless, whereas',
				'condition: unless, provided that'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: expect, then check',
			hint: 'What usually happens to weak things in a flood?',
			problem: 'The old bridge looked weak;\n___, it survived the flood.',
			lines: [
				{ text: 'weak → it should fall', note: 'Say what you expect after the first idea' },
				{ text: 'it survived', note: 'The opposite happened, so there is a turn' },
				{
					text: 'The old bridge looked weak; nevertheless, it survived the flood.',
					note: '“Nevertheless” means “in spite of that”'
				},
				{
					text: 'The old bridge looked weak; hence, it was closed.',
					note: 'With the result you expect, there is no turn'
				}
			]
		},
		{
			id: 'sort-links',
			type: 'sort',
			title: 'What job does it do?',
			hint: 'Try each word in place of “also”, “but” or “so”. Which one keeps the meaning?',
			groups: ['Adds (also)', 'Turns (but)', 'Result (so)'],
			items: [
				{ text: 'moreover', group: 0 },
				{ text: 'nevertheless', group: 1 },
				{ text: 'consequently', group: 2 },
				{ text: 'whereas', group: 1 },
				{ text: 'furthermore', group: 0 },
				{ text: 'hence', group: 2 }
			],
			why: '“Whereas” sets two facts side by side to show a difference: the coast is hot, whereas the hills are cool. “Moreover” sounds like a turn, but it only adds more.'
		},
		{
			id: 'what-follows',
			type: 'card',
			title: 'What comes right after?',
			body: [
				'Two links can mean the same and still not fit the same blank. **Although** and **because** need a subject and a verb after them.',
				'**Despite** and **because of** need only a noun, or a word with -ing.'
			],
			board: ['although it rained\ndespite the rain', 'because it rained\nbecause of the rain']
		},
		{
			id: 'old-age',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'First: is it a turn? Then look at what follows the blank. Is there a verb before the comma?',
			board: ['___ his old age, Lolo still climbs the hill every morning.'],
			options: ['Although', 'Despite', 'Because of', 'Nevertheless'],
			answer: 1,
			why: 'Old age and climbing pull in opposite directions, so it is a turn. “His old age” has no verb, so “although” does not fit. It would need “although he is old”.'
		},
		{
			id: 'cheap-plan',
			type: 'solve',
			title: 'Two blanks, one by one',
			problem: 'The plan was cheap, ___ the\ntown rejected it ___ it\nwould harm the reef.',
			lines: [
				{
					text: 'cheap, yet the town rejected it',
					note: 'People like cheap plans, so this is a turn',
					ask: {
						options: [
							'cheap, so the town rejected it',
							'cheap, for the town rejected it',
							'cheap, yet the town rejected it',
							'cheap, or the town rejected it'
						],
						answer: 2,
						hint: 'Is a low price a reason to say yes or a reason to say no?',
						why: 'A cheap plan is welcome, so rejecting it is the opposite of what you expect. “So” would make the low price the reason.'
					}
				},
				{
					text: 'because it would harm the reef.',
					note: 'The harm explains why they said no',
					ask: {
						options: [
							'because it would harm the reef.',
							'although it would harm the reef.',
							'unless it would harm the reef.',
							'so that it would harm the reef.'
						],
						answer: 0,
						hint: 'Ask “why did they reject it?” Does the last part answer?',
						why: 'The harm is the reason. “So that” gives a purpose, and nobody rejects a plan in order to harm a reef.'
					}
				}
			]
		},
		{
			id: 'conditions',
			type: 'card',
			title: 'Three kinds of “if”',
			body: [
				'**Unless** means “if not”. **Provided that** means “only if”. **Otherwise** means “if you do not do that”, and it comes after the advice.',
				'To test one, put its meaning into the blank and read the sentence again.'
			],
			board: [
				'Leave now; otherwise,\nyou will miss the boat.',
				'You may go, provided that\nan adult goes with you.'
			]
		},
		{
			id: 'tent',
			type: 'question',
			title: 'Which words fit the blank?',
			hint: 'Does the owner want the tent back? Put “if not” and then “only if” into the blank.',
			board: ['You may borrow the tent ___ you return it by Monday.'],
			options: ['unless', 'whereas', 'provided that', 'otherwise'],
			answer: 2,
			why: 'Returning it is the condition: only if you return it. “Unless” would lend the tent only to people who do not bring it back.'
		},
		{
			id: 'second-guide',
			type: 'question',
			title: 'The link picks the word',
			hint: 'What does “whereas” tell you about the two guides? Now find the opposite of the key word.',
			board: ['Whereas the first guide was careless, the second was ___.'],
			options: ['forgetful', 'reckless', 'popular', 'thorough'],
			answer: 3,
			why: '“Whereas” promises a difference, so look for the opposite of careless. Reckless and forgetful go the same way, and popular has nothing to do with care.'
		},
		{
			id: 'no-sooner',
			type: 'flashcard',
			title: 'Find the partner',
			hint: '“Sooner” compares two times. Which small word follows bigger, better and later?',
			front: 'No sooner had we sat down\n___ the lights went out.',
			back: 'than',
			note: 'More pairs: hardly … when, so … that, whether … or, as … as. We were so tired that we slept at once.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'For each link, check two things: its job, and what stands right after it.',
			lines: [
				'The market was hot; moreover, it was crowded.',
				'Despite it was noon, no one went home.',
				'Some sold fish, whereas others sold fruit.',
				'It closed early because of the storm.'
			],
			answer: 1,
			fix: 'Although it was noon, no one went home.',
			why: '“It was noon” has a subject and a verb, so it needs “although”. “Despite the noon heat” would be right too. “Because of the storm” is fine: only a noun follows.'
		},
		{
			id: 'steep-road',
			type: 'question',
			title: 'Which pair fits the blanks?',
			hint: 'Is a short road a reason to avoid it? For the second blank, look at what follows: is there a verb?',
			board: ['___ the new road is shorter, drivers avoid it ___ its steep curves.'],
			options: [
				'Although … because of',
				'Because … despite',
				'Although … because',
				'Since … due to'
			],
			answer: 0,
			why: 'Shorter should attract drivers, so the first blank is a turn. The curves are the reason, and “its steep curves” has no verb, so it is “because of”.'
		}
	]
} satisfies Lesson;
