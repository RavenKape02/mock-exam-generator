import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/7-cell-membrane',
	steps: [
		{
			id: 'border',
			type: 'card',
			title: 'Who may cross?',
			picture: {
				alt: 'A cell membrane made of two layers runs from top to bottom. There are many oxygen dots on the left side and few on the right side. An arrow goes through the membrane from left to right.',
				draw: [
					{
						line: [
							[46, 8],
							[46, 80]
						]
					},
					{
						line: [
							[54, 8],
							[54, 80]
						]
					},
					{ circle: [12, 16, 1.6], filled: true },
					{ circle: [26, 12, 1.6], filled: true },
					{ circle: [36, 24, 1.6], filled: true },
					{ circle: [16, 32, 1.6], filled: true },
					{ circle: [28, 40, 1.6], filled: true },
					{ circle: [10, 48, 1.6], filled: true },
					{ circle: [36, 56, 1.6], filled: true },
					{ circle: [22, 64, 1.6], filled: true },
					{ circle: [12, 74, 1.6], filled: true },
					{ circle: [34, 74, 1.6], filled: true },
					{ circle: [70, 24, 1.6], filled: true },
					{ circle: [86, 50, 1.6], filled: true },
					{ circle: [68, 70, 1.6], filled: true },
					{
						line: [
							[38, 45],
							[64, 45]
						]
					},
					{
						line: [
							[59.9, 42.2],
							[64, 45],
							[59.9, 47.8]
						]
					},
					{ label: 'many', at: [24, 90] },
					{ label: 'few', at: [76, 90] }
				]
			},
			body: [
				'A cell membrane is two thin layers of fat-like molecules with proteins in between. Small molecules with no charge, such as oxygen and CO_2, slip right through.',
				'Particles always move at random. So more of them leave the crowded side than come back. This is **diffusion**: from many to few, with no energy from the cell.',
				'Big or charged particles, such as glucose and salt ions, are stopped by the fatty layers. They need a protein door.'
			]
		},
		{
			id: 'osmosis',
			type: 'card',
			title: 'Follow the water',
			picture: {
				alt: 'Three cells in three liquids. Hypertonic liquid: a small cell with arrows that point out. Isotonic liquid: a middle-sized cell with an arrow in and an arrow out. Hypotonic liquid: a large cell with arrows that point in.',
				draw: [
					{ circle: [27, 17, 8] },
					{
						line: [
							[37, 17],
							[48, 17]
						]
					},
					{
						line: [
							[44.7, 14.7],
							[48, 17],
							[44.7, 19.3]
						]
					},
					{
						line: [
							[17, 17],
							[6, 17]
						]
					},
					{
						line: [
							[9.3, 19.3],
							[6, 17],
							[9.3, 14.7]
						]
					},
					{ label: 'hypertonic', at: [74, 17] },
					{ circle: [27, 47, 11] },
					{
						line: [
							[41, 43],
							[51, 43]
						]
					},
					{
						line: [
							[47.7, 40.7],
							[51, 43],
							[47.7, 45.3]
						]
					},
					{
						line: [
							[51, 51],
							[41, 51]
						]
					},
					{
						line: [
							[44.3, 53.3],
							[41, 51],
							[44.3, 48.7]
						]
					},
					{ label: 'isotonic', at: [74, 47] },
					{ circle: [27, 82, 15] },
					{
						line: [
							[54, 82],
							[45, 82]
						]
					},
					{
						line: [
							[48.3, 84.3],
							[45, 82],
							[48.3, 79.7]
						]
					},
					{
						line: [
							[1, 82],
							[9, 82]
						]
					},
					{
						line: [
							[5.7, 79.7],
							[9, 82],
							[5.7, 84.3]
						]
					},
					{ label: 'hypotonic', at: [76, 82] }
				]
			},
			body: [
				'**Osmosis** is the diffusion of water through a membrane. Water goes to the side that has **more dissolved** in it, because there is less free water there.',
				'Three words compare the liquid with the cell. **Hypertonic**: more dissolved outside, so water leaves. **Hypotonic**: less outside, so water enters. **Isotonic**: the same, so nothing changes in total.'
			],
			board: ['hyper = more, hypo = less, iso = same']
		},
		{
			id: 'watch-salt',
			type: 'solve',
			title: 'Watch: cells in salty water',
			hint: 'Always compare the two sides first. The rest follows.',
			problem: 'A red blood cell is like 0.9% salt.\nIt is put into 3% salt water.',
			lines: [
				{ text: '3% outside, 0.9% inside', note: 'Compare the two sides' },
				{ text: 'The liquid is hypertonic', note: 'Hyper means more dissolved outside' },
				{ text: 'Water goes out', note: 'Water moves to the side with more dissolved' },
				{ text: 'The cell shrinks', note: 'It loses water, not salt' }
			]
		},
		{
			id: 'pure-water',
			type: 'solve',
			title: 'Now try pure water',
			problem: 'The same red blood cell\nis put into pure water.',
			lines: [
				{ text: '0% outside, 0.9% inside', note: 'Pure water has nothing dissolved' },
				{
					text: 'The liquid is hypotonic',
					note: 'Hypo means less dissolved outside',
					ask: {
						options: [
							'The liquid is hypotonic',
							'The liquid is hypertonic',
							'The liquid is isotonic',
							'The cell is hypotonic'
						],
						answer: 0,
						hint: 'Is there more or less dissolved outside than inside?',
						why: 'Outside has less dissolved, so the liquid is hypotonic to the cell. Seen from the other side, the cell is hypertonic to the water.'
					}
				},
				{
					text: 'Water enters, the cell bursts',
					note: 'It has no wall to hold it',
					ask: {
						options: [
							'Water leaves, the cell shrinks',
							'Salt leaves, the cell stays',
							'Water enters, the cell bursts',
							'Salt enters, the cell swells'
						],
						answer: 2,
						hint: 'On which side is more dissolved? Water goes there.',
						why: 'Water moves into the saltier cell until the thin membrane breaks. That is why a hospital drip is usually isotonic and never plain water.'
					}
				}
			]
		},
		{
			id: 'u-tube',
			type: 'question',
			title: 'Which side goes up?',
			hint: 'The sugar cannot cross. Which side pulls in water?',
			picture: {
				alt: 'A tube in the shape of a U with a membrane in the middle of the bottom. The left arm holds 5% sugar water and the right arm holds 1% sugar water. Both levels are the same.',
				draw: [
					{
						line: [
							[14, 18],
							[14, 84],
							[86, 84],
							[86, 18]
						]
					},
					{
						line: [
							[34, 18],
							[34, 64],
							[66, 64],
							[66, 18]
						]
					},
					{
						line: [
							[14, 36],
							[34, 36]
						],
						soft: true
					},
					{
						line: [
							[66, 36],
							[86, 36]
						],
						soft: true
					},
					{
						line: [
							[50, 64],
							[50, 84]
						],
						dashed: true
					},
					{ circle: [19, 44, 1.6], filled: true },
					{ circle: [28, 42, 1.6], filled: true },
					{ circle: [23, 51, 1.6], filled: true },
					{ circle: [30, 56, 1.6], filled: true },
					{ circle: [19, 60, 1.6], filled: true },
					{ circle: [26, 66, 1.6], filled: true },
					{ circle: [20, 73, 1.6], filled: true },
					{ circle: [31, 72, 1.6], filled: true },
					{ circle: [40, 78, 1.6], filled: true },
					{ circle: [43, 69, 1.6], filled: true },
					{ circle: [76, 50, 1.6], filled: true },
					{ circle: [64, 75, 1.6], filled: true },
					{ label: '5%', at: [24, 9] },
					{ label: '1%', at: [76, 9] },
					{ label: 'membrane', at: [50, 94], soft: true }
				]
			},
			board: ['Only water can pass through this membrane. What do we see after some hours?'],
			options: [
				'The right side goes up',
				'The left side goes up',
				'Both levels stay the same',
				'Sugar moves until it is 3% on each side'
			],
			answer: 1,
			why: 'Water moves to the 5% side, so the left level goes up and the right one goes down. The sugar is stopped by the membrane, so it never evens out.'
		},
		{
			id: 'kangkong',
			type: 'question',
			title: 'Soft kangkong gets crisp',
			hint: 'Which way does the water move? And what does a plant cell have that a blood cell does not?',
			board: [
				'You put soft, tired kangkong in a bowl of clean water. After an hour it is stiff and crisp. Why do its cells not burst?'
			],
			options: [
				'Water left the cells into the bowl',
				'Plant cells let no water in',
				'The water was isotonic to them',
				'The stiff cell wall pushes back'
			],
			answer: 3,
			why: 'Clean water is hypotonic, so water enters and each cell presses against its wall. The wall holds, and the plant gets stiff. In very salty water the reverse happens: the cells lose water and the plant goes limp.'
		},
		{
			id: 'doors-pumps',
			type: 'card',
			title: 'Doors and pumps',
			body: [
				'**Facilitated diffusion** goes through a protein door, still from many to few. It needs no energy. Glucose enters most cells this way.',
				'**Active transport** goes the other way, from few to many. A protein pumps the particles, and each push costs **ATP**, the molecule that carries energy in the cell.',
				'Very large things are wrapped in a piece of membrane and pulled in or pushed out. That costs energy too.'
			],
			board: ['many → few: no ATP', 'few → many: ATP']
		},
		{
			id: 'sort-ways',
			type: 'sort',
			title: 'How does it cross?',
			hint: 'First ask if it goes from few to many or is very large. If not, ask if it needs a door.',
			groups: ['Straight through', 'Protein door', 'Uses ATP'],
			items: [
				{ text: 'Oxygen, many to few', group: 0 },
				{ text: 'Glucose, many to few', group: 1 },
				{ text: 'Salt ions, few to many', group: 2 },
				{ text: 'CO_2 leaving a cell', group: 0 },
				{ text: 'White cell eats a germ', group: 2 },
				{ text: 'Salt ions, many to few', group: 1 }
			],
			why: 'Gases slip through the fatty layers. Glucose and ions need a door even when they move from many to few. Going from few to many, or swallowing a whole germ, costs ATP.'
		},
		{
			id: 'atp',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'ATP is like a charged battery. How does a cell get energy from it?',
			back: 'It breaks off one phosphate: ATP → ADP + phosphate',
			note: 'Respiration charges it again: ADP + phosphate → ATP. Nerve cells spend much of their ATP on pumps.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Compare the two sides, then follow the water.',
			problem: 'Why does salt keep\ndried fish from rotting?',
			lines: [
				'Salt is higher outside the bacteria',
				'So the outside is hypertonic',
				'So water enters the bacteria',
				'Dry bacteria cannot grow'
			],
			answer: 2,
			fix: 'So water leaves the bacteria',
			why: 'Water goes to the side with more dissolved, and that is the salty fish outside. Jam works the same way, with sugar in place of salt.'
		},
		{
			id: 'no-atp',
			type: 'question',
			title: 'The cell runs out of ATP',
			hint: 'Which of these moves from many to few on its own?',
			board: ['A poison stops a cell from making ATP. Which of these can still go on?'],
			options: [
				'Pumping sodium ions out',
				'Oxygen moving in',
				'Swallowing a germ',
				'Collecting ions from few to many'
			],
			answer: 1,
			why: 'Oxygen diffuses from many to few and costs nothing. The other three need ATP, so they stop. Without its pumps the cell slowly fills with ions and water, and it dies.'
		},
		{
			id: 'kamote-strips',
			type: 'question',
			title: 'Read the experiment',
			hint: 'In which liquid does the water going in equal the water going out?',
			board: [
				'Strips of kamote after one hour:',
				'in 0.2% salt: 8% heavier',
				'in 0.9% salt: same mass',
				'in 2% salt: 11% lighter'
			],
			options: [
				'The 0.9% liquid is isotonic',
				'The 0.2% liquid is hypertonic',
				'The 2% liquid is hypotonic',
				'Salt made the strips in 0.2% heavier'
			],
			answer: 0,
			why: 'No change in mass means as much water went in as came out, so 0.9% matches the kamote cells. In 0.2% salt the strips took in water, not salt, so that liquid is hypotonic.'
		}
	]
} satisfies Lesson;
