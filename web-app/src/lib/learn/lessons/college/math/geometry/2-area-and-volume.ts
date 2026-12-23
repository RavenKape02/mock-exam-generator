import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/geometry/2-area-and-volume',
	steps: [
		{
			id: 'half-a-rectangle',
			type: 'card',
			title: 'A triangle is half of it',
			picture: {
				alt: 'A triangle inside a rectangle. They share the base b and the height h. A dashed line from the top corner of the triangle straight down cuts the rectangle in two.',
				draw: [
					{
						line: [
							[8, 20],
							[84, 20],
							[84, 74],
							[8, 74]
						],
						closed: true,
						soft: true
					},
					{
						line: [
							[8, 74],
							[84, 74],
							[34, 20]
						],
						closed: true
					},
					{
						line: [
							[34, 20],
							[34, 74]
						],
						dashed: true,
						soft: true
					},
					{ label: 'b', at: [46, 84] },
					{ label: 'h', at: [92, 47] }
				]
			},
			body: [
				'**Area** counts the squares that cover a shape. A rectangle has b squares in a row and h rows: b · h.',
				'The dashed line cuts the picture into two rectangles. The triangle covers half of each one, so its area is half of b · h.',
				'The height always stands at a right angle to the base. A slanted side is not the height.'
			],
			board: ['Triangle: $\\frac{1}{2}$ · b · h']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cut it into parts',
			hint: 'The dashed line turns one strange shape into two you know.',
			picture: {
				alt: 'The front of a house. The wall is a rectangle 6 meters wide and 4 meters high. The roof above it is a triangle 2 meters high.',
				draw: [
					{
						line: [
							[10, 84],
							[82, 84],
							[82, 36],
							[46, 12],
							[10, 36]
						],
						closed: true
					},
					{
						line: [
							[10, 36],
							[82, 36]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[46, 12],
							[46, 36]
						],
						dashed: true,
						soft: true
					},
					{ label: '6 m', at: [46, 93] },
					{ label: '4 m', at: [92, 60] },
					{ label: '2 m', at: [55, 28.5] }
				]
			},
			problem: 'What is the area?',
			lines: [
				{ text: 'Wall: 6 · 4 = 24', note: 'The rectangle' },
				{ text: 'Roof: $\\frac{1}{2}$ · 6 · 2 = 6', note: 'The triangle is as wide as the wall' },
				{ text: '24 + 6 = 30 m^2', note: 'Add the parts. Area is in square meters' }
			]
		},
		{
			id: 'circles',
			type: 'card',
			title: 'Two formulas for circles',
			picture: {
				alt: 'A circle. The radius r goes from the middle to the edge. The dashed diameter d goes all the way across.',
				draw: [
					{ circle: [50, 50, 40] },
					{
						line: [
							[50, 10],
							[50, 90]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[50, 50],
							[90, 50]
						]
					},
					{ circle: [50, 50, 1] },
					{ label: 'r', at: [70, 42] },
					{ label: 'd', at: [42, 32], soft: true }
				]
			},
			body: [
				'The **radius** r goes from the middle to the edge. The **diameter** d is twice as long.',
				'The way around, or **circumference**, is a little more than 3 diameters. That number is π, about 3.14.',
				'To tell the formulas apart, look at the units. A length has r once, and an area has r twice: r · r.'
			],
			board: ['Around: 2πr', 'Area: πr^2']
		},
		{
			id: 'four-times',
			type: 'slider',
			title: 'Make the area 4 times as big',
			hint: 'You start at about 28, and 4 times that is about 113. Do you need 4 times the radius? Try it.',
			scene: 'area',
			params: { shape: 'circle' },
			label: 'Radius',
			min: 1,
			max: 12,
			step: 1,
			start: 3,
			accept: { values: [6] },
			why: 'From radius 3 to 6 the area goes from 28.27 to 113.1. The radius is used twice in π · r · r, so twice the radius gives 2 · 2 = 4 times the area.'
		},
		{
			id: 'layers',
			type: 'card',
			title: 'Volume is made of layers',
			picture: {
				alt: 'A box made of small cubes. It is 4 cubes wide, 3 cubes deep and 5 cubes high.',
				draw: [
					{
						line: [
							[14, 88],
							[62, 88],
							[62, 28],
							[14, 28]
						],
						closed: true
					},
					{
						line: [
							[14, 28],
							[32, 16],
							[80, 16],
							[62, 28]
						]
					},
					{
						line: [
							[62, 88],
							[80, 76],
							[80, 16]
						]
					},
					{
						line: [
							[14, 40],
							[62, 40],
							[80, 28]
						],
						soft: true
					},
					{
						line: [
							[14, 52],
							[62, 52],
							[80, 40]
						],
						soft: true
					},
					{
						line: [
							[14, 64],
							[62, 64],
							[80, 52]
						],
						soft: true
					},
					{
						line: [
							[14, 76],
							[62, 76],
							[80, 64]
						],
						soft: true
					},
					{
						line: [
							[26, 88],
							[26, 28],
							[44, 16]
						],
						soft: true
					},
					{
						line: [
							[38, 88],
							[38, 28],
							[56, 16]
						],
						soft: true
					},
					{
						line: [
							[50, 88],
							[50, 28],
							[68, 16]
						],
						soft: true
					},
					{
						line: [
							[20, 24],
							[68, 24],
							[68, 84]
						],
						soft: true
					},
					{
						line: [
							[26, 20],
							[74, 20],
							[74, 80]
						],
						soft: true
					}
				]
			},
			body: [
				'The bottom layer has 4 · 3 = 12 cubes. There are 5 layers, so the box holds 60 cubes.',
				'This works for every shape that stays the same from bottom to top: a box, a can, a drum. Find the area of the base, then multiply by the height.'
			],
			board: ['Volume:', 'base area · height']
		},
		{
			id: 'can',
			type: 'solve',
			title: 'What does the can hold?',
			hint: 'The base is a circle. Which formula covers it?',
			picture: {
				alt: 'A can that stands upright. The radius of its round base is 5 centimeters and the can is 12 centimeters high.',
				draw: [
					// prettier-ignore
					{ line: [[71, 22], [70.1, 23.8], [67.7, 25.5], [63.7, 26.9], [58.5, 28.1], [52.5, 28.8], [46, 29], [39.5, 28.8], [33.5, 28.1], [28.3, 26.9], [24.3, 25.5], [21.9, 23.8], [21, 22], [21.9, 20.2], [24.3, 18.5], [28.3, 17.1], [33.5, 15.9], [39.5, 15.2], [46, 15], [52.5, 15.2], [58.5, 15.9], [63.7, 17.1], [67.7, 18.5], [70.1, 20.2]], closed: true },
					// prettier-ignore
					{ line: [[71, 22], [71, 82], [70.1, 83.8], [67.7, 85.5], [63.7, 86.9], [58.5, 88.1], [52.5, 88.8], [46, 89], [39.5, 88.8], [33.5, 88.1], [28.3, 86.9], [24.3, 85.5], [21.9, 83.8], [21, 82], [21, 22]] },
					{
						line: [
							[46, 22],
							[71, 22]
						],
						soft: true
					},
					{ label: '5 cm', at: [60, 8] },
					{ label: '12 cm', at: [86, 53] }
				]
			},
			problem: 'Use 3.14 for π.',
			lines: [
				{ text: 'Volume = base · height', note: 'A can is the same from bottom to top' },
				{
					text: 'Base: 3.14 · 25 = 78.5',
					note: 'πr^2, and 5^2 = 25',
					ask: {
						options: ['Base: 3.14 · 10 = 31.4', 'Base: 3.14 · 25 = 78.5', 'Base: 3.14 · 100 = 314'],
						answer: 1,
						why: 'The area is π · r · r, and 5 · 5 = 25. 31.4 is the way around the can, and 314 uses the diameter, 10, in place of the radius.'
					}
				},
				{
					text: '78.5 · 12 = 942 cm^3',
					note: 'Base times height',
					ask: {
						hint: 'You have one layer, 1 cm high. How many layers are there?',
						options: [
							'$\\frac{1}{2}$ · 78.5 · 12 = 471 cm^3',
							'78.5 + 12 = 90.5 cm^3',
							'78.5 · 12 = 942 cm^3'
						],
						answer: 2,
						why: '12 layers of 78.5 cubes make 942 cubic centimeters. That is almost 1 liter, which is 1,000 cm^3. The 1/2 belongs to triangles.'
					}
				}
			]
		},
		{
			id: 'which-one',
			type: 'sort',
			title: 'What do you need to find?',
			hint: 'Do you go around it, cover it, or fill it?',
			groups: ['Length around', 'Area', 'Volume'],
			items: [
				{ text: 'Fence for a lot', group: 0 },
				{ text: 'Paint for a wall', group: 1 },
				{ text: 'Water in a drum', group: 2 },
				{ text: 'Tiles for a floor', group: 1 },
				{ text: 'Lace around a cloth', group: 0 },
				{ text: 'Sand to fill a pit', group: 2 }
			],
			why: 'Going around is a length, in meters. Covering is an area, in square meters. Filling is a volume, in cubic meters.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Which formula has r once, and which has it twice?',
			picture: {
				alt: 'A round pond. The way straight across is 8 meters.',
				draw: [
					{ circle: [50, 50, 40] },
					{
						line: [
							[10, 50],
							[90, 50]
						]
					},
					{ label: '8 m', at: [50, 41] }
				]
			},
			problem: 'Area of the pond?',
			lines: ['Radius: 8 ÷ 2 = 4 m', 'Area: 2 · 3.14 · 4', 'Area: 25.12 m^2'],
			answer: 1,
			fix: 'Area: 3.14 · 4^2',
			why: '2πr is the way around the pond, a length. The area is πr^2: 3.14 · 16 = 50.24 m^2. 4^2 means 4 · 4, not 2 · 4.'
		},
		{
			id: 'paper-left',
			type: 'question',
			title: 'How much paper is left?',
			hint: 'What do you start with, and what do you take away?',
			picture: {
				alt: 'A square with sides of 10 centimeters. A circle inside it touches all four sides.',
				draw: [
					{
						line: [
							[8, 6],
							[88, 6],
							[88, 86],
							[8, 86]
						],
						closed: true
					},
					{ circle: [48, 46, 40] },
					{ label: '10 cm', at: [48, 95] }
				]
			},
			board: ['You cut the circle out of the square. Use 3.14 for π.'],
			options: ['21.5 cm^2', '78.5 cm^2', '68.6 cm^2', '31.4 cm^2'],
			answer: 0,
			why: 'The square is 100 and the circle is 3.14 · 5^2 = 78.5, so 21.5 cm^2 are left. The radius is half of the side, 5 cm. 68.6 comes from taking away the way around, 2πr.'
		},
		{
			id: 'tiles',
			type: 'question',
			title: 'How many tiles cover it?',
			hint: 'How many tiles fit along the 4 m side? How many rows are there?',
			picture: {
				alt: 'A floor 4 meters long and 3 meters wide. One small square tile lies in a corner. Its sides are 50 centimeters.',
				draw: [
					{
						line: [
							[6, 12],
							[82, 12],
							[82, 69],
							[6, 69]
						],
						closed: true
					},
					{
						line: [
							[6, 21.5],
							[15.5, 21.5],
							[15.5, 12]
						]
					},
					{ label: '50 cm', at: [32, 18.5], soft: true },
					{ label: '4 m', at: [44, 79] },
					{ label: '3 m', at: [92, 40] }
				]
			},
			board: ['Each tile is a square with sides of 50 cm.'],
			options: ['12', '24', '2,400', '48'],
			answer: 3,
			why: '8 tiles fit along 4 m and 6 along 3 m: 8 · 6 = 48. One square meter needs 4 tiles, not 2, because a tile is half a meter on both sides.'
		},
		{
			id: 'bigger-tank',
			type: 'question',
			title: 'What does the big one hold?',
			hint: 'How many small tanks fit side by side in the big one? And behind them, and on top?',
			picture: {
				alt: 'Two tanks shaped like boxes. The big one is twice as long, twice as wide and twice as high as the small one, which holds 20 liters.',
				draw: [
					{
						line: [
							[4, 86],
							[24, 86],
							[24, 70],
							[4, 70]
						],
						closed: true
					},
					{
						line: [
							[4, 70],
							[12, 64],
							[32, 64],
							[24, 70]
						]
					},
					{
						line: [
							[24, 86],
							[32, 80],
							[32, 64]
						]
					},
					{
						line: [
							[42, 86],
							[82, 86],
							[82, 54],
							[42, 54]
						],
						closed: true
					},
					{
						line: [
							[42, 54],
							[58, 42],
							[98, 42],
							[82, 54]
						]
					},
					{
						line: [
							[82, 86],
							[98, 74],
							[98, 42]
						]
					},
					{ label: '20 L', at: [15, 95] },
					{ label: '?', at: [62, 95] }
				]
			},
			board: ['The big tank is twice as long, wide and high.'],
			options: ['40 liters', '160 liters', '80 liters', '120 liters'],
			answer: 1,
			why: 'Each direction doubles the volume: 20 · 2 · 2 · 2 = 160. 40 doubles only once, 80 only twice, and 120 adds 2 + 2 + 2 in place of multiplying.'
		}
	]
} satisfies Lesson;
