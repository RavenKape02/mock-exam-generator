import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/7-describing-words',
	steps: [
		{
			id: 'thing-or-action',
			type: 'card',
			title: 'A thing, or an action?',
			body: [
				'Ask what the word tells you about. An **adjective** describes a person or thing: a careful driver.',
				'An **adverb** can tell how someone does an action: she drives carefully. Many adverbs end in -ly.',
				'A few have no -ly: run fast, work hard.'
			],
			board: ['careful → the driver', 'carefully → drives']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: the choir',
			hint: 'You can ask “sang how?”',
			problem: 'The choir sang\n(beautiful / beautifully).',
			lines: [
				{ text: 'sang how?', note: 'The word tells about the singing' },
				{ text: 'an action → adverb', note: 'So it needs the -ly form' },
				{
					text: 'The choir sang beautifully.',
					note: 'But: They sang a beautiful song. Here it tells about the song'
				}
			]
		},
		{
			id: 'good-or-well',
			type: 'card',
			title: 'Good, well and the senses',
			body: [
				'**Good** describes a thing: a good song. **Well** tells how: she sings well. It can also mean “not sick”: I feel well.',
				'Be careful with look, smell, taste, feel and sound. In “The soup smells good”, the soup does no action. The word tells about the soup, so use an adjective.'
			],
			board: ['She cooks well.', 'Her soup tastes good.']
		},
		{
			id: 'sort-good-well',
			type: 'sort',
			title: 'Good, or well?',
			hint: 'Does the word tell about a thing, or how someone does something?',
			groups: ['“good”', '“well”'],
			items: [
				{ text: 'a ___ idea', group: 0 },
				{ text: 'He swims ___.', group: 1 },
				{ text: 'The rice smells ___.', group: 0 },
				{ text: 'They play ___ together.', group: 1 },
				{ text: 'That song sounds ___.', group: 0 },
				{ text: 'She speaks Ilocano ___.', group: 1 }
			],
			why: 'The rice and the song do not do anything here. “Smells” and “sounds” only link them to the word, so use “good”. Swim, play and speak are actions, so use “well”.'
		},
		{
			id: 'compare',
			type: 'card',
			title: 'Two, or three and more?',
			body: [
				'To compare **two**, add “er” to a short word: taller. For **three or more**, add “est”: tallest.',
				'With a long word, use more and most: more careful, most careful. Use one way only, never both: not “more taller”.',
				'Learn these by heart: good, better, best and bad, worse, worst.'
			],
			board: ['two: taller, more careful', 'three or more:\ntallest, most careful']
		},
		{
			id: 'three-routes',
			type: 'solve',
			title: 'Your turn: three routes',
			problem: 'Of the three routes to town,\nthis one is the (short).',
			lines: [
				{
					text: 'three routes: add “est”',
					note: 'Count what you compare',
					ask: {
						options: [
							'three routes: add “er”',
							'three routes: add “est”',
							'three routes: use more'
						],
						answer: 1,
						hint: 'Is it two things, or more than two?',
						why: 'Three or more take “est”. “Short” is a short word, so it does not need “more” or “most”.'
					}
				},
				{
					text: 'This one is the shortest.',
					note: 'One ending, and no “most” before it',
					ask: {
						options: [
							'This one is the most shortest.',
							'This one is the most short.',
							'This one is the shorter.',
							'This one is the shortest.'
						],
						answer: 3,
						hint: 'Compare in one way only, not in two ways at once.',
						why: '“Most” and “est” do the same job, so “most shortest” does it twice. “Shorter” would be right for two routes.'
					}
				}
			]
		},
		{
			id: 'fewer-less',
			type: 'flashcard',
			title: 'Fewer or less?',
			hint: 'Can you count it one by one: one plate, two plates? Can you do that with water?',
			front: '___ plates\n___ water',
			back: 'fewer plates\nless water',
			note: 'Use fewer for things you can count and less for things you cannot, such as rice, salt and time. It is the same with many plates and much water.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Check each describing word. Does it compare? If so, does it do that only once?',
			lines: [
				'These mangoes smell sweet.',
				'They are more cheaper than the ones at the mall.',
				'Choose them carefully.',
				'The softest one is for Lolo.'
			],
			answer: 1,
			fix: 'They are cheaper than the ones at the mall.',
			why: '“Cheaper” already compares, so “more” is one too many. “Smell sweet” is right: the mangoes do no action, so there is no -ly.'
		},
		{
			id: 'kuya-trains',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'It tells how he trains. Is this one of the adverbs with no -ly?',
			board: ['Kuya trains ___ every day, so he is tired at night.'],
			options: ['hard', 'hardly', 'harder than', 'more hard'],
			answer: 0,
			why: '“Hard” is an adverb as it is: he trains hard. “Hardly” has another meaning, “almost not”, and that would not make him tired.'
		},
		{
			id: 'visitors',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Can you count visitors one by one? Then see how many months you compare.',
			board: ['The beach had ___ visitors in July than in April.'],
			options: ['less', 'fewest', 'fewer', 'more fewer'],
			answer: 2,
			why: 'You can count visitors, so it is “fewer”, not “less”. “Fewest” is for three months or more, and “more fewer” compares twice.'
		},
		{
			id: 'twins',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'How many people does the sentence compare? Then remember the special forms of “good”.',
			board: ['Both twins can draw, but Mia is a ___ artist than Ana.'],
			options: ['best', 'more better', 'gooder', 'better'],
			answer: 3,
			why: 'Good, better, best: two people take “better”, and “than” is a sign that you compare two. “Better” already compares, so it never takes “more”.'
		},
		{
			id: 'which-is-right',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'In each one, find the describing word and ask what it tells you about.',
			options: [
				'He answered the question polite.',
				'The baby is sleeping peacefully.',
				'The medicine tastes badly.',
				'She writes very good.'
			],
			answer: 1,
			why: '“Peacefully” tells how the baby sleeps. The others should be “answered politely”, “tastes bad” and “writes very well”.'
		}
	]
} satisfies Lesson;
