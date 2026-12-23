import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/earth-science/1-rocks-and-plates',
	steps: [
		{
			id: 'rock-clues',
			type: 'card',
			title: 'A rock shows its past',
			body: [
				'You do not need to know the name of a rock. Look for a clue, then ask what could have made it.',
				'Melted rock that cools leaves crystals locked together, or glass: **igneous**. Sand, mud and shells pressed in layers make **sedimentary** rock.',
				'Heat and pressure can also change a solid rock without melting it. That is **metamorphic** rock, often with wavy bands.'
			],
			board: ['cooled → igneous', 'pressed → sedimentary', 'heated and squeezed → metamorphic']
		},
		{
			id: 'sort-rocks',
			type: 'sort',
			title: 'What made each rock?',
			hint: 'Look for the clue first: crystals or glass, loose pieces and shells, or a solid rock that changed.',
			groups: ['Igneous', 'Sedimentary', 'Metamorphic'],
			items: [
				{ text: 'Shells in layers', group: 1 },
				{ text: 'Lava that cooled', group: 0 },
				{ text: 'Limestone baked into marble', group: 2 },
				{ text: 'Sand grains stuck together', group: 1 },
				{ text: 'Natural glass', group: 0 },
				{ text: 'Wavy bands, never melted', group: 2 }
			],
			why: 'Shells and sand are loose pieces, so they were pressed together. Glass and lava rock were once melted. Marble was limestone that heat changed while it stayed solid.'
		},
		{
			id: 'crystal-size',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'An igneous rock has large crystals. How did it cool?',
			back: 'Slowly, deep underground',
			note: 'Crystals need time to grow. Granite cooled slowly. Lava at the surface cools fast, so basalt has tiny crystals.'
		},
		{
			id: 'plates',
			type: 'card',
			title: 'Places have clues too',
			picture: {
				alt: 'A cut through the ground. On the right, a plate under the sea moves left and bends down below the land. The bend makes a trench. Melted rock rises from just above the sinking plate to a volcano on land.',
				draw: [
					{
						line: [
							[2, 44],
							[20, 44],
							[31, 24],
							[42, 44],
							[62, 52]
						]
					},
					{
						line: [
							[98, 52],
							[62, 52],
							[22, 92]
						]
					},
					{
						line: [
							[98, 64],
							[67, 64],
							[39, 92]
						]
					},
					{
						line: [
							[31, 80],
							[31, 26]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[94, 74],
							[72, 74]
						],
						soft: true
					},
					{
						line: [
							[77, 70],
							[72, 74],
							[77, 78]
						],
						soft: true
					},
					{
						line: [
							[49.5, 47],
							[98, 47]
						],
						dashed: true,
						soft: true
					},
					{ label: 'volcano', at: [31, 15] },
					{ label: 'sea', at: [90, 39], soft: true },
					{ label: 'trench', at: [62, 39] }
				]
			},
			body: [
				'The outer shell of the Earth is broken into **plates** that move a few centimeters each year.',
				'Where they meet, an ocean plate can sink under the other one. That leaves a trench and a line of volcanoes. The Philippine Trench formed this way.',
				'Where plates move apart, melted rock fills the gap. Where they slide past each other, the ground breaks along a **fault**.'
			]
		},
		{
			id: 'slow-plates',
			type: 'slider',
			title: 'Move the plate 2 meters',
			hint: '2 meters is 200 centimeters. How far does the plate go in 5 years?',
			scene: 'level',
			params: {
				input: 'Time',
				inputUnit: 'years',
				output: 'Movement',
				outputUnit: 'cm',
				rule: 'direct',
				k: 8
			},
			label: 'Years',
			min: 0,
			max: 50,
			step: 5,
			start: 5,
			accept: { values: [25] },
			why: 'This plate moves 8 cm each year, and 200 ÷ 8 = 25. When a fault is stuck, that movement is stored for years. Then it slips in seconds, and that is an earthquake.'
		},
		{
			id: 'cut-road',
			type: 'question',
			title: 'What did the ground do?',
			hint: 'In which direction did the two halves of the road go?',
			board: [
				'After the 1990 Luzon earthquake, a straight road was cut in two. One half had moved several meters to the left. There was no gap and no volcano.'
			],
			options: [
				'The two sides moved apart',
				'The two sides slid past each other',
				'One side sank under the other',
				'Melted rock pushed the sides up'
			],
			answer: 1,
			why: 'A sideways shift means the sides slid along a fault. This was a part of the Philippine Fault. Sides that move apart leave a gap, and a sinking plate comes with a trench and volcanoes.'
		},
		{
			id: 'wind',
			type: 'card',
			title: 'Wind starts with heat',
			picture: {
				alt: 'Land on the left and sea on the right. Air rises over the warm land, moves out to sea high up, comes down over the cool sea, and blows back to the land along the ground.',
				draw: [
					{
						line: [
							[2, 80],
							[46, 80],
							[52, 86],
							[98, 86]
						]
					},
					{
						line: [
							[24, 66],
							[24, 32]
						]
					},
					{
						line: [
							[19, 38],
							[24, 32],
							[29, 38]
						]
					},
					{
						line: [
							[34, 24],
							[66, 24]
						],
						soft: true
					},
					{
						line: [
							[61, 19],
							[66, 24],
							[61, 29]
						],
						soft: true
					},
					{
						line: [
							[76, 32],
							[76, 66]
						],
						soft: true
					},
					{
						line: [
							[71, 60],
							[76, 66],
							[81, 60]
						],
						soft: true
					},
					{
						line: [
							[66, 72],
							[34, 72]
						]
					},
					{
						line: [
							[39, 67],
							[34, 72],
							[39, 77]
						]
					},
					{ label: 'wind', at: [50, 63] },
					{ label: 'low', at: [11, 48] },
					{ label: 'high', at: [91, 48] },
					{ label: 'warm land', at: [24, 91] },
					{ label: 'cool sea', at: [76, 94] }
				]
			},
			body: [
				'By day the sun heats land faster than the sea. The warm air over the land rises and leaves **low pressure** below.',
				'Cool, heavy air presses down on the sea: **high pressure**. Wind blows from high to low, so a cool breeze comes in from the sea.'
			]
		},
		{
			id: 'typhoon',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Why does a typhoon get weaker over land?',
			back: 'It has no more warm sea water',
			note: 'Warm water sends up moist air. That rising air feeds the storm and keeps the pressure in its center low.'
		},
		{
			id: 'amihan',
			type: 'question',
			title: 'Where does the wind go?',
			hint: 'Over which of the two does cool, heavy air press down?',
			board: [
				'In January, the land of northern Asia is much colder than the Pacific Ocean near us.'
			],
			options: [
				'To Asia, because wind comes from the sea',
				'To Asia, because warm air pushes harder',
				'Nowhere, because both places are cool',
				'To the ocean, because cold air sinks'
			],
			answer: 3,
			why: 'Cold land has high pressure, so the wind blows out to the warmer ocean. It reaches us from the northeast: the amihan. In the middle of the year Asia is warmer, and the wind turns into the habagat.'
		},
		{
			id: 'rock-with-holes',
			type: 'question',
			title: 'How was this rock made?',
			hint: 'There are two clues here. What do tiny crystals say about time?',
			board: [
				'A dark rock from the slope of a volcano has very tiny crystals and many small round holes.'
			],
			options: [
				'Lava cooled fast while gas bubbled out',
				'Magma cooled slowly deep underground',
				'Ash was pressed in layers under the sea',
				'Old rock was squeezed until it had bands'
			],
			answer: 0,
			why: 'Tiny crystals mean there was little time to grow, so it cooled at the surface. The round holes are bubbles of gas that were trapped. Slow cooling underground gives large crystals.'
		},
		{
			id: 'shells-on-top',
			type: 'question',
			title: 'Why are there shells?',
			hint: 'First ask where a rock with sea shells is made. Then ask what could move it.',
			board: [
				'Near the top of Mount Everest there is limestone with fossils of sea animals. Two plates, both carrying land, meet there.'
			],
			options: [
				'The sea once covered the highest mountains',
				'A volcano threw rock from the sea floor up',
				'The plates pushed up an old sea floor',
				'The limestone formed there from melted rock'
			],
			answer: 2,
			why: 'Limestone with sea fossils forms on a sea floor. The plates then pushed those layers up into mountains. Land is too light to sink like an ocean plate, so it folds and rises. The sea was never that high.'
		}
	]
} satisfies Lesson;
