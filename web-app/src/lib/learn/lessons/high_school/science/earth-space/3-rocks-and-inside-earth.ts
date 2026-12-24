import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/earth-space/3-rocks-and-inside-earth',
	steps: [
		{
			id: 'inside',
			type: 'card',
			title: 'Four layers inside Earth',
			picture: {
				alt: 'Half of Earth, cut open. From the outside in: a thin crust, a thick mantle, the outer core, and a small inner core at the center.',
				draw: [
					{
						line: [
							[4, 4],
							[4, 96]
						]
					},
					{ arc: [4, 50, 46, 270, 90] },
					{ arc: [4, 50, 25, 270, 90] },
					{ arc: [4, 50, 9, 270, 90] },
					{
						line: [
							[28, 11],
							[57, 11]
						],
						soft: true
					},
					{
						line: [
							[24, 27],
							[57, 27]
						],
						soft: true
					},
					{
						line: [
							[20, 45],
							[57, 45]
						],
						soft: true
					},
					{
						line: [
							[8, 52],
							[57, 63]
						],
						soft: true
					},
					{ label: 'crust', at: [69, 11] },
					{ label: 'mantle', at: [73, 27] },
					{ label: 'outer core', at: [80, 45] },
					{ label: 'inner core', at: [80, 63] }
				]
			},
			body: [
				'We live on the **crust**, a thin shell of hard rock. Below it is the **mantle**, the thickest layer. Its rock is hot and mostly solid, but it flows very, very slowly.',
				'The **outer core** is liquid metal. The **inner core** is a ball of solid metal. Both are mostly iron.',
				'The deeper you go, the hotter it gets.'
			]
		},
		{
			id: 'go-deep',
			type: 'slider',
			title: 'Make it 100 °C hotter',
			hint: 'Each kilometer adds the same amount. How much does the first one add?',
			scene: 'level',
			params: {
				input: 'Depth',
				inputUnit: 'km',
				output: 'Hotter by',
				outputUnit: '°C',
				rule: 'direct',
				k: 25
			},
			label: 'How deep the hole goes',
			min: 0,
			max: 6,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: 'In many places the crust gets about 25 °C hotter with each kilometer, and 4 × 25 = 100. Near volcanoes it gets hot much faster. In Leyte, steam from hot rock below turns machines that make electricity.'
		},
		{
			id: 'solid-center',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'The inner core is the hottest layer. Why is it solid and not liquid?',
			back: 'The pressure there is too high for it to melt',
			note: 'All of the layers above press on it. Such a squeeze keeps the iron solid, even at more than 5,000 °C.'
		},
		{
			id: 'three-rocks',
			type: 'card',
			title: 'Ask how the rock was made',
			body: [
				'There are three types of rock. To find the type, do not look at the color. Ask what happened to it.',
				'Melted rock cooled and got hard: **igneous**. Sand, mud or shells were pressed in layers: **sedimentary**.',
				'An old rock was heated and squeezed, but did not melt: **metamorphic**. Marble is made this way from limestone.'
			],
			board: ['Cooled: igneous', 'Pressed: sedimentary', 'Heated, squeezed: metamorphic']
		},
		{
			id: 'sort-rocks',
			type: 'sort',
			title: 'Which type is it?',
			hint: 'Did it cool from melted rock, was it pressed from small pieces, or was it an older rock that changed?',
			groups: ['Igneous', 'Sedimentary', 'Metamorphic'],
			items: [
				{ text: 'Sandstone', group: 1 },
				{ text: 'Hardened lava', group: 0 },
				{ text: 'Marble', group: 2 },
				{ text: 'Limestone full of shells', group: 1 },
				{ text: 'Slate, from squeezed shale', group: 2 },
				{ text: 'Pumice from a volcano', group: 0 }
			],
			why: 'Pumice is lava that got hard with gas bubbles in it. That is why it is light. Shale is pressed mud, but heat and squeezing change it into slate.'
		},
		{
			id: 'rock-cycle',
			type: 'solve',
			title: 'Follow one rock',
			problem: 'Lava from a volcano cools.\nWhat can become of it\nover millions of years?',
			lines: [
				{ text: 'Now: igneous rock', note: 'Melted rock that cooled' },
				{ text: 'Rain breaks it into sand', note: 'Rivers carry the sand to the sea' },
				{
					text: 'Then: sedimentary rock',
					note: 'New layers press the sand below them',
					ask: {
						options: ['Then: igneous rock', 'Then: sedimentary rock', 'Then: metamorphic rock'],
						answer: 1,
						hint: 'More and more sand lies on top. What does its weight do?',
						why: 'Layers of sand were pressed and stuck together. Nothing melted here, and there was no great heat.'
					}
				},
				{ text: 'It sinks deep and gets hot', note: 'It is squeezed too, but it does not melt' },
				{
					text: 'Later: metamorphic rock',
					note: 'Heat and squeezing changed it',
					ask: {
						options: ['Later: sand again', 'Later: igneous rock', 'Later: metamorphic rock'],
						answer: 2,
						hint: 'The rock did not melt, and it did not break into pieces. Which type is left?',
						why: 'Heat and squeezing without melting make metamorphic rock. If it melts and cools, it is igneous again. This is the **rock cycle**: any type can turn into another.'
					}
				}
			]
		},
		{
			id: 'plates',
			type: 'card',
			title: 'The crust is in pieces',
			body: [
				'The crust and the top of the mantle form a hard shell. It is broken into large **plates**, which move a few centimeters each year.',
				'Most earthquakes and volcanoes are where two plates meet. Ask which way the plates move.',
				'When they push together, one often sinks below the other. Rock deep down there melts, rises and makes volcanoes. If both carry thick land, they fold up into high mountains.'
			],
			board: [
				'← →  new crust fills the gap',
				'→ ←  trench, volcanoes, mountains',
				'↑ ↓  they slide: earthquakes'
			]
		},
		{
			id: 'volcano-line',
			type: 'question',
			title: 'What do these plates do?',
			hint: 'Two clues: a trench and volcanoes. In which case on the last card do you get both?',
			board: [
				'A map shows a long, deep trench in the sea. Beside it is a line of islands with volcanoes.'
			],
			options: [
				'They move away from each other',
				'They slide past each other',
				'They stopped moving long ago',
				'One sinks below the other'
			],
			answer: 3,
			why: 'The trench is where the plate bends down. The volcanoes stand in a line above the place where rock melts. The Philippines has trenches and volcanoes like this on both sides.'
		},
		{
			id: 'quake',
			type: 'card',
			title: 'One quake, two numbers',
			picture: {
				alt: 'A cut through the ground. Deep down on a slanted crack is a dot marked focus, with circles around it. A dashed line goes straight up from it to a point on the surface marked epicenter.',
				draw: [
					{
						line: [
							[4, 28],
							[96, 28]
						]
					},
					{
						line: [
							[36, 28],
							[58, 94]
						]
					},
					{ circle: [47, 61, 2.5], filled: true },
					{ circle: [47, 61, 11], soft: true },
					{ circle: [47, 61, 20], soft: true },
					{
						line: [
							[47, 58],
							[47, 28]
						],
						dashed: true
					},
					{ circle: [47, 28, 2], filled: true },
					{ label: 'epicenter', at: [47, 17] },
					{ label: 'focus', at: [82, 61] },
					{ label: 'fault', at: [74, 88] },
					{
						line: [
							[70, 61],
							[51, 61]
						],
						soft: true
					}
				]
			},
			body: [
				'Rock on two sides of a crack, a **fault**, gets stuck. When it slips, the ground shakes. The slip starts at the **focus**. The point right above it is the **epicenter**.',
				'**Magnitude** tells how much energy came out. Each quake has one magnitude.',
				'**Intensity** tells how strong the shaking was in one place. It is different from town to town.'
			]
		},
		{
			id: 'two-towns',
			type: 'question',
			title: 'Why are they different?',
			hint: 'Which of the two numbers is about the whole quake, and which is about one place?',
			board: [
				'A quake has magnitude 6.5. Town A reports intensity 7 and town B reports intensity 3. The ground and houses are alike in both towns.'
			],
			options: [
				'Town B is farther from the quake',
				'There were two different quakes',
				'The magnitude was lower in town B',
				'Town B measured it much later'
			],
			answer: 0,
			why: 'The shaking gets weaker as it travels, so a far town feels less of the same quake. The magnitude is 6.5 for everyone. Only the intensity changes with the place.'
		},
		{
			id: 'find-fossil',
			type: 'question',
			title: 'Where can a fossil be?',
			hint: 'A leaf must be covered gently. What would great heat do to it?',
			board: [
				'A **fossil** is what is left of an old living thing in rock. Which rock is most likely to have the print of a leaf?'
			],
			options: [
				'Rock made from lava',
				'Rock made of pressed mud',
				'Rock that melted deep down',
				'Rock changed by great heat'
			],
			answer: 1,
			why: 'Mud can cover a leaf before it rots, and then slowly turn to rock. Melted rock burns the leaf. Great heat and squeezing wipe out the print.'
		},
		{
			id: 'sea-goes-out',
			type: 'question',
			title: 'What must you do?',
			hint: 'The quake moved the sea floor. The water that went out will come back.',
			board: [
				'You are at the beach. The ground shakes hard for a long time. Then the sea goes far out and the sea floor is bare.'
			],
			options: [
				'Wait there for a text alert',
				'Look for fish on the sea floor',
				'Go to high ground right away',
				'Stay under a strong table'
			],
			answer: 2,
			why: 'A quake under the sea can push up very large waves: a **tsunami**. The first ones may arrive in minutes, before any alert. A table helps only while the ground shakes.'
		}
	]
} satisfies Lesson;
