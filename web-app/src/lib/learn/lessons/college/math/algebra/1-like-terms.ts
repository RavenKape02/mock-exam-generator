import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/1-like-terms',
	steps: [
		{
			id: 'same-kind',
			type: 'card',
			title: 'Add only the same kind',
			body: [
				'Rice costs x pesos a kilo. You buy 3 kilos, then 2 more. You pay 3x and then 2x, which is 5x in all.',
				'Then you buy a kilo of fish for y pesos. The price is different, so it stays apart: 5x + y.',
				'Terms are the same kind, or **like terms**, when the letters and their powers match.'
			],
			board: ['3x + 2x = 5x', '5x + y stays 5x + y']
		},
		{
			id: 'collect',
			type: 'solve',
			title: 'Watch: collect like terms',
			hint: 'x^2 and x are different kinds, like rice and fish.',
			problem: '4x^2 + 3x + 2x^2 − x',
			lines: [
				{
					text: '4x^2 + 2x^2 + 3x − x',
					note: 'Put the same kinds together. Each term keeps its sign'
				},
				{ text: '6x^2 + 3x − x', note: 'Count the x^2 terms: 4 + 2 = 6' },
				{ text: '6x^2 + 2x', note: 'Count the x terms: x alone is 1x, and 3 − 1 = 2' }
			]
		},
		{
			id: 'multiply',
			type: 'card',
			title: 'Multiplying is different',
			body: [
				'In x^3 the small 3 is the **exponent**, or power. It counts copies of x. So x^2 · x^3 is 2 copies and then 3 more: 5 copies, or x^5.',
				'When you **multiply** powers of the same letter, add the powers. Different letters just stand side by side: x · y = xy.',
				'When you **add**, the powers never change, and only the same kinds join.'
			],
			board: ['x^2 · x^3 = x^5', 'x^2 + x^2 = 2x^2']
		},
		{
			id: 'both',
			type: 'solve',
			title: 'Multiply first, then add',
			hint: 'The last line only adds. What happens to the powers when you add?',
			problem: '3x · 2x^2 + 4x^3',
			lines: [
				{ text: '6x^3 + 4x^3', note: 'Multiply: 3 · 2 = 6, and x · x^2 = x^3' },
				{
					text: '10x^3',
					note: 'Add the same kinds: 6 + 4 = 10',
					ask: {
						options: ['10x^6', '10x^3', '24x^3', '24x^6'],
						answer: 1,
						why: 'Six x^3 and four more x^3 make ten x^3. The powers add up only when you multiply, and this line adds.'
					}
				}
			]
		},
		{
			id: 'brackets',
			type: 'solve',
			title: 'Finish this one',
			hint: 'Take away everything in the bracket. Then count x^2 and x apart.',
			problem: '2x(x + 3) − (x^2 − 4x)',
			lines: [
				{ text: '2x^2 + 6x − (x^2 − 4x)', note: 'Multiply each term in the bracket by 2x' },
				{
					text: '2x^2 + 6x − x^2 + 4x',
					note: 'Open the bracket: every sign inside changes',
					ask: {
						options: ['2x^2 + 6x − x^2 − 4x', '2x^2 + 6x + x^2 − 4x', '2x^2 + 6x − x^2 + 4x'],
						answer: 2,
						why: 'The minus works on both terms, so x^2 becomes −x^2 and −4x becomes +4x. Changing only the first sign is the usual mistake.'
					}
				},
				{
					text: 'x^2 + 10x',
					note: 'Collect like terms',
					ask: {
						options: ['x^2 + 10x', 'x^2 + 2x', '3x^2 + 10x', '11x^3'],
						answer: 0,
						why: '2x^2 − x^2 leaves one x^2, and 6x + 4x is 10x. x^2 and x are different kinds, so this is as short as it gets.'
					}
				}
			]
		},
		{
			id: 'how-many',
			type: 'sort',
			title: 'How many terms are left?',
			hint: 'Order does not matter when you multiply: 2 · 3 is the same as 3 · 2.',
			groups: ['One term', 'Two terms'],
			items: [
				{ text: '3x + 8x', group: 0 },
				{ text: '5x^2 + 5x', group: 1 },
				{ text: '2xy + 6yx', group: 0 },
				{ text: '7a + 7', group: 1 },
				{ text: '2a + 2b', group: 1 },
				{ text: '4ab − ab', group: 0 }
			],
			why: 'Look at the letters and powers, not at the numbers in front. xy and yx are the same kind, but x^2 and x are not, even with a 5 in front of both.'
		},
		{
			id: 'power-of-power',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: '(2x^3)^2',
			back: '4x^6',
			note: 'It means 2x^3 · 2x^3. The 2 is squared too, and 3 + 3 = 6.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check the sign of every term that comes out of a bracket.',
			problem: '3x(x + 2) − 2(x − 5)',
			lines: ['3x^2 + 6x − 2(x − 5)', '3x^2 + 6x − 2x − 10', '3x^2 + 4x − 10'],
			answer: 1,
			fix: '3x^2 + 6x − 2x + 10',
			why: 'The −2 multiplies both terms, and −2 times −5 is +10. The last line only carries the mistake along. It should be 3x^2 + 4x + 10.'
		},
		{
			id: 'perimeter',
			type: 'question',
			title: 'What is the perimeter?',
			hint: 'The perimeter is the way around all four sides.',
			picture: {
				alt: 'A rectangle. One side is 2x and the side next to it is x + 4.',
				draw: [
					{
						line: [
							[6, 18],
							[84, 18],
							[84, 74],
							[6, 74]
						],
						closed: true
					},
					{ label: 'x + 4', at: [45, 84] },
					{ label: '2x', at: [93, 46] }
				]
			},
			options: ['3x + 4', '14x', '2x^2 + 8x', '6x + 8'],
			answer: 3,
			why: 'Two sides of 2x make 4x, and two sides of x + 4 make 2x + 8. 3x + 4 is only half of the way around, and 2x^2 + 8x is the area.'
		},
		{
			id: 'missing-factor',
			type: 'question',
			title: 'What goes in the blank?',
			hint: 'Do the numbers first. Then ask how many more x you need.',
			board: ['2x^2 · ___ = 10x^6'],
			options: ['5x^3', '5x^4', '8x^4', '5x^8'],
			answer: 1,
			why: '2 · 5 = 10. Two x are there already and you need six, so four are missing. 5x^3 comes from 6 ÷ 2, but powers add up: 2 + 4 = 6.'
		}
	]
} satisfies Lesson;
