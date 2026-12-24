import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/matter/2-mixtures-and-compounds',
	steps: [
		{
			id: 'joined-or-not',
			type: 'card',
			title: 'Joined, or just together?',
			picture: {
				alt: 'Three boxes. Element: only black dots. Compound: every black dot is joined to a white dot. Mixture: black dots and white dots, none of them joined.',
				draw: [
					{
						line: [
							[44, 3],
							[98, 3],
							[98, 29],
							[44, 29]
						],
						closed: true
					},
					{ circle: [53, 11, 3], filled: true },
					{ circle: [66, 20, 3], filled: true },
					{ circle: [76, 10, 3], filled: true },
					{ circle: [89, 21, 3], filled: true },
					{ circle: [53, 22, 3], filled: true },
					{ label: 'element', at: [20, 16] },
					{
						line: [
							[44, 37],
							[98, 37],
							[98, 63],
							[44, 63]
						],
						closed: true
					},
					{ circle: [52, 45, 3], filled: true },
					{ circle: [58, 45, 3] },
					{ circle: [73, 44, 3], filled: true },
					{ circle: [79, 44, 3] },
					{ circle: [60, 56, 3], filled: true },
					{ circle: [66, 56, 3] },
					{ circle: [84, 56, 3], filled: true },
					{ circle: [90, 56, 3] },
					{ label: 'compound', at: [20, 50] },
					{
						line: [
							[44, 71],
							[98, 71],
							[98, 97],
							[44, 97]
						],
						closed: true
					},
					{ circle: [53, 79, 3], filled: true },
					{ circle: [66, 78, 3] },
					{ circle: [59, 90, 3] },
					{ circle: [77, 89, 3], filled: true },
					{ circle: [82, 78, 3], filled: true },
					{ circle: [91, 88, 3] },
					{ label: 'mixture', at: [20, 84] }
				]
			},
			body: [
				'All things are made of tiny **atoms**. An **element** has only one kind of atom, like the iron in a nail.',
				'In a **compound**, different atoms are joined, always in the same recipe. Water is H_2O: 2 hydrogen and 1 oxygen, every time.',
				'In a **mixture**, materials are only together. You can use more or less of each one, and you can take them apart again.'
			]
		},
		{
			id: 'three-groups',
			type: 'sort',
			title: 'Which kind is it?',
			hint: 'One kind of atom, one fixed recipe, or a mix that you can change?',
			groups: ['Element', 'Compound', 'Mixture'],
			items: [
				{ text: 'Air', group: 2 },
				{ text: 'Pure gold', group: 0 },
				{ text: 'Methane gas, CH_4', group: 1 },
				{ text: 'Sand and gravel', group: 2 },
				{ text: 'Table salt, NaCl', group: 1 },
				{ text: 'Oxygen, O_2', group: 0 },
				{ text: 'Halo-halo', group: 2 }
			],
			why: 'O_2 has two atoms, but both are oxygen, so it is an element. CH_4 and NaCl have two kinds, joined. Air is several gases that are only together, and damp air has more water in it than dry air.'
		},
		{
			id: 'salt-parts',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'Sodium is a metal that can explode in water. Chlorine is a poison gas. Joined, they are table salt. Why is it safe on food?',
			back: 'A compound is a new material',
			note: 'Joined atoms act in a new way. In a mixture each material stays as it was: iron bits in sand still stick to a magnet.'
		},
		{
			id: 'solution',
			type: 'card',
			title: 'Is it a solution?',
			body: [
				'Stir salt into water. The salt spreads out until every drop is the same. This mixture is a **solution**, and we say that the salt **dissolved**.',
				'Now stir mud into water. It is cloudy, and after some time the mud sinks. This is not a solution.',
				'So ask: Is it clear and the same everywhere? Does it stay mixed when it stands?'
			],
			board: ['Solution:\nclear, stays mixed', 'Not a solution:\ncloudy, or it splits up']
		},
		{
			id: 'stand-test',
			type: 'sort',
			title: 'Let each one stand',
			hint: 'After an hour on the table, is it still clear and the same from top to bottom?',
			groups: ['Solution', 'Not a solution'],
			items: [
				{ text: 'Oil and water', group: 1 },
				{ text: 'Clear vinegar', group: 0 },
				{ text: 'Sugar water', group: 0 },
				{ text: 'Flour and water', group: 1 },
				{ text: 'Rubbing alcohol', group: 0 },
				{ text: 'Sand and water', group: 1 }
			],
			why: 'Vinegar is acid in water, and rubbing alcohol is alcohol in water. You cannot see the parts and they stay mixed. Oil goes to the top. Flour and sand go to the bottom.'
		},
		{
			id: 'use-difference',
			type: 'card',
			title: 'Find what is different',
			body: [
				'To take a mixture apart, find one thing that is different about its parts. Then use it.',
				'A **filter** has tiny holes. It stops bits of mud, but water and dissolved salt go through.',
				'To **distill** is to boil a liquid, then cool the gas and catch it as a liquid again. What did not boil stays behind.'
			],
			board: [
				'Sticks to a magnet? Magnet',
				'Did not dissolve? Filter',
				'Keep what dissolved? Let the water dry up',
				'Keep the water? Distill'
			]
		},
		{
			id: 'watch-three',
			type: 'solve',
			title: 'Watch: take out all three',
			hint: 'Each step uses one thing that is true for only one of the parts.',
			problem: 'Iron bits, white sand\nand salt are mixed.\nGet each one back.',
			lines: [
				{ text: 'Use a magnet', note: 'Only iron sticks to a magnet' },
				{ text: 'Add water and stir', note: 'Salt dissolves in water, sand does not' },
				{ text: 'Pour it through a filter', note: 'A filter stops only the sand' },
				{ text: 'Let the water dry up', note: 'The water must go, the salt must stay' }
			]
		},
		{
			id: 'drink-the-sea',
			type: 'solve',
			title: 'Get water from the sea',
			problem: 'You have muddy sea water.\nYou want clean water.',
			lines: [
				{ text: 'Pour it through a filter', note: 'Mud does not dissolve' },
				{
					text: 'Boil what came through',
					note: 'Water becomes a gas, salt does not',
					ask: {
						options: ['Filter it once more', 'Boil what came through', 'Hold a magnet over it'],
						answer: 1,
						hint: 'What is still in the water? Can a filter stop it?',
						why: 'The salt is dissolved, so it goes through any paper filter. But water boils at 100 °C, and salt does not. That is the difference to use.'
					}
				},
				{
					text: 'Cool the gas and catch it',
					note: 'The water is in the gas now',
					ask: {
						options: [
							'Keep what is in the pot',
							'Let all the gas fly away',
							'Cool the gas and catch it'
						],
						answer: 2,
						hint: 'Where is the water now? Where is the salt?',
						why: 'The water is in the gas, and the salt is in the pot. If you want the salt, let the gas go. If you want the water, catch it: you distill it.'
					}
				}
			]
		},
		{
			id: 'sandy-sugar',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Follow the sugar. Where is it after each line?',
			problem: 'Sand fell into the sugar.\nGet clean sugar back.',
			lines: [
				'Add water and stir',
				'Only the sugar dissolves',
				'Pour it through a filter',
				'The sugar stays in the filter'
			],
			answer: 3,
			fix: 'The sugar goes through with the water',
			why: 'Dissolved sugar is in bits far too small for the filter to stop. The sand stays in the filter. Let the water dry up, and the sugar is left.'
		},
		{
			id: 'three-boxes',
			type: 'question',
			title: 'Find the mixture',
			hint: 'Look for a box with more than one material. Atoms that touch are joined, so they are one material.',
			picture: {
				alt: 'Three boxes. Box A: every black dot is joined to two white dots. Box B: pairs of white dots, joined. Box C: some black dots joined to a white dot, and some white dots alone.',
				draw: [
					{
						line: [
							[24, 3],
							[92, 3],
							[92, 29],
							[24, 29]
						],
						closed: true
					},
					{ circle: [32, 11, 3] },
					{ circle: [38, 11, 3], filled: true },
					{ circle: [44, 11, 3] },
					{ circle: [48, 22, 3] },
					{ circle: [54, 22, 3], filled: true },
					{ circle: [60, 22, 3] },
					{ circle: [69, 11, 3] },
					{ circle: [75, 11, 3], filled: true },
					{ circle: [81, 11, 3] },
					{ label: 'A', at: [12, 16] },
					{
						line: [
							[24, 37],
							[92, 37],
							[92, 63],
							[24, 63]
						],
						closed: true
					},
					{ circle: [34, 45, 3] },
					{ circle: [40, 45, 3] },
					{ circle: [54, 55, 3] },
					{ circle: [60, 55, 3] },
					{ circle: [76, 46, 3] },
					{ circle: [82, 46, 3] },
					{ label: 'B', at: [12, 50] },
					{
						line: [
							[24, 71],
							[92, 71],
							[92, 97],
							[24, 97]
						],
						closed: true
					},
					{ circle: [34, 79, 3], filled: true },
					{ circle: [40, 79, 3] },
					{ circle: [48, 90, 3] },
					{ circle: [58, 80, 3] },
					{ circle: [66, 90, 3], filled: true },
					{ circle: [72, 90, 3] },
					{ circle: [82, 79, 3] },
					{ label: 'C', at: [12, 84] }
				]
			},
			options: ['Box A', 'Box B', 'Box C', 'Boxes A and C'],
			answer: 2,
			why: 'Box C has a compound and an element side by side, not joined to each other. Box A has two kinds of atoms, but always in the same recipe: one compound. Box B is one element, like O_2.'
		},
		{
			id: 'split-water',
			type: 'question',
			title: 'What does this show?',
			hint: 'Boiling keeps the water as water. What did the electricity do that boiling cannot?',
			board: [
				'Boil water and cool the gas: you get water again. Send electricity through it: you get hydrogen and oxygen, two new gases.'
			],
			options: [
				'Water is a compound',
				'Water is an element',
				'Water is a mixture',
				'Water is a solution'
			],
			answer: 0,
			why: 'The atoms in water are joined, so it takes a chemical change to split them. If water were only a mixture of the two gases, simple ways such as boiling could take it apart. An element cannot be split into two others like this.'
		},
		{
			id: 'alcohol-water',
			type: 'question',
			title: 'How can you split them?',
			hint: 'The two liquids look the same and stay mixed. Which number in the text is different for each?',
			board: [
				'Alcohol is dissolved in water. Alcohol boils at 78 °C, water at 100 °C. How do you get most of the alcohol out?'
			],
			options: [
				'Pour it through filter paper',
				'Wait until the water sinks',
				'Stir it with a strong magnet',
				'Heat it and cool the first gas'
			],
			answer: 3,
			why: 'Alcohol boils more easily, so the first gas has much more alcohol in it than the liquid had. Cool it and you catch it: that is distilling. This is work for a lab, because alcohol gas catches fire easily.'
		}
	]
} satisfies Lesson;
