import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/2-linear-equations',
	steps: [
		{
			id: 'same-both-sides',
			type: 'card',
			title: 'Keep both sides equal',
			body: [
				'You buy 3 packs of noodles and a ₱9 egg, and pay ₱54. If a pack costs x pesos, then 3x + 9 = 54.',
				'Take the egg out of both sides: the 3 packs cost ₱45. Split both sides in 3: one pack is ₱15.',
				'That is the whole method. Undo what was done to x, the last thing first, and do it to **both sides**.'
			],
			board: ['3x + 9 = 54', '3x = 45', 'x = 15']
		},
		{
			id: 'scale',
			type: 'slider',
			title: 'Slide x to level the scale',
			hint: 'Take the 3 small blocks off both sides in your mind. What is left for the two x blocks?',
			scene: 'balance',
			params: { left: '2,3', right: 11 },
			label: 'Weight of one x',
			min: 0,
			max: 8,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: 'The scale shows 2x + 3 = 11. Take 3 off both sides and 2x = 8, so each x is 4. The same steps work when there is no picture.'
		},
		{
			id: 'x-twice',
			type: 'solve',
			title: 'Watch: x on both sides',
			hint: 'Bring the x terms to one side first. Then it is an equation like the one before.',
			problem: '5x − 4 = 2x + 11',
			lines: [
				{ text: '3x − 4 = 11', note: 'Take 2x from both sides' },
				{ text: '3x = 15', note: 'Add 4 to both sides' },
				{ text: 'x = 5', note: 'Divide both sides by 3' },
				{ text: '21 = 21', note: 'Check: put 5 in the first line. 25 − 4 and 10 + 11' }
			]
		},
		{
			id: 'turn-the-sign',
			type: 'card',
			title: 'Inequalities: one more rule',
			body: [
				'Solve < and > the same way, with one extra rule.',
				'When you multiply or divide both sides by a **negative** number, turn the sign around.',
				'See why: 2 is less than 5. But −2 is greater than −5, because it is nearer to zero.'
			],
			board: ['2 < 5', '−2 > −5']
		},
		{
			id: 'one-missing',
			type: 'solve',
			title: 'Find the last line',
			hint: 'What do you divide by, and is it negative?',
			problem: '7 − 2x < 15',
			lines: [
				{ text: '−2x < 8', note: 'Take 7 from both sides' },
				{
					text: 'x > −4',
					note: 'Divide both sides by −2 and turn the sign',
					ask: {
						options: ['x < −4', 'x > 4', 'x < 4', 'x > −4'],
						answer: 3,
						why: '8 ÷ (−2) is −4, and dividing by a negative turns < into >. Test it with 0, which is greater than −4: 7 − 0 is less than 15.'
					}
				}
			]
		},
		{
			id: 'two-missing',
			type: 'solve',
			title: 'Fill in two lines',
			hint: 'Open the bracket first: the 3 belongs to everything inside it. After that, undo one thing at a time on both sides.',
			problem: '3(x − 2) = x + 8',
			lines: [
				{
					text: '3x − 6 = x + 8',
					note: 'Multiply each term in the bracket by 3',
					ask: {
						options: ['3x − 2 = x + 8', '3x − 6 = x + 8', '3x − 6 = 3x + 24'],
						answer: 1,
						why: 'The 3 multiplies both x and 2. It belongs to the bracket only, so the right side stays x + 8.'
					}
				},
				{ text: '2x − 6 = 8', note: 'Take x from both sides' },
				{
					text: 'x = 7',
					note: 'Add 6 to both sides, then divide by 2',
					ask: {
						options: ['x = 1', 'x = 14', 'x = 7', 'x = 12'],
						answer: 2,
						why: '8 + 6 = 14, and 14 ÷ 2 = 7. You get 1 if you take away 6 instead of adding it, and 12 if you take away 2 instead of dividing.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Try x = 0 in the problem. Is it a solution? Then try it in each line.',
			problem: '5 − 2(x + 1) ≥ 9',
			lines: ['5 − 2x − 2 ≥ 9', '3 − 2x ≥ 9', '−2x ≥ 6', 'x ≥ −3'],
			answer: 3,
			fix: 'x ≤ −3',
			why: 'Dividing by −2 must turn ≥ into ≤. Testing shows it: with x = 0 the left side is only 3, so 0 cannot be in the answer.'
		},
		{
			id: 'fraction',
			type: 'question',
			title: 'What is x?',
			hint: 'x was divided by 3, and then 4 was added. Which one do you undo first?',
			board: ['$\\frac{x}{3}$ + 4 = 10'],
			options: ['18', '2', '26', '42'],
			answer: 0,
			why: 'Take away 4, so x ÷ 3 = 6. Then multiply by 3. You get 26 if you multiply only the 10 by 3, and 2 if you divide by 3 again.'
		},
		{
			id: 'budget',
			type: 'question',
			title: 'How many pages at most?',
			hint: 'Write p for the pages. The cost must be ₱80 or less.',
			board: ['A folder costs ₱15 and printing costs ₱4 a page. You have ₱80.'],
			options: ['23', '20', '17', '16'],
			answer: 3,
			why: '15 + 4p ≤ 80 gives 4p ≤ 65, so p ≤ 16.25. A 17th page would cost ₱83 in all, so round down. 20 pages forgets the folder.'
		},
		{
			id: 'formula',
			type: 'question',
			title: 'Which formula gives L?',
			hint: 'Treat P and W like numbers, and undo what was done to L.',
			board: ['P = 2L + 2W'],
			options: [
				'L = P − W',
				'L = $\\frac{P − 2W}{2}$',
				'L = $\\frac{P + 2W}{2}$',
				'L = $\\frac{P}{2}$ − 2W'
			],
			answer: 1,
			why: 'Take 2W from both sides, then divide the whole side by 2. $\\frac{P}{2}$ − 2W divides only the P. Letters follow the same rules as numbers.'
		}
	]
} satisfies Lesson;
