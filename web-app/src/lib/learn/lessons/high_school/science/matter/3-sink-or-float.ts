import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/matter/3-sink-or-float',
	steps: [
		{
			id: 'same-size',
			type: 'card',
			title: 'Same size, more mass',
			picture: {
				alt: 'Three cubes of the same size. The wood cube is marked 0.6 g, the water cube 1 g and the iron cube 7.9 g.',
				draw: [
					{
						line: [
							[2, 40],
							[26, 40],
							[26, 64],
							[2, 64]
						],
						closed: true
					},
					{
						line: [
							[38, 40],
							[62, 40],
							[62, 64],
							[38, 64]
						],
						closed: true
					},
					{
						line: [
							[74, 40],
							[98, 40],
							[98, 64],
							[74, 64]
						],
						closed: true
					},
					{ label: 'wood', at: [14, 28] },
					{ label: 'water', at: [50, 28] },
					{ label: 'iron', at: [86, 28] },
					{ label: '0.6 g', at: [14, 52] },
					{ label: '1 g', at: [50, 52] },
					{ label: '7.9 g', at: [86, 52] },
					{ label: 'each cube is 1 cm³', at: [50, 80], soft: true }
				]
			},
			body: [
				'**Mass** is how much material there is, in grams (g). **Volume** is how much space it takes, in cubic centimeters (cm³).',
				'**Density** is the mass of 1 cm³. For water it is 1 g/cm³.',
				'A solid block with a density below 1 floats in water. With a density above 1, it sinks. Its size does not matter.'
			],
			board: ['density = mass ÷ volume']
		},
		{
			id: 'watch-wood',
			type: 'solve',
			title: 'Watch: a block of wood',
			hint: 'First find the mass of 1 cm³. Then compare it with water.',
			problem: 'A block has a mass of 90 g\nand a volume of 120 cm³.\nDoes it float in water?',
			lines: [
				{ text: 'density = 90 ÷ 120', note: 'Mass, divided by volume' },
				{ text: 'density = 0.75 g/cm³', note: 'This is the mass of 1 cm³' },
				{ text: '0.75 is less than 1', note: 'Compare it with water' },
				{ text: 'The block floats', note: 'It is less dense than water' }
			]
		},
		{
			id: 'soap',
			type: 'solve',
			title: 'Now a bar of soap',
			problem: 'A bar of soap: 132 g,\n120 cm³. Sink or float?',
			lines: [
				{
					text: 'density = 132 ÷ 120',
					note: 'Mass, divided by volume',
					ask: {
						options: ['density = 120 ÷ 132', 'density = 132 × 120', 'density = 132 ÷ 120'],
						answer: 2,
						hint: 'You want the grams in 1 cm³. What do you share out, and over what?',
						why: 'Share the 132 g over the 120 cm³. The other way around, 120 ÷ 132 tells how much space 1 g takes.'
					}
				},
				{
					text: '1.1 g/cm³, so it sinks',
					note: '1.1 is more than 1',
					ask: {
						options: [
							'1.1 g/cm³, so it sinks',
							'1.1 g/cm³, so it floats',
							'0.9 g/cm³, so it floats'
						],
						answer: 0,
						hint: 'Is 132 more or less than 120? Then is the answer above or below 1?',
						why: '132 ÷ 120 = 1.1. That is more than 1, so 1 cm³ of soap has more mass than 1 cm³ of water, and the soap sinks.'
					}
				}
			]
		},
		{
			id: 'odd-shape',
			type: 'card',
			title: 'The volume of a stone',
			picture: {
				alt: 'Two tall measuring glasses. In the first, the water is at 50 mL. In the second there is a stone in the water, and the water is at 65 mL.',
				draw: [
					{
						line: [
							[8, 14],
							[8, 92],
							[44, 92],
							[44, 14]
						]
					},
					{
						line: [
							[8, 52],
							[44, 52]
						]
					},
					{
						line: [
							[56, 14],
							[56, 92],
							[92, 92],
							[92, 14]
						]
					},
					{
						line: [
							[56, 40],
							[92, 40]
						]
					},
					{
						line: [
							[68, 88],
							[66, 80],
							[72, 74],
							[80, 76],
							[84, 84],
							[80, 89]
						],
						closed: true
					},
					{ label: '50 mL', at: [26, 43] },
					{ label: '65 mL', at: [74, 31] }
				]
			},
			body: [
				'You cannot measure the sides of a stone. So put it in water. The stone pushes water out of its way, and the water rises.',
				'It goes from 50 to 65 mL. The rise is 15 mL, and 1 mL is the same as 1 cm³. So the stone has a volume of 15 cm³.'
			],
			board: ['volume = after − before']
		},
		{
			id: 'river-stone',
			type: 'solve',
			title: 'How dense is this stone?',
			picture: {
				alt: 'Two tall measuring glasses. In the first, the water is at 40 mL. In the second there is a stone in the water, and the water is at 70 mL.',
				draw: [
					{
						line: [
							[8, 6],
							[8, 92],
							[44, 92],
							[44, 6]
						]
					},
					{
						line: [
							[8, 60],
							[44, 60]
						]
					},
					{
						line: [
							[56, 6],
							[56, 92],
							[92, 92],
							[92, 6]
						]
					},
					{
						line: [
							[56, 36],
							[92, 36]
						]
					},
					{
						line: [
							[66, 88],
							[64, 74],
							[71, 66],
							[81, 68],
							[86, 80],
							[82, 89]
						],
						closed: true
					},
					{ label: '40 mL', at: [26, 51] },
					{ label: '70 mL', at: [74, 27] }
				]
			},
			problem: 'A stone of 78 g\ngoes into the water.',
			lines: [
				{
					text: 'volume = 30 cm³',
					note: 'The rise: 70 − 40',
					ask: {
						options: ['volume = 70 cm³', 'volume = 30 cm³', 'volume = 110 cm³'],
						answer: 1,
						hint: 'Some of the water was there before the stone.',
						why: 'The stone takes only the space of the rise: 70 − 40 = 30. The 70 mL is the water and the stone together.'
					}
				},
				{
					text: 'density = 2.6 g/cm³',
					note: 'Mass, divided by volume',
					ask: {
						options: ['density = 48 g/cm³', 'density = 0.38 g/cm³', 'density = 2.6 g/cm³'],
						answer: 2,
						hint: 'The stone sinks. What does that tell you about the answer?',
						why: '78 ÷ 30 = 2.6. It is more than 1, and that fits: the stone sank. 0.38 is 30 ÷ 78, and 48 is 78 − 30.'
					}
				}
			]
		},
		{
			id: 'clay-boat',
			type: 'slider',
			title: 'Shape the clay until it floats',
			hint: 'The mass is always 120 g. How many cm³ give a density below 1?',
			scene: 'level',
			params: {
				input: 'Volume',
				inputUnit: 'cm³',
				output: 'Density',
				outputUnit: 'g/cm³',
				rule: 'inverse',
				k: 120
			},
			label: 'Volume of the clay boat with the air in it',
			min: 60,
			max: 240,
			step: 20,
			start: 60,
			accept: { min: 140 },
			why: 'As a lump, 120 g of clay takes up 60 cm³ and sinks. Shaped like a bowl, it holds air, so the same mass takes up more space. Above 120 cm³ the density is below 1, and it floats.'
		},
		{
			id: 'steel-ship',
			type: 'card',
			title: 'Why a steel ship floats',
			body: [
				'A steel nail sinks, because steel has a density of about 7.8 g/cm³. A ship is not solid steel. It is a steel shell with a lot of air inside.',
				'So take the whole ship: its total mass, divided by its total volume. That is less than 1.',
				'If water gets in, it takes the place of the air. The mass goes up, the volume does not, and the ship sinks.'
			]
		},
		{
			id: 'big-or-small',
			type: 'sort',
			title: 'Which ones float in water?',
			hint: 'Water has 1 g/cm³. Compare each density with it. Does the size matter?',
			groups: ['Floats', 'Sinks'],
			items: [
				{ text: 'Huge log, 0.7 g/cm³', group: 0 },
				{ text: 'Tiny pebble, 2.6 g/cm³', group: 1 },
				{ text: 'Small coin, 8 g/cm³', group: 1 },
				{ text: 'Giant iceberg, 0.92 g/cm³', group: 0 },
				{ text: 'Glass bead, 2.5 g/cm³', group: 1 },
				{ text: 'Large candle, 0.9 g/cm³', group: 0 }
			],
			why: 'The log is much heavier than the pebble, and still it floats. Only the density counts. Ice is a little less dense than water, so most of an iceberg is below the water.'
		},
		{
			id: 'cut-in-half',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Work out each line yourself. Use the formula for the density of the half.',
			problem: 'A block: 60 g, 100 cm³.\nYou cut it in half.',
			lines: [
				'Whole block: 0.6 g/cm³',
				'One half has 30 g',
				'One half has 50 cm³',
				'One half: 0.3 g/cm³'
			],
			answer: 3,
			fix: 'One half: 0.6 g/cm³',
			why: '30 ÷ 50 = 0.6. The mass and the volume are both cut in half, so the density stays the same. It belongs to the material, not to the size of the piece.'
		},
		{
			id: 'three-liquids',
			type: 'question',
			title: 'Three liquids in one glass',
			hint: 'The least dense one floats on the others.',
			board: [
				'You pour three liquids slowly into one glass.',
				'Honey: 1.4 g/cm³',
				'Cooking oil: 0.92 g/cm³',
				'Water: 1 g/cm³',
				'What is the order from top to bottom?'
			],
			options: ['Honey, water, oil', 'Oil, water, honey', 'Water, oil, honey', 'Oil, honey, water'],
			answer: 1,
			why: 'Oil is the least dense, so it goes to the top. Honey is the densest, so it goes to the bottom. Thick does not mean dense: cooking oil is thicker than water, but it floats on it.'
		},
		{
			id: 'egg-in-salt',
			type: 'question',
			title: 'Why does the egg rise?',
			hint: 'Nothing happened to the egg. What did the salt add to the water?',
			board: [
				'A fresh egg sinks in a glass of water. You take it out, stir in a lot of salt and put it back. Now it floats. Why?'
			],
			options: [
				'The salt made the egg lighter',
				'The egg took in a lot of air',
				'There is more water to hold it',
				'The water is now denser than the egg'
			],
			answer: 3,
			why: 'The dissolved salt adds a lot of mass and only a little volume, so the water gets denser. A thing floats when it is less dense than the liquid around it. That is also why you float better in the sea than in a pool.'
		},
		{
			id: 'gold-or-not',
			type: 'question',
			title: 'Is it pure gold?',
			hint: 'First find the volume from the rise of the water. Then find the density.',
			board: [
				'A bracelet of 38 g raises the water from 20 mL to 24 mL. Pure gold has a density of 19.3 g/cm³.'
			],
			options: [
				'No, its density is 9.5 g/cm³',
				'No, its density is 1.6 g/cm³',
				'Yes, because it sinks in water',
				'Yes, because 38 is above 19.3'
			],
			answer: 0,
			why: 'The volume is 24 − 20 = 4 cm³, and 38 ÷ 4 = 9.5. That is far below 19.3, so it is not pure gold. You get 1.6 if you divide by 24, but most of that is water.'
		}
	]
} satisfies Lesson;
