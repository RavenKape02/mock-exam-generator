import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/trigonometry/1-right-triangles',
	steps: [
		{
			id: 'same-angle',
			type: 'card',
			title: 'Same angle, same ratio',
			picture: {
				alt: 'Two right triangles, a small one and one twice as big. Both have an angle of 30 degrees. In the small one the side across from it is 5 and the longest side is 10. In the big one they are 10 and 20.',
				draw: [
					{
						line: [
							[10, 29],
							[44, 29],
							[44, 9.4]
						],
						closed: true
					},
					{ right: [44, 29, -90] },
					{
						line: [
							[10, 86],
							[78, 86],
							[78, 46.8]
						],
						closed: true
					},
					{ right: [78, 86, -90] },
					{ label: '30°', at: [14, 38], soft: true },
					{ label: '30°', at: [14, 95], soft: true },
					{ label: '5', at: [50, 19.5] },
					{ label: '10', at: [22, 14] },
					{ label: '10', at: [86, 67] },
					{ label: '20', at: [38, 61] }
				]
			},
			body: [
				'Both ramps climb at 30°. The big one is twice as long, and it also goes twice as high.',
				'So height ÷ length is the same for both: 5/10 and 10/20 are both 0.5. Only the angle decides this number.',
				'That is what trigonometry uses. Know the angle and one side, and you can find the others.'
			]
		},
		{
			id: 'three-names',
			type: 'card',
			title: 'Three sides, three ratios',
			picture: {
				alt: 'A right triangle with the angle θ at the left. The side across from θ is the opposite, the side along the bottom is the adjacent, and the longest side is the hypotenuse.',
				draw: [
					{
						line: [
							[8, 80],
							[62, 80],
							[62, 39.5]
						],
						closed: true
					},
					{ right: [62, 80, -90] },
					{ label: 'θ', at: [23, 75] },
					{ label: 'opposite', at: [82, 60] },
					{ label: 'adjacent', at: [35, 90] },
					{ label: 'hypotenuse', at: [24, 48] }
				]
			},
			body: [
				'Stand at the angle θ. The side across from you is the **opposite**. The longest side, across from the right angle, is the **hypotenuse**. The other side next to you is the **adjacent**.',
				'The word SOH-CAH-TOA holds all three: Sine is Opposite over Hypotenuse, Cosine is Adjacent over Hypotenuse, Tangent is Opposite over Adjacent.'
			],
			board: ['sin θ = opp / hyp', 'cos θ = adj / hyp', 'tan θ = opp / adj']
		},
		{
			id: 'which-ratio',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'You know the adjacent side and want the opposite side. Which ratio do you use?',
			back: 'Tangent: opp / adj',
			note: 'Always name the side you know and the side you want. Then take the ratio that has both.'
		},
		{
			id: 'equal-ratios',
			type: 'slider',
			title: 'Make sin θ equal to cos θ',
			hint: 'Both are divided by the same longest side. So which two sides must be equally long?',
			scene: 'angle',
			params: { shape: 'triangle' },
			label: 'Angle θ',
			min: 5,
			max: 85,
			step: 5,
			start: 20,
			accept: { values: [45] },
			why: 'At 45° the opposite and the adjacent side are equal, so sin 45° = cos 45°, and tan 45° = 1. A bigger angle has a bigger sine and a smaller cosine.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: how tall is the tree?',
			hint: 'You know the side next to the angle. You want the side across from it.',
			picture: {
				alt: 'A right triangle. From a point on the ground 20 meters from a tree, the top is seen at 40 degrees above the ground. The height of the tree is h.',
				draw: [
					{
						line: [
							[8, 82],
							[84, 82],
							[84, 18.2]
						],
						closed: true
					},
					{ right: [84, 82, -90] },
					{ label: '40°', at: [28, 75] },
					{ label: '20 m', at: [46, 92] },
					{ label: 'h', at: [92, 50] }
				]
			},
			problem: 'tan 40° ≈ 0.84',
			lines: [
				{ text: 'h is opposite, 20 is adjacent', note: 'Name the sides from the angle' },
				{ text: 'tan 40° = $\\frac{h}{20}$', note: 'Tangent is the ratio that has both' },
				{ text: '0.84 = $\\frac{h}{20}$', note: 'Put in the value' },
				{ text: 'h = 16.8 m', note: 'Multiply both sides by 20' }
			]
		},
		{
			id: 'from-sides',
			type: 'solve',
			title: 'Find sin A from the sides',
			hint: 'Sine is opposite over hypotenuse. Which side is across from A?',
			picture: {
				alt: 'A right triangle with the angle A at the left. The bottom side is 12, the upright side is 9 and the longest side is c.',
				draw: [
					{
						line: [
							[8, 80],
							[86, 80],
							[86, 21.5]
						],
						closed: true
					},
					{ right: [86, 80, -90] },
					{ label: 'A', at: [26, 74] },
					{ label: '12', at: [47, 90] },
					{ label: '9', at: [93, 51] },
					{ label: 'c', at: [41, 45] }
				]
			},
			problem: 'What is sin A?',
			lines: [
				{
					text: 'c^2 = 12^2 + 9^2 = 225',
					note: 'In a right triangle, the squares of the two short sides add up to the square of the longest'
				},
				{ text: 'c = 15', note: '15 · 15 = 225' },
				{
					text: 'sin A = $\\frac{3}{5}$',
					note: '9 over 15, made simple',
					ask: {
						options: [
							'sin A = $\\frac{4}{5}$',
							'sin A = $\\frac{3}{4}$',
							'sin A = $\\frac{5}{3}$',
							'sin A = $\\frac{3}{5}$'
						],
						answer: 3,
						why: '9 is across from A and 15 is the hypotenuse: 9/15 = 3/5. 4/5 is the cosine and 3/4 the tangent. A sine is never more than 1, so it cannot be 5/3.'
					}
				}
			]
		},
		{
			id: 'wire',
			type: 'solve',
			title: 'How long is the wire?',
			hint: 'Which side is the 6 m, seen from the angle? And which side is the wire?',
			picture: {
				alt: 'A post 6 meters high. A wire w goes from its top to the ground and makes an angle of 53 degrees with the ground.',
				draw: [
					{
						line: [
							[18, 84],
							[67.7, 84],
							[67.7, 18]
						],
						closed: true
					},
					{ right: [67.7, 84, -90] },
					{ label: '53°', at: [37, 76.5] },
					{ label: '6 m', at: [79, 51] },
					{ label: 'w', at: [35, 47] }
				]
			},
			problem: 'A wire holds a 6 m post.\nsin 53° ≈ 0.8\ncos 53° ≈ 0.6',
			lines: [
				{ text: '6 m is opposite, w is the hypotenuse', note: 'Name the sides from the angle' },
				{
					text: 'sin 53° = $\\frac{6}{w}$',
					note: 'Sine has the opposite and the hypotenuse',
					ask: {
						options: [
							'sin 53° = $\\frac{6}{w}$',
							'sin 53° = $\\frac{w}{6}$',
							'cos 53° = $\\frac{6}{w}$'
						],
						answer: 0,
						why: 'The post is across from the angle, so this is sine: opposite over hypotenuse. w is the longest side, so it goes at the bottom.'
					}
				},
				{
					text: 'w = 7.5 m',
					note: '0.8 · w = 6, so w = 6 ÷ 0.8',
					ask: {
						hint: 'w is at the bottom. Multiply both sides by w first.',
						options: ['w = 4.8 m', 'w = 10 m', 'w = 7.5 m', 'w = 6.8 m'],
						answer: 2,
						why: '0.8 = 6/w gives 0.8 · w = 6, and 6 ÷ 0.8 = 7.5. 4.8 comes from 6 · 0.8, but the wire is the longest side, so it must be more than 6 m.'
					}
				}
			]
		},
		{
			id: 'from-tangent',
			type: 'question',
			title: 'What is sin A?',
			hint: 'Give the two short sides the lengths 5 and 12. Which side is still missing?',
			picture: {
				alt: 'A right triangle with the angle A at the left.',
				draw: [
					{
						line: [
							[8, 68],
							[92, 68],
							[92, 33]
						],
						closed: true
					},
					{ right: [92, 68, -90] },
					{ label: 'A', at: [36, 62.5] }
				]
			},
			board: ['tan A = $\\frac{5}{12}$'],
			options: ['$\\frac{12}{13}$', '$\\frac{5}{13}$', '$\\frac{5}{17}$', '$\\frac{13}{5}$'],
			answer: 1,
			why: 'With opposite 5 and adjacent 12, the hypotenuse squared is 25 + 144 = 169, so it is 13. Sine is 5/13. 5/17 comes from adding 5 + 12 without the squares.'
		},
		{
			id: 'lighthouse',
			type: 'question',
			title: 'How far away is the boat?',
			hint: 'The dashed line and the sea are parallel. So the 22° is also the angle at the boat.',
			picture: {
				alt: 'A lighthouse 40 meters high. From its top, a line goes down to a boat at sea, 22 degrees below a dashed level line. The distance d goes along the sea from the foot of the lighthouse to the boat.',
				draw: [
					{
						line: [
							[22, 70],
							[92, 70],
							[22, 42]
						],
						closed: true
					},
					{ right: [22, 70, 0] },
					{
						line: [
							[22, 42],
							[92, 42]
						],
						dashed: true,
						soft: true
					},
					{ label: '22°', at: [62, 50] },
					{ label: '40 m', at: [10, 56] },
					{ label: 'd', at: [57, 79] }
				]
			},
			board: [
				'From the top of a 40 m lighthouse, a boat is seen 22° below the level line.',
				'sin 22° ≈ 0.37',
				'tan 22° ≈ 0.4'
			],
			options: ['16 m', '15 m', '108 m', '100 m'],
			answer: 3,
			why: 'At the boat, 40 m is opposite and d is adjacent: 0.4 = 40/d, so d = 40 ÷ 0.4 = 100. 16 m multiplies in place of dividing, and 108 m is the slanted line.'
		},
		{
			id: 'other-corner',
			type: 'question',
			title: 'What is equal to sin 25°?',
			hint: 'How big is the angle at the top? What does the upright side look like from there?',
			picture: {
				alt: 'A right triangle with an angle of 25 degrees at the left.',
				draw: [
					{
						line: [
							[8, 72],
							[90, 72],
							[90, 33.8]
						],
						closed: true
					},
					{ right: [90, 72, -90] },
					{ label: '25°', at: [36, 66] }
				]
			},
			options: ['cos 25°', 'sin 65°', 'cos 65°', 'tan 25°'],
			answer: 2,
			why: 'The other corner is 90 − 25 = 65°. The side across from 25° is the side next to 65°, so the same ratio is the cosine of 65°.'
		}
	]
} satisfies Lesson;
