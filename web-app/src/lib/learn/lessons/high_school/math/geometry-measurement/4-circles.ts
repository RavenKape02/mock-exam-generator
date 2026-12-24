import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/geometry-measurement/4-circles',
	steps: [
		{
			id: 'around-a-circle',
			type: 'card',
			title: 'How far is it around?',
			picture: {
				alt: 'A circle with a dot in the middle. A line marked d goes all the way across. A line marked r goes from the middle to the edge.',
				draw: [
					{ circle: [50, 50, 42] },
					{
						line: [
							[8, 50],
							[92, 50]
						],
						soft: true
					},
					{
						line: [
							[50, 50],
							[50, 92]
						]
					},
					{ circle: [50, 50, 1.6], filled: true },
					{ label: 'd', at: [28, 41], soft: true },
					{ label: 'r', at: [58, 70] }
				]
			},
			body: [
				'The **radius** r goes from the middle to the edge. The **diameter** d goes all the way across, so it is two radii long.',
				'Put a string around a plate. It is a little longer than 3 diameters, for every circle, big or small. That number is called π (say “pie”). It is about 3.14, or $\\frac{22}{7}$.',
				'The way around a circle is its **circumference**.'
			],
			board: ['d = 2 × r', 'Around: π × d']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: lace for a table',
			hint: 'Lace goes around the edge. Which length do you need for that?',
			picture: {
				alt: 'A round table, 70 centimeters across.',
				draw: [
					{ circle: [50, 48, 40] },
					{
						line: [
							[10, 48],
							[90, 48]
						],
						soft: true
					},
					{ label: '70 cm', at: [50, 38] }
				]
			},
			problem: 'How much lace goes\naround the edge?\nUse $\\frac{22}{7}$ for π.',
			lines: [
				{ text: 'd = 70 cm', note: 'All the way across is the diameter' },
				{
					text: '$\\frac{22}{7}$ × 70',
					note: 'π × d. 22/7 is handy when the 7 divides evenly'
				},
				{ text: '22 × 10 = 220 cm', note: '70 ÷ 7 = 10. Check: 3 × 70 is 210, a bit less' }
			]
		},
		{
			id: 'cover-a-circle',
			type: 'card',
			title: 'How much does it cover?',
			picture: {
				alt: 'A circle with radius r. A dashed square stands on the radius: its two sides are both r long.',
				draw: [
					{ circle: [48, 52, 42] },
					{
						line: [
							[48, 10],
							[90, 10],
							[90, 52],
							[48, 52]
						],
						closed: true,
						dashed: true,
						soft: true
					},
					{
						line: [
							[48, 52],
							[90, 52]
						]
					},
					{ circle: [48, 52, 1.6], filled: true },
					{ label: 'r', at: [68, 62] },
					{ label: 'r', at: [40, 32], soft: true }
				]
			},
			body: [
				'Make a square with sides as long as the radius. Its area is r × r. Four of them would cover more than the circle, and three are not quite enough.',
				'The circle covers π of these squares, about 3.14. So its **area** is π × r × r, or πr^2.',
				'Area multiplies the radius **by itself**. That is not the same as 2 × r.'
			],
			board: ['Around: π × d', 'Area: π × r × r']
		},
		{
			id: 'area-fifty',
			type: 'slider',
			title: 'Make the area about 50',
			hint: 'About how much is 50 ÷ 3.14? Which number times itself makes that?',
			scene: 'area',
			params: { shape: 'circle' },
			label: 'Radius',
			min: 1,
			max: 10,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: 'With radius 4 the area is 3.14 × 4 × 4, about 50. At radius 8 the way around is about 50, but there the area is already about 201.'
		},
		{
			id: 'round-mat',
			type: 'solve',
			title: 'Area from the diameter',
			picture: {
				alt: 'A round mat, 20 centimeters across.',
				draw: [
					{ circle: [50, 48, 40] },
					{
						line: [
							[10, 48],
							[90, 48]
						],
						soft: true
					},
					{ label: '20 cm', at: [50, 38] }
				]
			},
			problem: 'What is the area?\nUse 3.14 for π.',
			lines: [
				{
					text: 'r = 10 cm',
					note: 'Half of the way across',
					ask: {
						hint: 'Is 20 cm the radius or the diameter? Look at the line in the picture.',
						options: ['r = 20 cm', 'r = 10 cm', 'r = 40 cm'],
						answer: 1,
						why: 'The 20 cm go all the way across, so they are the diameter. The radius is half of it.'
					}
				},
				{
					text: '3.14 × 10 × 10 = 314',
					note: 'π × r × r, in cm^2',
					ask: {
						hint: 'Area is π × r × r. Which number is r?',
						options: ['3.14 × 20 = 62.8', '3.14 × 20 × 20 = 1,256', '3.14 × 10 × 10 = 314'],
						answer: 2,
						why: '62.8 cm is the way around. 1,256 takes the diameter in place of the radius, and that makes the area 4 times too big.'
					}
				}
			]
		},
		{
			id: 'half-circle',
			type: 'solve',
			title: 'Watch: half a circle',
			hint: 'Walk along the whole edge with your finger. How many parts does it have?',
			picture: {
				alt: 'Half of a circle. Its straight edge is 14 centimeters long.',
				draw: [
					{ arc: [50, 64, 42, 180, 360] },
					{
						line: [
							[8, 64],
							[92, 64]
						]
					},
					{ label: '14 cm', at: [50, 75] }
				]
			},
			problem: 'How long is\nthe whole edge?\nUse $\\frac{22}{7}$ for π.',
			lines: [
				{
					text: 'Full circle: $\\frac{22}{7}$ × 14 = 44',
					note: 'The straight edge is the diameter'
				},
				{ text: 'Curved part: 44 ÷ 2 = 22', note: 'Only half of the circle is there' },
				{ text: '22 + 14 = 36 cm', note: 'Do not forget the straight edge' }
			]
		},
		{
			id: 'path',
			type: 'solve',
			title: 'A path around a pond',
			picture: {
				alt: 'Two circles with the same middle. The small one is a pond with radius 3 meters. The large one has radius 5 meters. The path lies between them.',
				draw: [
					{ circle: [50, 50, 45] },
					{ circle: [50, 50, 27] },
					{
						line: [
							[50, 50],
							[77, 50]
						],
						soft: true
					},
					{
						line: [
							[50, 50],
							[50, 95]
						]
					},
					{ circle: [50, 50, 1.6], filled: true },
					{ label: '3 m', at: [63, 41], soft: true },
					{ label: '5 m', at: [61, 86] }
				]
			},
			problem: 'What is the area of the path?\nUse 3.14 for π.',
			lines: [
				{ text: 'Large: 3.14 × 25 = 78.5', note: '5 × 5 = 25. Pond and path together' },
				{
					text: 'Pond: 3.14 × 9 = 28.26',
					note: '3 × 3 = 9',
					ask: {
						hint: 'What is the radius of the pond? Multiply it by itself.',
						options: ['Pond: 3.14 × 9 = 28.26', 'Pond: 3.14 × 6 = 18.84', 'Pond: 3.14 × 4 = 12.56'],
						answer: 0,
						why: 'r × r is 3 × 3 = 9. With 6 you doubled the radius, and that gives the way around the pond.'
					}
				},
				{
					text: 'Path: 50.24 m^2',
					note: '78.5 − 28.26',
					ask: {
						hint: 'The large circle covers the pond too. How do you get rid of it?',
						options: ['Path: 106.76 m^2', 'Path: 12.56 m^2', 'Path: 50.24 m^2'],
						answer: 2,
						why: 'Take the pond away from the large circle. 12.56 is 3.14 × 2 × 2. The path is 2 m wide, but it is not a circle with radius 2.'
					}
				}
			]
		},
		{
			id: 'which-formula',
			type: 'sort',
			title: 'Around, or area?',
			hint: 'Do you follow the edge, or do you fill the inside?',
			groups: ['Around: π × d', 'Area: π × r × r'],
			items: [
				{ text: 'Fence of a round yard', group: 0 },
				{ text: 'Grass in a round yard', group: 1 },
				{ text: 'One turn of a wheel', group: 0 },
				{ text: 'Paint for a round sign', group: 1 },
				{ text: 'Cheese on a pizza', group: 1 },
				{ text: 'Tape on the rim of a drum', group: 0 }
			],
			why: 'When a wheel turns once, its whole edge rolls along the road. So one turn is as long as the way around. Paint, grass and cheese cover the inside.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'What does the small 2 tell you to do?',
			picture: {
				alt: 'A round sign, 12 centimeters across.',
				draw: [
					{ circle: [50, 48, 40] },
					{
						line: [
							[10, 48],
							[90, 48]
						],
						soft: true
					},
					{ label: '12 cm', at: [50, 38] }
				]
			},
			problem: 'What is the area?\nUse 3.14 for π.',
			lines: ['r = 12 ÷ 2 = 6', 'Area = 3.14 × 6^2', '6^2 = 12', '3.14 × 12 = 37.68 cm^2'],
			answer: 2,
			fix: '6^2 = 36',
			why: '6^2 means 6 × 6, not 6 × 2. Then the area is 3.14 × 36 = 113.04 cm^2. 37.68 is the way around the sign.'
		},
		{
			id: 'bike-wheel',
			type: 'question',
			title: 'How far does it roll?',
			hint: 'First find how far the wheel rolls in one turn.',
			picture: {
				alt: 'A wheel that stands on the road. It is 0.5 meters across.',
				draw: [
					{ circle: [50, 46, 38] },
					{
						line: [
							[12, 46],
							[88, 46]
						],
						soft: true
					},
					{
						line: [
							[2, 84],
							[98, 84]
						]
					},
					{ label: '0.5 m', at: [50, 36] }
				]
			},
			board: ['The wheel turns 200 times. Use 3.14 for π.'],
			options: ['100 m', '157 m', '628 m', '314 m'],
			answer: 3,
			why: 'One turn is 3.14 × 0.5 = 1.57 m, and 200 × 1.57 = 314. 628 takes 0.5 m as the radius. 100 forgets π.'
		},
		{
			id: 'corners-left',
			type: 'question',
			title: 'How much paper is left?',
			hint: 'The circle touches all four sides. How long is its diameter?',
			picture: {
				alt: 'A square with sides of 14 centimeters. A circle inside it touches all four sides.',
				draw: [
					{
						line: [
							[12, 4],
							[88, 4],
							[88, 80],
							[12, 80]
						],
						closed: true
					},
					{ circle: [50, 42, 38], soft: true },
					{ label: '14 cm', at: [50, 91] }
				]
			},
			board: ['You cut the circle out of the square. Use $\\frac{22}{7}$ for π.'],
			options: ['154 cm^2', '42 cm^2', '152 cm^2', '44 cm^2'],
			answer: 1,
			why: 'The square is 14 × 14 = 196 cm^2 and the circle is 22/7 × 7 × 7 = 154 cm^2, so the corners make 42 cm^2. For 152 somebody took away 44, but that is the way around.'
		},
		{
			id: 'go-back',
			type: 'question',
			title: 'What is the radius?',
			hint: 'Go backwards: what do you multiply by π to get the way around?',
			board: ['A string of 66 cm fits exactly around a round pail. Use $\\frac{22}{7}$ for π.'],
			options: ['10.5 cm', '21 cm', '33 cm', '42 cm'],
			answer: 0,
			why: '66 = 22/7 × d, so d = 66 × 7 ÷ 22 = 21 cm, and the radius is half of that. If you stop at 21, you have the diameter. 33 is half of the string.'
		}
	]
} satisfies Lesson;
