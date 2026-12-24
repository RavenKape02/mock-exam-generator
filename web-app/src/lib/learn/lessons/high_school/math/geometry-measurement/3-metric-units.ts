import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/geometry-measurement/3-metric-units',
	steps: [
		{
			id: 'stairs',
			type: 'card',
			title: 'Stairs from big to small',
			picture: {
				alt: 'Four steps going down: kilometer, meter, centimeter, millimeter. The first step down is times 1,000, the next is times 100 and the last is times 10.',
				draw: [
					{
						line: [
							[2, 20],
							[26, 20],
							[26, 42],
							[50, 42],
							[50, 64],
							[74, 64],
							[74, 86],
							[98, 86]
						]
					},
					{ label: 'km', at: [14, 12] },
					{ label: 'm', at: [38, 34] },
					{ label: 'cm', at: [62, 56] },
					{ label: 'mm', at: [86, 78] },
					{ label: '× 1,000', at: [45, 20], soft: true },
					{ label: '× 100', at: [64, 42], soft: true },
					{ label: '× 10', at: [87, 64], soft: true }
				]
			},
			body: [
				'1 kilometer is 1,000 meters. 1 meter is 100 centimeters. 1 centimeter is 10 millimeters.',
				'Go down the stairs and the units get smaller, so you need **more** of them: multiply. Go up and you need **fewer**: divide.'
			],
			board: ['2 m = 200 cm', '200 cm = 2 m']
		},
		{
			id: 'set-meters',
			type: 'slider',
			title: 'Make it 350 centimeters',
			hint: 'How many centimeters are 3 whole meters? How many are still missing?',
			scene: 'level',
			params: {
				input: 'Meters',
				inputUnit: '',
				output: 'Centimeters',
				outputUnit: '',
				rule: 'direct',
				k: 100
			},
			label: 'Meters',
			min: 0,
			max: 5,
			step: 0.5,
			start: 1,
			accept: { values: [3.5] },
			why: '3 meters are 300 centimeters, and half a meter is 50 more. It is one length with two names: 3.5 of a big unit or 350 of a small one.'
		},
		{
			id: 'move-the-point',
			type: 'card',
			title: 'Which way does it move?',
			body: [
				'To multiply by 1,000, move the decimal point 3 places to the right, one for each zero. To divide by 1,000, move it 3 places to the left. If you run out of digits, write zeros.',
				'Weight and liquids use the jump of 1,000 too. A kilogram is 1,000 grams, and a liter is 1,000 milliliters.',
				'Then ask: does it make sense? In small units the number must be **bigger**.'
			],
			board: ['0.4 kg = 400 g', '25 mL = 0.025 L']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: two jumps down',
			hint: 'Do one step of the stairs at a time.',
			problem: 'A road is 3.2 km long.\nHow many cm is that?',
			lines: [
				{ text: 'km to cm goes down', note: 'Smaller units, so the number must grow: multiply' },
				{ text: '3.2 km = 3,200 m', note: 'Times 1,000: 3 places to the right' },
				{ text: '3,200 m = 320,000 cm', note: 'Times 100: 2 more places' }
			]
		},
		{
			id: 'syrup',
			type: 'solve',
			title: 'Now go up',
			problem: 'A bottle holds 60 mL.\nHow many liters?',
			lines: [
				{
					text: '60 ÷ 1,000',
					note: 'Liters are bigger, so you need fewer',
					ask: {
						hint: 'Is one small bottle more or less than a liter?',
						options: ['60 × 1,000', '60 ÷ 100', '60 ÷ 1,000'],
						answer: 2,
						why: '1 liter is 1,000 mL, and a liter is the bigger unit, so you divide. With 60 × 1,000 the little bottle would hold 60,000 liters.'
					}
				},
				{
					text: '0.06 L',
					note: '3 places to the left, with a zero to fill in',
					ask: {
						hint: 'Think of 60 as 60.0 and move the point 3 places.',
						options: ['0.6 L', '0.06 L', '0.006 L', '6 L'],
						answer: 1,
						why: '60 → 6 → 0.6 → 0.06 are 3 moves. At 0.6 L you moved the point only 2 places. That would be 600 mL.'
					}
				}
			]
		},
		{
			id: 'ribbon',
			type: 'solve',
			title: 'First make the units equal',
			problem: 'A ribbon is 2.4 m long.\nYou cut off 85 cm.\nHow many m are left?',
			lines: [
				{
					text: '2.4 m = 240 cm',
					note: 'Now both lengths are in cm',
					ask: {
						hint: 'How many centimeters are in one meter?',
						options: ['2.4 m = 240 cm', '2.4 m = 24 cm', '2.4 m = 2,400 cm'],
						answer: 0,
						why: '1 m is 100 cm, so move the point 2 places. 2,400 is right for millimeters.'
					}
				},
				{ text: '240 − 85 = 155 cm', note: 'Same units, so you can subtract' },
				{
					text: '155 cm = 1.55 m',
					note: '2 places to the left',
					ask: {
						hint: 'The answer must be less than the 2.4 m you had.',
						options: ['155 cm = 15.5 m', '155 cm = 0.155 m', '155 cm = 1.55 m'],
						answer: 2,
						why: '155 ÷ 100 = 1.55. You cannot do 2.4 − 85, because the two numbers count different things.'
					}
				}
			]
		},
		{
			id: 'compare',
			type: 'sort',
			title: 'Compare with 1.5 kg',
			hint: 'Change 1.5 kg to grams first. Then change the others.',
			groups: ['Less', 'The same', 'More'],
			items: [
				{ text: '150 g', group: 0 },
				{ text: '1,500 g', group: 1 },
				{ text: '1 kg and 50 g', group: 0 },
				{ text: '15,000 g', group: 2 },
				{ text: '1 kg and 500 g', group: 1 },
				{ text: '1,550 g', group: 2 }
			],
			why: '1.5 kg is 1,500 g. 1 kg and 50 g is only 1,050 g, or 1.05 kg. The first place after the point stands for 100 g, so the .5 means 500 g.'
		},
		{
			id: 'square-units',
			type: 'card',
			title: 'Square units jump twice',
			picture: {
				alt: 'A large square. Each side is 1 cm, which is also 10 mm. Lines cut it into 10 rows of 10 small squares.',
				draw: [
					{
						line: [
							[10, 6],
							[80, 6],
							[80, 76],
							[10, 76]
						],
						closed: true
					},
					// prettier-ignore
					{ line: [[17, 6], [17, 76], [24, 76], [24, 6], [31, 6], [31, 76], [38, 76], [38, 6], [45, 6], [45, 76], [52, 76], [52, 6], [59, 6], [59, 76], [66, 76], [66, 6], [73, 6], [73, 76]], soft: true },
					// prettier-ignore
					{ line: [[10, 13], [80, 13], [80, 20], [10, 20], [10, 27], [80, 27], [80, 34], [10, 34], [10, 41], [80, 41], [80, 48], [10, 48], [10, 55], [80, 55], [80, 62], [10, 62], [10, 69], [80, 69]], soft: true },
					{ label: '1 cm = 10 mm', at: [45, 87] }
				]
			},
			body: [
				'This square is 1 cm wide and 1 cm high, so its area is 1 cm^2. Count it in millimeters: 10 rows of 10 make 100 small squares.',
				'So 1 cm^2 is 100 mm^2, not 10. The jump counts **twice**, once for each side.',
				'It is the same for a square meter: 100 × 100 = 10,000 square centimeters.'
			],
			board: ['1 cm^2 = 100 mm^2', '1 m^2 = 10,000 cm^2']
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Draw the board and write both sides in centimeters.',
			problem: 'A board is 2 m by 1 m.\nWhat is its area in cm^2?',
			lines: ['Area: 2 × 1 = 2 m^2', '1 m = 100 cm', '2 m^2 = 200 cm^2'],
			answer: 2,
			fix: '2 m^2 = 20,000 cm^2',
			why: 'The sides are 200 cm and 100 cm, and 200 × 100 = 20,000. The first two lines are right, but 100 is the jump for a length. An area needs it twice.'
		},
		{
			id: 'juice',
			type: 'question',
			title: 'How much juice is left?',
			hint: 'Work in milliliters. How much is in all the glasses together?',
			board: ['You fill 7 glasses of 250 mL from a jug with 2 L of juice.'],
			options: ['1.75 L', '250 mL', '750 mL', '25 mL'],
			answer: 1,
			why: '7 × 250 = 1,750 mL, and 2,000 − 1,750 = 250. The 1,750 mL, or 1.75 L, are what you poured out.'
		},
		{
			id: 'tiles',
			type: 'question',
			title: 'How many tiles in a row?',
			hint: 'How many centimeters long is the wall?',
			board: ['The tiles are 40 cm wide. One row goes along a wall of 6 m.'],
			options: ['15 tiles', '150 tiles', '240 tiles', '24 tiles'],
			answer: 0,
			why: '6 m are 600 cm, and 600 ÷ 40 = 15. Check: 5 tiles make 2 m, so 15 tiles make 6 m. 240 multiplies 6 by 40, but you need to know how often 40 cm fits.'
		},
		{
			id: 'paper',
			type: 'question',
			title: 'How thick is one sheet?',
			hint: 'The answers are in millimeters. How many millimeters thick is the pack?',
			board: ['A pack of 500 sheets of paper is 5 cm thick.'],
			options: ['0.01 mm', '10 mm', '1 mm', '0.1 mm'],
			answer: 3,
			why: '5 cm are 50 mm, and 50 ÷ 500 = 0.1. You get 0.01 from 5 ÷ 500, but that is in centimeters. 10 comes from 500 ÷ 50.'
		}
	]
} satisfies Lesson;
