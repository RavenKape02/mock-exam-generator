import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/7-functions',
	steps: [
		{
			id: 'machine',
			type: 'card',
			title: 'A function is a machine',
			picture: {
				alt: 'A box marked f. An arrow brings the number 8 in from the left, and an arrow takes the number 60 out on the right.',
				draw: [
					{
						line: [
							[33, 30],
							[67, 30],
							[67, 70],
							[33, 70]
						],
						closed: true
					},
					{ label: 'f', at: [50, 50] },
					{
						line: [
							[15, 50],
							[30, 50]
						]
					},
					{
						line: [
							[26, 46],
							[30, 50],
							[26, 54]
						]
					},
					{
						line: [
							[70, 50],
							[85, 50]
						]
					},
					{
						line: [
							[81, 46],
							[85, 50],
							[81, 54]
						]
					},
					{ label: '8', at: [9, 50] },
					{ label: '60', at: [93, 50] },
					{ label: 'in', at: [12, 36], soft: true },
					{ label: 'out', at: [90, 36], soft: true }
				]
			},
			board: ['f(x) = 5x + 20', 'f(8) = 60'],
			body: [
				'A shop prints your report for ₱5 a page, plus ₱20 for the cover. The number of pages goes in, and the price comes out.',
				'Write it as f(x) = 5x + 20. Then f(8) means: put 8 where x is. So f(8) = 5 · 8 + 20 = 60.',
				'f(8) is not f times 8. A **function** gives exactly one output for each input.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: put in a negative',
			hint: 'Every x becomes (−2), with its brackets.',
			problem: 'f(x) = x^2 − 3x\nFind f(−2)',
			lines: [
				{ text: '(−2)^2 − 3 · (−2)', note: 'Put (−2) in place of every x' },
				{ text: '4 − (−6)', note: 'The square is positive, and 3 · (−2) is −6' },
				{ text: 'f(−2) = 10', note: 'Taking away −6 adds 6' }
			]
		},
		{
			id: 'two-machines',
			type: 'solve',
			title: 'One machine after another',
			problem: 'f(x) = 2x + 1, g(x) = x^2\nFind f(g(3)) and g(f(3))',
			lines: [
				{ text: 'g(3) = 9, then f(9) = 19', note: 'f(g(3)) starts inside: g goes first' },
				{
					text: 'f(3) = 7',
					note: 'Now g(f(3)). This time f is inside',
					ask: {
						hint: 'Which machine touches the 3 first?',
						options: ['g(3) = 9', 'f(3) = 7', 'f(9) = 19'],
						answer: 1,
						why: 'In g(f(3)) the inside machine is f, so it takes the 3 first: 2 · 3 + 1 = 7.'
					}
				},
				{
					text: 'g(7) = 49',
					note: 'So f(g(3)) = 19, but g(f(3)) = 49',
					ask: {
						hint: 'What goes into g now?',
						options: ['g(3) = 9', '7 · 9 = 63', 'g(7) = 49'],
						answer: 2,
						why: 'The 7 that comes out of f goes into g: 7^2 = 49. The order matters. 63 multiplies the two outputs, but here one machine feeds the other.'
					}
				}
			]
		},
		{
			id: 'domain',
			type: 'card',
			title: 'What may go in?',
			board: ['$\\frac{1}{x − 3}$: x ≠ 3', '√(x − 3): x ≥ 3', 'x − 3: all numbers'],
			body: [
				'All the inputs that work are the **domain**. All the outputs you can get are the **range**.',
				'For the domain, look for two problems. You cannot divide by 0, and you cannot take the square root of a negative number.',
				'If you never divide by something with x and never take a root, every number may go in.'
			]
		},
		{
			id: 'domain-sort',
			type: 'sort',
			title: 'Sort by domain',
			hint: 'Do you divide by something with x in it, or take its root? If not, nothing can go wrong.',
			groups: ['All numbers', 'x ≠ 2', 'x ≥ 2'],
			items: [
				{ text: '√(x − 2)', group: 2 },
				{ text: '$\\frac{5}{x − 2}$', group: 1 },
				{ text: '(x − 2)^2', group: 0 },
				{ text: '$\\frac{x}{2 − x}$', group: 1 },
				{ text: '√(2x − 4)', group: 2 },
				{ text: '$\\frac{x − 2}{5}$', group: 0 }
			],
			why: '(x − 2)/5 divides by 5, never by 0, so all numbers work. For √(2x − 4) you need 2x − 4 ≥ 0, and that is x ≥ 2.'
		},
		{
			id: 'shifts',
			type: 'card',
			title: 'Move a graph',
			picture: {
				alt: 'The curve y = x squared, dashed, with its lowest point where the axes cross. A second curve of the same shape has moved 3 to the right.',
				draw: [
					{
						line: [
							[50, 6],
							[50, 94]
						],
						soft: true
					},
					{
						line: [
							[6, 74],
							[94, 74]
						],
						soft: true
					},
					// prettier-ignore
					{ line: [[26, 11], [30, 30.3], [34, 46], [38, 58.3], [42, 67], [46, 72.3], [50, 74], [54, 72.3], [58, 67], [62, 58.3], [66, 46], [70, 30.3], [74, 11]], dashed: true, soft: true },
					// prettier-ignore
					{ line: [[50, 11], [54, 30.3], [58, 46], [62, 58.3], [66, 67], [70, 72.3], [74, 74], [78, 72.3], [82, 67], [86, 58.3], [90, 46], [94, 30.3], [98, 11]] },
					{
						line: [
							[50, 82],
							[74, 82]
						]
					},
					{
						line: [
							[70, 78],
							[74, 82],
							[70, 86]
						]
					},
					{ label: '3', at: [62, 91] }
				]
			},
			board: ['f(x) + 3: up 3', 'f(x − 3): right 3', 'f(x + 3): left 3'],
			body: [
				'f(x) + 3 adds 3 to every output, so the whole graph moves **up** 3.',
				'f(x − 3) is different. Now x must be 3 bigger to give the same output, so the graph moves 3 to the **right**.',
				'So a change outside moves the graph as you expect. A change inside, next to x, moves it the opposite way.'
			]
		},
		{
			id: 'match-curve',
			type: 'slider',
			title: 'Show y = (x + 2)² − 3',
			hint: 'For which x is the bracket 0? There the curve has its lowest point.',
			scene: 'parabola',
			params: { a: 1, k: -3 },
			label: 'Move the curve',
			min: -4,
			max: 4,
			step: 1,
			start: 0,
			accept: { values: [-2] },
			why: 'The bracket is 0 when x = −2, so the lowest point is there. The + sits inside, next to x, so the curve moves left, not right.'
		},
		{
			id: 'undo',
			type: 'card',
			title: 'The inverse undoes it',
			board: ['x = 5y + 20', 'x − 20 = 5y', 'f^{−1}(x) = $\\frac{x − 20}{5}$'],
			body: [
				'You paid ₱60 at the print shop. How many pages was it? Now you go backward: take away the 20, then divide by 5.',
				'This backward machine is the **inverse**, written f^{−1}. The small −1 is only a name here. It does not mean 1 over f.',
				'To find its rule, swap x and y in y = 5x + 20. Then get y alone again.'
			]
		},
		{
			id: 'find-inverse',
			type: 'solve',
			title: 'Find the inverse',
			problem: 'f(x) = $\\frac{2x − 1}{3}$',
			lines: [
				{ text: 'x = $\\frac{2y − 1}{3}$', note: 'Write y for f(x), then swap x and y' },
				{
					text: '3x = 2y − 1',
					note: 'Multiply both sides by 3',
					ask: {
						hint: 'The right side is divided by 3. What undoes that?',
						options: ['3x = 2y − 1', '3x = 6y − 3', '$\\frac{x}{3}$ = 2y − 1'],
						answer: 0,
						why: 'Multiplying by 3 undoes the division by 3, so 2y − 1 stays as it is. 6y − 3 would multiply the top as well.'
					}
				},
				{
					text: 'y = $\\frac{3x + 1}{2}$',
					note: 'Add 1, then divide by 2',
					ask: {
						hint: 'First get 2y alone.',
						options: [
							'y = $\\frac{3x − 1}{2}$',
							'y = $\\frac{3x}{2}$ + 1',
							'y = $\\frac{3}{2x − 1}$',
							'y = $\\frac{3x + 1}{2}$'
						],
						answer: 3,
						why: 'The whole 3x + 1 is divided by 2. Check: f(5) = 3, and f^{−1}(3) = 10/2 = 5. The input comes back. 3/(2x − 1) is 1 over f, not the inverse.'
					}
				}
			]
		},
		{
			id: 'range',
			type: 'question',
			title: 'What is the range?',
			hint: 'How small can x^2 be? And what happens to 7 − x^2 when x^2 grows?',
			board: ['f(x) = 7 − x^2'],
			options: ['All numbers', 'y ≥ 7', 'y ≤ 7', 'x ≤ 7'],
			answer: 2,
			why: 'x^2 is never below 0, so you always take 0 or more away from 7. The top output is 7. Every number may go in, but that is the domain.'
		},
		{
			id: 'sale',
			type: 'question',
			title: 'Which gives your total?',
			hint: 'What happens to the price first? In f(g(x)), which machine goes first?',
			board: [
				'A shop gives a 20% discount, then adds ₱50 for shipping.',
				'd(x) = 0.8x',
				's(x) = x + 50'
			],
			options: ['d(s(x))', 's(d(x))', 's(x) + d(x)', 's(x) · d(x)'],
			answer: 1,
			why: 'The discount comes first, so d is inside. For ₱600 you pay 480 + 50 = ₱530. d(s(x)) would take 20% off the shipping too and give ₱520.'
		},
		{
			id: 'backward',
			type: 'question',
			title: 'Find k, then go back',
			hint: 'First use f(2) = 11 to find k. Then ask: which input gives 17?',
			board: ['f(x) = 3x + k', 'f(2) = 11', 'f^{−1}(17) = ?'],
			options: ['4', '56', '$\\frac{1}{56}$', '$\\frac{22}{3}$'],
			answer: 0,
			why: '6 + k = 11, so k = 5. The input that gives 17 solves 3x + 5 = 17, so it is 4. The 56 is f(17), which goes forward. And 22/3 adds the 5 in place of taking it away.'
		}
	]
} satisfies Lesson;
