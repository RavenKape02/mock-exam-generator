import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/geometry-measurement/5-solid-shapes',
	steps: [
		{
			id: 'lay-it-flat',
			type: 'card',
			title: 'Cut the box open',
			picture: {
				alt: 'A box, cut open and laid flat. It has six rectangles in three pairs: top and bottom, front and back, and two sides.',
				draw: [
					{
						line: [
							[27.5, 5],
							[72.5, 5],
							[72.5, 95],
							[27.5, 95]
						],
						closed: true
					},
					{
						line: [
							[9.5, 23],
							[90.5, 23],
							[90.5, 50],
							[9.5, 50]
						],
						closed: true
					},
					{
						line: [
							[27.5, 68],
							[72.5, 68]
						]
					},
					{ label: 'Back', at: [50, 14] },
					{ label: 'Top', at: [50, 36.5] },
					{ label: 'Front', at: [50, 59] },
					{ label: 'Bottom', at: [50, 81.5] },
					{ label: 'Side', at: [16, 15] },
					{ label: 'Side', at: [84, 15] }
				]
			},
			body: [
				'This box is 5 cm long, 3 cm deep and 2 cm high. Cut it open and lay it flat, and you see 6 rectangles.',
				'They come in **3 pairs**: top and bottom are 5 × 3, front and back are 5 × 2, and the two sides are 3 × 2.',
				'Add them all and you have the **surface area**: how much paper covers the box.'
			],
			board: ['15 + 10 + 6 = 31', '2 × 31 = 62 cm^2']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: wrap a gift',
			hint: 'Which two lengths make the top? Which two make the front?',
			picture: {
				alt: 'A gift box. It is 20 centimeters long, 10 centimeters deep and 5 centimeters high.',
				draw: [
					{
						line: [
							[5, 66],
							[61, 66],
							[61, 52],
							[5, 52]
						],
						closed: true
					},
					{
						line: [
							[5, 52],
							[25, 38],
							[81, 38],
							[61, 52]
						]
					},
					{
						line: [
							[61, 66],
							[81, 52],
							[81, 38]
						]
					},
					{ label: '20 cm', at: [33, 75.5] },
					{ label: '10 cm', at: [82, 64] },
					{ label: '5 cm', at: [90.5, 45] }
				]
			},
			problem: 'How much paper\ncovers the box?',
			lines: [
				{ text: '2 × 20 × 10 = 400', note: 'Top and bottom: length and depth' },
				{ text: '2 × 20 × 5 = 200', note: 'Front and back: length and height' },
				{ text: '2 × 10 × 5 = 100', note: 'The two sides: depth and height' },
				{ text: '400 + 200 + 100 = 700', note: 'All 6 faces, in cm^2' }
			]
		},
		{
			id: 'no-lid',
			type: 'solve',
			title: 'A tank with no lid',
			picture: {
				alt: 'A fish tank with no lid. It is 40 centimeters long, 20 centimeters deep and 30 centimeters high.',
				draw: [
					{
						line: [
							[4, 81],
							[56, 81],
							[56, 42],
							[4, 42]
						],
						closed: true
					},
					{
						line: [
							[4, 42],
							[22, 29],
							[74, 29],
							[56, 42]
						]
					},
					{
						line: [
							[56, 81],
							[74, 68],
							[74, 29]
						]
					},
					{ label: '40 cm', at: [30, 90] },
					{ label: '20 cm', at: [76, 82] },
					{ label: '30 cm', at: [87, 48] }
				]
			},
			problem: 'How much glass is needed?',
			lines: [
				{ text: 'Front and back: 2,400', note: '2 × 40 × 30' },
				{ text: 'Two sides: 1,200', note: '2 × 20 × 30' },
				{
					text: 'Bottom: 800',
					note: '40 × 20, only once',
					ask: {
						hint: 'Touch each piece of glass in your mind. Is there one on top?',
						options: ['Top and bottom: 1,600', 'Bottom: 800', 'Bottom: 1,200'],
						answer: 1,
						why: 'The tank is open, so 40 × 20 counts once. 1,600 would add a lid. 1,200 is 40 × 30, and that is the front.'
					}
				},
				{
					text: '4,400 cm^2',
					note: '2,400 + 1,200 + 800',
					ask: {
						hint: 'You have all five pieces. Do they lie side by side, or inside each other?',
						options: ['24,000 cm^2', '5,200 cm^2', '2,600 cm^2', '4,400 cm^2'],
						answer: 3,
						why: 'Add the pieces. 24,000 is 40 × 20 × 30, the space inside. 2,600 counts each kind of face only once.'
					}
				}
			]
		},
		{
			id: 'stack',
			type: 'card',
			title: 'A can is a stack',
			picture: {
				alt: 'A cylinder drawn as a stack of equal round disks.',
				draw: [
					// prettier-ignore
					{ line: [[80, 18], [79, 20.3], [76, 22.5], [71.2, 24.4], [65, 25.8], [57.8, 26.7], [50, 27], [42.2, 26.7], [35, 25.8], [28.8, 24.4], [24, 22.5], [21, 20.3], [20, 18], [21, 15.7], [24, 13.5], [28.8, 11.6], [35, 10.2], [42.2, 9.3], [50, 9], [57.8, 9.3], [65, 10.2], [71.2, 11.6], [76, 13.5], [79, 15.7]], closed: true },
					// prettier-ignore
					{ line: [[80, 18], [80, 82], [79, 84.3], [76, 86.5], [71.2, 88.4], [65, 89.8], [57.8, 90.7], [50, 91], [42.2, 90.7], [35, 89.8], [28.8, 88.4], [24, 86.5], [21, 84.3], [20, 82], [20, 18]] },
					// prettier-ignore
					{ line: [[80, 34], [79, 36.3], [76, 38.5], [71.2, 40.4], [65, 41.8], [57.8, 42.7], [50, 43], [42.2, 42.7], [35, 41.8], [28.8, 40.4], [24, 38.5], [21, 36.3], [20, 34]], soft: true },
					// prettier-ignore
					{ line: [[80, 50], [79, 52.3], [76, 54.5], [71.2, 56.4], [65, 57.8], [57.8, 58.7], [50, 59], [42.2, 58.7], [35, 57.8], [28.8, 56.4], [24, 54.5], [21, 52.3], [20, 50]], soft: true },
					// prettier-ignore
					{ line: [[80, 66], [79, 68.3], [76, 70.5], [71.2, 72.4], [65, 73.8], [57.8, 74.7], [50, 75], [42.2, 74.7], [35, 73.8], [28.8, 72.4], [24, 70.5], [21, 68.3], [20, 66]], soft: true }
				]
			},
			body: [
				'You know the **volume** of a box: the bottom layer times the height. A can works in the same way, but its bottom is a circle. This shape is called a **cylinder**.',
				'So first find the area of the circle, π × r × r. Then multiply by the height.'
			],
			board: ['Cylinder:', 'π × r × r × height']
		},
		{
			id: 'can',
			type: 'solve',
			title: 'What does the can hold?',
			picture: {
				alt: 'A can that stands upright. It is 14 centimeters across and 10 centimeters high.',
				draw: [
					// prettier-ignore
					{ line: [[75, 28], [73.8, 30.6], [70.3, 33], [64.7, 35.1], [57.5, 36.7], [49.1, 37.7], [40, 38], [30.9, 37.7], [22.5, 36.7], [15.3, 35.1], [9.7, 33], [6.2, 30.6], [5, 28], [6.2, 25.4], [9.7, 23], [15.3, 20.9], [22.5, 19.3], [30.9, 18.3], [40, 18], [49.1, 18.3], [57.5, 19.3], [64.7, 20.9], [70.3, 23], [73.8, 25.4]], closed: true },
					// prettier-ignore
					{ line: [[75, 28], [75, 78], [73.8, 80.6], [70.3, 83], [64.7, 85.1], [57.5, 86.7], [49.1, 87.7], [40, 88], [30.9, 87.7], [22.5, 86.7], [15.3, 85.1], [9.7, 83], [6.2, 80.6], [5, 78], [5, 28]] },
					{
						line: [
							[5, 28],
							[75, 28]
						],
						soft: true
					},
					{ label: '14 cm', at: [40, 10] },
					{ label: '10 cm', at: [88, 53] }
				]
			},
			problem: 'Use $\\frac{22}{7}$ for π.',
			lines: [
				{
					text: '$\\frac{22}{7}$ × 7 × 7 = 154',
					note: 'The circle: r is half of 14',
					ask: {
						hint: 'The line goes all the way across. What is the radius?',
						options: [
							'$\\frac{22}{7}$ × 7 × 7 = 154',
							'$\\frac{22}{7}$ × 14 × 14 = 616',
							'$\\frac{22}{7}$ × 14 = 44'
						],
						answer: 0,
						why: 'The radius is 7 cm, and 22 × 7 = 154. 616 uses the diameter in place of the radius. 44 is the way around the can.'
					}
				},
				{
					text: '1,540 cm^3',
					note: '154 × 10',
					ask: {
						hint: 'A layer 1 cm high holds 154 cm^3. How many layers are there?',
						options: ['164 cm^3', '1,540 cm^3', '440 cm^3'],
						answer: 1,
						why: '10 layers of 154 make 1,540. Adding 10 does not fill the can. 440 starts from the way around, but the bottom must be an area.'
					}
				}
			]
		},
		{
			id: 'one-third',
			type: 'card',
			title: 'A cone holds one third',
			picture: {
				alt: 'A cone inside a cylinder. They have the same round bottom and the same height.',
				draw: [
					// prettier-ignore
					{ line: [[80, 16], [79, 18.3], [76, 20.5], [71.2, 22.4], [65, 23.8], [57.8, 24.7], [50, 25], [42.2, 24.7], [35, 23.8], [28.8, 22.4], [24, 20.5], [21, 18.3], [20, 16], [21, 13.7], [24, 11.5], [28.8, 9.6], [35, 8.2], [42.2, 7.3], [50, 7], [57.8, 7.3], [65, 8.2], [71.2, 9.6], [76, 11.5], [79, 13.7]], closed: true, soft: true },
					{
						line: [
							[20, 16],
							[20, 82]
						],
						soft: true
					},
					{
						line: [
							[80, 16],
							[80, 82]
						],
						soft: true
					},
					{
						line: [
							[20, 82],
							[50, 16],
							[80, 82]
						]
					},
					// prettier-ignore
					{ line: [[80, 82], [79, 84.3], [76, 86.5], [71.2, 88.4], [65, 89.8], [57.8, 90.7], [50, 91], [42.2, 90.7], [35, 89.8], [28.8, 88.4], [24, 86.5], [21, 84.3], [20, 82]] },
					// prettier-ignore
					{ line: [[20, 82], [21, 79.7], [24, 77.5], [28.8, 75.6], [35, 74.2], [42.2, 73.3], [50, 73], [57.8, 73.3], [65, 74.2], [71.2, 75.6], [76, 77.5], [79, 79.7], [80, 82]], dashed: true, soft: true }
				]
			},
			body: [
				'A **cone** is round at the bottom and ends in a point. This one is just as wide and as high as the can around it.',
				'Fill the cone with rice and pour it into the can. After **3** cones the can is full.',
				'So work out the can first. Then divide by 3.'
			],
			board: ['Cone: can ÷ 3']
		},
		{
			id: 'fill-the-can',
			type: 'question',
			title: 'Now go back to the can',
			hint: 'How many of these cones fill the can?',
			board: [
				'A paper cone holds 50 cm³ of water. A can is just as wide and just as tall. How much does the can hold?'
			],
			options: ['About 17 cm³', '53 cm³', '100 cm³', '150 cm³'],
			answer: 3,
			why: 'Three cones fill the can, so it holds 3 × 50 = 150 cm³. Going from the can to the cone you divide by 3, so going back you multiply by 3.'
		},
		{
			id: 'ball',
			type: 'solve',
			title: 'A formula you are given',
			picture: {
				alt: 'A ball. A line from its middle to its edge is 3 centimeters long.',
				draw: [
					{ circle: [50, 50, 42] },
					// prettier-ignore
					{ line: [[92, 50], [90.6, 52.8], [86.4, 55.5], [79.7, 57.8], [71, 59.5], [60.9, 60.6], [50, 61], [39.1, 60.6], [29, 59.5], [20.3, 57.8], [13.6, 55.5], [9.4, 52.8], [8, 50]], soft: true },
					{
						line: [
							[50, 50],
							[92, 50]
						]
					},
					{ circle: [50, 50, 1.6], filled: true },
					{ label: '3 cm', at: [70, 41] }
				]
			},
			problem: 'Volume of a ball:\n$\\frac{4}{3}$ × π × r^3\nUse 3.14 for π.',
			lines: [
				{
					text: 'r^3 = 27',
					note: '3 × 3 × 3. Put the number in the place of r',
					ask: {
						hint: 'The small 3 tells you how many times to write r.',
						options: ['r^3 = 9', 'r^3 = 6', 'r^3 = 27'],
						answer: 2,
						why: 'r^3 means r × r × r, so 3 × 3 = 9 and 9 × 3 = 27. 9 is 3 × 3, one step too few.'
					}
				},
				{ text: '$\\frac{4}{3}$ × 27 = 36', note: '27 ÷ 3 = 9, and 4 × 9 = 36' },
				{
					text: '113.04 cm^3',
					note: '36 × 3.14',
					ask: {
						hint: 'Which part of the formula have you not used yet?',
						options: ['113.04 cm^3', '84.78 cm^3', '36 cm^3', '339.12 cm^3'],
						answer: 0,
						why: 'Only π is left: 36 × 3.14. 84.78 is 27 × 3.14 without the 4/3, and 339.12 forgets to divide by 3.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Compare the cone with the can around it.',
			picture: {
				alt: 'A cone. The radius of its round bottom is 3 centimeters and it is 10 centimeters high.',
				draw: [
					{
						line: [
							[25.5, 84],
							[46, 14],
							[66.5, 84]
						]
					},
					// prettier-ignore
					{ line: [[66.5, 84], [65.8, 85.6], [63.8, 87], [60.5, 88.2], [56.2, 89.2], [51.3, 89.8], [46, 90], [40.7, 89.8], [35.8, 89.2], [31.5, 88.2], [28.2, 87], [26.2, 85.6], [25.5, 84]] },
					// prettier-ignore
					{ line: [[25.5, 84], [26.2, 82.4], [28.2, 81], [31.5, 79.8], [35.7, 78.8], [40.7, 78.2], [46, 78], [51.3, 78.2], [56.2, 78.8], [60.5, 79.8], [63.8, 81], [65.8, 82.4], [66.5, 84]], dashed: true, soft: true },
					{
						line: [
							[46, 14],
							[46, 84],
							[66.5, 84]
						],
						soft: true
					},
					{ label: '10 cm', at: [78, 46] },
					{ label: '3 cm', at: [80, 88] }
				]
			},
			problem: 'What is the volume?\nUse 3.14 for π.',
			lines: ['Circle: 3.14 × 9 = 28.26', 'Can: 28.26 × 10 = 282.6', 'Cone: 282.6 ÷ 2 = 141.3'],
			answer: 2,
			fix: 'Cone: 282.6 ÷ 3 = 94.2',
			why: 'A flat triangle is half of its rectangle, but a cone is one third of its can. The volume is 94.2 cm^3.'
		},
		{
			id: 'cover-or-fill',
			type: 'sort',
			title: 'Surface or volume?',
			hint: 'Does it lie on the outside, or does it go inside?',
			groups: ['Surface, cm^2', 'Volume, cm^3'],
			items: [
				{ text: 'Paint on a box', group: 0 },
				{ text: 'Water in a drum', group: 1 },
				{ text: 'Label around a can', group: 0 },
				{ text: 'Rice in a cone', group: 1 },
				{ text: 'Air in a ball', group: 1 },
				{ text: 'Leather of a ball', group: 0 }
			],
			why: 'Paint, a label and leather cover something, so you count squares. Water, rice and air fill it, so you count cubes.'
		},
		{
			id: 'cube',
			type: 'question',
			title: 'What is the volume?',
			hint: 'A cube has 6 equal faces. How big is one of them?',
			picture: {
				alt: 'A cube. All its edges are equally long.',
				draw: [
					{
						line: [
							[16, 80],
							[66, 80],
							[66, 30],
							[16, 30]
						],
						closed: true
					},
					{
						line: [
							[16, 30],
							[36, 16],
							[86, 16],
							[66, 30]
						]
					},
					{
						line: [
							[66, 80],
							[86, 66],
							[86, 16]
						]
					}
				]
			},
			board: ['The surface area of this cube is 54 cm^2.'],
			options: ['9 cm^3', '54 cm^3', '27 cm^3', '729 cm^3'],
			answer: 2,
			why: 'One face is 54 ÷ 6 = 9 cm^2, so each edge is 3 cm, and 3 × 3 × 3 = 27. For 729 the edge would have to be 9 cm, but 9 is the area of a face.'
		},
		{
			id: 'two-cans',
			type: 'question',
			title: 'Which can holds more?',
			hint: 'Leave π out. Compare r × r × h for both cans.',
			picture: {
				alt: 'Two cans. Can A has a radius of 3 centimeters and is 8 centimeters high. Can B has a radius of 6 centimeters and is 4 centimeters high.',
				draw: [
					// prettier-ignore
					{ line: [[30, 34], [29.6, 34.9], [28.4, 35.8], [26.5, 36.5], [24, 37], [21.1, 37.4], [18, 37.5], [14.9, 37.4], [12, 37], [9.5, 36.5], [7.6, 35.8], [6.4, 34.9], [6, 34], [6.4, 33.1], [7.6, 32.2], [9.5, 31.5], [12, 31], [14.9, 30.6], [18, 30.5], [21.1, 30.6], [24, 31], [26.5, 31.5], [28.4, 32.2], [29.6, 33.1]], closed: true },
					// prettier-ignore
					{ line: [[30, 34], [30, 66], [29.6, 66.9], [28.4, 67.8], [26.5, 68.5], [24, 69], [21.1, 69.4], [18, 69.5], [14.9, 69.4], [12, 69], [9.5, 68.5], [7.6, 67.8], [6.4, 66.9], [6, 66], [6, 34]] },
					// prettier-ignore
					{ line: [[94, 50], [93.2, 51.8], [90.8, 53.5], [87, 54.9], [82, 56.1], [76.2, 56.8], [70, 57], [63.8, 56.8], [58, 56.1], [53, 54.9], [49.2, 53.5], [46.8, 51.8], [46, 50], [46.8, 48.2], [49.2, 46.5], [53, 45.1], [58, 43.9], [63.8, 43.2], [70, 43], [76.2, 43.2], [82, 43.9], [87, 45.1], [90.8, 46.5], [93.2, 48.2]], closed: true },
					// prettier-ignore
					{ line: [[94, 50], [94, 66], [93.2, 67.8], [90.8, 69.5], [87, 70.9], [82, 72.1], [76.2, 72.8], [70, 73], [63.8, 72.8], [58, 72.1], [53, 70.9], [49.2, 69.5], [46.8, 67.8], [46, 66], [46, 50]] },
					{
						line: [
							[18, 34],
							[30, 34]
						],
						soft: true
					},
					{
						line: [
							[70, 50],
							[94, 50]
						],
						soft: true
					},
					{ label: 'A', at: [18, 82] },
					{ label: 'B', at: [70, 82] }
				]
			},
			board: ['Can A: radius 3 cm, height 8 cm', 'Can B: radius 6 cm, height 4 cm'],
			options: [
				'Both hold the same',
				'A holds twice as much',
				'B holds 4 times as much',
				'B holds twice as much'
			],
			answer: 3,
			why: 'A: 3 × 3 × 8 = 72. B: 6 × 6 × 4 = 144. The radius counts twice, so twice as wide means 4 times the circle, and half the height leaves 2 times.'
		}
	]
} satisfies Lesson;
