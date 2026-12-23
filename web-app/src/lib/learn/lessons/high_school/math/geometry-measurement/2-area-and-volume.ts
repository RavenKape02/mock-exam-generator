import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/geometry-measurement/2-area-and-volume',
	steps: [
		{
			id: 'around-or-cover',
			type: 'card',
			title: 'Go around it, or cover it',
			picture: {
				alt: 'A floor 6 meters long and 4 meters wide. It is covered with square tiles, 6 in each row, in 4 rows.',
				draw: [
					{
						line: [
							[6, 14],
							[84, 14],
							[84, 66],
							[6, 66]
						],
						closed: true
					},
					{
						line: [
							[19, 14],
							[19, 66]
						],
						soft: true
					},
					{
						line: [
							[32, 14],
							[32, 66]
						],
						soft: true
					},
					{
						line: [
							[45, 14],
							[45, 66]
						],
						soft: true
					},
					{
						line: [
							[58, 14],
							[58, 66]
						],
						soft: true
					},
					{
						line: [
							[71, 14],
							[71, 66]
						],
						soft: true
					},
					{
						line: [
							[6, 27],
							[84, 27]
						],
						soft: true
					},
					{
						line: [
							[6, 40],
							[84, 40]
						],
						soft: true
					},
					{
						line: [
							[6, 53],
							[84, 53]
						],
						soft: true
					},
					{ label: '6 m', at: [45, 76] },
					{ label: '4 m', at: [92.5, 40] }
				]
			},
			body: [
				'Walk once around this floor: 6 + 4 + 6 + 4 = 20 m. That is the **perimeter**. It is a length.',
				'Now cover the floor with tiles of 1 m by 1 m. There are 4 rows of 6 tiles, so 24 tiles. That is the **area**: 24 square meters, or 24 m^2.',
				'So first ask what the problem needs: to go around, or to cover?'
			],
			board: ['Around: 6 + 4 + 6 + 4', 'Cover: 6 × 4']
		},
		{
			id: 'same-area',
			type: 'slider',
			title: 'Cover as much as 6 by 6',
			hint: 'How many tiles cover 6 by 6? Here each step to the right adds 4 tiles.',
			scene: 'area',
			params: { shape: 'rectangle', height: 4 },
			label: 'Width',
			min: 1,
			max: 12,
			step: 1,
			start: 4,
			accept: { values: [9] },
			why: '6 × 6 = 36 and 9 × 4 = 36. The area is the same, but the perimeter is 26 here and 24 for 6 by 6. With a width of 8 you match the perimeter, not the area.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cut it into parts',
			hint: 'Look for a cut that leaves only rectangles.',
			picture: {
				alt: 'A room shaped like an L. The lower part is 8 meters by 2 meters. The upper part, on the left, is 3 meters by 4 meters. A dashed line separates them.',
				draw: [
					{
						line: [
							[4, 84],
							[84, 84],
							[84, 64],
							[34, 64],
							[34, 24],
							[4, 24]
						],
						closed: true
					},
					{
						line: [
							[4, 64],
							[34, 64]
						],
						dashed: true,
						soft: true
					},
					{ label: '8 m', at: [44, 93] },
					{ label: '2 m', at: [92.5, 74] },
					{ label: '3 m', at: [19, 15] },
					{ label: '4 m', at: [43, 44] }
				]
			},
			problem: 'What is the area?',
			lines: [
				{ text: 'Upper part: 3 × 4 = 12', note: 'Cut along the dashed line' },
				{ text: 'Lower part: 8 × 2 = 16', note: 'The other rectangle' },
				{ text: '12 + 16 = 28 m^2', note: 'Add the parts' }
			]
		},
		{
			id: 'half-of-it',
			type: 'solve',
			title: 'How big is the triangle?',
			hint: 'The dashed lines finish a rectangle. What part of it is the triangle?',
			picture: {
				alt: 'A triangle with a right angle. It is 8 centimeters wide and 5 centimeters high. Dashed lines complete it to a rectangle.',
				draw: [
					{
						line: [
							[6, 67],
							[78, 67],
							[6, 22]
						],
						closed: true
					},
					{
						line: [
							[6, 22],
							[78, 22],
							[78, 67]
						],
						dashed: true,
						soft: true
					},
					{ right: [6, 67, 0] },
					{ label: '8 cm', at: [42, 77] },
					{ label: '5 cm', at: [89.5, 44.5] }
				]
			},
			problem: 'Area of the triangle?',
			lines: [
				{ text: 'Rectangle: 8 × 5 = 40', note: 'With the dashed part' },
				{
					text: 'Triangle: 20 cm^2',
					note: '40 ÷ 2, not 8 + 5',
					ask: {
						options: ['Triangle: 40 cm^2', 'Triangle: 13 cm^2', 'Triangle: 20 cm^2'],
						answer: 2,
						why: 'The dashed half is just as big, so the triangle is half of 40. This works for every triangle: **base** × height ÷ 2. The base is the side it stands on.'
					}
				}
			]
		},
		{
			id: 'layers',
			type: 'card',
			title: 'Fill it, layer by layer',
			picture: {
				alt: 'A box made of small cubes. It is 4 cubes long, 2 cubes deep and 3 cubes high.',
				draw: [
					{
						line: [
							[10, 88],
							[66, 88],
							[66, 46],
							[10, 46]
						],
						closed: true
					},
					{
						line: [
							[10, 46],
							[24, 36],
							[80, 36],
							[66, 46]
						]
					},
					{
						line: [
							[66, 88],
							[80, 78],
							[80, 36]
						]
					},
					{
						line: [
							[10, 60],
							[66, 60],
							[80, 50]
						],
						soft: true
					},
					{
						line: [
							[10, 74],
							[66, 74],
							[80, 64]
						],
						soft: true
					},
					{
						line: [
							[24, 88],
							[24, 46],
							[38, 36]
						],
						soft: true
					},
					{
						line: [
							[38, 88],
							[38, 46],
							[52, 36]
						],
						soft: true
					},
					{
						line: [
							[52, 88],
							[52, 46],
							[66, 36]
						],
						soft: true
					},
					{
						line: [
							[17, 41],
							[73, 41],
							[73, 83]
						],
						soft: true
					}
				]
			},
			body: [
				'How many cubes are in the box? The bottom layer has 4 × 2 = 8 cubes. There are 3 layers, so 3 × 8 = 24.',
				'That is the **volume**: how much fits inside. If each cube is 1 cm on every side, the volume is 24 cubic centimeters, or 24 cm^3.'
			],
			board: ['Volume of a box:', 'length × width × height']
		},
		{
			id: 'fish-tank',
			type: 'solve',
			title: 'How much water fits in?',
			picture: {
				alt: 'A fish tank shaped like a box. It is 50 centimeters long, 30 centimeters wide and 40 centimeters high.',
				draw: [
					{
						line: [
							[5, 84],
							[55, 84],
							[55, 44],
							[5, 44]
						],
						closed: true
					},
					{
						line: [
							[5, 44],
							[23, 31],
							[73, 31],
							[55, 44]
						]
					},
					{
						line: [
							[55, 84],
							[73, 71],
							[73, 31]
						]
					},
					{ label: '50 cm', at: [30, 93] },
					{ label: '30 cm', at: [77, 84] },
					{ label: '40 cm', at: [87, 51] }
				]
			},
			problem: 'Volume of the tank?\nStart with the bottom layer.',
			lines: [
				{
					text: '50 × 30 = 1,500',
					note: 'The bottom layer, 1 cm high',
					ask: {
						hint: 'How many cubes of 1 cm cover the bottom?',
						options: ['50 + 30 = 80', '50 × 30 = 1,500', '50 × 40 = 2,000'],
						answer: 1,
						why: 'The bottom is 50 cm by 30 cm, so 30 rows of 50 cubes cover it. 50 × 40 is the front of the tank.'
					}
				},
				{
					text: '1,500 × 40 = 60,000',
					note: '40 layers. 60,000 cm^3 are 60 liters, because 1 liter is 1,000 cm^3',
					ask: {
						hint: 'One layer has 1,500 cubes. How many layers are there?',
						options: ['1,500 × 40 = 60,000', '1,500 + 40 = 1,540', '50 + 30 + 40 = 120'],
						answer: 0,
						why: 'Each of the 40 layers has 1,500 cubes, so you multiply. Adding works for going around, not for filling.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Is this about going around, or about covering?',
			picture: {
				alt: 'A lot 12 meters long and 8 meters wide.',
				draw: [
					{
						line: [
							[6, 20],
							[78, 20],
							[78, 68],
							[6, 68]
						],
						closed: true
					},
					{ label: '12 m', at: [42, 78] },
					{ label: '8 m', at: [87.5, 44] }
				]
			},
			problem: 'How much fence is needed?',
			lines: ['A fence goes around the lot', '12 × 8 = 96', 'They need 96 m'],
			answer: 1,
			fix: '12 + 8 + 12 + 8 = 40',
			why: '12 × 8 counts the squares that cover the lot. A fence follows the four sides, so they need 40 m. The first line had the right idea.'
		},
		{
			id: 'cut-corner',
			type: 'question',
			title: 'What is the perimeter now?',
			hint: 'Follow the new edge with your finger. What did the cut take away, and what did it add?',
			picture: {
				alt: 'A card 10 centimeters long and 6 centimeters high. A piece of 3 centimeters by 2 centimeters is cut out of its top right corner.',
				draw: [
					{
						line: [
							[20, 60],
							[80, 60],
							[80, 36],
							[62, 36],
							[62, 24],
							[20, 24]
						],
						closed: true
					},
					{
						line: [
							[62, 24],
							[80, 24],
							[80, 36]
						],
						dashed: true,
						soft: true
					},
					{ label: '10 cm', at: [50, 70] },
					{ label: '6 cm', at: [8.5, 42] },
					{ label: '3 cm', at: [71, 15], soft: true },
					{ label: '2 cm', at: [92.5, 30], soft: true }
				]
			},
			board: ['A corner is cut out of the card.'],
			options: ['27 cm', '54 cm', '26 cm', '32 cm'],
			answer: 3,
			why: 'The cut takes away 3 cm and 2 cm, but the new edges are 3 cm and 2 cm as well. So it stays 10 + 6 + 10 + 6 = 32. Only the area gets smaller: 60 − 6 = 54.'
		},
		{
			id: 'square-field',
			type: 'question',
			title: 'What is its area?',
			hint: 'All four sides are equal. How long is one of them?',
			picture: {
				alt: 'A square field. The lengths of its sides are not given.',
				draw: [
					{
						line: [
							[18, 14],
							[82, 14],
							[82, 78],
							[18, 78]
						],
						closed: true
					}
				]
			},
			board: ['A square field has a perimeter of 36 m.'],
			options: ['81 m^2', '36 m^2', '18 m^2', '1,296 m^2'],
			answer: 0,
			why: 'One side is 36 ÷ 4 = 9 m, so the area is 9 × 9 = 81. For 1,296 each side would have to be 36 m long, but 36 m is all the way around.'
		},
		{
			id: 'pack-cubes',
			type: 'question',
			title: 'How many cubes fit in?',
			hint: 'How many cubes fit along each edge of the box?',
			picture: {
				alt: 'A box 40 centimeters long, 30 centimeters wide and 20 centimeters high. One small cube lies in a corner of it.',
				draw: [
					{
						line: [
							[4, 82],
							[52, 82],
							[52, 58],
							[4, 58]
						],
						closed: true
					},
					{
						line: [
							[4, 58],
							[22, 45],
							[70, 45],
							[52, 58]
						]
					},
					{
						line: [
							[52, 82],
							[70, 69],
							[70, 45]
						]
					},
					{
						line: [
							[4, 70],
							[16, 70],
							[16, 82]
						],
						soft: true
					},
					{
						line: [
							[4, 70],
							[10, 65.7],
							[22, 65.7],
							[16, 70]
						],
						soft: true
					},
					{
						line: [
							[16, 82],
							[22, 77.7],
							[22, 65.7]
						],
						soft: true
					},
					{ label: '40 cm', at: [28, 91.5] },
					{ label: '30 cm', at: [74, 81] },
					{ label: '20 cm', at: [84.5, 57] }
				]
			},
			board: ['The edges of each cube are 10 cm.'],
			options: ['9 cubes', '24 cubes', '240 cubes', '2,400 cubes'],
			answer: 1,
			why: '4 cubes fit along the length, 3 along the width and 2 on top of each other: 4 × 3 × 2 = 24. 9 adds them. 2,400 divides 24,000 cm^3 by 10, but one cube is 10 × 10 × 10 = 1,000 cm^3.'
		}
	]
} satisfies Lesson;
