import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/force-motion-energy/3-heat',
	steps: [
		{
			id: 'hot-to-cold',
			type: 'card',
			title: 'Heat goes from hot to cold',
			body: [
				'**Heat** is energy that moves from a hotter thing to a colder one. It never goes the other way by itself.',
				'You hold ice and your hand feels cold. No cold comes out of the ice. Heat goes out of your hand.',
				'Heat keeps moving until both things have the same temperature.'
			],
			board: ['hot → cold', 'until both are the same']
		},
		{
			id: 'three-ways',
			type: 'card',
			title: 'Three ways heat can move',
			picture: {
				alt: 'A fire. 1: a metal rod with one end in the fire. 2: an arrow going up from the flames. 3: wavy lines going out to the side.',
				draw: [
					{
						line: [
							[44, 86],
							[36, 74],
							[40, 60],
							[46, 66],
							[52, 46],
							[60, 64],
							[64, 58],
							[68, 74],
							[60, 86]
						],
						closed: true
					},
					{
						line: [
							[32, 90],
							[72, 90]
						]
					},
					{
						line: [
							[46, 74],
							[6, 58]
						]
					},
					{
						line: [
							[52, 38],
							[52, 10]
						]
					},
					{
						line: [
							[46, 17],
							[52, 10],
							[58, 17]
						]
					},
					{
						line: [
							[74, 64],
							[78, 60],
							[82, 64],
							[86, 60],
							[90, 64],
							[94, 60]
						]
					},
					{
						line: [
							[74, 76],
							[78, 72],
							[82, 76],
							[86, 72],
							[90, 76],
							[94, 72]
						]
					},
					{ label: '1', at: [14, 48] },
					{ label: '2', at: [66, 18] },
					{ label: '3', at: [84, 48] }
				]
			},
			body: [
				'1. **Conduction**: heat goes through a thing, or into one that touches it. The rod gets hot from end to end.',
				'2. **Convection**: a hot liquid or gas moves and takes the heat with it. Hot air rises, and cooler air takes its place.',
				'3. **Radiation**: heat goes out as rays, like light. It needs no material, so it can even cross empty space.'
			]
		},
		{
			id: 'watch-pot',
			type: 'solve',
			title: 'Watch: a pot of soup',
			hint: 'Ask in this order: Do they touch? Does a liquid or gas move? If not, it is rays.',
			problem: 'A pot of soup is on\na hot electric plate.\nHow does heat move?',
			lines: [
				{ text: 'Plate to pot: conduction', note: 'They touch, and nothing flows' },
				{ text: 'Up in the soup: convection', note: 'Hot soup rises, cooler soup sinks' },
				{
					text: 'To a hand beside it: radiation',
					note: 'No touch, and hot air goes up, not sideways'
				}
			]
		},
		{
			id: 'tin-roof',
			type: 'solve',
			title: 'Now a metal roof at noon',
			problem: 'The Sun heats a metal roof.\nThe room gets hot.',
			lines: [
				{
					text: 'Sun to roof: radiation',
					note: 'Most of the way is empty space',
					ask: {
						options: [
							'Sun to roof: conduction',
							'Sun to roof: radiation',
							'Sun to roof: convection'
						],
						answer: 1,
						hint: 'What is there between the Sun and Earth?',
						why: 'Most of the way is empty space. Nothing touches and nothing can flow there, so only rays can bring the heat.'
					}
				},
				{
					text: 'In the metal: conduction',
					note: 'The metal itself does not move',
					ask: {
						options: [
							'In the metal: conduction',
							'In the metal: radiation',
							'In the metal: convection'
						],
						answer: 0,
						hint: 'The heat goes from the top of the metal to the bottom. Does the metal flow?',
						why: 'The heat passes from one bit of metal to the next, and each bit stays in its place. A solid cannot flow, so there is no convection in it.'
					}
				}
			]
		},
		{
			id: 'sort-ways',
			type: 'sort',
			title: 'Which way is it?',
			hint: 'Do they touch? Does a liquid or gas move? If neither, think of rays.',
			groups: ['Conduction', 'Convection', 'Radiation'],
			items: [
				{ text: 'A hot iron presses a shirt', group: 0 },
				{ text: 'Sunlight warms your face', group: 2 },
				{ text: 'Warm air rises to the ceiling', group: 1 },
				{ text: 'A hot pan burns your finger', group: 0 },
				{ text: 'A lamp warms your hand below it', group: 2 },
				{ text: 'Hot oil rises in a deep pot', group: 1 }
			],
			why: 'The iron and the pan touch what they heat. The air and the oil move and take the heat with them. Hot air from the lamp goes up, so the heat below it comes as rays.'
		},
		{
			id: 'conductors',
			type: 'card',
			title: 'Fast and slow materials',
			body: [
				'Heat goes fast through metals. They are good **conductors**. That is why pots are made of metal.',
				'Heat goes slowly through wood, plastic, cloth and air. They are **insulators**. That is why many pots have a plastic or wooden handle.',
				'An insulator does not make heat or cold. It only slows heat down, in both directions.'
			],
			board: ['Conductor: lets heat pass', 'Insulator: slows it down']
		},
		{
			id: 'heat-or-temperature',
			type: 'card',
			title: 'Heat is not temperature',
			body: [
				'**Temperature** tells how hot a thing is. We measure it in °C. Heat is energy, and we can measure it in kilojoules (kJ).',
				'Take a cup and a full pail of water, both at 30 °C. To get both to 40 °C, the pail needs much more heat, because there is more water to warm.',
				'So the same temperature does not mean the same energy.'
			]
		},
		{
			id: 'warm-water',
			type: 'slider',
			title: 'Use 210 kJ of heat',
			hint: 'Each kilogram of water needs the same amount. Look at the number for 1 kg.',
			scene: 'level',
			params: {
				input: 'Water',
				inputUnit: 'kg',
				output: 'Heat needed',
				outputUnit: 'kJ',
				rule: 'direct',
				k: 42
			},
			label: 'Water to warm by 10 °C',
			min: 0,
			max: 10,
			step: 1,
			start: 1,
			accept: { values: [5] },
			why: 'To warm 1 kg of water by 10 °C takes about 42 kJ. So 210 kJ is enough for 210 ÷ 42 = 5 kg. All of it warms by the same 10 °C, but 5 kg takes 5 times the heat.'
		},
		{
			id: 'ice-in-cloth',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Where does the heat come from here? What does cloth do to heat?',
			problem: 'You wrap ice in a thick\nblanket on a hot day.',
			lines: [
				'The air is hotter than the ice',
				'Heat goes from air to ice',
				'The blanket adds more heat',
				'With no blanket, ice melts slower'
			],
			answer: 2,
			fix: 'The blanket slows the heat down',
			why: 'A blanket makes no heat. On you, it slows the heat that goes out of your body. On ice, it slows the heat that comes in. So wrapped ice melts later.'
		},
		{
			id: 'two-spoons',
			type: 'question',
			title: 'Which spoon is colder?',
			hint: 'They were in the same air all night. When does heat stop moving between two things?',
			board: [
				'A metal spoon and a wooden spoon lie on a table all night. In the morning the metal one feels colder. What would a thermometer show?'
			],
			options: [
				'The metal spoon is colder',
				'The wooden spoon is colder',
				'Metal is always near 0 °C',
				'Both have the same temperature'
			],
			answer: 3,
			why: 'All night they gave heat to the air or took it in, until both were as warm as the room. Metal feels colder because it is a good conductor: it takes heat out of your hand faster.'
		},
		{
			id: 'aircon-place',
			type: 'question',
			title: 'Why is it up high?',
			hint: 'What does cool air do in a room: does it rise or sink?',
			board: [
				'An air conditioner cools a whole room better near the ceiling than near the floor. Why?'
			],
			options: [
				'Cold rays only go down',
				'The ceiling is a good conductor',
				'Cool air sinks, warm air rises',
				'Heat always goes up by itself'
			],
			answer: 2,
			why: 'Cool air is denser, so it sinks and pushes warm air up to the machine. That is convection. Heat itself can go in any direction. It is the warm air that rises.'
		},
		{
			id: 'empty-wall',
			type: 'question',
			title: 'What does the gap stop?',
			hint: 'Which of the three ways need a material, and which one can cross empty space?',
			board: [
				'A steel bottle for hot drinks has two walls. The gap between them is empty: even the air is taken out. Which ways of moving heat does the gap stop?'
			],
			options: [
				'Conduction and convection',
				'Conduction and radiation',
				'Convection and radiation',
				'All three of them'
			],
			answer: 0,
			why: 'With nothing in the gap, nothing touches and nothing flows. Rays can still cross it, as they do from the Sun. That is why many of these walls are shiny: they send the rays back.'
		}
	]
} satisfies Lesson;
