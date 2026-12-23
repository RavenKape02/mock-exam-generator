import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/geometry-measurement/1-angles-and-shapes',
	steps: [
		{
			id: 'how-far-open',
			type: 'card',
			title: 'An angle is a turn',
			picture: {
				alt: 'Three angles. The acute one is narrow, the right one is a square corner, and the obtuse one is wide open.',
				draw: [
					{
						line: [
							[28.6, 17.5],
							[8, 42],
							[40, 42]
						]
					},
					{
						line: [
							[60, 12],
							[60, 42],
							[92, 42]
						]
					},
					{ right: [60, 42, 0] },
					{
						line: [
							[24.4, 59.5],
							[45, 84],
							[80, 84]
						]
					},
					{ label: 'acute', at: [24, 51] },
					{ label: 'right', at: [76, 51] },
					{ label: 'obtuse', at: [50, 93] }
				]
			},
			body: [
				'An angle tells you how far one side has turned away from the other. The length of the sides does not matter.',
				'A **right angle** is a square corner: 90°. An **acute** angle is smaller than that. An **obtuse** angle is between 90° and 180°.',
				'Half a turn makes a straight line, 180°. A full turn is 360°.'
			]
		},
		{
			id: 'clock',
			type: 'slider',
			title: 'Make the angle of 4 o’clock',
			hint: 'A full turn is 360°, and a clock has 12 numbers. How many degrees are there from one number to the next?',
			scene: 'angle',
			params: { shape: 'angle' },
			label: 'Angle between the hands',
			min: 0,
			max: 180,
			step: 10,
			start: 40,
			accept: { values: [120] },
			why: 'From one number to the next it is 360 ÷ 12 = 30°. At 4 o’clock the hands are 4 numbers apart: 4 × 30 = 120°.'
		},
		{
			id: 'which-kind',
			type: 'sort',
			title: 'Which kind of angle is it?',
			hint: 'Compare each one with a square corner, 90°. On a clock, each number adds 30°.',
			groups: ['Acute', 'Right', 'Obtuse'],
			items: [
				{ text: 'Corner of a page', group: 1 },
				{ text: 'Hands at 2 o’clock', group: 0 },
				{ text: 'Hands at 5 o’clock', group: 2 },
				{ text: '89°', group: 0 },
				{ text: 'Hands at 3 o’clock', group: 1 },
				{ text: '91°', group: 2 }
			],
			why: 'At 2, 3 and 5 o’clock the angles are 60°, 90° and 150°. A right angle is exactly 90°, so 89° is still acute and 91° is already obtuse.'
		},
		{
			id: 'corner-sums',
			type: 'card',
			title: 'What the corners add up to',
			picture: {
				alt: 'A shape with four sides. A dashed line from one corner to the opposite corner cuts it into two triangles.',
				draw: [
					{
						line: [
							[14, 20],
							[70, 10],
							[92, 70],
							[8, 84]
						],
						closed: true
					},
					{
						line: [
							[14, 20],
							[92, 70]
						],
						dashed: true,
						soft: true
					}
				]
			},
			body: [
				'Cut the three corners off a paper triangle and put them side by side. They always make a straight line, so they add up to 180°.',
				'You can cut a shape with four sides into two triangles. So its corners add up to 2 × 180 = 360°.',
				'If two sides of a triangle are equal, the two angles across from them are equal too.'
			],
			board: ['3 corners: 180°', '4 corners: 360°']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: the missing angle',
			hint: 'You know what all the corners make together. Take away the ones you know.',
			picture: {
				alt: 'A triangle with angles of 55 degrees, 80 degrees and x.',
				draw: [
					{
						line: [
							[8, 80],
							[92, 80],
							[42.6, 30.6]
						],
						closed: true
					},
					{ label: '55°', at: [25, 71.5] },
					{ label: '80°', at: [44, 46] },
					{ label: 'x', at: [75, 72.5] }
				]
			},
			problem: 'How big is x?',
			lines: [
				{ text: 'All three make 180°', note: 'It is a triangle' },
				{ text: '55 + 80 = 135', note: 'Add the angles you know' },
				{ text: 'x = 180 − 135 = 45°', note: 'x is what is missing' }
			]
		},
		{
			id: 'four-corners',
			type: 'solve',
			title: 'Now with four corners',
			hint: 'How many triangles can you cut this shape into?',
			picture: {
				alt: 'A shape with four sides. Both corners on the left are right angles. The top right corner is 110 degrees and the bottom right corner is x.',
				draw: [
					{
						line: [
							[14, 82],
							[90, 82],
							[72.5, 34],
							[14, 34]
						],
						closed: true
					},
					{ right: [14, 82, 0] },
					{ right: [14, 34, 90] },
					{ label: '110°', at: [60, 43.5] },
					{ label: 'x', at: [78, 73] }
				]
			},
			problem: 'How big is x?',
			lines: [
				{ text: '90 + 90 + 110 = 290', note: 'The square marks mean 90° each' },
				{
					text: 'x = 360 − 290 = 70°',
					note: 'Four corners make 360°',
					ask: {
						options: ['x = 290 − 180 = 110°', 'x = 360 − 290 = 70°', 'x = 360 − 110 = 250°'],
						answer: 1,
						why: 'Four corners make 360°, and 290° are used up. 180° is for triangles. 250° cannot be right either: this corner is narrower than a square one.'
					}
				}
			]
		},
		{
			id: 'names',
			type: 'card',
			title: 'Shapes with four sides',
			picture: {
				alt: 'A rectangle, a rhombus and a trapezoid.',
				draw: [
					{
						line: [
							[6, 14],
							[44, 14],
							[44, 38],
							[6, 38]
						],
						closed: true
					},
					{
						line: [
							[56, 26],
							[75, 13],
							[94, 26],
							[75, 39]
						],
						closed: true
					},
					{
						line: [
							[22, 84],
							[78, 84],
							[64, 60],
							[36, 60]
						],
						closed: true
					},
					{ label: 'rectangle', at: [25, 48] },
					{ label: 'rhombus', at: [75, 48] },
					{ label: 'trapezoid', at: [50, 93] }
				]
			},
			body: [
				'The name tells you a rule. A **rectangle** has four right angles. A **rhombus** has four equal sides.',
				'**Parallel** lines always stay the same distance apart, like the two rails of a train. A **trapezoid** has only one pair of parallel sides. In a **parallelogram**, both pairs are parallel.',
				'Check the rule, not the look. If you turn a shape, its name stays the same.'
			]
		},
		{
			id: 'square',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Is a square also a rectangle? Is it also a rhombus?',
			back: 'Yes, it is both',
			note: 'It has four right angles and four equal sides, so it passes both rules. But most rectangles are not squares, because their sides are not all equal.'
		},
		{
			id: 'equal-sides',
			type: 'question',
			title: 'How big is x?',
			hint: 'What do the equal sides tell you about the two bottom angles?',
			picture: {
				alt: 'A triangle whose left and right sides are marked as equal. The bottom left angle is 50 degrees and the top angle is x.',
				draw: [
					{
						line: [
							[12, 80],
							[88, 80],
							[50, 34.7]
						],
						closed: true
					},
					{
						line: [
							[27.9, 54.8],
							[34.1, 59.9]
						]
					},
					{
						line: [
							[72.1, 54.8],
							[65.9, 59.9]
						]
					},
					{ label: '50°', at: [30, 71.5] },
					{ label: 'x', at: [50, 48] }
				]
			},
			board: ['The two marked sides are equal.'],
			options: ['50°', '65°', '80°', '130°'],
			answer: 2,
			why: 'Both bottom angles are 50°, because they are across from the equal sides. 180 − 50 − 50 = 80. You get 130° if you take away only one of them.'
		},
		{
			id: 'on-a-line',
			type: 'question',
			title: 'How big is this x?',
			hint: 'The three angles together make a straight line. One of them has a square mark.',
			picture: {
				alt: 'Two lines start at one point on a straight line. They make three angles above it: 35 degrees, a right angle and x.',
				draw: [
					{
						line: [
							[6, 74],
							[94, 74]
						]
					},
					{
						line: [
							[50, 74],
							[75.2, 38]
						]
					},
					{
						line: [
							[50, 74],
							[14, 48.8]
						]
					},
					{ right: [50, 74, -55] },
					{ label: '35°', at: [24, 66] },
					{ label: 'x', at: [71, 63] }
				]
			},
			options: ['145°', '65°', '35°', '55°'],
			answer: 3,
			why: '35 + 90 = 125, and 180 − 125 = 55. You get 145° if you forget the right angle in the middle.'
		},
		{
			id: 'name-it',
			type: 'question',
			title: 'Which shape is it?',
			hint: 'Go through the rules one by one. Which rule fits, and which one does not?',
			board: ['It has four equal sides. None of its angles is a right angle.'],
			options: ['A rhombus', 'A square', 'A rectangle', 'A trapezoid'],
			answer: 0,
			why: 'Four equal sides make a rhombus. A square has equal sides too, but it also needs four right angles.'
		},
		{
			id: 'two-and-two',
			type: 'question',
			title: 'How big is each x?',
			hint: 'What do all four corners make together? How much is left for the two x?',
			picture: {
				alt: 'A slanted shape with four sides. Two opposite corners are 70 degrees each. The other two corners are both marked x.',
				draw: [
					{
						line: [
							[19, 78],
							[65, 78],
							[80.7, 34.8],
							[34.7, 34.8]
						],
						closed: true
					},
					{ label: '70°', at: [32, 69.5] },
					{ label: '70°', at: [68, 43.5] },
					{ label: 'x', at: [59, 69] },
					{ label: 'x', at: [41, 43.5] }
				]
			},
			options: ['220°', '110°', '20°', '70°'],
			answer: 1,
			why: '360 − 70 − 70 = 220, and the two x share that: 110° each. 20° comes from using 180° in place of 360°, then sharing the 40° that is left.'
		}
	]
} satisfies Lesson;
