import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/trigonometry/3-signs-and-identities',
	steps: [
		{
			id: 'four-quarters',
			type: 'card',
			title: 'Four quadrants, four signs',
			picture: {
				alt: 'The two axes cut the plane into four quadrants. One, upper right: all positive. Two, upper left: sine positive. Three, lower left: tangent positive. Four, lower right: cosine positive.',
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
					{ label: 'I', at: [68, 24], soft: true },
					{ label: 'all +', at: [69, 36] },
					{ label: 'II', at: [32, 24], soft: true },
					{ label: 'sin +', at: [31, 36] },
					{ label: 'III', at: [32, 64], soft: true },
					{ label: 'tan +', at: [31, 76] },
					{ label: 'IV', at: [68, 64], soft: true },
					{ label: 'cos +', at: [69, 76] }
				]
			},
			body: [
				'The two axes cut the plane into four **quadrants**, counted counterclockwise from the upper right.',
				'Cosine is across and sine is up, so you know their signs from the place. Tangent is up ÷ across. It is positive when the two signs are the same.',
				'The picture shows which one is positive. In quadrant I all three are.'
			]
		},
		{
			id: 'which-sign',
			type: 'sort',
			title: 'Only the sign: + or −?',
			hint: 'First find the quadrant. For tangent, compare the signs of up and across.',
			groups: ['Positive', 'Negative'],
			items: [
				{ text: 'tan\u00a0200°', group: 0 },
				{ text: 'cos\u00a0100°', group: 1 },
				{ text: 'sin\u00a0170°', group: 0 },
				{ text: 'tan\u00a0300°', group: 1 },
				{ text: 'sin\u00a0190°', group: 1 },
				{ text: 'cos\u00a0350°', group: 0 }
			],
			why: '200° is in quadrant III, where up and across are both negative, so their quotient is positive. 100° is already past the top, so its cosine is negative.'
		},
		{
			id: 'reference',
			type: 'solve',
			title: 'Use the reference angle',
			picture: {
				alt: 'A circle with a point at 330 degrees, on the right and a little below the middle.',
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
					{ circle: [50, 50, 38] },
					{
						line: [
							[50, 50],
							[82.9, 69]
						]
					},
					{ circle: [82.9, 69, 1.8], filled: true },
					{ arc: [50, 50, 11, 30, 360], soft: true },
					{ label: '330°', at: [33, 35] }
				]
			},
			problem: 'tan\u00a0330°',
			lines: [
				{
					text: '360 − 330 = 30',
					note: 'The angle to the nearest end of the flat axis. This is the reference angle'
				},
				{ text: 'tan\u00a030° = √3/3', note: '(1/2) ÷ (√3/2) is 1/√3, the same as √3/3' },
				{
					text: 'tan\u00a0330° = −√3/3',
					note: 'Now the sign',
					ask: {
						hint: 'Which quadrant holds 330°? What are the signs of up and across there?',
						options: ['tan\u00a0330° = √3/3', 'tan\u00a0330° = −√3', 'tan\u00a0330° = −√3/3'],
						answer: 2,
						why: '330° is in quadrant IV: across is positive and up is negative, so the tangent is negative. −√3 has the size of tan\u00a060°.'
					}
				}
			]
		},
		{
			id: 'one-circle',
			type: 'card',
			title: 'Sine and cosine share a 1',
			picture: {
				alt: 'The circle of radius 1 with a point at 40 degrees. The way across and the way up make a right triangle with the radius.',
				scene: 'unit-circle',
				value: 40
			},
			board: ['sin^2\u00a0θ + cos^2\u00a0θ = 1', 'tan\u00a0θ = $\\frac{sin\u00a0θ}{cos\u00a0θ}$'],
			body: [
				'Across and up are the short sides of a right triangle. Its longest side is the radius, 1. So their squares add up to 1, for every angle.',
				'This is an **identity**: an equation that is always true. sin^2\u00a0θ is a short way to write (sin\u00a0θ)^2.',
				'The other one you need: tangent is sine over cosine.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: from sine to cosine',
			hint: 'The identity gives the size. It cannot tell the sign.',
			problem: 'sin\u00a0θ = $\\frac{3}{5}$\nθ is in quadrant II',
			lines: [
				{
					text: 'cos^2\u00a0θ = 1 − ($\\frac{9}{25}$) = $\\frac{16}{25}$',
					note: 'Take sin^2\u00a0θ from both sides of the identity'
				},
				{
					text: 'cos\u00a0θ = $\\frac{4}{5}$ or −$\\frac{4}{5}$',
					note: 'Two numbers have this square'
				},
				{
					text: 'cos\u00a0θ = −$\\frac{4}{5}$',
					note: 'Quadrant II is on the left, so across is negative'
				},
				{ text: 'tan\u00a0θ = −$\\frac{3}{4}$', note: 'Sine over cosine: (3/5) ÷ (−4/5)' }
			]
		},
		{
			id: 'from-cosine',
			type: 'solve',
			title: 'Now start from cosine',
			problem: 'cos\u00a0θ = −$\\frac{5}{13}$\nθ is in quadrant III',
			lines: [
				{
					text: 'sin^2\u00a0θ = $\\frac{144}{169}$',
					note: '1 − (25/169). The square of −5/13 is positive'
				},
				{
					text: 'sin\u00a0θ = −$\\frac{12}{13}$',
					note: 'Size from the root, sign from the quadrant',
					ask: {
						hint: 'Take the root. Then ask: is quadrant III above or below the middle?',
						options: [
							'sin\u00a0θ = $\\frac{12}{13}$',
							'sin\u00a0θ = −$\\frac{12}{13}$',
							'sin\u00a0θ = −$\\frac{8}{13}$',
							'sin\u00a0θ = −$\\frac{144}{169}$'
						],
						answer: 1,
						why: '√(144/169) = 12/13, and in quadrant III the point is below the middle, so sine is negative. The 8/13 comes from 1 − (5/13), without squares.'
					}
				},
				{
					text: 'tan\u00a0θ = $\\frac{12}{5}$',
					note: 'Sine over cosine',
					ask: {
						hint: 'Divide −12/13 by −5/13. What happens to the signs?',
						options: [
							'tan\u00a0θ = $\\frac{12}{5}$',
							'tan\u00a0θ = −$\\frac{12}{5}$',
							'tan\u00a0θ = $\\frac{5}{12}$'
						],
						answer: 0,
						why: 'The two minus signs cancel and so do the 13s. That fits quadrant III, where tangent is positive. 5/12 is cosine over sine.'
					}
				}
			]
		},
		{
			id: 'other-three',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'csc\u00a0θ, sec\u00a0θ and cot\u00a0θ are each 1 over something. Over what?',
			back: '1/sin\u00a0θ, 1/cos\u00a0θ, 1/tan\u00a0θ',
			note: 'Each pair has only one “co”: cosecant goes with sine, secant with cosine, cotangent with tangent.'
		},
		{
			id: 'simplify',
			type: 'solve',
			title: 'Make it simple',
			problem: '(1 − sin\u00a0θ)(1 + sin\u00a0θ)\nover sin\u00a0θ · cos\u00a0θ',
			lines: [
				{ text: 'Top: 1 − sin^2\u00a0θ', note: 'The pattern (a − b)(a + b) = a^2 − b^2' },
				{
					text: 'Top: cos^2\u00a0θ',
					note: 'Use the identity',
					ask: {
						hint: 'Take sin^2\u00a0θ from both sides of sin^2\u00a0θ + cos^2\u00a0θ = 1.',
						options: ['Top: −cos^2\u00a0θ', 'Top: cos\u00a0θ', 'Top: cos^2\u00a0θ'],
						answer: 2,
						why: 'From sin^2\u00a0θ + cos^2\u00a0θ = 1 you get 1\u00a0−\u00a0sin^2\u00a0θ = cos^2\u00a0θ. Do not take the root: the square stays.'
					}
				},
				{
					text: 'cot\u00a0θ',
					note: 'Cancel one cos\u00a0θ',
					ask: {
						hint: 'What is left on top and at the bottom after you cancel?',
						options: ['tan\u00a0θ', 'cos\u00a0θ', '1', 'cot\u00a0θ'],
						answer: 3,
						why: 'cos^2\u00a0θ over sin\u00a0θ · cos\u00a0θ leaves cos\u00a0θ over sin\u00a0θ. That is 1/tan\u00a0θ, or cot\u00a0θ. tan\u00a0θ would have the sine on top.'
					}
				}
			]
		},
		{
			id: 'radians',
			type: 'card',
			title: 'Radians: angles as lengths',
			picture: {
				alt: 'A circle with two radii. The arc between them is as long as the radius r.',
				draw: [
					{ circle: [50, 50, 38], soft: true },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[50, 50],
							[88, 50]
						]
					},
					{
						line: [
							[50, 50],
							[70.5, 18]
						]
					},
					{ arc: [50, 50, 38, -57.3, 0] },
					{ arc: [50, 50, 9, -57.3, 0], soft: true },
					{ label: 'r', at: [69, 58] },
					{ label: 'r', at: [53, 29] },
					{ label: 'r', at: [90, 29] }
				]
			},
			board: ['π = 180°', 'π/2 = 90°', '60° = 60 · π/180 = π/3'],
			body: [
				'Take an arc exactly as long as the radius. Its angle is 1 **radian**, about 57°.',
				'Half a circle is π radii long, so 180°\u00a0=\u00a0π\u00a0radians. For any other angle, multiply by π and divide by 180.',
				'In radians the arc length is easy: s = r · θ.'
			]
		},
		{
			id: 'set-radians',
			type: 'slider',
			title: 'Turn to 7π/6 radians',
			hint: 'π is 180°. So how many degrees is π/6, and what is 7 times that?',
			scene: 'unit-circle',
			label: 'Angle',
			min: 0,
			max: 360,
			step: 15,
			start: 60,
			accept: { values: [210] },
			why: 'π/6 is 180° ÷ 6 = 30°, and 7 · 30° = 210°. It is a little more than π, so the point is just past the left end, in quadrant III.'
		},
		{
			id: 'hidden-quadrant',
			type: 'question',
			title: 'What is sin θ?',
			hint: 'In which quadrant is cosine positive but tangent negative?',
			board: ['cos\u00a0θ = 0.6', 'tan\u00a0θ is negative'],
			options: ['0.8', '−0.8', '0.4', '−0.4'],
			answer: 1,
			why: 'Cosine is positive and tangent negative only in quadrant IV, so sine is negative. The size is √(1 − 0.36) = √0.64 = 0.8. The 0.4 comes from 1 − 0.6.'
		},
		{
			id: 'bike-wheel',
			type: 'question',
			title: 'How far does the bike roll?',
			hint: 'In radians, an arc is the radius times the angle.',
			board: ['A bike wheel has a radius of 35 cm. It turns 4 radians.'],
			options: ['140 cm', '8.75 cm', '880 cm', '39 cm'],
			answer: 0,
			why: 'The bike moves as far as the arc on the tire: 35 · 4 = 140 cm. The 880 cm is 4 full turns, but a full turn is 2π, about 6.28 radians.'
		}
	]
} satisfies Lesson;
