import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/6-special-products',
	steps: [
		{
			id: 'middle-term',
			type: 'card',
			title: 'Do not lose the middle',
			picture: {
				alt: 'A square with sides of a + b, cut into four parts: a square of a by a, a small square of b by b, and two strips of a by b.',
				draw: [
					{
						line: [
							[16, 14],
							[90, 14],
							[90, 88],
							[16, 88]
						],
						closed: true
					},
					{
						line: [
							[66, 14],
							[66, 88]
						],
						soft: true
					},
					{
						line: [
							[16, 64],
							[90, 64]
						],
						soft: true
					},
					{ label: 'a²', at: [41, 39] },
					{ label: 'ab', at: [78, 39] },
					{ label: 'ab', at: [41, 76] },
					{ label: 'b²', at: [78, 76] },
					{ label: 'a', at: [41, 6], soft: true },
					{ label: 'b', at: [78, 6], soft: true },
					{ label: 'a', at: [8, 39], soft: true },
					{ label: 'b', at: [8, 76], soft: true }
				]
			},
			board: ['(a + b)^2 = a^2 + 2ab + b^2', '(a − b)^2 = a^2 − 2ab + b^2'],
			body: [
				'A square lot has sides of a + b. Its area is not only a^2 + b^2. Two strips of a · b are there too.',
				'So **squaring a sum** always gives three terms. With a minus, only the middle one turns negative.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: square it in 3 parts',
			hint: 'Square the first, double the product, square the last.',
			problem: '(3x − 4)^2',
			lines: [
				{ text: '(3x)^2 = 9x^2', note: 'Square the first term, the 3 as well' },
				{ text: '2 · 3x · (−4) = −24x', note: 'Twice the first times the last' },
				{ text: '(−4)^2 = 16', note: 'Square the last. It is always positive' },
				{ text: '9x^2 − 24x + 16', note: 'Put the three parts together' }
			]
		},
		{
			id: 'in-your-head',
			type: 'solve',
			title: 'Multiply it in your head',
			hint: 'Only two squares are left. Is the second one added or taken away?',
			problem: '73 · 67',
			lines: [
				{ text: '(70 + 3)(70 − 3)', note: 'Both numbers are 3 away from 70' },
				{
					text: '70^2 − 210 + 210 − 3^2',
					note: 'The two middle parts cancel. That is why (a + b)(a − b) = a^2 − b^2'
				},
				{
					text: '4,900 − 9 = 4,891',
					note: 'Subtract the squares',
					ask: {
						options: ['4,900 + 9 = 4,909', '4,900 − 6 = 4,894', '4,900 − 9 = 4,891'],
						answer: 2,
						why: '3 times −3 is −9, so you take away 9. The 4,894 comes from taking away 2 · 3 in place of 3^2.'
					}
				}
			]
		},
		{
			id: 'spot-it',
			type: 'sort',
			title: 'Which pattern is it?',
			hint: 'For three terms, take the roots of the first and last. Is twice their product the middle one?',
			groups: ['(a ± b)^2', 'a^2 − b^2', 'Neither'],
			items: [
				{ text: 'x^2 + 10x + 25', group: 0 },
				{ text: '4x^2 − 9', group: 1 },
				{ text: 'x^2 + 5x + 25', group: 2 },
				{ text: 'x^2 − 6x + 9', group: 0 },
				{ text: 'x^2 + 16', group: 2 },
				{ text: '49 − y^2', group: 1 }
			],
			why: 'x^2 + 5x + 25 needs 10x in the middle to be a square. x^2 + 16 is a sum of two squares, and that does not factor with real numbers.'
		},
		{
			id: 'two-cubes',
			type: 'card',
			title: 'Cubes that factor',
			board: [
				'a^3 + b^3 =\n(a + b)(a^2 − ab + b^2)',
				'a^3 − b^3 =\n(a − b)(a^2 + ab + b^2)',
				'(a + b)^3 =\na^3 + 3a^2b + 3ab^2 + b^3'
			],
			body: [
				'A sum or a difference of two **cubes** does factor: 2 terms in the first bracket, 3 in the second.',
				'The first sign is the same as in the problem, the next one is the opposite, and the last is always plus.',
				'A cubed sum is something else. It has four terms, with the numbers 1, 3, 3, 1.'
			]
		},
		{
			id: 'factor-cubes',
			type: 'solve',
			title: 'Factor the two cubes',
			hint: 'What are a and b here? Is the middle term doubled, and does it keep the sign of the problem?',
			problem: '8x^3 − 27',
			lines: [
				{ text: '(2x)^3 − 3^3', note: 'So a is 2x and b is 3' },
				{ text: 'First bracket: 2x − 3', note: 'The same sign as in the problem' },
				{
					text: '(2x − 3)(4x^2 + 6x + 9)',
					note: 'a^2, then a · b, then b^2',
					ask: {
						options: [
							'(2x − 3)(4x^2 − 6x + 9)',
							'(2x − 3)(4x^2 + 6x + 9)',
							'(2x − 3)(4x^2 + 12x + 9)'
						],
						answer: 1,
						why: 'a · b is 2x · 3 = 6x, and its sign turns to plus. 12x would be 2ab, which belongs to a squared sum. Try x = 1: −1 · 19 = −19 and 8 − 27 = −19.'
					}
				}
			]
		},
		{
			id: 'formula',
			type: 'card',
			title: 'When no pair of numbers fits',
			board: [
				'x = (−b ± √(b^2 − 4ac)) / (2a)',
				'b^2 − 4ac > 0: two',
				'b^2 − 4ac = 0: one',
				'b^2 − 4ac < 0: none'
			],
			body: [
				'In x^2 − 4x + 1 = 0, no whole numbers multiply to 1 and add to −4. The **quadratic formula** still works, for every ax^2 + bx + c = 0.',
				'Find b^2 − 4ac first. It is the **discriminant**, and it tells how many real solutions there are.',
				'Here it is 16 − 4 = 12. So there are two: x = $\\frac{4 ± √12}{2}$, which is 2 ± √3.'
			]
		},
		{
			id: 'use-formula',
			type: 'solve',
			title: 'Now use the formula',
			problem: '2x^2 + 3x − 4 = 0',
			lines: [
				{ text: 'a = 2, b = 3, c = −4', note: 'Take the signs along' },
				{
					text: 'b^2 − 4ac = 41',
					note: '3^2 − 4 · 2 · (−4)',
					ask: {
						hint: 'c is negative. What happens when you take away a negative number?',
						options: ['b^2 − 4ac = −23', 'b^2 − 4ac = 41', 'b^2 − 4ac = 38', 'b^2 − 4ac = 17'],
						answer: 1,
						why: '4 · 2 · (−4) is −32, and taking away −32 adds it: 9 + 32 = 41. If you lose the minus of c, you get 9 − 32 = −23.'
					}
				},
				{
					text: 'x = $\\frac{−3 ± √41}{4}$',
					note: '−b on top, 2a at the bottom',
					ask: {
						hint: 'b is 3, so what is −b? And what is 2a?',
						options: [
							'x = $\\frac{−3 ± √41}{4}$',
							'x = $\\frac{3 ± √41}{4}$',
							'x = $\\frac{−3 ± √41}{2}$',
							'x = −3 ± √41 ÷ 4'
						],
						answer: 0,
						why: '−b is −3 and 2a is 4. The 4 divides everything on top, the −3 too.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'The second square is taken away as a whole. What does the minus do to each of its terms?',
			problem: '(x + 6)^2 − (x − 6)^2',
			lines: [
				'(x + 6)^2 = x^2 + 12x + 36',
				'(x − 6)^2 = x^2 − 12x + 36',
				'x^2 + 12x + 36 − x^2 − 12x + 36',
				'72'
			],
			answer: 2,
			fix: 'x^2 + 12x + 36 − x^2 + 12x − 36',
			why: 'The minus changes every sign of the second square, so 24x is left. A faster way is a^2 − b^2: the sum 2x times the difference 12.'
		},
		{
			id: 'sum-of-squares',
			type: 'question',
			title: 'What is x² + y²?',
			hint: 'You do not need x and y. Square the sum and look at its three terms.',
			board: ['x + y = 9', 'xy = 14'],
			options: ['81', '67', '109', '53'],
			answer: 3,
			why: '(x + y)^2 = x^2 + 2xy + y^2, so 81 = x^2 + y^2 + 28 and 53 is left. 81 forgets the middle term, and 67 takes it away only once.'
		},
		{
			id: 'one-solution',
			type: 'question',
			title: 'Which k gives one solution?',
			hint: 'What must the discriminant be? Write it with k.',
			board: ['x^2 + kx + 16 = 0', 'k is positive'],
			options: ['8', '4', '16', '64'],
			answer: 0,
			why: 'One solution means k^2 − 4 · 1 · 16 = 0, so k^2 = 64 and k = 8. Then the left side is a perfect square, (x + 4)^2. The 64 is k^2, not k.'
		}
	]
} satisfies Lesson;
