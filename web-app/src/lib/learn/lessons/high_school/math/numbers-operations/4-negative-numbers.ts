import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/numbers-operations/4-negative-numbers',
	steps: [
		{
			id: 'below-zero',
			type: 'card',
			title: 'Numbers below zero',
			picture: {
				alt: 'A number line from −6 to 6. The points −5 and −2 are marked with dots, both to the left of 0.',
				draw: [
					{
						line: [
							[2, 50],
							[98, 50]
						]
					},
					{
						line: [
							[8, 46],
							[8, 54]
						],
						soft: true
					},
					{
						line: [
							[29, 46],
							[29, 54]
						],
						soft: true
					},
					{
						line: [
							[50, 42],
							[50, 58]
						]
					},
					{
						line: [
							[71, 46],
							[71, 54]
						],
						soft: true
					},
					{
						line: [
							[92, 46],
							[92, 54]
						],
						soft: true
					},
					{ circle: [15, 50, 3], filled: true },
					{ circle: [36, 50, 3], filled: true },
					{ label: '−5', at: [15, 36] },
					{ label: '−2', at: [36, 36] },
					{ label: '−6', at: [8, 66], soft: true },
					{ label: '0', at: [50, 66], soft: true },
					{ label: '3', at: [71, 66], soft: true },
					{ label: '6', at: [92, 66], soft: true },
					{ label: 'less', at: [18, 85], soft: true },
					{ label: 'more', at: [82, 85], soft: true }
				]
			},
			body: [
				'A **negative number** is less than 0. You use one for ice at −5 °C, a floor below the ground, a place under the sea, or a debt: when you owe ₱5, you have −5 pesos.',
				'On the number line, the number farther to the **right** is always more. So −2 is more than −5, even though 5 looks bigger. If you owe ₱2, you are better off than if you owe ₱5.'
			]
		},
		{
			id: 'walk-the-line',
			type: 'card',
			title: 'Add and take away',
			body: [
				'You have ₱5 and get a debt of ₱8. Adding a debt is a step to the left: 5 + (−8) = −3.',
				'Now you owe ₱6, and your aunt takes away ₱4 of that debt. You are richer than before! Taking away a negative is a step to the right: −6 − (−4) = −2.',
				'So first turn every pair of signs into one sign. Then walk along the line.'
			],
			board: ['+ (−8) becomes − 8', '− (−4) becomes + 4']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: walk step by step',
			hint: 'After the signs are simple, only two things can happen: a step to the left or to the right.',
			problem: '−4 + 9 − (−3) + (−12)',
			lines: [
				{ text: '−4 + 9 + 3 − 12', note: '− (−3) becomes + 3, and + (−12) becomes − 12' },
				{ text: '5 + 3 − 12', note: 'From −4 go 9 to the right' },
				{ text: '8 − 12', note: 'Go 3 more to the right' },
				{ text: '−4', note: 'Go 12 to the left: 8 steps to 0, then 4 more' }
			]
		},
		{
			id: 'fish-freezer',
			type: 'solve',
			title: 'How much warmer is it?',
			problem: 'Fish freezer: −18 °C\nMarket outside: 31 °C',
			lines: [
				{
					text: '31 − (−18)',
					note: 'The warmer one minus the colder one',
					ask: {
						hint: 'A difference is a subtraction. Keep the sign of the colder number.',
						options: ['31 − 18', '31 + (−18)', '31 − (−18)', '−18 − 31'],
						answer: 2,
						why: 'Take the whole number −18 away, with its sign. −18 − 31 starts from the colder one, so it tells you how far the temperature falls.'
					}
				},
				{
					text: '49 degrees warmer',
					note: '31 + 18 = 49',
					ask: {
						hint: 'How far is it from −18 to 0? And from 0 to 31?',
						options: ['49 degrees warmer', '13 degrees warmer', '18 degrees warmer'],
						answer: 0,
						why: 'It is 18 degrees up to 0 and 31 more from there. You get 13 if you forget that the two temperatures are on different sides of 0.'
					}
				}
			]
		},
		{
			id: 'below-zero-times',
			type: 'pattern',
			title: 'What is −1 × (−4)?',
			hint: 'What is added each time you go one cell to the right? Do it once more.',
			frames: [
				{ alt: '−12', text: '−12' },
				{ alt: '−8', text: '−8' },
				{ alt: '−4', text: '−4' },
				{ alt: '0', text: '0' },
				null
			],
			columns: 5,
			notes: [
				'3 × (−4) = −12. Three debts of 4.',
				'2 × (−4) = −8. One debt less: 4 more.',
				'1 × (−4) = −4. Again 4 more.',
				'0 × (−4) = 0. No debt at all.',
				'−1 × (−4) comes next.'
			],
			options: [
				{ alt: '−4', text: '−4' },
				{ alt: '4', text: '4' },
				{ alt: '−5', text: '−5' },
				{ alt: '1', text: '1' }
			],
			answer: 1,
			why: 'Each cell is 4 more than the one before, so after 0 comes 4. That is why a negative times a negative is positive. −5 adds the two numbers, but the sign × says multiply.'
		},
		{
			id: 'sign-rule',
			type: 'card',
			title: 'The rule for × and ÷',
			body: [
				'Work out the numbers without signs first. Then look at the two signs.',
				'**Same signs** give a positive answer. **Different signs** give a negative one. Division follows the same rule.',
				'Use this rule only for × and ÷. For −2 + (−3), start at −2 and go 3 to the left. You get −5, not 5.'
			],
			board: ['−6 × (−2) = 12', '−6 × 2 = −12', '−6 ÷ (−2) = 3', '6 ÷ (−2) = −3']
		},
		{
			id: 'positive-or-negative',
			type: 'sort',
			title: 'Which side of zero?',
			hint: 'For × and ÷, compare the signs. For + and −, walk along the line.',
			groups: ['Positive', 'Negative'],
			items: [
				{ text: '−7 + 4', group: 1 },
				{ text: '−7 × (−4)', group: 0 },
				{ text: '−3 − (−8)', group: 0 },
				{ text: '−3 − 8', group: 1 },
				{ text: '−20 ÷ 5', group: 1 },
				{ text: '−9 ÷ (−3)', group: 0 }
			],
			why: '−3 − (−8) = −3 + 8 = 5, but −3 − 8 = −11. And −7 + 4 = −3: here you walk 4 to the right from −7 and do not reach 0.'
		},
		{
			id: 'which-first',
			type: 'solve',
			title: 'Now in the right order',
			problem: '10 − 4 × (−3)\n+ (−20) ÷ 5',
			lines: [
				{ text: '4 × (−3) = −12', note: '× and ÷ come before + and −' },
				{
					text: '(−20) ÷ 5 = −4',
					note: 'Different signs give a negative answer',
					ask: {
						hint: 'First 20 ÷ 5. Then compare the two signs.',
						options: ['(−20) ÷ 5 = 4', '(−20) ÷ 5 = −4', '(−20) ÷ 5 = −15'],
						answer: 1,
						why: '20 ÷ 5 = 4, and one of the two signs is negative, so the answer is −4. You get −15 if you add 5.'
					}
				},
				{ text: '10 − (−12) + (−4)', note: 'Put both answers back in' },
				{
					text: '10 + 12 − 4 = 18',
					note: 'Turn the pairs of signs into one sign',
					ask: {
						hint: 'What does − (−12) become? And + (−4)?',
						options: ['10 − 12 − 4 = −6', '10 + 12 + 4 = 26', '10 + 12 − 4 = 18'],
						answer: 2,
						why: 'Taking away −12 is adding 12, and adding −4 is taking away 4. You get −6 if you lose the second minus sign of − (−12).'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check each line on the number line. Which way does each step go?',
			problem: '−8 + 3 × (−2) − (−5)',
			lines: ['3 × (−2) = −6', '−8 + (−6) = 14', '14 − (−5) = 14 + 5', '14 + 5 = 19'],
			answer: 1,
			fix: '−8 + (−6) = −14',
			why: 'From −8 you go 6 more to the left, so you end below 0. Two negatives make a positive only when you multiply or divide. The right answer is −14 + 5 = −9.'
		},
		{
			id: 'diver',
			type: 'question',
			title: 'Where is the diver now?',
			hint: 'Up is plus and down is minus. Write one line with all three numbers.',
			board: ['A diver is at −18 m. She swims up 7 m to a reef, then down 12 m.'],
			options: ['−23 m', '−13 m', '−37 m', '−11 m'],
			answer: 0,
			why: '−18 + 7 − 12 = −11 − 12 = −23. The reef is at −11 m, but she goes on down. You get −37 if you count the way up as a way down.'
		},
		{
			id: 'quiz-points',
			type: 'question',
			title: 'How many points in all?',
			hint: 'Find the points for the right answers and for the wrong ones. Then put them together.',
			board: ['Quiz bee: 5 points for a right answer, −2 for a wrong one.', '8 right, 6 wrong'],
			options: ['38', '52', '40', '28'],
			answer: 3,
			why: '8 × 5 = 40 and 6 × (−2) = −12, so 40 + (−12) = 28. You get 38 if you take 2 points away only once, and 52 if you add the 12.'
		},
		{
			id: 'largest',
			type: 'question',
			title: 'Which answer is largest?',
			hint: 'Work out all four. Then ask which is farthest to the right on the number line.',
			board: ['The same two numbers, −6 and 2'],
			options: ['−6 + 2', '−6 × 2', '−6 ÷ 2', '−6 − 2'],
			answer: 2,
			why: 'The answers are −4, −12, −3 and −8. All are below 0, so the one closest to 0 is the largest: −3. The answer −12 has the biggest digits, but it is the smallest.'
		}
	]
} satisfies Lesson;
