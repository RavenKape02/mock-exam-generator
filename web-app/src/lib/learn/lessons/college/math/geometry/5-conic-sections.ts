import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/geometry/5-conic-sections',
	steps: [
		{
			id: 'circle-rule',
			type: 'card',
			title: 'A circle is one distance',
			picture: {
				alt: 'A circle with center (h, k). A right triangle inside has the sides x minus h and y minus k, and the radius r is its longest side.',
				draw: [
					{ circle: [50, 50, 40] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[50, 50],
							[78.3, 21.7]
						]
					},
					{
						line: [
							[50, 50],
							[78.3, 50],
							[78.3, 21.7]
						],
						dashed: true,
						soft: true
					},
					{ circle: [78.3, 21.7, 1.8], filled: true },
					{ label: 'r', at: [60, 31] },
					{ label: 'x−h', at: [65, 58] },
					{ label: 'y−k', at: [69, 41.5] },
					{ label: '(h, k)', at: [35, 50] },
					{ label: '(x, y)', at: [89, 13] }
				]
			},
			board: ['(x − h)^2 + (y − k)^2 = r^2'],
			body: [
				'Every point (x, y) of a circle is the same distance r from the center. From the center go across x − h and up y − k. These are the short sides of a right triangle, and r is the longest.',
				'So the **equation of a circle** is only a^2 + b^2 = c^2. The center is (h, k).',
				'Watch the signs: (x − 3)^2 + (y + 2)^2 = 25 has its center at (3, −2), and r is √25 = 5.'
			]
		},
		{
			id: 'four-shapes',
			type: 'card',
			title: 'Read the squared terms',
			picture: {
				alt: 'Four curves. A circle, a flat oval, a curve like a bowl, and a pair of curves that open to the left and to the right.',
				draw: [
					{ circle: [25, 20, 15] },
					{ label: 'circle', at: [25, 43], soft: true },
					// prettier-ignore
					{ line: [[97, 20], [96.6, 17.5], [95.3, 15], [93.3, 12.8], [90.6, 10.8], [87.2, 9.2], [83.4, 8], [79.3, 7.2], [75, 7], [70.7, 7.2], [66.6, 8], [62.8, 9.2], [59.4, 10.8], [56.7, 12.8], [54.7, 15], [53.4, 17.5], [53, 20], [53.4, 22.5], [54.7, 25], [56.7, 27.2], [59.4, 29.2], [62.8, 30.8], [66.6, 32], [70.7, 32.8], [75, 33], [79.3, 32.8], [83.4, 32], [87.2, 30.8], [90.6, 29.2], [93.3, 27.2], [95.3, 25], [96.6, 22.5]], closed: true },
					{ label: 'ellipse', at: [75, 43], soft: true },
					// prettier-ignore
					{ line: [[9, 54], [11.7, 63.2], [14.3, 70.7], [17, 76.5], [19.7, 80.7], [22.3, 83.2], [25, 84], [27.7, 83.2], [30.3, 80.7], [33, 76.5], [35.7, 70.7], [38.3, 63.2], [41, 54]] },
					{ label: 'parabola', at: [25, 95], soft: true },
					// prettier-ignore
					{ line: [[93.5, 84.3], [90.3, 80.7], [87.9, 77.7], [86.1, 75.2], [84.9, 73], [84.2, 70.9], [84, 69], [84.2, 67.1], [84.9, 65], [86.1, 62.8], [87.9, 60.3], [90.3, 57.3], [93.5, 53.7]] },
					// prettier-ignore
					{ line: [[56.5, 84.3], [59.7, 80.7], [62.1, 77.7], [63.9, 75.2], [65.1, 73], [65.8, 70.9], [66, 69], [65.8, 67.1], [65.1, 65], [63.9, 62.8], [62.1, 60.3], [59.7, 57.3], [56.5, 53.7]] },
					{ label: 'hyperbola', at: [75, 95], soft: true }
				]
			},
			board: [
				'x^2 + y^2 = 9: circle',
				'x^2 + 4y^2 = 9: ellipse',
				'x^2 − y^2 = 9: hyperbola',
				'x^2 − y = 9: parabola'
			],
			body: [
				'Cut a cone with a flat blade and you get four curves, the **conic sections**. Their equations differ in the squares.',
				'Put x^2 and y^2 on the same side and look. Same sign and same number: circle. Same sign, other numbers: **ellipse**. Opposite signs: **hyperbola**. Only one of them squared: **parabola**.'
			]
		},
		{
			id: 'name-it',
			type: 'sort',
			title: 'Name the curve',
			hint: 'First bring x^2 and y^2 to the same side. Then compare their signs.',
			groups: ['Ellipse', 'Hyperbola', 'Parabola'],
			items: [
				{ text: 'y = x^2 − 4x', group: 2 },
				{ text: '9x^2 = 36 − y^2', group: 0 },
				{ text: 'y^2 = 5 + 2x^2', group: 1 },
				{ text: 'x + y^2 = 6', group: 2 },
				{ text: '4x^2 + 9y^2 = 36', group: 0 },
				{ text: 'x^2 − 4y^2 = 4', group: 1 }
			],
			why: '9x^2 = 36 − y^2 becomes 9x^2 + y^2 = 36: the same signs. y^2 = 5 + 2x^2 becomes y^2 − 2x^2 = 5: opposite signs. In a parabola one letter has no square.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the center',
			hint: 'Each group must become a perfect square. Half of the middle number shows the way.',
			problem: 'x^2 + y^2 − 6x + 4y = 12',
			lines: [
				{ text: '(x^2 − 6x) + (y^2 + 4y) = 12', note: 'Put the x terms and the y terms together' },
				{
					text: 'Add 9 and 4',
					note: 'Half of −6 is −3, and (−3)^2 = 9. Half of 4 is 2, and 2^2 = 4'
				},
				{ text: '(x − 3)^2 + (y + 2)^2 = 25', note: 'Add them on both sides: 12 + 9 + 4 = 25' },
				{ text: 'Center (3, −2), r = 5', note: 'Turn the signs around. r is the root of 25' }
			]
		},
		{
			id: 'your-turn',
			type: 'solve',
			title: 'Complete the squares',
			problem: 'x^2 + y^2 + 8x − 2y = −8',
			lines: [
				{ text: '(x^2 + 8x) + (y^2 − 2y) = −8', note: 'Put the x terms and the y terms together' },
				{
					text: '(x + 4)^2 + (y − 1)^2 = 9',
					note: 'Add 16 and 1 on both sides',
					ask: {
						hint: 'Take half of 8 and half of −2. What do you add on both sides?',
						options: [
							'(x + 4)^2 + (y − 1)^2 = −8',
							'(x + 8)^2 + (y − 2)^2 = 9',
							'(x + 4)^2 + (y − 1)^2 = 9'
						],
						answer: 2,
						why: 'Half of 8 is 4 and half of −2 is −1. Their squares go to the right side too: −8 + 16 + 1 = 9.'
					}
				},
				{
					text: 'Center (−4, 1), r = 3',
					note: 'Read it from the brackets',
					ask: {
						hint: 'For which x is the first bracket 0? And is 9 the radius or its square?',
						options: [
							'Center (−4, 1), r = 3',
							'Center (4, −1), r = 3',
							'Center (−4, 1), r = 9',
							'Center (4, −1), r = 9'
						],
						answer: 0,
						why: 'x + 4 is x − (−4), so the center has −4. The right side is r^2 = 9, so r is 3.'
					}
				}
			]
		},
		{
			id: 'ellipse',
			type: 'card',
			title: 'An ellipse has two widths',
			picture: {
				alt: 'An ellipse around the crossing of two axes. It reaches 5 to the left and right and 3 up and down. Two dots inside, on the long axis, are the foci. Two dashed lines join them to one point of the curve.',
				draw: [
					{
						line: [
							[4, 50],
							[96, 50]
						],
						soft: true
					},
					{
						line: [
							[50, 18],
							[50, 82]
						],
						soft: true
					},
					// prettier-ignore
					{ line: [[90, 50], [89.2, 45.3], [87, 40.8], [83.3, 36.7], [78.3, 33], [72.2, 30], [65.3, 27.8], [57.8, 26.5], [50, 26], [42.2, 26.5], [34.7, 27.8], [27.8, 30], [21.7, 33], [16.7, 36.7], [13, 40.8], [10.8, 45.3], [10, 50], [10.8, 54.7], [13, 59.2], [16.7, 63.3], [21.7, 67], [27.8, 70], [34.7, 72.2], [42.2, 73.5], [50, 74], [57.8, 73.5], [65.3, 72.2], [72.2, 70], [78.3, 67], [83.3, 63.3], [87, 59.2], [89.2, 54.7]], closed: true },
					{ circle: [18, 50, 1.8], filled: true },
					{ circle: [82, 50, 1.8], filled: true },
					{
						line: [
							[18, 50],
							[70, 29.2],
							[82, 50]
						],
						dashed: true,
						soft: true
					},
					{ label: '5', at: [93, 57] },
					{ label: '3', at: [55, 20] },
					{ label: '−5', at: [5, 57] },
					{ label: '−3', at: [44, 80] }
				]
			},
			board: ['x^2/25 + y^2/9 = 1', 'c^2 = 25 − 9 = 16', 'foci: (4, 0) and (−4, 0)'],
			body: [
				'In x^2/25 + y^2/9 = 1, let y be 0: then x = 5 or −5. Let x be 0: then y = 3 or −3. The roots of the two numbers tell how far it goes.',
				'All the way across, the long or **major axis** is 2 · 5 = 10. The short or **minor axis** is 2 · 3 = 6.',
				'Inside are two points, the **foci**, each c from the center. For every point of the curve, the two distances to them add up to the major axis.'
			]
		},
		{
			id: 'ellipse-axis',
			type: 'solve',
			title: 'How long is the major axis?',
			problem: '4x^2 + 25y^2 = 100',
			lines: [
				{
					text: 'x^2/25 + y^2/4 = 1',
					note: 'Divide everything by 100',
					ask: {
						hint: 'The right side must be 1. What is 4x^2 ÷ 100?',
						options: ['x^2/4 + y^2/25 = 1', 'x^2/25 + y^2/4 = 1', 'x^2/25 + y^2/4 = 100'],
						answer: 1,
						why: '4/100 is 1/25, so x^2 gets the 25. The right side must be 1. Check: y = 0 gives 4x^2 = 100, so x is 5 or −5.'
					}
				},
				{
					text: 'Major axis = 10',
					note: 'The bigger number is 25',
					ask: {
						hint: 'The root gives the way from the center to one end.',
						options: ['Major axis = 5', 'Major axis = 25', 'Major axis = 4', 'Major axis = 10'],
						answer: 3,
						why: '√25 = 5 is only from the center to one end. The whole axis is 2 · 5 = 10. The minor axis is 2 · 2 = 4.'
					}
				}
			]
		},
		{
			id: 'vertex',
			type: 'slider',
			title: 'Show y = x² − 4x + 1',
			hint: 'Complete the square: what is half of −4? For which x is the bracket 0?',
			scene: 'parabola',
			params: { a: 1, k: -3 },
			label: 'Move the curve',
			min: -4,
			max: 4,
			step: 1,
			start: -2,
			accept: { values: [2] },
			why: 'x^2 − 4x + 4 is (x − 2)^2, so y = (x − 2)^2 − 3. The lowest point, or **vertex**, is (2, −3). For ax^2 + bx + c its x is always −b ÷ (2a).'
		},
		{
			id: 'sideways',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Where does the parabola x = y^2 open?',
			back: 'To the right',
			note: 'y^2 is never negative, so x is 0 or more. The letter without a square shows the direction: y = x^2 opens up, x = −y^2 opens left.'
		},
		{
			id: 'crossing',
			type: 'question',
			title: 'Where does it meet an axis?',
			hint: 'Put y = 0 and solve for x. Then put x = 0 and try to solve for y.',
			board: ['x^2/16 − y^2/9 = 1'],
			options: ['Only at x = ±4', 'Only at y = ±3', 'At x = ±4 and y = ±3', 'It crosses no axis'],
			answer: 0,
			why: 'With y = 0 you get x^2 = 16. With x = 0 you get −y^2 = 9, and no real number does that. This hyperbola opens left and right. An ellipse would cross both axes.'
		},
		{
			id: 'signal',
			type: 'question',
			title: 'Which house has no signal?',
			hint: 'For each house, find x − 2 and y − 3. Then add their squares and compare with r^2.',
			board: ['A tower at (2, 3) reaches every house up to 5 km away. The numbers are in km.'],
			options: ['(5, 6)', '(2, −2)', '(6, 7)', '(−2, 1)'],
			answer: 2,
			why: '(6 − 2)^2 + (7 − 3)^2 = 32, and that is more than 5^2 = 25. (2, −2) is exactly 5 km away, on the circle. The other two give 18 and 20.'
		},
		{
			id: 'tunnel',
			type: 'question',
			title: 'How high is it there?',
			hint: 'Half of the width is 5 and the height is 4. Write the equation, then put in x = 3.',
			picture: {
				alt: 'A tunnel shaped like the upper half of an ellipse. It is 10 meters wide at the bottom and 4 meters high in the middle. At 3 meters from the middle, the height is h.',
				draw: [
					// prettier-ignore
					{ line: [[90, 62], [89.7, 57.8], [88.6, 53.7], [87, 49.8], [84.6, 46], [81.7, 42.5], [78.3, 39.4], [74.4, 36.6], [70, 34.3], [65.3, 32.4], [60.4, 31.1], [55.2, 30.3], [50, 30], [44.8, 30.3], [39.6, 31.1], [34.7, 32.4], [30, 34.3], [25.6, 36.6], [21.7, 39.4], [18.3, 42.5], [15.4, 46], [13, 49.8], [11.4, 53.7], [10.3, 57.8], [10, 62]] },
					{
						line: [
							[10, 62],
							[90, 62]
						]
					},
					{
						line: [
							[50, 62],
							[50, 30]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[74, 62],
							[74, 36.4]
						]
					},
					{
						line: [
							[10, 80],
							[90, 80]
						],
						soft: true
					},
					{
						line: [
							[10, 77],
							[10, 83]
						],
						soft: true
					},
					{
						line: [
							[90, 77],
							[90, 83]
						],
						soft: true
					},
					{ label: '10 m', at: [50, 88] },
					{ label: '4 m', at: [41, 47] },
					{ label: '3 m', at: [62, 69.5] },
					{ label: 'h', at: [79.5, 52] }
				]
			},
			options: ['1.6 m', '3.2 m', '2.4 m', '10.24 m'],
			answer: 1,
			why: '9/25 + y^2/16 = 1, so y^2 = 16 · (16/25) = 10.24 and y = 3.2. The 1.6 m would be right for a straight roof, but the curve stays high near the middle.'
		}
	]
} satisfies Lesson;
