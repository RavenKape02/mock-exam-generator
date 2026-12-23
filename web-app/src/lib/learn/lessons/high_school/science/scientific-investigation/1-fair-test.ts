import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/scientific-investigation/1-fair-test',
	steps: [
		{
			id: 'change-one',
			type: 'card',
			title: 'Change only one thing',
			body: [
				'Does fertilizer make pechay grow taller? Lito plants two rows. One row gets fertilizer and the other gets none.',
				'Both rows get the same soil, water and sunlight. Only the fertilizer is different. So if one row grows taller, the fertilizer is the likely reason. This is a **fair test**.',
				'What if the first row also gets more water? Then he cannot tell which one helped: the fertilizer or the water.'
			]
		},
		{
			id: 'three-parts',
			type: 'card',
			title: 'Every test has three parts',
			body: [
				'To plan or check a test, ask: What do I **change**? What do I **measure**? What must I **keep the same**?',
				'The first two are in the question. “Does fertilizer make pechay taller?” Change the fertilizer, measure the height.',
				'Use many plants, not only one. One plant may be weak from the start, and that would fool you.'
			],
			board: ['Change: fertilizer', 'Measure: height', 'Keep the same: soil, water, sunlight']
		},
		{
			id: 'sugar',
			type: 'solve',
			title: 'Plan this test',
			problem: 'Does sugar dissolve faster\nin hot water?',
			lines: [
				{ text: 'Change: temperature', note: 'One cup is hot and one is cold' },
				{
					text: 'Measure: time',
					note: 'Stop the clock when you see no more grains',
					ask: {
						options: ['Measure: sugar', 'Measure: time', 'Measure: temperature'],
						answer: 1,
						hint: 'At the end, how will you know which cup was faster?',
						why: '“Faster” is about time, so you need a clock. The temperature is what you change, and the amount of sugar must be equal in both cups.'
					}
				},
				{
					text: 'Keep the same: stirring',
					note: 'Also the amounts of sugar and water',
					ask: {
						options: [
							'Keep the same: stirring',
							'Keep the same: time',
							'Keep the same: temperature'
						],
						answer: 0,
						hint: 'Look for something that could also make the sugar dissolve faster.',
						why: 'Stirring speeds things up too. If you stir only one cup, the test is not fair. The time is your result, so you must let it come out as it is.'
					}
				}
			]
		},
		{
			id: 'bounce',
			type: 'sort',
			title: 'Which ball bounces highest?',
			hint: 'What is different on purpose? What do you read from the ruler at the end?',
			groups: ['Change', 'Measure', 'Keep the same'],
			items: [
				{ text: 'Height of the drop', group: 2 },
				{ text: 'Kind of ball', group: 0 },
				{ text: 'Height of the bounce', group: 1 },
				{ text: 'The floor', group: 2 }
			],
			why: 'You compare balls, so only the ball changes. The two heights are easy to mix up. You choose the drop, so keep it equal. The bounce is the result, so you measure it.'
		},
		{
			id: 'best-water',
			type: 'slider',
			title: 'Which amount works best?',
			hint: 'Do not stop at the first good result. Go on until it gets worse.',
			scene: 'level',
			params: {
				input: 'Water',
				inputUnit: 'mL a day',
				output: 'Healthy seedlings',
				outputUnit: '%',
				rule: 'peak',
				k: 1.5,
				peak: 60
			},
			label: 'Water for each pot',
			min: 0,
			max: 100,
			step: 10,
			start: 10,
			accept: { values: [60] },
			why: 'With 60 mL all seedlings are healthy. You can only be sure it is the best because you also tried more and saw the number fall. Too much water harms the roots.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which step is not fair?',
			hint: 'After each step, ask: are the two cups still the same, except for what they are made of?',
			problem: 'Which cup keeps coffee hot longer: steel or paper?',
			lines: [
				'Take coffee from one pot',
				'Pour 200 mL in each cup',
				'Put a lid on the steel cup',
				'Check the temperature after 10 minutes'
			],
			answer: 2,
			fix: 'Put the same lid on both cups',
			why: 'A lid keeps heat in. If the steel cup stays hotter, it could be the steel or the lid. Now two things are different, and you cannot tell which one did it.'
		},
		{
			id: 'planes',
			type: 'question',
			title: 'What does this test show?',
			hint: 'Count the things that were different in the two throws.',
			board: [
				'Mia throws a long paper plane. Her little brother throws a short one. The long plane goes farther.'
			],
			options: [
				'Long planes fly farther',
				'Mia throws harder than him',
				'We cannot tell the reason yet',
				'Short planes cannot fly well'
			],
			answer: 2,
			why: 'The plane and the thrower both changed, so either one could be the reason. One person should throw both planes, many times.'
		},
		{
			id: 'pots',
			type: 'question',
			title: 'Does the light matter?',
			hint: 'You want two pots that differ in light and in nothing else.',
			board: [
				'Pot 1: sun, 50 mL of water',
				'Pot 2: sun, 100 mL of water',
				'Pot 3: shade, 100 mL of water',
				'Which pots should you compare?'
			],
			options: ['Pots 1 and 2', 'Pots 1 and 3', 'All three pots', 'Pots 2 and 3'],
			answer: 3,
			why: 'Pots 2 and 3 get the same water, and only the light is different. Pots 1 and 3 differ in light and water. Pots 1 and 2 tell you about water, not light.'
		},
		{
			id: 'roses',
			type: 'question',
			title: 'What is missing?',
			hint: 'What could she compare these roses with? Change only the thing she wants to test.',
			board: [
				'A vendor puts 10 roses in water with sugar. After 3 days they are still fresh. She says the sugar did it.'
			],
			options: [
				'10 roses in plain water',
				'10 roses with more sugar',
				'10 lilies in sugar water',
				'10 roses of another color'
			],
			answer: 0,
			why: 'Maybe roses stay fresh for 3 days in plain water too. She needs roses without sugar to compare with. That group is called the **control**.'
		}
	]
} satisfies Lesson;
