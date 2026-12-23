import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/geometry/1-angles-and-triangles',
	steps: [
		{
			id: 'straight-line',
			type: 'card',
			title: 'A straight line is 180°',
			picture: {
				alt: 'Two lines cross. The four angles around the crossing are 50, 130, 50 and 130 degrees.',
				draw: [
					{
						line: [
							[8, 50],
							[92, 50]
						]
					},
					{
						line: [
							[23, 82.2],
							[77, 17.8]
						]
					},
					{ label: '50°', at: [70, 41] },
					{ label: '130°', at: [42, 34] },
					{ label: '50°', at: [30, 59] },
					{ label: '130°', at: [59, 66] }
				]
			},
			body: [
				'A half turn is 180°. So angles that fill one side of a straight line add up to 180°: 50° + 130°.',
				'When two lines cross, the angles **across from each other** are equal. Both 50° angles fill a line with the same 130°.'
			]
		},
		{
			id: 'fill-the-line',
			type: 'slider',
			title: 'Fill the line next to 35°',
			hint: 'The two angles together make a straight line.',
			scene: 'angle',
			params: { shape: 'angle' },
			label: 'Angle next to 35°',
			min: 0,
			max: 180,
			step: 5,
			start: 90,
			accept: { values: [145] },
			why: '35° + 145° = 180°, a straight line. With 55° the two would make only 90°, a right angle.'
		},
		{
			id: 'three-corners',
			type: 'card',
			title: 'Three corners make 180°',
			picture: {
				alt: 'A triangle with the angles a, b and c. A dashed line through the top corner is parallel to the base. At the top, a, b and c lie side by side under the dashed line.',
				draw: [
					{
						line: [
							[10, 80],
							[90, 80],
							[40, 25]
						],
						closed: true
					},
					{
						line: [
							[6, 25],
							[94, 25]
						],
						dashed: true,
						soft: true
					},
					{ label: 'a', at: [24, 71] },
					{ label: 'c', at: [72, 72] },
					{ label: 'b', at: [42, 43] },
					{ label: 'a', at: [27, 32.5], soft: true },
					{ label: 'c', at: [57, 32.5], soft: true }
				]
			},
			body: [
				'The dashed line and the base are **parallel**: they never meet. A line that crosses both makes the same angles with each.',
				'So corner a shows up again at the top, and so does c. There a, b and c fill a straight line.',
				'That is why the angles of **every** triangle add up to 180°.'
			],
			board: ['a + b + c = 180°']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the third angle',
			hint: 'Write the sum first. Then only x is unknown.',
			picture: {
				alt: 'A triangle with angles of 70 degrees, 45 degrees and x.',
				draw: [
					{
						line: [
							[10, 82],
							[92, 82],
							[31.9, 21.9]
						],
						closed: true
					},
					{ label: '70°', at: [25, 72] },
					{ label: '45°', at: [71, 74] },
					{ label: 'x', at: [36, 38] }
				]
			},
			problem: 'How big is x?',
			lines: [
				{ text: '70 + 45 + x = 180', note: 'The three corners add up to 180°' },
				{ text: '115 + x = 180', note: 'Add the two you know' },
				{ text: 'x = 65°', note: 'Take 115 from both sides' }
			]
		},
		{
			id: 'outside',
			type: 'solve',
			title: 'Find the angle outside',
			hint: 'z and y lie side by side on a straight line.',
			picture: {
				alt: 'A triangle with angles of 50 degrees, 60 degrees and z. Its base goes on past the corner z, and y is the angle outside, next to z.',
				draw: [
					{
						line: [
							[8, 80],
							[66, 80],
							[48.4, 31.8]
						],
						closed: true
					},
					{
						line: [
							[66, 80],
							[96, 80]
						]
					},
					{ label: '50°', at: [27, 71.5] },
					{ label: '60°', at: [45, 52] },
					{ label: 'z', at: [55, 72], soft: true },
					{ label: 'y', at: [75, 69] }
				]
			},
			problem: 'How big is y?',
			lines: [
				{ text: 'z = 180 − 50 − 60 = 70', note: 'The third corner of the triangle' },
				{
					text: 'y = 110°',
					note: 'z + y = 180',
					ask: {
						options: ['y = 70°', 'y = 130°', 'y = 110°', 'y = 290°'],
						answer: 2,
						why: '180 − 70 = 110. That is also 50 + 60: an outside angle is as big as the two far corners together. 70° is z, the angle inside.'
					}
				}
			]
		},
		{
			id: 'equal-sides',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Two sides of a triangle are equal. What do you know about its angles?',
			back: 'Two angles are equal too',
			note: 'They are the angles across from the equal sides. If all three sides are equal, each angle is 60°.'
		},
		{
			id: 'isosceles',
			type: 'solve',
			title: 'Two sides are equal',
			hint: 'All three corners go into the sum, also the two that are equal.',
			picture: {
				alt: 'A triangle whose left and right sides are marked as equal. The top angle is 40 degrees and one bottom angle is x.',
				draw: [
					{
						line: [
							[25, 82],
							[75, 82],
							[50, 13.3]
						],
						closed: true
					},
					{
						line: [
							[33.7, 46.2],
							[41.3, 49]
						]
					},
					{
						line: [
							[66.3, 46.2],
							[58.7, 49]
						]
					},
					{ label: '40°', at: [50, 43] },
					{ label: 'x', at: [35, 74] }
				]
			},
			problem: 'How big is x?',
			lines: [
				{ text: 'Both bottom angles are x', note: 'They are across from the equal sides' },
				{
					text: 'x + x + 40 = 180',
					note: 'The three corners add up to 180°',
					ask: {
						options: ['x + x + 40 = 180', 'x + 40 = 180', 'x + 40 + 40 = 180'],
						answer: 0,
						why: 'x appears at both bottom corners, and 40° is at the top. x + 40 + 40 would be right only if x were the angle between the equal sides.'
					}
				},
				{
					text: 'x = 70°',
					note: '2x = 140',
					ask: {
						hint: 'Take away the 40°. How many angles share the rest?',
						options: ['x = 140°', 'x = 100°', 'x = 80°', 'x = 70°'],
						answer: 3,
						why: '180 − 40 = 140, and the two equal angles share it: 70° each. 140° is both of them together. Check: 70 + 70 + 40 = 180.'
					}
				}
			]
		},
		{
			id: 'parallel',
			type: 'question',
			title: 'How big is x?',
			hint: 'A line that crosses parallel lines makes the same angles with both. Copy the 65° to the lower crossing.',
			picture: {
				alt: 'Two parallel lines and a third line that crosses both. At the upper crossing the angle above the line on the right is 65 degrees. At the lower crossing, x is the angle above the line on the left.',
				draw: [
					{
						line: [
							[8, 32],
							[92, 32]
						]
					},
					{
						line: [
							[8, 72],
							[92, 72]
						]
					},
					{
						line: [
							[31.3, 92],
							[68.7, 12]
						]
					},
					{ label: '65°', at: [76, 22] },
					{ label: 'x', at: [34, 63] }
				]
			},
			board: ['The two flat lines are parallel.'],
			options: ['65°', '115°', '25°', '125°'],
			answer: 1,
			why: 'The angle next to x is a copy of the 65°. Together they fill a straight line, so x = 180 − 65 = 115°. You can also see that x is more than a right angle.'
		},
		{
			id: 'shares',
			type: 'question',
			title: 'How big is the largest one?',
			hint: 'Together the three corners make 2x + 3x + 4x. What must that be?',
			picture: {
				alt: 'A triangle with the angles 2x, 3x and 4x.',
				draw: [
					{
						line: [
							[8, 82],
							[92, 82],
							[64.6, 34.5]
						],
						closed: true
					},
					{ label: '2x', at: [31, 74] },
					{ label: '3x', at: [78, 73.5] },
					{ label: '4x', at: [62, 50] }
				]
			},
			options: ['20°', '40°', '80°', '90°'],
			answer: 2,
			why: '9x = 180, so x = 20 and the largest angle is 4 · 20 = 80°. 20° is only x. The corners are 40°, 60° and 80°.'
		},
		{
			id: 'five-corners',
			type: 'question',
			title: 'What do 5 corners add to?',
			hint: 'Pick one corner and draw lines from it to the others. How many triangles do you get?',
			picture: {
				alt: 'A shape with five sides, like the front of a house.',
				draw: [
					{
						line: [
							[16, 86],
							[84, 86],
							[84, 44],
							[50, 14],
							[16, 44]
						],
						closed: true
					}
				]
			},
			options: ['540°', '360°', '720°', '900°'],
			answer: 0,
			why: 'Two lines from one corner cut it into 3 triangles, and 3 · 180 = 540. 900° takes 180° for each of the 5 sides, but there are only 3 triangles.'
		}
	]
} satisfies Lesson;
