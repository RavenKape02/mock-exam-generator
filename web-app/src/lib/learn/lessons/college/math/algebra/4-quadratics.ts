import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/4-quadratics',
	steps: [
		{
			id: 'two-numbers',
			type: 'card',
			title: 'Find two numbers',
			body: [
				'Multiply (x + 2)(x + 5) and you get x^2 + 7x + 10. Look where 7 and 10 come from.',
				'2 + 5 = 7 and 2 · 5 = 10. The two numbers **add** to the middle one and **multiply** to the last one.',
				'Factoring goes the other way: start from 7 and 10, and find the 2 and the 5.'
			],
			board: ['x^2 + 7x + 10', '(x + 2)(x + 5)']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: factor it',
			hint: '−x is −1x, so the two numbers must add to −1.',
			problem: 'x^2 − x − 12',
			lines: [
				{ text: '1 · 12, 2 · 6, 3 · 4', note: 'Pairs that multiply to 12' },
				{ text: '3 + (−4) = −1', note: 'One number must be negative. Only this pair adds to −1' },
				{ text: '3 · (−4) = −12', note: 'And it multiplies to −12' },
				{ text: '(x + 3)(x − 4)', note: 'Write the two numbers in the brackets' }
			]
		},
		{
			id: 'zero-product',
			type: 'card',
			title: 'Why one side must be 0',
			body: [
				'When two numbers multiply to **0**, at least one of them is 0. No other number tells you that much.',
				'So move everything to one side, factor, and let each bracket be 0.',
				'x + 3 = 0 gives x = −3, and x − 4 = 0 gives x = 4. The sign is the opposite of the one in the bracket.'
			],
			board: ['(x + 3)(x − 4) = 0', 'x = −3 or x = 4']
		},
		{
			id: 'one-missing',
			type: 'solve',
			title: 'Find the solutions',
			hint: 'Let each bracket be 0, one at a time.',
			problem: 'x^2 + 3x = 10',
			lines: [
				{ text: 'x^2 + 3x − 10 = 0', note: 'Take 10 from both sides, so one side is 0' },
				{ text: '(x + 5)(x − 2) = 0', note: '5 · (−2) = −10 and 5 + (−2) = 3' },
				{
					text: 'x = −5 or x = 2',
					note: 'x + 5 = 0 or x − 2 = 0',
					ask: {
						options: ['x = 5 or x = −2', 'x = −5 or x = 2', 'x = 5 or x = 2'],
						answer: 1,
						why: 'x + 5 is 0 when x is −5, and x − 2 is 0 when x is 2. Check 2 in the problem: 4 + 6 = 10. With 5 you would get 25 + 15 = 40.'
					}
				}
			]
		},
		{
			id: 'two-missing',
			type: 'solve',
			title: 'Fill in two lines',
			hint: 'Find the pair that passes both tests: multiply and add. After that, let each bracket be 0.',
			problem: '2x^2 − 14x + 24 = 0',
			lines: [
				{ text: 'x^2 − 7x + 12 = 0', note: 'Divide every term by 2 to make it simple' },
				{
					text: '(x − 3)(x − 4) = 0',
					note: '−3 · (−4) = 12 and −3 + (−4) = −7',
					ask: {
						options: [
							'(x + 3)(x + 4) = 0',
							'(x − 2)(x − 6) = 0',
							'(x − 1)(x − 6) = 0',
							'(x − 3)(x − 4) = 0'
						],
						answer: 3,
						why: 'The pair must pass both tests. −2 and −6 multiply to 12 but add to −8. −1 and −6 add to −7 but multiply to 6. Only −3 and −4 pass both.'
					}
				},
				{
					text: 'x = 3 or x = 4',
					note: 'x − 3 = 0 or x − 4 = 0',
					ask: {
						options: ['x = 3 or x = 4', 'x = −3 or x = −4', 'x = 0 or x = 7'],
						answer: 0,
						why: 'x − 3 is 0 when x is 3, and x − 4 is 0 when x is 4. With x = 3 you get 9 − 21 + 12, which is 0.'
					}
				}
			]
		},
		{
			id: 'curve',
			type: 'slider',
			title: 'Cross the x-axis at −1 and 3',
			hint: 'The curve is the same on both sides of the dashed line. What is halfway between −1 and 3?',
			scene: 'parabola',
			params: { a: 1, k: -4 },
			label: 'Move the curve',
			min: -4,
			max: 4,
			step: 1,
			start: -2,
			accept: { values: [1] },
			why: 'The curve is 0 where it crosses the x-axis, so −1 and 3 are its solutions: (x + 1)(x − 3) = 0. The lowest point is always halfway between them.'
		},
		{
			id: 'squares',
			type: 'flashcard',
			title: 'Factor it, then turn the card',
			front: 'x^2 − 25',
			back: '(x + 5)(x − 5)',
			note: 'There is no x term, so the two numbers add to 0: 5 and −5. A sum such as x^2 + 25 does not factor like this.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'What must the other side be before you can split the factors?',
			problem: '2x^2 − 10x = 12',
			lines: ['x^2 − 5x = 6', 'x(x − 5) = 6', 'x = 6 or x − 5 = 6', 'x = 6 or x = 11'],
			answer: 2,
			fix: 'x^2 − 5x − 6 = 0',
			why: 'Many pairs multiply to 6, so neither factor has to be 6. Make one side 0 first: (x − 6)(x + 1) = 0, so x is 6 or −1.'
		},
		{
			id: 'garden',
			type: 'question',
			title: 'How wide is the garden?',
			hint: 'Width times length is 40. Write that as an equation, then make one side 0.',
			picture: {
				alt: 'A rectangle with an area of 40 square meters. The width is x and the length is x + 3.',
				draw: [
					{
						line: [
							[16, 20],
							[94, 20],
							[94, 72],
							[16, 72]
						],
						closed: true
					},
					{ label: 'Area 40 m²', at: [55, 46] },
					{ label: 'x', at: [8, 46] },
					{ label: 'x + 3', at: [55, 83] }
				]
			},
			options: ['8 m', '18.5 m', '5 m', '37 m'],
			answer: 2,
			why: 'x(x + 3) = 40 becomes (x + 8)(x − 5) = 0. A width cannot be −8, so it is 5 m. 8 m is the length, and 18.5 m comes from adding the sides.'
		},
		{
			id: 'lost-solution',
			type: 'question',
			title: 'What are all the solutions?',
			hint: 'Do not divide by x. Move everything to one side and look for a common factor.',
			board: ['x^2 = 9x'],
			options: ['Only 9', '0 and 9', '3 and −3', '0 and −9'],
			answer: 1,
			why: 'x^2 − 9x = 0 is x(x − 9) = 0, so x is 0 or 9. If you divide by x you lose the 0. 3 and −3 would solve x^2 = 9.'
		}
	]
} satisfies Lesson;
