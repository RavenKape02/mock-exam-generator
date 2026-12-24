import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/3-solutions',
	steps: [
		{
			id: 'crowded',
			type: 'card',
			title: 'Molarity: how crowded it is',
			picture: {
				alt: 'Two containers with 6 dots each. The left one is full to the top. The right one has only half as much liquid, so its dots are closer together.',
				draw: [
					{
						line: [
							[8, 12],
							[8, 78],
							[44, 78],
							[44, 12]
						]
					},
					{
						line: [
							[56, 12],
							[56, 78],
							[92, 78],
							[92, 12]
						]
					},
					{
						line: [
							[8, 18],
							[44, 18]
						],
						soft: true
					},
					{
						line: [
							[56, 48],
							[92, 48]
						],
						soft: true
					},
					{ circle: [17, 28, 2.5], filled: true },
					{ circle: [35, 32, 2.5], filled: true },
					{ circle: [24, 45, 2.5], filled: true },
					{ circle: [36, 55, 2.5], filled: true },
					{ circle: [16, 61, 2.5], filled: true },
					{ circle: [28, 70, 2.5], filled: true },
					{ circle: [64, 55, 2.5], filled: true },
					{ circle: [75, 56, 2.5], filled: true },
					{ circle: [86, 54, 2.5], filled: true },
					{ circle: [63, 69, 2.5], filled: true },
					{ circle: [74, 70, 2.5], filled: true },
					{ circle: [85, 68, 2.5], filled: true },
					{ label: '1 L', at: [26, 90] },
					{ label: '0.5 L', at: [74, 90] }
				]
			},
			body: [
				'In salt water, salt is the **solute**: it dissolves. Water is the **solvent**: it does the dissolving. Together they are the solution.',
				'**Molarity** (M) is the number of moles of solute in each liter of solution. The same moles in half the volume are twice as crowded.',
				'Count the liters of the whole solution, not only of the water you poured in.'
			],
			board: ['M = moles ÷ liters']
		},
		{
			id: 'dilute',
			type: 'slider',
			title: 'Add water: reach 0.5 M',
			hint: 'The salt stays at 2 moles. How many liters must they share so that each liter gets half a mole?',
			scene: 'level',
			params: {
				input: 'Volume',
				inputUnit: 'L',
				output: 'Molarity',
				outputUnit: 'M',
				rule: 'inverse',
				k: 2
			},
			label: 'Volume of solution',
			min: 1,
			max: 8,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: '2 moles in 4 L is 0.5 M. Water adds liters but no salt, so molarity × volume stays the same: 2 × 1 = 0.5 × 4.'
		},
		{
			id: 'watch-grams',
			type: 'solve',
			title: 'Watch: grams to molarity',
			hint: 'Two things must change first: grams to moles, and milliliters to liters.',
			problem: '20 g of NaOH\nin 250 mL of solution\nNa = 23, O = 16, H = 1',
			lines: [
				{ text: '20 ÷ 40 = 0.5 mol', note: 'One mole is 23 + 16 + 1 = 40 g' },
				{ text: '250 mL = 0.25 L', note: 'Divide by 1,000' },
				{ text: '0.5 ÷ 0.25 = 2 M', note: 'Moles over liters' }
			]
		},
		{
			id: 'glucose',
			type: 'solve',
			title: 'Now you find it',
			problem: '18 g of glucose\nin 400 mL of solution\n1 mol of glucose = 180 g',
			lines: [
				{
					text: '18 ÷ 180 = 0.1 mol',
					note: 'Grams to moles',
					ask: {
						options: ['180 ÷ 18 = 10 mol', '18 ÷ 400 = 0.045 mol', '18 ÷ 180 = 0.1 mol'],
						answer: 2,
						hint: 'One whole mole is 180 g. Do you have more than that, or less?',
						why: '18 g is a tenth of 180 g, so it is a tenth of a mole. 10 mol comes from dividing the wrong way.'
					}
				},
				{
					text: '0.1 ÷ 0.4 = 0.25 M',
					note: '400 mL is 0.4 L',
					ask: {
						options: [
							'0.1 × 0.4 = 0.04 M',
							'0.1 ÷ 0.4 = 0.25 M',
							'0.1 ÷ 400 = 0.00025 M',
							'0.4 ÷ 0.1 = 4 M'
						],
						answer: 1,
						hint: 'Molarity counts moles in each liter, so the volume must be in liters.',
						why: 'Moles over liters: 0.1 ÷ 0.4. With 400 you would get moles in each milliliter, which is 1,000 times too small.'
					}
				}
			]
		},
		{
			id: 'dilution',
			type: 'solve',
			title: 'Dilute a strong acid',
			problem: 'You have 12 M HCl.\nYou need 600 mL of 2 M HCl.',
			lines: [
				{
					text: 'M_1V_1 = M_2V_2',
					note: 'The moles of HCl are the same before and after'
				},
				{
					text: '2 × 600 ÷ 12 = 100 mL',
					note: 'Get V_1 from 12 × V_1 = 2 × 600',
					ask: {
						options: [
							'2 × 600 ÷ 12 = 100 mL',
							'12 × 600 ÷ 2 = 3,600 mL',
							'600 ÷ 12 = 50 mL',
							'600 ÷ 2 = 300 mL'
						],
						answer: 0,
						hint: 'Put in the numbers: 12 M goes with V_1, and 2 M goes with 600 mL.',
						why: 'The strong acid is 6 times as crowded, so you need a sixth of the volume. mL works here because both volumes use the same unit.'
					}
				},
				{
					text: 'About 500 mL of water',
					note: '600 − 100 = 500',
					ask: {
						options: [
							'About 100 mL of water',
							'About 600 mL of water',
							'About 700 mL of water',
							'About 500 mL of water'
						],
						answer: 3,
						hint: 'The 600 mL is the whole solution. How much of it is already acid?',
						why: 'V_2 is the total, not the water you add. In the lab, pour the acid slowly into water, never the other way, because it gets very hot.'
					}
				}
			]
		},
		{
			id: 'like-like',
			type: 'card',
			title: 'Like dissolves like',
			body: [
				'A water molecule has a slightly negative end and a slightly positive end. It is **polar**. Oil and wax have no such ends: they are **nonpolar**.',
				'Water pulls on ions and on other polar molecules, so salt and sugar dissolve in it. Nonpolar things mix with nonpolar things.',
				'That is why water alone does not clean oil paint off a brush, but kerosene does.'
			],
			board: ['polar + polar: mixes', 'nonpolar + nonpolar: mixes', 'polar + nonpolar: does not']
		},
		{
			id: 'sort-solvent',
			type: 'sort',
			title: 'What dissolves it better?',
			hint: 'Is it made of ions or polar molecules, or is it oily or waxy?',
			groups: ['Water', 'Kerosene'],
			items: [
				{ text: 'Candle wax', group: 1 },
				{ text: 'Baking soda', group: 0 },
				{ text: 'Cooking oil', group: 1 },
				{ text: 'Honey', group: 0 },
				{ text: 'Engine grease', group: 1 },
				{ text: 'Vinegar', group: 0 }
			],
			why: 'Wax, oil and grease are nonpolar, like kerosene. Baking soda is made of ions. The sugars in honey and the acid in vinegar are polar, so they mix with water.'
		},
		{
			id: 'limits',
			type: 'card',
			title: 'How much can dissolve',
			body: [
				'A solution is **saturated** when it holds all the solute it can at that temperature. Any more just sits at the bottom.',
				'Most solids dissolve more in **hot** water. Gases are the opposite: they dissolve more in **cold** water and under high pressure. Warm up a glass of cold water, and tiny air bubbles form on its sides.',
				'Dissolved particles raise the boiling point of water and lower its freezing point. What counts is **how many** there are: one NaCl gives 2, Na^{+} and Cl^{−}.'
			]
		},
		{
			id: 'left-over',
			type: 'question',
			title: 'How much is left over?',
			hint: 'First find how much salt 250 g of water can hold.',
			board: [
				'At room temperature, 100 g of water can hold 36 g of table salt. You stir 100 g of salt into 250 g of water.'
			],
			options: ['64 g', '10 g', '90 g', '0 g'],
			answer: 1,
			why: '250 g is 2.5 times 100 g, so it holds 2.5 × 36 = 90 g. The other 10 g cannot dissolve. 64 g forgets that you have more than 100 g of water.'
		},
		{
			id: 'evaporate',
			type: 'question',
			title: 'What is its molarity now?',
			hint: 'Only water leaves. What stays the same in the cup?',
			board: ['300 mL of 0.4 M salt water stands in the sun until only 200 mL is left.'],
			options: ['0.27 M', '0.4 M', '0.12 M', '0.6 M'],
			answer: 3,
			why: 'The salt stays: 0.4 × 300 = M_2 × 200, so M_2 is 0.6. Less water makes it more crowded, so 0.27 cannot be right. 0.12 is the number of moles.'
		},
		{
			id: 'highest-boil',
			type: 'question',
			title: 'Which boils the highest?',
			hint: 'Count the particles that each one gives when it dissolves.',
			board: ['Each pot has 1 kg of water. You dissolve this in it:'],
			options: ['1 mol of sugar', '1 mol of NaCl', '1 mol of CaCl_2', '2 mol of sugar'],
			answer: 2,
			why: 'CaCl_2 splits into 3 ions: one Ca^{2+} and two Cl^{−}. NaCl gives 2. Sugar does not split, so 2 mol of sugar also gives only 2 mol of particles.'
		},
		{
			id: 'fishpond',
			type: 'question',
			title: 'Why do the fish gasp?',
			hint: 'Oxygen is a gas. What does heat do to a gas that is dissolved in water?',
			board: [
				'After some very hot days without wind, the fish in a pond come up and gasp at the surface.'
			],
			options: [
				'Warm water holds less oxygen',
				'Warm water holds more oxygen',
				'The heat splits the water',
				'The pond is saturated with salt'
			],
			answer: 0,
			why: 'A gas dissolves less as water gets warmer, so oxygen leaves the pond. More dissolves in hot water is true for most solids, not for gases.'
		}
	]
} satisfies Lesson;
