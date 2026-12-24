import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/7-limiting-reactants',
	steps: [
		{
			id: 'five-types',
			type: 'card',
			title: 'Five kinds of reactions',
			body: [
				'Look at how the parts move. In a **synthesis** things join into one. In a **decomposition** one thing splits up.',
				'In a **single displacement** an element takes the place of another in a compound. In a **double displacement** two compounds trade partners.',
				'In a **combustion** something burns in O_2. Fuels made of C and H give CO_2 and H_2O.'
			],
			board: [
				'A + B → AB',
				'AB → A + B',
				'A + BC → AC + B',
				'AB + CD → AD + CB',
				'fuel + O_2 → CO_2 + H_2O'
			]
		},
		{
			id: 'sort-types',
			type: 'sort',
			title: 'What kind is it?',
			hint: 'Count what is on the left: one compound, an element with a compound, or two compounds?',
			groups: ['Decomposition', 'Single displacement', 'Double displacement'],
			items: [
				{ text: 'Mg + 2HCl → MgCl_2 + H_2', group: 1 },
				{ text: '2KClO_3 → 2KCl + 3O_2', group: 0 },
				{ text: 'HBr + KOH → KBr + H_2O', group: 2 },
				{ text: '2H_2O_2 → 2H_2O + O_2', group: 0 },
				{ text: 'CuCl_2 + Na_2S → CuS + 2NaCl', group: 2 },
				{ text: 'Cl_2 + 2KI → 2KCl + I_2', group: 1 }
			],
			why: 'Mg and Cl_2 are lone elements: Mg pushes out H, and Cl_2 pushes out I. In the double ones, both compounds trade: Cu goes to S, and Na goes to Cl. An acid with a base trades too.'
		},
		{
			id: 'use-up',
			type: 'slider',
			title: 'Use up all 8 mol of HCl',
			hint: 'The reaction is Zn + 2HCl → ZnCl_2 + H_2. How much HCl does each mole of zinc need?',
			scene: 'level',
			params: {
				input: 'Zinc',
				inputUnit: 'mol',
				output: 'HCl needed',
				outputUnit: 'mol',
				rule: 'direct',
				k: 2
			},
			label: 'Zinc you add',
			min: 0,
			max: 6,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: 'Each mole of zinc uses 2 mol of HCl, so 4 mol use all 8. With less zinc some acid is left over. With more, some zinc is left over.'
		},
		{
			id: 'runs-out',
			type: 'card',
			title: 'What runs out stops it',
			body: [
				'A sandwich needs 1 pandesal and 2 slices of cheese. With 10 pandesal and 12 slices you can make only 6. The cheese stops you, although you have more of it.',
				'In a reaction, the one that runs out first is the **limiting reactant**. It decides how much forms. The other is in **excess**: some stays.',
				'To find it, divide the moles of each by its big number in the equation. The **smallest** result runs out first.'
			],
			board: ['share =\nmoles ÷ big number']
		},
		{
			id: 'watch-share',
			type: 'solve',
			title: 'Watch: find what runs out',
			hint: 'Compare the shares, not the moles.',
			problem: '2Al + 3Cl_2 → 2AlCl_3\n4 mol of Al, 3 mol of Cl_2',
			lines: [
				{ text: 'Al: 4 ÷ 2 = 2', note: 'Its big number is 2' },
				{ text: 'Cl_2: 3 ÷ 3 = 1', note: 'Its big number is 3' },
				{ text: 'Cl_2 runs out first', note: '1 is smaller than 2' },
				{ text: '1 × 2 = 2 mol of AlCl_3', note: 'The smallest share × the big number of AlCl_3' }
			]
		},
		{
			id: 'burn-magnesium',
			type: 'solve',
			title: 'Burn some magnesium',
			problem: '2Mg + O_2 → 2MgO\n12 g of Mg, 16 g of O_2\nMg = 24, O = 16',
			lines: [
				{ text: 'Mg: 12 ÷ 24 = 0.5 mol', note: 'Grams to moles' },
				{ text: 'O_2: 16 ÷ 32 = 0.5 mol', note: 'O_2 has two atoms: 32 g' },
				{
					text: 'Mg runs out first',
					note: 'Shares: 0.5 ÷ 2 = 0.25 and 0.5 ÷ 1 = 0.5',
					ask: {
						options: ['O_2 runs out first', 'Both run out together', 'Mg runs out first'],
						answer: 2,
						hint: 'Divide each one by its big number in the equation.',
						why: 'The share of Mg is 0.25 and that of O_2 is 0.5. Equal moles do not run out together here, because the reaction uses 2 Mg for each O_2.'
					}
				},
				{
					text: '0.5 × 40 = 20 g of MgO',
					note: '0.25 × 2 = 0.5 mol, and 1 mol is 40 g',
					ask: {
						options: [
							'0.5 × 40 = 20 g of MgO',
							'1 × 40 = 40 g of MgO',
							'12 + 16 = 28 g of MgO',
							'0.25 × 40 = 10 g of MgO'
						],
						answer: 0,
						hint: 'Take the smallest share times the big number of MgO. Then change moles to grams.',
						why: 'All 12 g of Mg join with 8 g of O_2: 20 g. The other 8 g of O_2 stay, so 28 is too much. 40 g would need all the O_2 to react.'
					}
				}
			]
		},
		{
			id: 'yield',
			type: 'card',
			title: 'You rarely get all of it',
			body: [
				'The amount you calculate is the **theoretical yield**. It is the most that can form.',
				'What you really collect is the **actual yield**. It is usually smaller: some sticks to the glass, some reacts in another way, and some never reacts.',
				'The **percent yield** compares the two.'
			],
			board: ['percent yield =\nactual ÷ theoretical × 100%']
		},
		{
			id: 'ferment',
			type: 'solve',
			title: 'Sugar into alcohol',
			problem:
				'glucose → 2 ethanol + 2CO_2\n360 g of glucose is used.\n138 g of ethanol is collected.',
			lines: [
				{ text: '360 ÷ 180 = 2 mol of glucose', note: '1 mol of glucose is 180 g' },
				{
					text: '4 × 46 = 184 g',
					note: 'Ethanol in theory: 1 mol is 46 g',
					ask: {
						options: ['2 × 46 = 92 g', '4 × 46 = 184 g', '4 × 180 = 720 g', '360 ÷ 2 = 180 g'],
						answer: 1,
						hint: 'How many moles of ethanol come from 2 mol of glucose? One mole is 46 g.',
						why: 'Each glucose gives 2 ethanol, so 2 mol give 4 mol. 720 g cannot be right: it is more than the sugar you started with.'
					}
				},
				{
					text: '138 ÷ 184 = 75%',
					note: 'Actual over theoretical',
					ask: {
						options: ['184 ÷ 138 = 133%', '138 ÷ 360 = 38%', '184 − 138 = 46%', '138 ÷ 184 = 75%'],
						answer: 3,
						hint: 'Compare the ethanol you got with the most ethanol you could get.',
						why: 'Compare ethanol with ethanol, not with sugar: some of the sugar becomes CO_2. A yield above 100%, like 133%, means the division is upside down.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'How many O_2 does each CH_4 need?',
			problem: 'CH_4 + 2O_2 → CO_2 + 2H_2O\n3 mol of CH_4, 4 mol of O_2\nHow much CO_2 can form?',
			lines: [
				'CH_4: 3 mol, O_2: 4 mol',
				'3 < 4, so CH_4 runs out',
				'3 mol of CH_4 react',
				'3 mol of CO_2 form'
			],
			answer: 1,
			fix: 'Shares 3 and 2, so O_2 runs out',
			why: 'Each CH_4 needs 2 O_2, so 4 mol of O_2 burn only 2 mol of CH_4. That gives 2 mol of CO_2. Compare the shares, never the moles alone.'
		},
		{
			id: 'left-over',
			type: 'question',
			title: 'How much oxygen is left?',
			hint: 'Find out which one runs out. Then find how much of the other it uses.',
			board: ['4Fe + 3O_2 → 2Fe_2O_3', '8 mol of Fe rusts in a closed box with 9 mol of O_2.'],
			options: ['1 mol', '6 mol', '3 mol', '0 mol'],
			answer: 2,
			why: 'The shares are 8 ÷ 4 = 2 and 9 ÷ 3 = 3, so Fe runs out. It uses 2 × 3 = 6 mol of O_2, and 9 − 6 = 3 stay. The answer 1 takes 8 from 9, as if they reacted 1 to 1.'
		},
		{
			id: 'zinc-copper',
			type: 'question',
			title: 'What forms?',
			hint: 'An element meets a compound. Which part of the compound can zinc replace?',
			board: ['Zinc is more active than copper.', 'Zn + CuSO_4 → ?'],
			options: ['ZnSO_4 + Cu', 'ZnCu + SO_4', 'ZnO + CuS', 'ZnCuSO_4'],
			answer: 0,
			why: 'A single displacement: zinc takes the place of copper, and copper comes out as a metal. The SO_4 stays together as one group and needs a metal partner.'
		},
		{
			id: 'plan-ahead',
			type: 'question',
			title: 'What yield must you plan?',
			hint: '40 g is 80% of the number you want.',
			board: ['Your way of making soap has a yield of 80%. You want to collect 40 g.'],
			options: ['32 g in theory', '48 g in theory', '120 g in theory', '50 g in theory'],
			answer: 3,
			why: '40 ÷ 0.8 = 50, and 80% of 50 is 40. 32 is 80% of 40, but the plan must be larger than what you collect. Adding 20% gives 48, and 80% of 48 is only 38.4.'
		}
	]
} satisfies Lesson;
