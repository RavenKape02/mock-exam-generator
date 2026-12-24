import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/3-exponents-and-roots',
	steps: [
		{
			id: 'going-down',
			type: 'card',
			title: 'Go down one power',
			body: [
				'2^3 is 8, 2^2 is 4 and 2^1 is 2. Each time the power goes down by 1, you divide by 2.',
				'Keep going. 2 ÷ 2 = 1, so 2^0 is 1. Divide again and 2^{−1} is 1/2, then 2^{−2} is 1/4.',
				'So a **zero power** gives 1, for any base except 0. A **negative power** means “one over”. It does not make the number negative.'
			],
			board: [
				'2^1 = 2',
				'2^0 = 1',
				'2^{−1} = $\\frac{1}{2}$',
				'2^{−2} = $\\frac{1}{2^2}$ = $\\frac{1}{4}$'
			]
		},
		{
			id: 'against-one',
			type: 'sort',
			title: 'How does it compare to 1?',
			hint: 'A negative power flips the base. What do you get when you flip 1/2?',
			groups: ['Below 1', 'Equal to 1', 'Above 1'],
			items: [
				{ text: '3^{−2}', group: 0 },
				{ text: '(−4)^0', group: 1 },
				{ text: '($\\frac{1}{2}$)^{−3}', group: 2 },
				{ text: '1^{−7}', group: 1 },
				{ text: '10^{−1}', group: 0 },
				{ text: '5^1', group: 2 }
			],
			why: 'Flipping 3^2 gives 1/9, which is small but not negative. Flipping (1/2)^3 gives 2^3 = 8. A zero power is 1 even when the base is −4.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: keep the base',
			hint: 'The base stays 2 all the way. Only the powers change.',
			problem: '(2^3)^2 × 2^{−4}',
			lines: [
				{
					text: '2^6 × 2^{−4}',
					note: 'A power of a power: 2^3 × 2^3 is six 2s. So multiply 3 × 2'
				},
				{ text: '2^2', note: 'Multiplying the same base: add the powers, 6 + (−4) = 2' },
				{ text: '4', note: 'Work out the number last, when it is small' }
			]
		},
		{
			id: 'fraction-powers',
			type: 'card',
			title: 'A fraction power is a root',
			body: [
				'9^{1/2} × 9^{1/2} = 9^1, because the halves add to 1. The number that gives 9 when it is multiplied by itself is 3, so 9^{1/2} is √9.',
				'In the same way, the power 1/3 is the **cube root**. Three equal factors make the number: 4 × 4 × 4 = 64, so 64^{1/3} is 4.',
				'In 64^{2/3} the bottom number is the root and the top is a normal power. Take the root first, so the numbers stay small.'
			],
			board: ['9^{1/2} = √9 = 3', '64^{1/3} = 4', '64^{2/3} = 4^2 = 16']
		},
		{
			id: 'all-in-one',
			type: 'solve',
			title: 'Minus and fraction together',
			hint: 'The bottom of 2/3 is a 3. Which number, used 3 times as a factor, makes 27?',
			problem: '27^{−2/3}',
			lines: [
				{ text: '1 ÷ 27^{2/3}', note: 'The minus means one over' },
				{
					text: '1 ÷ 3^2 = $\\frac{1}{9}$',
					note: 'Cube root of 27 first, then the power 2',
					ask: {
						options: [
							'1 ÷ 9^2 = $\\frac{1}{81}$',
							'1 ÷ 3^2 = $\\frac{1}{9}$',
							'1 ÷ 18 = $\\frac{1}{18}$'
						],
						answer: 1,
						why: '3 × 3 × 3 = 27, so the cube root is 3. The 9 comes from 27 ÷ 3, and the 18 comes from 27 × (2/3). A power does not multiply the base.'
					}
				}
			]
		},
		{
			id: 'square-inside',
			type: 'card',
			title: 'Take the square out',
			body: [
				'√4 × √9 is 2 × 3 = 6, and √36 is 6 too. So the root of a product can be split.',
				'To simplify √72, find the **biggest square** that divides 72. The squares are 4, 9, 16, 25, 36 and so on, and 36 fits.',
				'A sum cannot be split. √(9 + 16) is √25 = 5, but √9 + √16 is 7.'
			],
			board: ['√72 = √36 × √2', '√72 = 6√2']
		},
		{
			id: 'like-roots',
			type: 'solve',
			title: 'Add roots of one kind',
			problem: '√50 + 3√8',
			lines: [
				{ text: '5√2 + 3√8', note: '50 = 25 × 2, and √25 = 5' },
				{
					text: '5√2 + 6√2',
					note: '√8 = 2√2, and 3 × 2 = 6',
					ask: {
						hint: 'Write 8 as a square times 2. What does the square become outside the root?',
						options: ['5√2 + 6√2', '5√2 + 12√2', '5√2 + 5√2'],
						answer: 0,
						why: '√8 = √4 × √2 = 2√2, and there are three of them. With 12√2 the 4 came out without its root. You get the second 5√2 if you add the 3 and the 2.'
					}
				},
				{
					text: '11√2',
					note: 'Now both are √2, so count them',
					ask: {
						hint: 'Treat √2 like a mango: 5 of them and 6 more.',
						options: ['11√4', '30√2', '11√2'],
						answer: 2,
						why: '5 of something and 6 more of it make 11 of it. The number under the root says which kind it is, so it does not change.'
					}
				}
			]
		},
		{
			id: 'clear-the-bottom',
			type: 'solve',
			title: 'No root at the bottom',
			hint: '√3 waits. Look only at the 6 and the 3.',
			problem: 'Rewrite 6/√3 with\nno root below the line.',
			lines: [
				{ text: '(6/√3) × (√3/√3)', note: '√3/√3 is 1, so the value does not change' },
				{ text: '(6√3)/3', note: '√3 × √3 = 3, and the root is gone from the bottom' },
				{
					text: '2√3',
					note: '6 ÷ 3 = 2',
					ask: {
						options: ['2√3', '3√3', '√2'],
						answer: 0,
						why: 'Divide the 6 by the 3 and keep √3. You get 3√3 if you subtract. The 3 below is not under a root, so it cannot cancel the 3 in √3.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check each root by squaring it. Then ask what kind of root you are counting.',
			problem: '√48 + √27',
			lines: ['√48 = 4√3', '√27 = 3√3', '4√3 + 3√3 = 7√6'],
			answer: 2,
			fix: '4√3 + 3√3 = 7√3',
			why: 'Four √3 and three more are seven √3. The numbers under the roots do not add up, just as 4 mangoes and 3 mangoes are not a new fruit.'
		},
		{
			id: 'largest',
			type: 'question',
			title: 'Which one is the largest?',
			hint: 'Work out each one. In −16^2, does the small 2 touch the minus?',
			options: ['16^0', '16^{1/2}', '−16^2', '($\\frac{1}{16}$)^{−1}'],
			answer: 3,
			why: 'Flipping 1/16 gives 16. The others are 1, 4 and −256. In −16^2 only the 16 is squared, so the minus stays.'
		},
		{
			id: 'quarter-full',
			type: 'question',
			title: 'How many fill a quarter?',
			hint: 'Write 4 as a power of 2. Then divide.',
			board: [
				'The cells in a pond double every day. On day 20 there are 2^{20} cells and the pond is full.'
			],
			options: ['2^5', '2^{18}', '2^{16}', '($\\frac{1}{2}$)^{20}'],
			answer: 1,
			why: '4 is 2^2, and dividing takes the powers away: 20 − 2 = 18. So the pond was a quarter full on day 18. The choice 2^5 divides the power by 4, and 2^{16} takes 4 from it.'
		},
		{
			id: 'square-lot',
			type: 'question',
			title: 'How long is the fence?',
			hint: 'The side is the square root of the area. How many sides does a fence go along?',
			board: ['A square lot has an area of 180 m². A fence goes around all of it.'],
			options: ['6√5 m', '12√5 m', '24√5 m', '144√5 m'],
			answer: 2,
			why: '180 = 36 × 5, so one side is 6√5 m and four sides are 24√5 m, about 54 m. You get 144√5 if the 36 comes out without its root.'
		}
	]
} satisfies Lesson;
