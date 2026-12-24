import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/6-prepositions',
	steps: [
		{
			id: 'look-left',
			type: 'card',
			title: 'Look left, then right',
			body: [
				[
					'In Filipino, ',
					{ fil: 'sa' },
					' can do the work of in, on, at and to. English splits that work among many **prepositions**, so translating does not help.'
				],
				'Look left first. Often the word before the blank has already chosen: we comply **with** a rule, never “to” it. If nothing there chooses, look right, at the time or place.'
			],
			board: ['1. Left: a fixed pair?', '2. Right: a time or place?', '3. Or is nothing needed?']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: who chooses?',
			hint: 'Compare the two last lines. What changed besides the verb?',
			problem: 'Mr. Lim is capable ___\nfixing any engine.',
			lines: [
				{ text: 'capable ___', note: 'Look left. This word has a fixed partner' },
				{ text: 'capable of fixing', note: 'The pair is “capable of”, and then an -ing form' },
				{
					text: 'Mr. Lim is capable of fixing any engine.',
					note: 'Read it whole'
				},
				{
					text: 'Mr. Lim is able to fix any engine.',
					note: '“Able” means the same but has another partner'
				}
			]
		},
		{
			id: 'sort-pairs',
			type: 'sort',
			title: 'Which partner fits?',
			hint: 'Say each one aloud with all three words. Careful: “superior” does not follow the pattern of “better”.',
			groups: ['of', 'to', 'with'],
			items: [
				{ text: 'deprived ___ sleep', group: 0 },
				{ text: 'superior ___ the old one', group: 1 },
				{ text: 'cope ___ stress', group: 2 },
				{ text: 'consist ___ six parts', group: 0 },
				{ text: 'allergic ___ shrimp', group: 1 },
				{ text: 'comply ___ the law', group: 2 }
			],
			why: '“Superior than” is a common mistake. Superior, inferior and similar take “to”; only words like better and bigger take “than”. The verb “consist” always needs “of” before the parts.'
		},
		{
			id: 'none-needed',
			type: 'card',
			title: 'When nothing is needed',
			body: [
				'Some verbs go straight to the thing: discuss a plan, enter a room, request a copy. Adding about, into or for is a common mistake.',
				'The nouns are different. They do take a partner: a discussion about the plan, a request for a copy.'
			],
			board: ['discuss, mention, enter,\nreach, request, emphasize', '+ the thing itself']
		},
		{
			id: 'request',
			type: 'solve',
			title: 'Verb here, noun there',
			problem: 'Let us discuss ___ the\nrequest ___ more water.',
			lines: [
				{
					text: 'Let us discuss the request',
					note: '“Discuss” goes straight to the thing',
					ask: {
						options: [
							'Let us discuss about the request',
							'Let us discuss on the request',
							'Let us discuss the request'
						],
						answer: 2,
						hint: 'Put “talk about” in place of “discuss”. How much of it is already inside that one word?',
						why: '“Discuss” already means “talk about”, so the “about” is inside it. The noun is different: a discussion about the request.'
					}
				},
				{
					text: 'for more water.',
					note: '“Request” is a noun here, so it has a partner',
					ask: {
						options: ['for more water.', 'of more water.', 'more water.', 'to more water.'],
						answer: 0,
						hint: 'Is “request” the action here, or a thing that somebody made?',
						why: 'The noun pairs with “for”: a request for water. Only the verb stands alone: they request more water.'
					}
				}
			]
		},
		{
			id: 'point-line-area',
			type: 'card',
			title: 'If the right side decides',
			picture: {
				alt: 'Three small drawings: a dot, a dot on a line, and a dot inside a box.',
				draw: [
					{ circle: [16, 45, 3], filled: true },
					{
						line: [
							[34, 48],
							[66, 48]
						]
					},
					{ circle: [50, 45, 3], filled: true },
					{
						line: [
							[72, 32],
							[96, 32],
							[96, 58],
							[72, 58]
						],
						closed: true
					},
					{ circle: [84, 45, 3], filled: true },
					{ label: 'at', at: [16, 74] },
					{ label: 'on', at: [50, 74] },
					{ label: 'in', at: [84, 74] }
				]
			},
			body: [
				'See a point, a line or surface, or a space around you. One place can be all three: **at** 24 Mabini Street, **on** Mabini Street, **in** Cebu City.',
				'For rides, ask if you can walk around inside: on a bus, on a ship, but in a taxi.'
			]
		},
		{
			id: 'clinic',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'First blank: is it a whole street, or one exact spot on it? Second blank: is it a day or an hour?',
			board: ['The clinic is ___ 15 Luna Street and is open ___ Saturdays.'],
			options: ['on, in', 'at, on', 'in, at', 'on, at'],
			answer: 1,
			why: 'With a house number, the address is a point, so use “at”. “On Luna Street” is right only without the number. Days take “on”.'
		},
		{
			id: 'lolo-walks',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Look left. “Prefer” compares two things, but not in the way that “like more” does.',
			board: ['Lolo prefers walking ___ riding the bus.'],
			options: ['than', 'from', 'against', 'to'],
			answer: 3,
			why: 'We prefer one thing to another. “Than” needs a comparing word before it: he likes walking more than riding.'
		},
		{
			id: 'resulted',
			type: 'question',
			title: 'In or from?',
			hint: 'Which came first, the flood or the rain? Is the flood the cause or the effect?',
			board: ['The flood resulted ___ three days of heavy rain.'],
			options: ['from', 'in', 'to', 'with'],
			answer: 0,
			why: 'An effect results from its cause. Turn it around and the partner changes: three days of rain resulted in a flood.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Look at each verb or describing word. Does it have the right partner, or one it does not need?',
			lines: [
				'Our group consists of six hikers.',
				'The guide emphasized on safety.',
				'We reached the top at sunrise.',
				'The view was different from last year’s.'
			],
			answer: 1,
			fix: 'The guide emphasized safety.',
			why: '“Emphasized” goes straight to the thing. The “on” comes from the noun, as in “put emphasis on safety”.'
		},
		{
			id: 'stays-empty',
			type: 'question',
			title: 'Which blank stays empty?',
			hint: 'Try to fill each blank with to, on or into. In one sentence, the verb needs no help.',
			options: [
				'She is married ___ a nurse.',
				'He insisted ___ paying the fare.',
				'They entered ___ the dark cave.',
				'I apologized ___ my aunt.'
			],
			answer: 2,
			why: 'We enter a cave, with nothing between. The others are fixed pairs: married to, insisted on, apologized to. But the verb “marry” stands alone: she married a nurse.'
		},
		{
			id: 'contest',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'Each blank has a word on its left that has already chosen.',
			board: ['He was accused ___ cheating and barred ___ the contest.'],
			options: ['of, from', 'for, in', 'with, from', 'of, to'],
			answer: 0,
			why: 'Accused of, barred from. “With” belongs to “charged”, which means nearly the same: he was charged with cheating.'
		}
	]
} satisfies Lesson;
