import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/2-plants',
	steps: [
		{
			id: 'four-parts',
			type: 'card',
			title: 'Four parts, four jobs',
			picture: {
				alt: 'A plant with its flower at the top, two leaves on the stem, and roots under the ground.',
				draw: [
					{
						line: [
							[4, 68],
							[96, 68]
						],
						soft: true
					},
					{
						line: [
							[50, 26],
							[50, 94]
						]
					},
					{
						line: [
							[50, 72],
							[32, 86]
						]
					},
					{
						line: [
							[50, 78],
							[66, 92]
						]
					},
					{ arc: [33.3, 61.9, 18.4, 239, 335] },
					{ arc: [40.7, 38.1, 18.4, 59, 155] },
					{ arc: [59.3, 30.1, 18.4, 25, 121] },
					{ arc: [66.7, 53.9, 18.4, 205, 301] },
					{ circle: [50, 16, 3.5], filled: true },
					{ circle: [50, 7.5, 5] },
					{ circle: [58, 13.4, 5] },
					{ circle: [55, 22.9, 5] },
					{ circle: [45, 22.9, 5] },
					{ circle: [42, 13.4, 5] },
					{ label: 'flower', at: [80, 15] },
					{ label: 'leaf', at: [14, 40] },
					{ label: 'stem', at: [64, 58] },
					{ label: 'root', at: [80, 84] }
				]
			},
			body: [
				'You know that leaves make the food. The other parts have jobs too.',
				'**Roots** hold the plant in the soil and take in water. **Flowers** make seeds.',
				'The **stem** holds the leaves up to the light. It is also a road: water goes up, and sugar goes from the leaves to all other parts.'
			]
		},
		{
			id: 'which-part-we-eat',
			type: 'sort',
			title: 'Which part do we eat?',
			hint: 'A part under the ground is not always a root. A part with buds, where new leaves grow, is a stem.',
			groups: ['Root', 'Stem', 'Leaf'],
			items: [
				{ text: 'Sugarcane', group: 1 },
				{ text: 'Carrot', group: 0 },
				{ text: 'Pechay', group: 2 },
				{ text: 'Potato: has buds', group: 1 },
				{ text: 'Malunggay', group: 2 },
				{ text: 'Radish', group: 0 }
			],
			why: 'The “eyes” of a potato are buds, so it is a thick stem that keeps food under the ground. Carrots and radishes are thick roots. Name a part by its job and its buds, not by its place.'
		},
		{
			id: 'droopy-seedling',
			type: 'question',
			title: 'Why does it droop?',
			hint: 'Which part was broken? Think of what that part takes in.',
			board: [
				'You pull up a tomato seedling and plant it in wet soil. Many thin roots broke. The next day its leaves hang down. Why?'
			],
			options: [
				'The leaves lost their food',
				'The new soil has no sugar',
				'Too little water gets in',
				'The stem takes in no light'
			],
			answer: 2,
			why: 'The thin ends of the roots take in the water. The soil is wet, but with few roots the plant cannot drink enough. That is why farmers move seedlings with the soil around the roots.'
		},
		{
			id: 'inside-a-flower',
			type: 'card',
			title: 'Look inside a flower',
			picture: {
				alt: 'A flower cut in half. In the middle is a tube with the stigma on top and the round ovary at the bottom. A thin stalk with an anther stands on each side, and petals are around them.',
				draw: [
					{ arc: [3.4, 72.8, 40.2, 285, 16] },
					{ arc: [52.6, 45.2, 40.2, 105, 196] },
					{ arc: [47.4, 45.2, 40.2, 344, 75] },
					{ arc: [96.6, 72.8, 40.2, 164, 255] },
					{ circle: [50, 74, 9] },
					{ circle: [47, 74, 1.5], filled: true },
					{ circle: [53, 74, 1.5], filled: true },
					{
						line: [
							[50, 65],
							[50, 32]
						]
					},
					{
						line: [
							[43, 30],
							[50, 32],
							[57, 30]
						]
					},
					{
						line: [
							[43, 66],
							[34, 34]
						],
						soft: true
					},
					{
						line: [
							[57, 66],
							[66, 34]
						],
						soft: true
					},
					{ circle: [34, 31, 3], filled: true, soft: true },
					{ circle: [66, 31, 3], filled: true, soft: true },
					{
						line: [
							[50, 83],
							[50, 98]
						]
					},
					{ label: 'stigma', at: [47, 17] },
					{ label: 'anther', at: [83, 20] },
					{ label: 'petal', at: [12, 26] },
					{ label: 'ovary', at: [78, 88] },
					{
						line: [
							[59, 78],
							[67, 84]
						],
						soft: true
					}
				]
			},
			body: [
				'The **anther** makes a yellow dust called pollen. The **stigma** is sticky and catches pollen.',
				'The **ovary** at the bottom holds tiny egg cells. Bright **petals** call insects.',
				'When pollen lands on a stigma, that is **pollination**.'
			]
		},
		{
			id: 'flower-to-fruit',
			type: 'solve',
			title: 'From flower to fruit',
			problem: 'A bee visits eggplant flowers.\nHow do we get an eggplant?',
			lines: [
				{ text: 'Pollen sticks to the bee', note: 'It touched the anther to get food' },
				{
					text: 'Pollen lands on the stigma',
					note: 'This is pollination, in the next flower',
					ask: {
						options: [
							'Pollen lands on the stigma',
							'Pollen lands on the petals',
							'Pollen falls to the roots'
						],
						answer: 0,
						hint: 'Which part of the next flower is sticky?',
						why: 'Only the stigma leads to the eggs. Petals call the bee, but pollen that falls on them does nothing.'
					}
				},
				{ text: 'It joins an egg cell inside', note: 'Now a seed can grow' },
				{
					text: 'The ovary becomes the fruit',
					note: 'The petals dry up and fall',
					ask: {
						options: [
							'The petals become the fruit',
							'The pollen becomes the fruit',
							'The ovary becomes the fruit'
						],
						answer: 2,
						hint: 'Cut an eggplant. The seeds are inside. Which part held the eggs?',
						why: 'The eggs become the seeds, and the ovary around them grows into the fruit. So a fruit is a grown ovary with seeds inside.'
					}
				}
			]
		},
		{
			id: 'corn-flower',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Corn flowers have no bright petals and no sweet juice. What carries their pollen?',
			back: 'The wind',
			note: 'Wind does not look for color or smell. Bright petals and sweet juice are for insects, birds and bats.'
		},
		{
			id: 'no-more-bees',
			type: 'question',
			title: 'What will be less?',
			hint: 'Which job in the flower does a bee help with? What comes after that?',
			board: [
				'A strong spray kills the bees around a farm. The squash plants stay healthy and have many flowers. What will the farmer get less of?'
			],
			options: ['Leaves', 'Fruits', 'Roots', 'Stems'],
			answer: 1,
			why: 'Squash needs insects to carry its pollen. With no pollination, the flowers dry up and no fruit grows. The leaves and roots can still do their jobs.'
		},
		{
			id: 'one-or-two',
			type: 'card',
			title: 'One seed leaf or two?',
			picture: {
				alt: 'Two leaves. The first has long lines side by side. The second has a middle line with branches that join like a net.',
				draw: [
					{
						line: [
							[28, 90],
							[28, 8]
						]
					},
					{
						line: [
							[74, 90],
							[74, 8]
						]
					},
					{ arc: [-15.3, 44, 56.3, 320, 40] },
					{ arc: [71.3, 44, 56.3, 140, 220] },
					{ arc: [-44, 44, 80.5, 333, 27], soft: true },
					{ arc: [100, 44, 80.5, 153, 207], soft: true },
					{ arc: [-132, 44, 164, 347, 13], soft: true },
					{ arc: [188, 44, 164, 167, 193], soft: true },
					{ arc: [44.4, 44, 46.6, 309, 51] },
					{ arc: [103.6, 44, 46.6, 129, 231] },
					{
						line: [
							[88, 57],
							[74, 70],
							[60, 57]
						],
						soft: true
					},
					{
						line: [
							[89, 41],
							[74, 54],
							[59, 41]
						],
						soft: true
					},
					{
						line: [
							[86.5, 26],
							[74, 38],
							[61.5, 26]
						],
						soft: true
					},
					{
						line: [
							[81, 63.5],
							[82, 47]
						],
						soft: true
					},
					{
						line: [
							[67, 63.5],
							[66, 47]
						],
						soft: true
					},
					{
						line: [
							[82, 47],
							[80, 32]
						],
						soft: true
					},
					{
						line: [
							[66, 47],
							[68, 32]
						],
						soft: true
					},
					{ label: 'one', at: [10, 90] },
					{ label: 'two', at: [56, 90] }
				]
			},
			body: [
				'A seed holds a baby plant with its first leaves, called **seed leaves**. A grain of corn has one. A monggo seed has two, so it opens in halves.',
				'You can tell without the seed. Check the leaf lines, the petals and the roots.'
			],
			board: [
				'One: long lines, petals in 3s, many thin roots',
				'Two: a net, petals in 4s or 5s, one main root'
			]
		},
		{
			id: 'sort-seed-leaves',
			type: 'sort',
			title: 'How many seed leaves?',
			hint: 'Think of a leaf of each plant. Are its lines side by side, or do they make a net?',
			groups: ['One', 'Two'],
			items: [
				{ text: 'Guava', group: 1 },
				{ text: 'Bamboo', group: 0 },
				{ text: 'Banana', group: 0 },
				{ text: 'Papaya', group: 1 },
				{ text: 'Lemongrass', group: 0 },
				{ text: 'Peanut', group: 1 }
			],
			why: 'Bamboo is a tall grass, and all grasses have leaves with long lines. In a banana leaf the lines run side by side from the middle to the edge. A peanut opens in halves: these are its two seed leaves.'
		},
		{
			id: 'mystery-plant',
			type: 'question',
			title: 'What is under the ground?',
			hint: 'First decide: one seed leaf or two? Use both clues.',
			board: [
				'A plant has 5 petals, and the lines in its leaves make a net. What will you most likely find when you dig?'
			],
			options: [
				'Many thin roots, all the same',
				'No roots, only a stem',
				'Three roots of the same size',
				'One main root with branches'
			],
			answer: 3,
			why: 'Five petals and a net are both clues for two seed leaves. Plants like that most often have one main root. Many thin roots go with long leaf lines and petals in 3s.'
		},
		{
			id: 'bend-to-light',
			type: 'card',
			title: 'Plants move by growing',
			picture: {
				alt: 'A plant in a pot. Light comes from the right, and the stem bends to the right.',
				draw: [
					{
						line: [
							[24, 72],
							[56, 72],
							[51, 96],
							[29, 96]
						],
						closed: true
					},
					{
						line: [
							[40, 72],
							[40, 54],
							[42, 44],
							[47, 35],
							[55, 28],
							[64, 24]
						]
					},
					{ circle: [86, 14, 7] },
					{ arc: [73.8, 24.2, 9.8, 89, 181] },
					{ arc: [64.2, 33.8, 9.8, 269, 1] },
					{ arc: [30.1, 46.6, 12.2, 240, 348] },
					{ arc: [35.9, 33.4, 12.2, 60, 168] },
					{ arc: [46.6, 20.2, 11.5, 298, 43] },
					{ arc: [60.4, 17.8, 11.5, 118, 223] },
					{
						line: [
							[77, 19],
							[72, 22]
						],
						soft: true
					},
					{ label: 'light', at: [86, 32] }
				]
			},
			body: [
				'A plant beside a window bends to the light. The side of the stem in the shade grows longer, and this pushes the tip over.',
				'Stems grow toward light and away from the pull of the Earth. Roots grow down, with the pull. So each part goes where it can do its job.'
			]
		},
		{
			id: 'fallen-pot',
			type: 'question',
			title: 'The pot fell over',
			hint: 'Which way does a stem grow, and which way does a root grow?',
			picture: {
				alt: 'A pot lies on its side on the ground. The stem points to the right, flat above the ground.',
				draw: [
					{
						line: [
							[4, 78],
							[96, 78]
						],
						soft: true
					},
					{
						line: [
							[14, 50],
							[40, 44],
							[40, 78],
							[14, 72]
						],
						closed: true
					},
					{
						line: [
							[40, 61],
							[82, 61]
						]
					},
					{ arc: [59.1, 48, 13, 351, 95] },
					{ arc: [70.9, 59, 13, 171, 275] },
					{ arc: [76.6, 61.4, 12.6, 88, 182] },
					{ arc: [64.4, 73.6, 12.6, 268, 2] },
					{ arc: [87.5, 52.6, 10, 32, 123] },
					{ arc: [90.5, 66.4, 10, 212, 303] }
				]
			},
			board: [
				'A potted plant falls on its side outside. Nobody picks it up for two weeks. How will the new parts grow?'
			],
			options: [
				'Stem up, roots down',
				'Stem and roots both up',
				'Stem flat, roots flat',
				'Stem down, roots up'
			],
			answer: 0,
			why: 'The stem still grows toward the light, and the roots still grow down. Only the new parts bend. The old part of the stem stays flat.'
		}
	]
} satisfies Lesson;
