import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/trigonometry/2-unit-circle',
	steps: [
		{
			id: 'half-triangle',
			type: 'card',
			title: 'Where the values come from',
			picture: {
				alt: 'A triangle with three equal sides of 2, cut in half by a dashed line from the top. Each half has a bottom side of 1, a height of √3 and an angle of 60 degrees at the bottom.',
				draw: [
					{
						line: [
							[10, 86],
							[90, 86],
							[50, 16.7]
						],
						closed: true
					},
					{
						line: [
							[50, 16.7],
							[50, 86]
						],
						dashed: true,
						soft: true
					},
					{ right: [50, 86, 0] },
					{ label: '2', at: [23, 48] },
					{ label: '1', at: [30, 95] },
					{ label: '√3', at: [60, 60] },
					{ label: '60°', at: [26, 77] }
				]
			},
			body: [
				'Cut a triangle with equal sides of 2 in half. One half has the angles 60° and 30°, a bottom side of 1 and a height of √3, because 2^2 − 1^2 = 3.',
				'Across from 30° is the 1, so sin 30° = 1/2. Across from 60° is √3, so sin 60° = $\\frac{\\sqrt{3}}{2}$.',
				'Half of a square has two angles of 45° and gives $\\frac{\\sqrt{2}}{2}$. Now there is an easy pattern: 1, 2, 3 under the root, always over 2.'
			],
			board: [
				'sin 30° = $\\frac{\\sqrt{1}}{2}$ = $\\frac{1}{2}$',
				'sin 45° = $\\frac{\\sqrt{2}}{2}$',
				'sin 60° = $\\frac{\\sqrt{3}}{2}$'
			]
		},
		{
			id: 'cos-thirty',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'cos 30°',
			back: '$\\frac{\\sqrt{3}}{2}$',
			note: 'The side next to 30° is √3 and the longest side is 2. Cosine takes the pattern backwards: cos 30° = sin 60° and cos 60° = sin 30°.'
		},
		{
			id: 'the-circle',
			type: 'card',
			title: 'Angles past 90°',
			picture: {
				alt: 'A circle with radius 1 around the crossing of two axes. A point on it stands at 40 degrees. A line shows how far across it is, and another how far up.',
				scene: 'unit-circle',
				value: 40
			},
			body: [
				'Let a point go around a circle of radius 1. It starts at the right and goes **counterclockwise**.',
				'The cosine is how far **across** the point is, and the sine is how far **up**. The tangent is up divided by across. This also works past 90°.',
				'On the left side the cosine is negative. Below the middle the sine is negative.'
			],
			board: ['cos θ = across', 'sin θ = up', 'tan θ = up ÷ across']
		},
		{
			id: 'other-angle',
			type: 'slider',
			title: 'Where else is sine 0.5?',
			hint: 'The point must be just as high, but not in the same place. Look at the other side.',
			scene: 'unit-circle',
			label: 'Angle',
			min: 0,
			max: 360,
			step: 15,
			start: 30,
			accept: { values: [150] },
			why: '150° is 30° away from the left end, just as 30° is from the right end. So both points are equally high. The cosine changes its sign: the point is on the left.'
		},
		{
			id: 'half-turn',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'cos 180°',
			back: '−1',
			note: 'After a half turn the point is at the left end: 1 to the left and 0 up. So cos 180° = −1 and sin 180° = 0.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: size first, then sign',
			hint: 'First the size from the small angle, then the sign from the side.',
			picture: {
				alt: 'The circle of radius 1 with a point at 225 degrees, on the left and below the middle.',
				scene: 'unit-circle',
				value: 225
			},
			problem: 'sin 225°',
			lines: [
				{
					text: '225 − 180 = 45',
					note: 'Always measure from the flat axis. The point is 45° past its left end'
				},
				{ text: 'sin 45° = $\\frac{\\sqrt{2}}{2}$', note: 'That gives the size' },
				{ text: 'The point is below', note: 'Sine is how far up, so it is negative' },
				{ text: 'sin 225° = −$\\frac{\\sqrt{2}}{2}$', note: 'Size and sign together' }
			]
		},
		{
			id: 'cos-three-hundred',
			type: 'solve',
			title: 'Now find the cosine',
			hint: 'A full turn is 360°. How much is missing?',
			picture: {
				alt: 'The circle of radius 1 with a point at 300 degrees, on the right and below the middle.',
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
							[6, 50],
							[94, 50]
						],
						soft: true
					},
					{ circle: [50, 50, 36] },
					{
						line: [
							[50, 50],
							[68, 81.2]
						]
					},
					{ circle: [68, 81.2, 3], filled: true },
					{ arc: [50, 50, 10, 60, 360], soft: true },
					{ label: '300°', at: [32, 34] }
				]
			},
			problem: 'cos 300°',
			lines: [
				{
					text: 'The point is below on the right',
					note: '300° is more than 270° and less than 360°'
				},
				{
					text: '360 − 300 = 60',
					note: 'The distance to the right end of the flat axis',
					ask: {
						options: ['300 − 270 = 30', '360 − 300 = 60', '300 − 180 = 120'],
						answer: 1,
						why: 'The nearest end of the flat axis is the right one, at 360°. 270° is the bottom of the upright axis, and measuring from there swaps sine and cosine.'
					}
				},
				{
					text: 'cos 300° = $\\frac{1}{2}$',
					note: 'cos 60° = 1/2, and the point is on the right',
					ask: {
						hint: 'Cosine is how far across. Is the point on the left or on the right?',
						options: [
							'cos 300° = −$\\frac{1}{2}$',
							'cos 300° = −$\\frac{\\sqrt{3}}{2}$',
							'cos 300° = $\\frac{\\sqrt{3}}{2}$',
							'cos 300° = $\\frac{1}{2}$'
						],
						answer: 3,
						why: 'The size is cos 60° = 1/2, and on the right the cosine is positive. The point is below the middle, but that changes only the sine: −$\\frac{\\sqrt{3}}{2}$.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'After the size, what else do you need to check?',
			picture: {
				alt: 'The circle of radius 1 with a point at 120 degrees.',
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
							[6, 50],
							[94, 50]
						],
						soft: true
					},
					{ circle: [50, 50, 36] },
					{
						line: [
							[50, 50],
							[32, 18.8]
						]
					},
					{ circle: [32, 18.8, 3], filled: true },
					{ arc: [50, 50, 10, 240, 360], soft: true },
					{ label: '120°', at: [63, 31] }
				]
			},
			problem: 'cos 120°',
			lines: [
				'180 − 120 = 60',
				'cos 60° = $\\frac{1}{2}$',
				'The point is above, so it is positive',
				'cos 120° = $\\frac{1}{2}$'
			],
			answer: 2,
			fix: 'The point is on the left, so it is negative',
			why: 'Above or below tells the sign of the sine. For the cosine, look left or right: cos 120° = −1/2.'
		},
		{
			id: 'tangent',
			type: 'question',
			title: 'What is tan 135°?',
			hint: 'What is the sign of up here? And of across?',
			picture: {
				alt: 'The circle of radius 1 with a point at 135 degrees.',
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
							[6, 50],
							[94, 50]
						],
						soft: true
					},
					{ circle: [50, 50, 36] },
					{
						line: [
							[50, 50],
							[24.5, 24.5]
						]
					},
					{ circle: [24.5, 24.5, 3], filled: true },
					{ arc: [50, 50, 10, 225, 360], soft: true },
					{ label: '135°', at: [62, 31] }
				]
			},
			options: ['1', '0', '−1', '−$\\frac{\\sqrt{2}}{2}$'],
			answer: 2,
			why: '135° is 45° from the left end, so up is $\\frac{\\sqrt{2}}{2}$ and across is −$\\frac{\\sqrt{2}}{2}$. Equal sizes with opposite signs divide to −1. −$\\frac{\\sqrt{2}}{2}$ is only the cosine.'
		},
		{
			id: 'ferris-wheel',
			type: 'question',
			title: 'How high is Lito now?',
			hint: 'Sine tells how far above or below the middle he is. The radius here is 10 m, not 1.',
			picture: {
				alt: 'A Ferris wheel with a radius of 10 meters. Its middle is 12 meters above the ground. A dot marks the seat at the right end, level with the middle, and an arrow shows that the wheel turns counterclockwise.',
				draw: [
					{ circle: [50, 46, 30] },
					{
						line: [
							[50, 46],
							[80, 46]
						]
					},
					{ circle: [80, 46, 3.4], filled: true },
					{
						line: [
							[50, 46],
							[50, 82]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[8, 82],
							[92, 82]
						]
					},
					{ arc: [50, 46, 37, 315, 350], soft: true },
					{
						line: [
							[82.1, 20.9],
							[76.2, 19.8],
							[77.3, 25.7]
						],
						soft: true
					},
					{ label: '10 m', at: [65, 37.5] },
					{ label: '12 m', at: [37, 59] }
				]
			},
			board: ['Lito starts at the dot. The wheel turns 210°.'],
			options: ['17 m', '7 m', '3.3 m', '5 m'],
			answer: 1,
			why: '210° is 30° past the left end, so sin 210° = −1/2. He is 10 · 1/2 = 5 m below the middle: 12 − 5 = 7 m. 17 m forgets the minus, and 3.3 m uses the cosine.'
		}
	]
} satisfies Lesson;
