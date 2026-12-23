import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/2-equations-and-moles',
	steps: [
		{
			id: 'same-atoms',
			type: 'card',
			title: 'No atom gets lost',
			body: [
				'A reaction only puts atoms together in a new way. So each element needs the same count on both sides.',
				'To balance, write a number **in front** of a formula. The 2 in 2H_2O means two whole water molecules: 4 H and 2 O.',
				'Never change the small numbers. H_2O_2 is not water: it is hydrogen peroxide, which bleaches hair.'
			],
			board: ['2H_2 + O_2 → 2H_2O', '4 H and 2 O = 4 H and 2 O']
		},
		{
			id: 'watch-balance',
			type: 'solve',
			title: 'Watch: balance it',
			hint: 'Leave an element that stands alone, like O_2, for last.',
			problem: 'CH_4 + O_2 → CO_2 + H_2O',
			lines: [
				{ text: 'C: 1 and 1', note: 'Carbon is already equal' },
				{ text: 'CH_4 + O_2 → CO_2 + 2H_2O', note: '4 H on the left, so 2 water on the right' },
				{ text: 'O on the right: 2 + 2 = 4', note: '2 in CO_2 and 1 in each water' },
				{ text: 'CH_4 + 2O_2 → CO_2 + 2H_2O', note: '4 O on the left too' }
			]
		},
		{
			id: 'ammonia',
			type: 'solve',
			title: 'Finish the equation',
			hint: 'Count H on the right: 2 molecules with 3 each.',
			problem: 'N_2 + H_2 → NH_3',
			lines: [
				{ text: 'N_2 + H_2 → 2NH_3', note: '2 N on the left, so 2 NH_3' },
				{
					text: 'N_2 + 3H_2 → 2NH_3',
					note: '6 H on both sides',
					ask: {
						options: [
							'N_2 + 2H_2 → 2NH_3',
							'N_2 + H_6 → 2NH_3',
							'N_2 + 6H_2 → 2NH_3',
							'N_2 + 3H_2 → 2NH_3'
						],
						answer: 3,
						why: '2NH_3 has 6 H, and each H_2 brings 2, so you need 3. H_6 changes the small number, and there is no such gas.'
					}
				}
			]
		},
		{
			id: 'mole',
			type: 'card',
			title: 'A mole is a count',
			body: [
				'A dozen is 12 things. A **mole** (mol) is about 6.02 × 10^23 things. It is that large because atoms are so small.',
				'Add up the atomic masses to get the grams in one mole. For water: 1 + 1 + 16 = 18 grams.',
				'The big numbers in an equation count **moles**, not grams. So always go: grams, moles, moles, grams.'
			],
			board: ['moles =\ngrams ÷ grams per mole']
		},
		{
			id: 'oxygen-from-water',
			type: 'solve',
			title: 'How much oxygen?',
			hint: 'Read the big numbers. How much O_2 comes from every 2 moles of water?',
			problem: '2H_2O → 2H_2 + O_2\nSplit 72 g of water.\nH = 1, O = 16',
			lines: [
				{ text: '72 ÷ 18 = 4 mol of H_2O', note: 'Grams to moles' },
				{
					text: '2 mol of O_2',
					note: 'The equation says 2 to 1',
					ask: {
						options: ['4 mol of O_2', '2 mol of O_2', '1 mol of O_2', '8 mol of O_2'],
						answer: 1,
						why: 'Half as much O_2 as water: 4 ÷ 2 = 2. The equation gives a ratio, so the 1 in front of O_2 does not mean there is always 1 mole.'
					}
				},
				{
					text: '2 × 32 = 64 g of O_2',
					note: 'Moles back to grams',
					ask: {
						options: [
							'2 × 32 = 64 g of O_2',
							'2 × 16 = 32 g of O_2',
							'2 × 18 = 36 g of O_2',
							'32 ÷ 2 = 16 g of O_2'
						],
						answer: 0,
						hint: 'How many O atoms are in one O_2? How many grams is one mole of it?',
						why: 'O_2 has two atoms, so one mole is 32 g. Check: the other 8 g is hydrogen, and 64 + 8 = 72.'
					}
				}
			]
		},
		{
			id: 'acids',
			type: 'card',
			title: 'Acids and bases',
			body: [
				'An **acid** gives H^{+} in water and tastes sour. Its pH is below 7. A **base** takes H^{+} away. Its pH is above 7. Pure water is neutral: 7.',
				'One step in pH is **10 times** more or less H^{+}. So pH 3 is 10 times as acidic as pH 4.',
				'Mixed together, an acid and a base make water and a salt.'
			],
			board: ['HCl + NaOH → NaCl + H_2O']
		},
		{
			id: 'sort-ph',
			type: 'sort',
			title: 'What is its pH?',
			hint: 'Does it taste sour? Or is it a cleaner that feels slippery?',
			groups: ['Below 7', 'About 7', 'Above 7'],
			items: [
				{ text: 'Vinegar', group: 0 },
				{ text: 'Soapy water', group: 2 },
				{ text: 'Sugar in pure water', group: 1 },
				{ text: 'Calamansi juice', group: 0 },
				{ text: 'Laundry bleach', group: 2 },
				{ text: 'Salt in pure water', group: 1 }
			],
			why: 'Sour things are acids. Soap and bleach are bases. Sugar and table salt add no H^{+} and take none away, so the water stays neutral.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Count every atom in the formula again.',
			problem: 'CaCO_3 → CaO + CO_2\nHeat 50 g of CaCO_3.\nCa = 40, C = 12, O = 16',
			lines: [
				'1 mol of CaCO_3: 40 + 12 + 16 = 68 g',
				'50 ÷ 68 = 0.74 mol',
				'0.74 mol of CO_2',
				'0.74 × 44 = 33 g of CO_2'
			],
			answer: 0,
			fix: '40 + 12 + 3 × 16 = 100 g',
			why: 'The small 3 means three oxygen atoms, so O counts three times. Then 50 g is 0.5 mol, and the CO_2 is 0.5 × 44 = 22 g.'
		},
		{
			id: 'rust',
			type: 'question',
			title: 'Which numbers fit?',
			hint: 'O comes in twos on the left and in threes on the right. Which number do both reach?',
			board: ['__ Fe + __ O_2 → __ Fe_2O_3'],
			options: ['2, 3, 1', '2, 1, 1', '4, 3, 2', '4, 3, 1'],
			answer: 2,
			why: 'Both sides can reach 6 O: 3 O_2 and 2 Fe_2O_3. That needs 4 Fe. With 2, 3, 1 there are 6 O on the left but only 3 on the right.'
		},
		{
			id: 'runs-out',
			type: 'question',
			title: 'How much ammonia forms?',
			hint: 'How much H_2 would 4 moles of N_2 need? Do you have that much?',
			board: [
				'N_2 + 3H_2 → 2NH_3',
				'You have 4 mol of N_2 and 6 mol of H_2 to make ammonia, NH_3.'
			],
			options: ['8 mol', '4 mol', '10 mol', '12 mol'],
			answer: 1,
			why: '4 mol of N_2 would need 12 mol of H_2, so the H_2 runs out first. 3 mol of H_2 give 2 mol of NH_3, so 6 give 4. The answer 8 forgets to check the H_2.'
		},
		{
			id: 'soil',
			type: 'question',
			title: 'Which is more acidic?',
			hint: 'How many steps of pH are between them? What does one step mean?',
			board: [
				'The soil of one farm has pH 4. The soil of another has pH 6. Which one is more acidic, and by how much?'
			],
			options: [
				'pH 4, by 100 times',
				'pH 4, by 20 times',
				'pH 6, by 2 times',
				'pH 6, by 100 times'
			],
			answer: 0,
			why: 'Two steps are 10 × 10 = 100 times, not 10 + 10. A lower pH means more H^{+}, so the soil with pH 4 is more acidic. Farmers add lime, a base, to raise the pH.'
		}
	]
} satisfies Lesson;
