import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/6-molecule-shapes',
	steps: [
		{
			id: 'push-apart',
			type: 'card',
			title: 'Electron groups push apart',
			picture: {
				alt: 'Carbon dioxide: a carbon atom, C, in the middle with an oxygen atom, O, on each side. Two lines join C to each O. The three atoms are in a straight line.',
				draw: [
					{ circle: [50, 50, 12] },
					{ circle: [14, 50, 12] },
					{ circle: [86, 50, 12] },
					{
						line: [
							[27, 47],
							[37, 47]
						]
					},
					{
						line: [
							[27, 53],
							[37, 53]
						]
					},
					{
						line: [
							[63, 47],
							[73, 47]
						]
					},
					{
						line: [
							[63, 53],
							[73, 53]
						]
					},
					{ label: 'C', at: [50, 50] },
					{ label: 'O', at: [14, 50] },
					{ label: 'O', at: [86, 50] },
					{ label: '180°', at: [50, 28], soft: true }
				]
			},
			body: [
				'The outer electrons around an atom sit in groups. A bond is one group, and a double bond is also just one. A pair that is not shared, a **lone pair**, is a group too.',
				'All of them are negative, so they push each other as far apart as they can. That sets the shape.',
				'In CO_2 the carbon has 2 groups. They end up on opposite sides: a **linear** molecule.'
			]
		},
		{
			id: 'three-groups',
			type: 'slider',
			title: 'Spread 3 groups evenly',
			hint: 'Three groups lie flat around one atom. The whole way around is 360°.',
			scene: 'angle',
			params: { shape: 'angle' },
			label: 'Angle between two groups',
			min: 0,
			max: 180,
			step: 10,
			start: 90,
			accept: { values: [120] },
			why: '360 ÷ 3 = 120. At 90° two of them would be closer together than they need to be. When an atom sits at the end of each group, this flat shape is called **trigonal planar**, as in BF_3.'
		},
		{
			id: 'lone-pairs',
			type: 'card',
			title: 'Lone pairs push unseen',
			picture: {
				alt: 'A water molecule. The oxygen atom, O, has two pairs of dots above it. Two hydrogen atoms, H, are below it, one to the left and one to the right.',
				draw: [
					{ circle: [50, 44, 13] },
					{ circle: [22.3, 65.4, 9] },
					{ circle: [77.7, 65.4, 9] },
					{
						line: [
							[39.7, 52],
							[29.4, 59.9]
						]
					},
					{
						line: [
							[60.3, 52],
							[70.6, 59.9]
						]
					},
					{ circle: [33, 27, 2], filled: true },
					{ circle: [39, 22, 2], filled: true },
					{ circle: [61, 22, 2], filled: true },
					{ circle: [67, 27, 2], filled: true },
					{ label: 'O', at: [50, 44] },
					{ label: 'H', at: [22.3, 65.4] },
					{ label: 'H', at: [77.7, 65.4] },
					{ label: 'lone pairs', at: [50, 8], soft: true }
				]
			},
			body: [
				'Four groups do not stay flat. They point to the four corners of a **tetrahedron**, about 109° apart.',
				'But the shape gets its name only from the **atoms** around the middle one. Water has 4 groups, but only 2 of them end in an atom. So it looks bent.'
			],
			board: [
				'4 groups, 4 atoms:\ntetrahedral',
				'4 groups, 3 atoms:\ntrigonal pyramidal',
				'4 groups, 2 atoms:\nbent'
			]
		},
		{
			id: 'watch-ammonia',
			type: 'solve',
			title: 'Watch: find a shape',
			hint: 'Start with the outer electrons of the atom in the middle.',
			problem: 'NH_3\nN has 5 outer electrons.',
			lines: [
				{ text: '3 bonds use 3 of them', note: 'One for each H' },
				{ text: '2 are left: 1 lone pair', note: '5 − 3 = 2, and two make a pair' },
				{ text: '3 bonds + 1 pair = 4 groups', note: 'Count the groups' },
				{ text: 'Trigonal pyramidal', note: '4 groups, but only 3 atoms around N' }
			]
		},
		{
			id: 'rotten-egg',
			type: 'solve',
			title: 'The gas of rotten eggs',
			problem: 'H_2S\nS has 6 outer electrons.',
			lines: [
				{ text: '2 bonds use 2 of them', note: 'One for each H' },
				{
					text: '4 are left: 2 lone pairs',
					note: '6 − 2 = 4',
					ask: {
						options: [
							'4 are left: 4 lone pairs',
							'4 are left: 2 lone pairs',
							'6 are left: 3 lone pairs',
							'None are left'
						],
						answer: 1,
						hint: 'Take away the electrons in the bonds. Then put the rest in twos.',
						why: '6 − 2 = 4 electrons, and each pair needs two. Three lone pairs would forget that sulfur gives one electron to each bond.'
					}
				},
				{
					text: 'Bent',
					note: '4 groups, but only 2 atoms around S',
					ask: {
						options: ['Linear', 'Tetrahedral', 'Bent', 'Trigonal planar'],
						answer: 2,
						hint: 'How many groups are there? How many of them end in an atom?',
						why: 'The 2 lone pairs push the bonds together, as in water. Linear needs an S without lone pairs, and tetrahedral needs 4 atoms around it.'
					}
				}
			]
		},
		{
			id: 'polar',
			type: 'card',
			title: 'Do the pulls cancel?',
			picture: {
				alt: 'Two molecules with arrows for the pulls on the electrons. In carbon dioxide, on top, two equal arrows point away from C in opposite directions. In water, below, both arrows point up toward the oxygen, one from each side.',
				draw: [
					{ circle: [50, 16, 9] },
					{ circle: [16, 16, 9] },
					{ circle: [84, 16, 9] },
					{
						line: [
							[25, 14],
							[41, 14]
						]
					},
					{
						line: [
							[25, 18],
							[41, 18]
						]
					},
					{
						line: [
							[59, 14],
							[75, 14]
						]
					},
					{
						line: [
							[59, 18],
							[75, 18]
						]
					},
					{
						line: [
							[42, 33],
							[18, 33]
						],
						soft: true
					},
					{
						line: [
							[23, 29],
							[18, 33],
							[23, 37]
						],
						soft: true
					},
					{
						line: [
							[58, 33],
							[82, 33]
						],
						soft: true
					},
					{
						line: [
							[77, 29],
							[82, 33],
							[77, 37]
						],
						soft: true
					},
					{ circle: [50, 63, 9] },
					{ circle: [24, 83, 8] },
					{ circle: [76, 83, 8] },
					{
						line: [
							[42.1, 69.1],
							[31.1, 77.5]
						]
					},
					{
						line: [
							[57.9, 69.1],
							[68.9, 77.5]
						]
					},
					{
						line: [
							[17, 70],
							[35, 56]
						],
						soft: true
					},
					{
						line: [
							[28.5, 56],
							[35, 56],
							[33.5, 62]
						],
						soft: true
					},
					{
						line: [
							[83, 70],
							[65, 56]
						],
						soft: true
					},
					{
						line: [
							[71.5, 56],
							[65, 56],
							[66.5, 62]
						],
						soft: true
					},
					{ label: 'C', at: [50, 16] },
					{ label: 'O', at: [16, 16] },
					{ label: 'O', at: [84, 16] },
					{ label: 'O', at: [50, 63] },
					{ label: 'H', at: [24, 83] },
					{ label: 'H', at: [76, 83] }
				]
			},
			body: [
				'In a bond between two different atoms, one pulls harder on the shared electrons. That end is slightly negative: the bond is **polar**.',
				'In CO_2 the two pulls are equal and opposite, so they cancel. The molecule is **nonpolar**. In water both pull toward the oxygen side, so the molecule is polar.',
				'Pulls cancel when the outer atoms are all the same and the middle atom has no lone pair.'
			]
		},
		{
			id: 'sort-polar',
			type: 'sort',
			title: 'Polar or nonpolar?',
			hint: 'Is one side of the molecule different from the other side?',
			groups: ['Polar', 'Nonpolar'],
			items: [
				{ text: 'SiH_4, tetrahedral', group: 1 },
				{ text: 'PF_3, a pyramid', group: 0 },
				{ text: 'N_2, two equal atoms', group: 1 },
				{ text: 'HCl, two atoms', group: 0 },
				{ text: 'H_2S, bent', group: 0 },
				{ text: 'BF_3, a flat triangle', group: 1 }
			],
			why: 'The outer atoms of SiH_4 and BF_3 are spread evenly, so their pulls cancel. In N_2 both atoms pull equally. HCl has a stronger end, and PF_3 and H_2S have lone pairs on one side.'
		},
		{
			id: 'between',
			type: 'card',
			title: 'Pulls between molecules',
			body: [
				'Boiling pulls molecules away from **each other**. The bonds inside each molecule stay whole. Stronger pulls between molecules mean a higher boiling point.',
				'All molecules have weak **dispersion forces**, which grow as the molecules get larger. Polar ones also attract each other, + end to − end.',
				'The strongest of these for small molecules is the **hydrogen bond**. It needs an H that is bonded to N, O or F. That is why water boils at 100 °C, but H_2S already at −60 °C.'
			]
		},
		{
			id: 'halogens',
			type: 'question',
			title: 'Why is iodine a solid?',
			hint: 'All three are nonpolar. Which pull is left, and what makes it stronger?',
			board: ['At room temperature, F_2 is a gas, Br_2 is a liquid and I_2 is a solid.'],
			options: [
				'Large molecules attract each other more',
				'The bond inside I_2 is the strongest',
				'I_2 molecules make hydrogen bonds',
				'I_2 molecules are the most polar'
			],
			answer: 0,
			why: 'Only dispersion forces act here, and I_2 has by far the most electrons. The bond inside I_2 is weak, but melting and boiling do not break it anyway.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Count again: how many groups are there, and how many atoms around P?',
			problem: 'The shape of PCl_3.\nP has 5 outer electrons.',
			lines: [
				'3 bonds use 3 electrons',
				'2 are left: 1 lone pair',
				'3 atoms: trigonal planar',
				'It is flat, so it is nonpolar'
			],
			answer: 2,
			fix: '4 groups, 3 atoms: trigonal pyramidal',
			why: 'The lone pair is a fourth group, and it pushes the three bonds down into a pyramid. So PCl_3 is polar. Only 3 groups without a lone pair are flat.'
		},
		{
			id: 'polar-bonds',
			type: 'question',
			title: 'Which molecule is nonpolar?',
			hint: 'Check two things. Are the outer atoms all the same? Does the middle atom have a lone pair?',
			board: ['Each of these molecules has polar bonds. In one of them the pulls cancel.'],
			options: ['CH_3Cl', 'NF_3', 'OF_2', 'CF_4'],
			answer: 3,
			why: 'Carbon has no lone pair, and all four F pull equally toward the corners. In CH_3Cl one atom is different. N and O have lone pairs, so NF_3 is a pyramid and OF_2 is bent.'
		},
		{
			id: 'ethanol',
			type: 'question',
			title: 'When does ethanol boil?',
			hint: 'Look for an H that is bonded to N, O or F.',
			board: [
				'Propane, C_3H_8, and ethanol, C_2H_5OH, have nearly the same mass. Propane boils at −42 °C.'
			],
			options: [
				'About as low: its mass is the same',
				'Much higher: it has an O–H group',
				'Much lower: it has fewer C atoms',
				'Much higher: its C–H bonds are strong'
			],
			answer: 1,
			why: 'The O–H lets ethanol molecules make hydrogen bonds with each other, so ethanol boils at 78 °C. Boiling breaks no C–H bonds, so their strength does not matter.'
		}
	]
} satisfies Lesson;
