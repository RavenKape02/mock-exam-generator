import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/9-good-or-well',
	steps: [
		{
			id: 'swap-in-is',
			type: 'card',
			title: 'Swap in “is”',
			body: [
				'“The cloth feels soft.” Put “is” in place of the verb: the cloth is soft. It works, so “feels” is a **linking verb** here, and an adjective follows.',
				'“The tailor feels the cloth carefully.” The tailor is the cloth carefully? That breaks. The tailor does something, so an adverb tells how.'
			],
			board: ['“is” works → adjective:\nfeels soft', '“is” breaks → adverb:\nfeels it carefully']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: looked',
			hint: 'What did Ana do with her eyes?',
			problem: 'Ana looked (careful /\ncarefully) at the old map.',
			lines: [
				{ text: '✗ Ana was … at the old map', note: 'Swap in “was”. The sentence breaks' },
				{ text: 'looked at = used her eyes', note: 'So here it is an action' },
				{ text: 'Ana looked carefully at the old map.', note: 'How did she look? Use the adverb' },
				{
					text: 'Ana looked tired.',
					note: 'Same verb, but “Ana was tired” works: adjective'
				}
			]
		},
		{
			id: 'sort-quiet',
			type: 'sort',
			title: 'Quiet or quietly?',
			hint: 'Put is, was or be in place of the verb. Does the sentence still make sense?',
			groups: ['quiet', 'quietly'],
			items: [
				{ text: 'The hall seemed ___.', group: 0 },
				{ text: 'He closed the door ___.', group: 1 },
				{ text: 'The sea grew ___.', group: 0 },
				{ text: 'She sang the song ___.', group: 1 },
				{ text: 'Please stay ___.', group: 0 },
				{ text: 'Lolo turned the page ___.', group: 1 }
			],
			why: 'Seem, grow, stay, become and remain can link, just like look and feel: the sea was quiet, please be quiet. To close a door, sing a song or turn a page is an action.'
		},
		{
			id: 'well-and-bad',
			type: 'card',
			title: 'Well, bad and badly',
			body: [
				'**Well** is usually the adverb of good. But it is an adjective when it means “healthy”: I am well.',
				'For feelings, say “I feel bad”. You are sorry or sick, so the word describes you. “I feel badly” would say that your sense of touch is poor.'
			],
			board: ['He plays chess well. (how)', 'He looks well. (healthy)', 'I feel bad about it.']
		},
		{
			id: 'soup',
			type: 'solve',
			title: 'Your turn: the soup',
			problem: 'The soup tastes ___.\nMama seasoned it ___.\n(good / well)',
			lines: [
				{
					text: 'The soup tastes good.',
					note: 'The soup is good: “is” works',
					ask: {
						options: ['The soup tastes good.', 'The soup tastes well.', 'The soup tastes nicely.'],
						answer: 0,
						hint: 'Is the soup doing any tasting? Swap in “is”.',
						why: 'The word describes the soup, so it is an adjective. “Tastes well” would make the soup the one that tastes the food.'
					}
				},
				{
					text: 'Mama seasoned it well.',
					note: 'It tells how she seasoned it',
					ask: {
						options: [
							'Mama seasoned it good.',
							'Mama seasoned it well.',
							'Mama seasoned it goodly.'
						],
						answer: 1,
						hint: 'Now somebody does something. Does the word describe Mama, or what she did?',
						why: 'To season is an action, so it needs the adverb. The adverb of good is “well”, never “goodly”.'
					}
				}
			]
		},
		{
			id: 'two-meanings',
			type: 'card',
			title: 'When -ly changes the word',
			body: [
				'Hard, late and near can already be adverbs: work hard, come late. Add -ly and you get a different word.',
				'So when both forms are offered, do not ask which one looks like an adverb. Ask which meaning fits.'
			],
			board: ['hardly = almost not', 'lately = in recent days', 'nearly = almost']
		},
		{
			id: 'full-jeepney',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Was there much room to move, or almost none?',
			board: ['The jeepney was so full that we could ___ move our arms.'],
			options: ['hard', 'harder', 'lately', 'hardly'],
			answer: 3,
			why: '“Hardly” means almost not. It already carries a “not”, so “could not hardly move” would say it twice.'
		},
		{
			id: 'far-and-few',
			type: 'card',
			title: 'Distance, number, amount',
			body: [
				'In careful English, **farther** is for real distance, and **further** means “more” or “extra”.',
				'**Fewer** goes with things you count, and **less** with an amount. Money, time and distance count as one amount: less than ₱500, less than two hours.'
			],
			board: ['farther down the road', 'further questions', 'fewer coins, less money']
		},
		{
			id: 'school-river',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'Which blank can you measure in meters? Which one means “extra”?',
			board: ['The new school is ___ from the river and needs no ___ repairs.'],
			options: ['farther, further', 'further, farther', 'farthest, further', 'farther, farthest'],
			answer: 0,
			why: 'The first is a real distance and the second means “no more repairs”. “Farthest” would need three or more places and “the” before it.'
		},
		{
			id: 'less-than',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'For each one, ask: do we count single things, or measure one amount?',
			options: [
				'Less people came to the plaza today.',
				'The new lamp uses fewer electricity.',
				'The trip takes less than three hours.',
				'We made less mistakes this time.'
			],
			answer: 2,
			why: 'Three hours is one stretch of time, so “less” is right even with a number. People and mistakes are counted: fewer. Electricity is an amount: less.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Check each verb with the “is” test. Then count what is being compared.',
			lines: [
				'The air feels cool up here.',
				'Our guide speaks Ilocano well.',
				'Of the two trails, this one is the steepest.',
				'We have walked farther than we planned.'
			],
			answer: 2,
			fix: 'Of the two trails, this one is the steeper.',
			why: 'With two, use the -er form, even after “the”. The -est form needs three or more. “Feels cool” passes the “is” test.'
		},
		{
			id: 'nena-class',
			type: 'question',
			title: 'Which comparison is right?',
			hint: 'Nena is in her class too. Can she be taller than herself?',
			options: [
				'Nena is taller than anyone in her class.',
				'Nena is taller than anyone else in her class.',
				'Nena is more taller than her classmates.',
				'Nena is the taller of the ten girls.'
			],
			answer: 1,
			why: '“Anyone in her class” includes Nena, so add “else”. It is the same with things: longer than any other river. “More taller” compares twice, and with ten girls you need “tallest”.'
		}
	]
} satisfies Lesson;
