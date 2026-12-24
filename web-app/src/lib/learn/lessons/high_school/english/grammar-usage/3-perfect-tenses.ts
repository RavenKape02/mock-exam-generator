import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/3-perfect-tenses',
	steps: [
		{
			id: 'before-now',
			type: 'card',
			title: 'Has gone: before now',
			picture: {
				alt: 'A time line. A dot for “rice eaten” is at an unknown time before a mark for now.',
				draw: [
					{
						line: [
							[4, 50],
							[96, 50]
						]
					},
					{
						line: [
							[90, 45],
							[96, 50],
							[90, 55]
						]
					},
					{ circle: [32, 50, 3], filled: true },
					{
						line: [
							[74, 42],
							[74, 58]
						]
					},
					{ label: 'rice eaten', at: [32, 34] },
					{ label: 'now', at: [74, 34] },
					{ label: 'when? not said', at: [32, 66], soft: true }
				]
			},
			body: [
				'Mama opens the pot and it is empty. “Someone **has eaten** the rice!” It happened at some time before now, and she sees the result now.',
				'Use has or have, then the third form of the verb: eaten, gone, seen. This is the **present perfect**.',
				'If you name a finished time, use the plain past: Someone ate the rice last night.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: is it over?',
			hint: 'Do they still live in Iloilo?',
			problem: 'We (lived / have lived)\nin Iloilo since 2020.',
			lines: [
				{ text: 'since 2020', note: 'Find the time words. This is when it started' },
				{ text: '2020 → now', note: 'It started before now and it is not over' },
				{
					text: 'We have lived in Iloilo since 2020.',
					note: 'It reaches now, so use “have” and the third form'
				}
			]
		},
		{
			id: 'since-or-for',
			type: 'sort',
			title: 'Since or for?',
			hint: 'Is it the moment when something started, or how long it lasts?',
			groups: ['“since”', '“for”'],
			items: [
				{ text: 'Monday', group: 0 },
				{ text: 'ten minutes', group: 1 },
				{ text: 'two years', group: 1 },
				{ text: 'last Christmas', group: 0 },
				{ text: 'a long time', group: 1 },
				{ text: 'I was six', group: 0 }
			],
			why: '“Since” takes the starting point: since Monday, since I was six. “For” takes the length: for ten minutes. Both often go with has or have.'
		},
		{
			id: 'lost-phone',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Look at the last word. Is that time finished?',
			board: ['Carlo ___ his phone on the bus yesterday.'],
			options: ['has lost', 'loses', 'lost', 'have lost'],
			answer: 2,
			why: '“Yesterday” is a finished time, so use the plain past. “Has lost” is right only when no finished time is named: Carlo has lost his phone.'
		},
		{
			id: 'before-then',
			type: 'card',
			title: 'Had gone: before then',
			picture: {
				alt: 'A time line. First the rain stopped, then we got home. Both come before now.',
				draw: [
					{
						line: [
							[4, 50],
							[96, 50]
						]
					},
					{
						line: [
							[90, 45],
							[96, 50],
							[90, 55]
						]
					},
					{ circle: [22, 50, 3], filled: true },
					{ circle: [50, 50, 3], filled: true },
					{
						line: [
							[76, 42],
							[76, 58]
						]
					},
					{ label: 'rain stopped', at: [26, 34] },
					{ label: 'we got home', at: [50, 66] },
					{ label: 'now', at: [76, 34] }
				]
			},
			body: [
				'Sometimes a story has two past actions. Use had and the third form for the one that happened **first**: this is the **past perfect**.',
				'The later action stays in the plain past.'
			],
			board: ['The rain had stopped\nwhen we got home.']
		},
		{
			id: 'missed-boat',
			type: 'solve',
			title: 'Your turn: the boat',
			problem: 'We reached the pier late.\nThe boat (leave) before that.',
			lines: [
				{
					text: 'The boat left.',
					note: 'This happened first',
					ask: {
						options: ['We reached the pier.', 'The boat left.', 'Both at one time.'],
						answer: 1,
						hint: 'Which of the two happened first? Read the last two words.',
						why: 'The boat left before we came. The order of the sentences is not always the order of the actions.'
					}
				},
				{
					text: 'The boat had left before that.',
					note: 'First of two past actions, so “had” and the third form',
					ask: {
						options: [
							'The boat had left before that.',
							'The boat has left before that.',
							'The boat leaves before that.'
						],
						answer: 0,
						hint: 'You measure from the time you reached the pier, not from now.',
						why: '“Has left” would measure from now. Here the point is in the past, when we reached the pier, so use “had left”.'
					}
				}
			]
		},
		{
			id: 'before-a-future-time',
			type: 'card',
			title: 'Will have gone: by a time',
			picture: {
				alt: 'A time line. After now come a dot for “road done” and then a mark for June.',
				draw: [
					{
						line: [
							[4, 50],
							[96, 50]
						]
					},
					{
						line: [
							[90, 45],
							[96, 50],
							[90, 55]
						]
					},
					{
						line: [
							[16, 42],
							[16, 58]
						]
					},
					{ circle: [48, 50, 3], filled: true },
					{
						line: [
							[80, 42],
							[80, 58]
						]
					},
					{ label: 'now', at: [16, 34] },
					{ label: 'road done', at: [48, 66] },
					{ label: 'June', at: [80, 34] }
				]
			},
			body: [
				'Now stand at a point in the future and look back. By that time, the action will be finished: this is the **future perfect**.',
				'Use will have and the third form. The word “by” often gives the point.'
			],
			board: ['By June, they will have\nfinished the road.']
		},
		{
			id: 'sort-points',
			type: 'sort',
			title: 'Which form fits the time?',
			hint: 'Find the point on the time line: now, a time in the past, or a time to come.',
			groups: ['“has gone”', '“had gone”', '“will have gone”'],
			items: [
				{ text: 'by next Friday', group: 2 },
				{ text: 'up to now', group: 0 },
				{ text: 'before we came', group: 1 },
				{ text: 'so far this week', group: 0 },
				{ text: 'by the year 2050', group: 2 },
				{ text: 'by the time it rained', group: 1 }
			],
			why: '“By” does not always mean the future. In “by the time it rained”, the verb “rained” is past, so the point is in the past: had gone.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Look at the time words in each line. Which ones name a finished time?',
			lines: [
				'Mrs. Ramos taught in Samar until 2015.',
				'She has moved here in May 2015.',
				'She has taught here since then.',
				'By May 2040, she will have taught here for 25 years.'
			],
			answer: 1,
			fix: 'She moved here in May 2015.',
			why: '“In May 2015” is a finished time, so it needs the plain past. “Since then” starts in 2015 but reaches now, so “has taught” is right.'
		},
		{
			id: 'wet-ground',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'When was the ground wet? Did the rain come before that or after it?',
			board: ['The ground was wet this morning because it ___ all night.'],
			options: ['has rained', 'will have rained', 'rains', 'had rained'],
			answer: 3,
			why: 'The ground was wet in the morning, and the rain came before that. It is the first of two past things, so use “had rained”.'
		},
		{
			id: 'dinner-tonight',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Find the point first. Is it now, in the past, or still to come?',
			board: ['By the time Papa comes home tonight, we ___ dinner.'],
			options: ['will have cooked', 'have cooked', 'had cooked', 'cooked'],
			answer: 0,
			why: 'Papa will come home tonight, so the point is in the future. After “by the time” we say “comes”, not “will come”, so let “tonight” tell you the time.'
		},
		{
			id: 'still-in-dubai',
			type: 'question',
			title: 'Is Tito still in Dubai?',
			hint: 'Which verb and time words reach all the way to now?',
			board: ['Only one sentence tells you that he still works there. Which one?'],
			options: [
				'Tito worked in Dubai in 2018.',
				'Tito went to Dubai in 2018.',
				'Tito has worked in Dubai since 2018.',
				'Tito had worked in Dubai before 2018.'
			],
			answer: 2,
			why: '“Has worked” with “since 2018” starts in 2018 and reaches now. “Went” tells you only about the trip. He may be home already.'
		}
	]
} satisfies Lesson;
