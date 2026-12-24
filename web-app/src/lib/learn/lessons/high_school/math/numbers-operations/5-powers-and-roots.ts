import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/numbers-operations/5-powers-and-roots',
	steps: [
		{
			id: 'fold-paper',
			type: 'card',
			title: 'A power is a short form',
			body: [
				'Fold a sheet of paper in half and you have 2 layers. Fold it again and you have 4, then 8, 16 and 32. Each fold multiplies by 2.',
				'After 5 folds you have 2 × 2 × 2 × 2 × 2 layers. The short form is 2^5, a **power**. The big 2 is the **base**: the number you multiply. The small 5 is the **exponent**: how many times you write it.',
				'So 2^5 is 32. It is not 2 × 5 = 10.'
			],
			board: ['2^5 = 2 × 2 × 2 × 2 × 2', '2^5 = 32']
		},
		{
			id: 'which-is-largest',
			type: 'question',
			title: 'Which power is largest?',
			hint: 'Write each one as a long multiplication. How many times does the base appear?',
			board: ['Base times exponent is 12 for all four. But what is each power?'],
			options: ['2^6', '4^3', '3^4', '6^2'],
			answer: 2,
			why: '3 × 3 × 3 × 3 = 81. The others are 64, 64 and 36. If you multiply the base by the exponent, they all look the same.'
		},
		{
			id: 'count-the-base',
			type: 'card',
			title: 'Same base: count copies',
			body: [
				'3^5 × 3^2 is 5 copies of 3 and then 2 more. That is 7 copies, so you **add** the exponents: 3^7. The base stays 3.',
				'3^5 ÷ 3^2 takes 2 of the 5 copies away, so you **subtract** the exponents: 3^3.',
				'This works only when the bases are the same. And a number with no exponent counts as one copy: 3 = 3^1.'
			],
			board: ['(3 × 3 × 3 × 3 × 3) × (3 × 3)', '3^5 × 3^2 = 3^7', '3^5 ÷ 3^2 = 3^3']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: only at the end',
			hint: 'Do not work out 2^9. Count the copies of 2 first.',
			problem: '2^9 × 2^3 ÷ 2^7',
			lines: [
				{ text: '2^{12} ÷ 2^7', note: '9 copies and 3 more: 9 + 3 = 12' },
				{ text: '2^5', note: 'Take 7 copies away: 12 − 7 = 5' },
				{ text: '32', note: '2 × 2 × 2 × 2 × 2' }
			]
		},
		{
			id: 'your-turn',
			type: 'solve',
			title: 'Now you count the copies',
			problem: '7^5 × 7 ÷ 7^4',
			lines: [
				{
					text: '7^6 ÷ 7^4',
					note: '7 is 7^1, and 5 + 1 = 6',
					ask: {
						hint: 'How many copies of 7 are in 7 alone?',
						options: ['7^5 ÷ 7^4', '7^6 ÷ 7^4', '49^5 ÷ 7^4'],
						answer: 1,
						why: '7 alone is one more copy, so 5 copies become 6. If you write 7^5, you forget it. The base never changes, so 49 cannot be right.'
					}
				},
				{
					text: '49',
					note: '7^2 = 7 × 7',
					ask: {
						hint: 'Take 4 copies away from 6. Then write out what is left.',
						options: ['14', '7', '49'],
						answer: 2,
						why: '6 − 4 = 2 copies, and 7 × 7 = 49. You get 14 from 7 × 2.'
					}
				}
			]
		},
		{
			id: 'power-of-zero',
			type: 'pattern',
			title: 'What if the exponent is 0?',
			hint: 'What do you do to 81 to get 27? Do the same to 3.',
			frames: [
				{ alt: '81', text: '81' },
				{ alt: '27', text: '27' },
				{ alt: '9', text: '9' },
				{ alt: '3', text: '3' },
				null
			],
			columns: 5,
			notes: [
				'3^4 = 81',
				'3^3 = 27. One copy of 3 less.',
				'3^2 = 9. Again one copy less.',
				'3^1 = 3. Only one copy is left.',
				'3^0 comes next.'
			],
			options: [
				{ alt: '0', text: '0' },
				{ alt: '1', text: '1' },
				{ alt: '3', text: '3' },
				{ alt: '−3', text: '−3' }
			],
			answer: 1,
			why: 'Each cell is the one before divided by 3, and 3 ÷ 3 = 1. It works for every base except 0: 5^0 = 1 and 100^0 = 1. The exponent 0 does not make the answer 0.'
		},
		{
			id: 'back-to-the-side',
			type: 'card',
			title: 'From a square to its side',
			picture: {
				alt: 'A square made of small tiles, 5 rows with 5 tiles in each. One side is marked with a question mark.',
				draw: [
					{
						line: [
							[25, 12],
							[95, 12],
							[95, 82],
							[25, 82]
						],
						closed: true
					},
					{
						line: [
							[39, 12],
							[39, 82]
						],
						soft: true
					},
					{
						line: [
							[53, 12],
							[53, 82]
						],
						soft: true
					},
					{
						line: [
							[67, 12],
							[67, 82]
						],
						soft: true
					},
					{
						line: [
							[81, 12],
							[81, 82]
						],
						soft: true
					},
					{
						line: [
							[25, 26],
							[95, 26]
						],
						soft: true
					},
					{
						line: [
							[25, 40],
							[95, 40]
						],
						soft: true
					},
					{
						line: [
							[25, 54],
							[95, 54]
						],
						soft: true
					},
					{
						line: [
							[25, 68],
							[95, 68]
						],
						soft: true
					},
					{ label: '?', at: [13, 47] },
					{ label: '25 tiles', at: [60, 93] }
				]
			},
			body: [
				'5 rows of 5 tiles make a square of 25. That is why 5^2 is called “5 squared”, and why 25 is a **perfect square**.',
				'Now go back. The square has 25 tiles: how long is one side? This number is the **square root** of 25. You write √25 = 5, because 5 × 5 = 25.'
			],
			board: ['Perfect squares:', '1, 4, 9, 16, 25, 36, 49,\n64, 81, 100, 121, 144']
		},
		{
			id: 'make-a-square',
			type: 'slider',
			title: 'Show √64 with a square',
			hint: 'All four sides of a square are the same. The area must be 64.',
			scene: 'area',
			params: { shape: 'rectangle', height: 8 },
			label: 'Width',
			min: 1,
			max: 12,
			step: 1,
			start: 3,
			accept: { values: [8] },
			why: '8 by 8 is a square with the area 64, so √64 = 8. The square root is the side, not half of the area. Half of 64 is 32.'
		},
		{
			id: 'between',
			type: 'solve',
			title: 'A root that is not whole',
			problem: 'About how much is √70?',
			lines: [
				{ text: '8 × 8 = 64', note: 'The last perfect square before 70' },
				{ text: '9 × 9 = 81', note: 'The first perfect square after 70' },
				{
					text: 'Between 8 and 9',
					note: '70 is between 64 and 81',
					ask: {
						hint: 'The side is longer than for 64 tiles, but shorter than for 81.',
						options: ['Between 8 and 9', 'Between 7 and 8', 'Between 34 and 36'],
						answer: 0,
						why: '√64 = 8 and √81 = 9, so √70 is between them. 35 is half of 70, but 35 × 35 is far more than 70.'
					}
				},
				{
					text: 'Closer to 8',
					note: '70 is 6 away from 64 and 11 away from 81',
					ask: {
						hint: 'How far is 70 from 64? And from 81?',
						options: ['Closer to 9', 'Exactly 8.5', 'Closer to 8'],
						answer: 2,
						why: '70 is nearer to 64, so the root is nearer to 8. Check: 8.5 × 8.5 = 72.25, which is already too much.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check each exponent. How many copies does it stand for?',
			problem: '2^3 × 2^4 − 6^0',
			lines: ['2^3 × 2^4 = 2^7', '2^7 = 128', '6^0 = 0', '128 − 0 = 128'],
			answer: 2,
			fix: '6^0 = 1',
			why: 'Go down from 6^2 = 36 to 6^1 = 6, always ÷ 6. The next one is 1, not 0. So the answer is 128 − 1 = 127.'
		},
		{
			id: 'fence',
			type: 'question',
			title: 'How long is the fence?',
			hint: 'First find one side. Which number times itself is 400?',
			board: ['A square garden has an area of 400 m². A fence goes all the way around it.'],
			options: ['20 m', '100 m', '200 m', '80 m'],
			answer: 3,
			why: '20 × 20 = 400, so one side is √400 = 20 m, and 4 sides are 80 m. You get 100 m from 400 ÷ 4, but dividing an area by 4 does not give a side.'
		},
		{
			id: 'half-of-a-power',
			type: 'question',
			title: 'What is half of this?',
			hint: '2^{10} is ten copies of 2. What does dividing by 2 do to them?',
			board: ['2^{10}'],
			options: ['2^9', '2^5', '1^{10}', '2^8'],
			answer: 0,
			why: 'Half means ÷ 2, and that takes one copy away: 2^{10} ÷ 2^1 = 2^9. Check: 1,024 ÷ 2 = 512. But 2^5 is only 32, and 2^8 is one fourth of 2^{10}.'
		}
	]
} satisfies Lesson;
