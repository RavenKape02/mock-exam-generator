import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/data-probability/1-average-and-chance',
	steps: [
		{
			id: 'share-it',
			type: 'card',
			title: 'The average is a fair share',
			picture: {
				alt: 'Three bars of 2, 3 and 7. A dashed line marks their mean.',
				scene: 'mean-bars',
				value: 7,
				params: { others: '2,3' }
			},
			body: [
				'Three friends caught 2, 3 and 7 fish. They put all 12 together and share them equally, so each one gets 4.',
				'That fair share is the **average**. It is also called the **mean**. Add everything, then divide by how many there are.',
				'It also works backwards. If 3 friends have 4 fish on average, they have 3 × 4 = 12 fish together.'
			],
			board: ['average = total ÷ how many']
		},
		{
			id: 'make-eight',
			type: 'slider',
			title: 'Make the mean 8',
			hint: 'Four bars with a mean of 8 have the same total as four bars of 8.',
			scene: 'mean-bars',
			params: { others: '6,9,7' },
			label: 'Last bar',
			min: 0,
			max: 12,
			step: 1,
			start: 4,
			accept: { values: [10] },
			why: 'The total must be 4 × 8 = 32. The first three bars make 22, so the last one is 10. A last bar of 8 is not enough, because the others are a little too low.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: a day with no rain',
			hint: 'How many days are there? The dry day is one of them.',
			problem: 'Rain in 4 days, in mm:\n12, 0, 20, 8',
			lines: [
				{ text: '12 + 0 + 20 + 8 = 40', note: 'Add everything' },
				{ text: '4 days', note: 'The day with 0 mm counts too' },
				{
					text: '40 ÷ 4 = 10 mm',
					note: 'With 3 days you would get more than 13, and that is too much'
				}
			]
		},
		{
			id: 'fifth-quiz',
			type: 'solve',
			title: 'What was the fifth score?',
			problem: '5 quizzes: average 8\nFirst 4: 30 points',
			lines: [
				{
					text: 'All 5: 5 × 8 = 40',
					note: 'How many, times the average',
					ask: {
						hint: 'If every quiz had 8 points, what would the 5 quizzes make together?',
						options: ['All 5: 4 × 8 = 32', 'All 5: 5 × 8 = 40', 'All 5: 30 + 8 = 38'],
						answer: 1,
						why: 'The average is for all 5 quizzes, so the total is 5 × 8. 30 + 8 takes the average as the fifth score, but 38 ÷ 5 is less than 8.'
					}
				},
				{
					text: 'The fifth: 10 points',
					note: '40 − 30',
					ask: {
						hint: 'You know the total of all 5 and the total of the first 4.',
						options: ['The fifth: 8 points', 'The fifth: 6 points', 'The fifth: 10 points'],
						answer: 2,
						why: '40 − 30 = 10. The first four have an average of only 7.5, so the last one must be above 8 to lift it.'
					}
				}
			]
		},
		{
			id: 'chance',
			type: 'card',
			title: 'Chance: how many of all?',
			picture: {
				alt: 'A box with five balls of the same size. Three are white and two are black.',
				draw: [
					{
						line: [
							[6, 28],
							[94, 28],
							[94, 72],
							[6, 72]
						],
						closed: true,
						soft: true
					},
					{ circle: [18, 50, 7], filled: true },
					{ circle: [34, 50, 7], filled: true },
					{ circle: [50, 50, 7], filled: true },
					{ circle: [66, 50, 7] },
					{ circle: [82, 50, 7] }
				]
			},
			body: [
				'You take one ball without looking. There are 5 balls, and each one is just as likely.',
				'3 of the 5 are white, so the **chance** of white is 3 out of 5, or 3/5. It is not 3/2: you compare with **all** the balls, not with the black ones.',
				'A chance of 0 means never, and 1 means always. Chance is also called **probability**.'
			],
			board: ['chance = $\\frac{wanted}{all}$']
		},
		{
			id: 'not-blue',
			type: 'solve',
			title: 'What if it is not blue?',
			hint: '“Not blue” means red or green.',
			problem: 'A bag has 4 red, 6 blue\nand 2 green balls.\nChance of “not blue”?',
			lines: [
				{ text: 'All: 4 + 6 + 2 = 12', note: 'Every ball counts' },
				{
					text: '$\\frac{6}{12}$ = $\\frac{1}{2}$',
					note: '4 red and 2 green are not blue',
					ask: {
						options: [
							'$\\frac{4}{6}$ = $\\frac{2}{3}$',
							'$\\frac{4}{12}$ = $\\frac{1}{3}$',
							'$\\frac{6}{6}$ = 1',
							'$\\frac{6}{12}$ = $\\frac{1}{2}$'
						],
						answer: 3,
						why: '4 + 2 = 6 of the 12 balls are not blue. 4/12 forgets the green ones. 4/6 and 6/6 compare with the blue balls in place of all 12.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'How many quizzes are there now?',
			problem: 'Average of 4 quizzes: 80.\nThe fifth score is 100.\nNew average?',
			lines: ['4 × 80 = 320', '320 + 100 = 420', '420 ÷ 4 = 105'],
			answer: 2,
			fix: '420 ÷ 5 = 84',
			why: 'There are 5 scores now. 105 cannot be right: an average is never higher than the highest score, and that is 100.'
		},
		{
			id: 'fish-chart',
			type: 'question',
			title: 'What is the daily average?',
			hint: 'Read the four numbers and share them out equally.',
			picture: {
				alt: 'Bars for the kilos of fish sold: Monday 5, Tuesday 9, Wednesday 3, Thursday 7.',
				draw: [
					{
						line: [
							[4, 80],
							[96, 80]
						]
					},
					{
						line: [
							[9, 80],
							[9, 50],
							[23, 50],
							[23, 80]
						]
					},
					{
						line: [
							[32, 80],
							[32, 26],
							[46, 26],
							[46, 80]
						]
					},
					{
						line: [
							[55, 80],
							[55, 62],
							[69, 62],
							[69, 80]
						]
					},
					{
						line: [
							[78, 80],
							[78, 38],
							[92, 38],
							[92, 80]
						]
					},
					{ label: '5', at: [16, 43] },
					{ label: '9', at: [39, 19] },
					{ label: '3', at: [62, 55] },
					{ label: '7', at: [85, 31] },
					{ label: 'Mon', at: [16, 88] },
					{ label: 'Tue', at: [39, 88] },
					{ label: 'Wed', at: [62, 88] },
					{ label: 'Thu', at: [85, 88] }
				]
			},
			board: ['Kilos of fish sold each day'],
			options: ['6 kg', '24 kg', '9 kg', '8 kg'],
			answer: 0,
			why: '5 + 9 + 3 + 7 = 24, and 24 ÷ 4 = 6. 24 is only the total. No day has exactly 6 kg, and that is fine: the average is a fair share, not one of the days.'
		},
		{
			id: 'best-bag',
			type: 'question',
			title: 'Which bag would you pick?',
			hint: 'For each bag, compare the red balls with half of the bag.',
			board: ['You want a red ball. You take one without looking.'],
			options: [
				'A bag with 2 red of 5',
				'A bag with 9 red of 20',
				'A bag with 5 red of 10',
				'A bag with 1 red of 4'
			],
			answer: 2,
			why: '5 of 10 is exactly half, and all the others are less than half. 9 is the largest number of red balls, but that bag also has 11 others.'
		},
		{
			id: 'coin',
			type: 'question',
			title: 'How likely is heads now?',
			hint: 'Does the coin know what it did before?',
			board: ['A fair coin showed heads 4 times in a row. You toss it once more.'],
			options: ['$\\frac{1}{5}$', '$\\frac{1}{2}$', '$\\frac{4}{5}$', '$\\frac{1}{4}$'],
			answer: 1,
			why: 'There are still two sides, and each is just as likely. The coin does not remember the 4 heads, so they make neither heads nor tails more likely.'
		}
	]
} satisfies Lesson;
