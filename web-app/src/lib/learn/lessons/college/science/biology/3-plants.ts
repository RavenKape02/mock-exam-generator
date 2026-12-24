import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/3-plants',
	steps: [
		{
			id: 'two-pipes',
			type: 'card',
			title: 'Two sets of pipes',
			picture: {
				alt: 'A plant with two tubes in its stem. In the xylem an arrow goes up from the roots to the leaf. In the phloem an arrow goes from the leaf down to the roots. Small arrows show water vapor that leaves the leaf.',
				draw: [
					{
						line: [
							[4, 70],
							[96, 70]
						],
						soft: true
					},
					{
						line: [
							[42, 70],
							[42, 28]
						]
					},
					{
						line: [
							[58, 70],
							[58, 28]
						]
					},
					{
						line: [
							[42, 70],
							[26, 92]
						]
					},
					{
						line: [
							[50, 72],
							[50, 94]
						]
					},
					{
						line: [
							[58, 70],
							[74, 92]
						]
					},
					{
						line: [
							[58, 28],
							[70, 14],
							[92, 12],
							[84, 26],
							[58, 40]
						]
					},
					{
						line: [
							[42, 28],
							[46, 20],
							[58, 28]
						]
					},
					{
						line: [
							[47, 66],
							[47, 34]
						]
					},
					{
						line: [
							[44.2, 38.1],
							[47, 34],
							[49.8, 38.1]
						]
					},
					{
						line: [
							[53, 34],
							[53, 66]
						],
						soft: true
					},
					{
						line: [
							[55.8, 61.9],
							[53, 66],
							[50.2, 61.9]
						],
						soft: true
					},
					{
						line: [
							[80, 8],
							[84, 1]
						],
						soft: true
					},
					{
						line: [
							[81.3, 2.3],
							[84, 1],
							[84.2, 4]
						],
						soft: true
					},
					{
						line: [
							[90, 9],
							[95, 3]
						],
						soft: true
					},
					{
						line: [
							[92.1, 3.8],
							[95, 3],
							[94.7, 6]
						],
						soft: true
					},
					{ label: 'xylem', at: [26, 48] },
					{ label: 'phloem', at: [76, 54], soft: true },
					{ label: 'leaf', at: [76, 20] },
					{ label: 'soil', at: [12, 79], soft: true }
				]
			},
			body: [
				'A plant has no heart, so it uses other pushes and pulls. **Xylem** carries water and minerals from the roots, and it only goes up.',
				'Leaves lose water vapor through tiny pores, the **stomata**. This loss is **transpiration**. Each water molecule that leaves pulls the next one up the xylem.',
				'**Phloem** carries sugar from where it is made to where it is needed: down to a root, or up to a fruit.'
			]
		},
		{
			id: 'fan',
			type: 'question',
			title: 'What moves more water?',
			hint: 'The pull starts at the leaf. What makes water leave a wet surface faster?',
			board: [
				'Four equal pechay plants stand in water. In which place does the water in the xylem rise the fastest?'
			],
			options: [
				'A cool, humid bathroom',
				'A dark, closed box',
				'A warm, dry, windy porch',
				'A shady spot after rain'
			],
			answer: 2,
			why: 'Warm, dry, moving air takes vapor away from the leaves quickly, so the pull on the xylem is stronger. It is like laundry: it dries slowly in humid or still air. In the dark, most stomata close.'
		},
		{
			id: 'ringed-tree',
			type: 'question',
			title: 'A ring cut from a tree',
			hint: 'The bark holds the phloem. The wood inside is the xylem. Which of the two is cut?',
			board: [
				'A farmer cuts a full ring of bark from the trunk of a mango tree. The wood is not hurt. Weeks later, what do we see?'
			],
			options: [
				'Leaves dry up on the first day',
				'The trunk swells above the ring',
				'The trunk swells below the ring',
				'The roots grow faster than before'
			],
			answer: 1,
			why: 'The ring cuts the phloem, so sugar from the leaves piles up above it. Water still rises in the wood, so the leaves stay fresh at first. Later the roots starve, and the tree can die.'
		},
		{
			id: 'flower',
			type: 'card',
			title: 'From flower to fruit',
			picture: {
				alt: 'A flower cut in half. In the center, a pistil with a stigma on top, a style, and an ovary with two ovules at the bottom. Beside it, a stamen with an anther on top.',
				draw: [
					{
						line: [
							[42, 26],
							[46, 22],
							[54, 22],
							[58, 26],
							[54, 29],
							[54, 54],
							[62, 64],
							[62, 78],
							[54, 86],
							[46, 86],
							[38, 78],
							[38, 64],
							[46, 54],
							[46, 29]
						],
						closed: true
					},
					{ circle: [46, 70, 3.6] },
					{ circle: [54, 74, 3.6] },
					{
						line: [
							[66, 84],
							[76, 42]
						]
					},
					{ circle: [77, 37, 5] },
					{
						line: [
							[50, 86],
							[50, 97]
						]
					},
					{ label: 'stigma', at: [50, 13] },
					{ label: 'ovary', at: [21, 86] },
					{ label: 'anther', at: [78, 25] },
					{ label: 'ovules', at: [15, 64] },
					{
						line: [
							[29, 65],
							[42, 69]
						],
						soft: true
					}
				]
			},
			body: [
				'Pollen is made in the **anther**. **Pollination** is only the trip of pollen from an anther to a **stigma**, by wind, insects or hand.',
				'Then a tube grows from the pollen down to an ovule, and a sperm cell joins the egg: **fertilization**.',
				'After that, each **ovule** becomes a seed and the **ovary** becomes the fruit.'
			]
		},
		{
			id: 'papaya',
			type: 'solve',
			title: 'Read a fruit backward',
			problem: 'A papaya fruit has 400 seeds.\nIt grew from one flower.\nWhat happened there?',
			lines: [
				{ text: 'The fruit was 1 ovary', note: 'The ovary becomes the fruit' },
				{
					text: 'It held at least 400 ovules',
					note: 'Each seed was one ovule',
					ask: {
						options: [
							'It held at least 400 ovules',
							'It held at least 400 ovaries',
							'It held at least 400 stigmas',
							'It held at least 400 anthers'
						],
						answer: 0,
						hint: 'Which part of the flower turns into a seed?',
						why: 'Each seed comes from one ovule, and all of them sat in one ovary. “At least”, because an ovule that was not fertilized does not become a full seed.'
					}
				},
				{
					text: '400 pollen grains did their job',
					note: 'One pollen tube for each ovule',
					ask: {
						options: [
							'1 pollen grain did the job',
							'200 pollen grains did their job',
							'800 pollen grains did their job',
							'400 pollen grains did their job'
						],
						answer: 3,
						hint: 'Each tube reaches one ovule only.',
						why: 'Every ovule needs its own pollen tube, so 400 seeds need 400 grains. That is why a flower with too little pollen gives a small fruit with few seeds.'
					}
				}
			]
		},
		{
			id: 'seed-leaves',
			type: 'card',
			title: 'Monocot or dicot?',
			picture: {
				alt: 'Two leaves. The monocot leaf is long, and its veins run side by side. The dicot leaf is wide, with one main vein and branches that form a net.',
				draw: [
					{
						line: [
							[24, 84],
							[12, 60],
							[14, 34],
							[24, 10],
							[34, 34],
							[36, 60],
							[24, 84]
						],
						closed: true
					},
					{
						line: [
							[24, 89],
							[24, 10]
						],
						soft: true
					},
					{
						line: [
							[24, 84],
							[18, 60],
							[19, 36],
							[24, 10]
						],
						soft: true
					},
					{
						line: [
							[24, 84],
							[30, 60],
							[29, 36],
							[24, 10]
						],
						soft: true
					},
					{
						line: [
							[74, 84],
							[56, 66],
							[54, 44],
							[62, 24],
							[74, 10],
							[86, 24],
							[94, 44],
							[92, 66]
						],
						closed: true
					},
					{
						line: [
							[74, 89],
							[74, 10]
						],
						soft: true
					},
					{
						line: [
							[74, 72],
							[57, 56]
						],
						soft: true
					},
					{
						line: [
							[74, 72],
							[91, 56]
						],
						soft: true
					},
					{
						line: [
							[74, 54],
							[56, 38]
						],
						soft: true
					},
					{
						line: [
							[74, 54],
							[92, 38]
						],
						soft: true
					},
					{
						line: [
							[74, 36],
							[63, 24]
						],
						soft: true
					},
					{
						line: [
							[74, 36],
							[85, 24]
						],
						soft: true
					},
					{
						line: [
							[64, 62.5],
							[66, 47]
						],
						soft: true
					},
					{
						line: [
							[84, 62.5],
							[82, 47]
						],
						soft: true
					},
					{
						line: [
							[65, 46],
							[68, 30]
						],
						soft: true
					},
					{
						line: [
							[83, 46],
							[80, 30]
						],
						soft: true
					},
					{ label: 'monocot', at: [24, 96] },
					{ label: 'dicot', at: [74, 96] }
				]
			},
			body: [
				'Flowering plants have two big groups. A **monocot** has one seed leaf, veins that run side by side, flower parts in threes and a bunch of thin roots. Grasses and palms are monocots.',
				'A **dicot** has two seed leaves, veins like a net, flower parts in fours or fives and one main root.'
			],
			board: ['mono = one, di = two seed leaves']
		},
		{
			id: 'mono-or-di',
			type: 'sort',
			title: 'Sort them by one clue',
			hint: 'Look for one clue in each: the seed, the veins, the roots, the petals or the kind of plant.',
			groups: ['Monocot', 'Dicot'],
			items: [
				{ text: 'Sugarcane, straight veins', group: 0 },
				{ text: 'Mongo seed, two halves', group: 1 },
				{ text: 'Bunch of thin roots', group: 0 },
				{ text: 'Okra flower, 5 petals', group: 1 },
				{ text: 'Nipa palm', group: 0 },
				{ text: 'Main root, like a radish', group: 1 }
			],
			why: 'One clue is often enough, because the clues come together. Nipa is a palm, so it is a monocot, like banana and onion. The two halves of a mongo seed are its two seed leaves.'
		},
		{
			id: 'hormones',
			type: 'card',
			title: 'Know a hormone by its job',
			body: [
				'A plant has no nerves, so its parts send chemical messages: **hormones**. Learn each one by its job.',
				'**Auxin** makes shoot cells grow longer. **Gibberellin** makes stems tall and wakes up seeds. **Cytokinin** makes cells divide and keeps leaves young.',
				'**Ethylene** is a gas that ripens fruit. **Abscisic acid** is the stress signal: it closes the stomata in a dry spell and keeps seeds asleep.'
			],
			board: [
				'auxin → longer cells',
				'gibberellin → tall stems',
				'cytokinin → more cells',
				'ethylene → ripe fruit',
				'abscisic acid → wait, save water'
			]
		},
		{
			id: 'dry-week',
			type: 'question',
			title: 'A week with no rain',
			hint: 'Which job does the plant need now: grow, divide, ripen or save?',
			board: [
				'A corn field has had no water for a week. Which hormone rises in the leaves, and what does it do?'
			],
			options: [
				'Ethylene, which ripens the corn early',
				'Auxin, which makes the leaves longer',
				'Gibberellin, which wakes up the seeds',
				'Abscisic acid, which closes the stomata'
			],
			answer: 3,
			why: 'Abscisic acid closes the stomata, so the plant loses less water. There is a price: with closed pores less CO_2 comes in, so the plant makes less sugar.'
		},
		{
			id: 'tropisms',
			type: 'card',
			title: 'Growing toward or away',
			picture: {
				alt: 'A shoot in a pot bends to the right, toward a lamp. Dots on the left, shaded side of the stem mark the auxin.',
				draw: [
					{
						line: [
							[22, 74],
							[50, 74],
							[46, 94],
							[26, 94]
						],
						closed: true
					},
					{
						line: [
							[32, 74],
							[32, 46],
							[38, 30],
							[54, 20]
						]
					},
					{
						line: [
							[40, 74],
							[40, 50],
							[45, 38],
							[58, 28]
						]
					},
					{
						line: [
							[54, 20],
							[58, 28]
						]
					},
					{ circle: [33.5, 60, 1.4], filled: true },
					{ circle: [33.5, 51, 1.4], filled: true },
					{ circle: [36, 42, 1.4], filled: true },
					{ circle: [40, 34, 1.4], filled: true },
					{ circle: [86, 22, 7] },
					{
						line: [
							[74, 22],
							[66, 22]
						],
						soft: true
					},
					{
						line: [
							[76, 30],
							[69, 35]
						],
						soft: true
					},
					{
						line: [
							[76, 14],
							[69, 9]
						],
						soft: true
					},
					{ label: 'light', at: [86, 38] },
					{ label: 'auxin', at: [16, 46] }
				]
			},
			body: [
				'A **tropism** is growth with a direction. Light hits one side of a shoot, and auxin moves to the **shaded** side. Cells there grow longer, so the shoot bends toward the light.',
				'Toward is positive and away is negative. **Photo-** is light, **gravi-** is gravity, **thigmo-** is touch.',
				'In roots, much auxin does the opposite: it slows growth.'
			]
		},
		{
			id: 'fallen-pot',
			type: 'question',
			title: 'The pot fell over',
			hint: 'Gravity pulls auxin to the lower side. What does it do in a stem, and what in a root?',
			board: [
				'A potted sili plant falls on its side in a dark room. After some days its stem and its root have both bent. How?'
			],
			options: [
				'Stem down, root down',
				'Stem up, root down',
				'Stem down, root up',
				'Both keep growing sideways'
			],
			answer: 1,
			why: 'Auxin collects on the lower side. There it makes stem cells longer, so the stem turns up. In the root it slows growth, so the root turns down. It is gravitropism, since there was no light.'
		},
		{
			id: 'cut-tip',
			type: 'question',
			title: 'Who senses the light?',
			hint: 'Only one shoot differs in a way that matters. What is missing there?',
			board: [
				'Light comes from the right.',
				'1: normal shoot. It bends right.',
				'2: tip under a dark cap. It stays straight.',
				'3: dark cover lower down, tip free. It bends right.'
			],
			options: [
				'The roots sense the light',
				'The whole stem senses the light',
				'The tip senses the light',
				'The lower stem senses the light'
			],
			answer: 2,
			why: 'The shoot bends only when light reaches the tip. The tip senses it and sends auxin down, and the bend happens lower, where cells grow longer. So sensing and bending are in different places.'
		}
	]
} satisfies Lesson;
