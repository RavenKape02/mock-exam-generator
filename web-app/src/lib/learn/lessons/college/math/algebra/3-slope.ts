import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/3-slope',
	steps: [
		{
			id: 'per-step',
			type: 'card',
			title: 'Slope is the change per step',
			body: [
				'A tricycle ride costs ₱20 to start and ₱10 for each kilometer. For x kilometers you pay y = 10x + 20.',
				'Each kilometer adds the same ₱10. That change in y for one step in x is the **slope**.',
				'The 20 is where the line starts, when x is 0. It is called the **y-intercept**.'
			],
			board: ['y = mx + b', 'm: slope', 'b: y-intercept']
		},
		{
			id: 'through-point',
			type: 'slider',
			title: 'Pass through the point (4, 4)',
			hint: 'The line starts at 2 on the y-axis. How much must it climb in 4 steps to reach 4?',
			scene: 'line',
			params: { intercept: 2 },
			label: 'Slope',
			min: -3,
			max: 3,
			step: 0.5,
			start: 0,
			accept: { values: [0.5] },
			why: 'From (0, 2) to (4, 4) the line climbs 2 in 4 steps. That is 0.5 for each step. A slope of 2 comes from dividing the other way, 4 by 2.'
		},
		{
			id: 'two-points',
			type: 'card',
			title: 'Slope from two points',
			picture: {
				alt: 'A line climbs from the point (1, 3) to the point (4, 9). The step across is marked run, and the step up is marked rise.',
				draw: [
					{
						line: [
							[31, 88],
							[71, 8]
						]
					},
					{
						line: [
							[36, 78],
							[66, 78],
							[66, 18]
						],
						dashed: true,
						soft: true
					},
					{ circle: [36, 78, 2.5] },
					{ circle: [66, 18, 2.5] },
					{ label: '(1, 3)', at: [21, 70] },
					{ label: '(4, 9)', at: [49, 14] },
					{ label: 'run', at: [51, 88], soft: true },
					{ label: 'rise', at: [79, 48], soft: true }
				]
			},
			body: [
				'The **rise** is the change in y. The **run** is the change in x. Divide them to get the change for one step.',
				'Start from the same point both times. Going from left to right, a line that falls has a negative rise, so its slope is negative.'
			],
			board: ['m = $\\frac{rise}{run}$']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: from points to a line',
			hint: 'First the slope, then b.',
			problem: 'Line through\n(1, 3) and (4, 9)',
			lines: [
				{ text: 'm = $\\frac{9 − 3}{4 − 1}$ = 2', note: 'Rise over run: 6 over 3' },
				{ text: '3 = 2 · 1 + b', note: 'Put m and the point (1, 3) in y = mx + b' },
				{ text: 'b = 1', note: 'Take 2 from both sides' },
				{ text: 'y = 2x + 1', note: 'Check with (4, 9): 2 · 4 + 1 = 9' }
			]
		},
		{
			id: 'finish-line',
			type: 'solve',
			title: 'Now a line that falls',
			hint: 'Watch the signs. Taking away a negative is adding, and a negative times a negative is positive.',
			problem: 'Line through\n(−2, 7) and (4, −5)',
			lines: [
				{
					text: 'm = −2',
					note: 'Rise −5 − 7 = −12, run 4 − (−2) = 6',
					ask: {
						options: ['m = 2', 'm = −6', 'm = −2', 'm = −$\\frac{1}{2}$'],
						answer: 2,
						why: 'y falls by 12 while x grows by 6, so it falls 2 for each step. −6 comes from a run of 4 − 2, and −1/2 is run over rise.'
					}
				},
				{ text: '7 = −2 · (−2) + b', note: 'Put m and the point (−2, 7) in y = mx + b' },
				{
					text: 'y = −2x + 3',
					note: '7 = 4 + b, so b = 3',
					ask: {
						options: ['y = −2x + 3', 'y = −2x + 11', 'y = 3x − 2'],
						answer: 0,
						why: '−2 · (−2) is +4, so b = 7 − 4 = 3. With a sign mistake you get 11. Check with the other point: −2 · 4 + 3 = −5.'
					}
				}
			]
		},
		{
			id: 'right-angle',
			type: 'slider',
			title: 'Make the lines cross at 90°',
			hint: 'The dashed line goes 1 across and 2 up. Give your line the same step, but lying on its side.',
			scene: 'line',
			params: { compare: 2 },
			label: 'Slope of the solid line',
			min: -3,
			max: 3,
			step: 0.5,
			start: -2,
			accept: { values: [-0.5] },
			why: 'Write 2 as 2/1, flip it and change the sign: −1/2. This works for any slanted line. Lines at a right angle are **perpendicular**, and **parallel** lines have equal slopes.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'As x goes from 2 to 6, does y grow or fall? What does that say about the slope?',
			problem: 'Slope through\n(2, 9) and (6, 1)',
			lines: ['Rise: 1 − 9 = −8', 'Run: 2 − 6 = −4', 'Slope: −8 ÷ (−4) = 2'],
			answer: 1,
			fix: 'Run: 6 − 2 = 4',
			why: 'The rise starts from the point (2, 9), so the run must start there too. The slope is −8 ÷ 4 = −2, and y does fall.'
		},
		{
			id: 'meaning',
			type: 'question',
			title: 'What does the −20 tell you?',
			hint: 'Try x = 0 and x = 1. What happens to y?',
			board: ['y = 500 − 20x', 'y: liters in a tank after x minutes'],
			options: [
				'The tank starts with 20 liters',
				'20 liters leave every minute',
				'The tank is empty in 20 minutes',
				'20 liters are left at the end'
			],
			answer: 1,
			why: 'The number with x is the slope: the change for each minute. It is negative, so the water goes down. The tank starts with 500 liters and is empty after 25 minutes.'
		},
		{
			id: 'parallel',
			type: 'question',
			title: 'Which line is parallel to it?',
			hint: 'Get y alone first. Then read the slope.',
			board: ['2x + y = 5'],
			options: ['y = 2x + 1', 'y = $\\frac{1}{2}$x + 5', 'y = 5x − 2', 'y = −2x + 1'],
			answer: 3,
			why: 'Take 2x from both sides: y = −2x + 5, so the slope is −2. Parallel lines share that slope. The slope 1/2 would make a right angle.'
		},
		{
			id: 'delivery',
			type: 'question',
			title: 'What does 10 km cost?',
			hint: 'The two prices are two points on a line. Find the price of one kilometer first.',
			board: [
				'A rider asks a starting fee and a fixed price per km. 3 km cost ₱61 and 7 km cost ₱97.'
			],
			options: ['₱158', '₱133', '₱124', '₱90'],
			answer: 2,
			why: '4 km more cost ₱36 more, so ₱9 per km. The next 3 km add ₱27: 97 + 27 = 124. ₱158 adds the two rides, which pays the starting fee twice.'
		}
	]
} satisfies Lesson;
