import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/force-motion-energy/2-energy-and-circuits',
	steps: [
		{
			id: 'changes-form',
			type: 'card',
			title: 'Energy changes its form',
			body: [
				'A fan takes in electrical energy. It gives you moving air, but also sound and some heat.',
				'Energy is never made from nothing, and it never disappears. It only changes its form or goes to another place.',
				'So for any machine ask two things: What energy goes in? What forms come out?'
			],
			board: ['Fan', 'In: electrical energy', 'Out: motion, sound, heat']
		},
		{
			id: 'mango',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'A mango hangs high on a branch. It does not move. Does it have energy?',
			back: 'Yes, stored energy',
			note: 'Its height stores energy, called **potential energy**. As the mango falls, this turns into energy of motion, called **kinetic energy**.'
		},
		{
			id: 'full-loop',
			type: 'card',
			title: 'A circuit is a full loop',
			picture: {
				alt: 'A loop of wire. A battery is at the bottom, a closed switch on the left and a bulb at the top.',
				draw: [
					{
						line: [
							[42, 82],
							[15, 82],
							[15, 60]
						]
					},
					{
						line: [
							[15, 40],
							[15, 20],
							[41, 20]
						]
					},
					{
						line: [
							[59, 20],
							[85, 20],
							[85, 82],
							[58, 82]
						]
					},
					{ circle: [50, 20, 9] },
					{
						line: [
							[44, 14],
							[56, 26]
						]
					},
					{
						line: [
							[56, 14],
							[44, 26]
						]
					},
					{ circle: [15, 60, 2], filled: true },
					{ circle: [15, 40, 2], filled: true },
					{
						line: [
							[15, 60],
							[15, 40]
						]
					},
					{
						line: [
							[42, 75],
							[58, 75],
							[58, 89],
							[42, 89]
						],
						closed: true
					},
					{ label: 'bulb', at: [50, 38] },
					{ label: 'switch', at: [34, 50] },
					{ label: 'battery', at: [50, 65] }
				]
			},
			body: [
				'The **current** must be able to go from one end of the battery, through the bulb, and back to the other end.',
				'In this loop, one gap stops the current everywhere. That is how a switch works: “off” opens a gap.',
				'Metals let current pass. They are **conductors**. Plastic, rubber and dry wood do not. They are **insulators**.'
			]
		},
		{
			id: 'fill-the-gap',
			type: 'sort',
			title: 'What can close the gap?',
			hint: 'A wire is cut. You put this thing between the two ends. Is it made of metal?',
			groups: ['Bulb lights up', 'Bulb stays off'],
			items: [
				{ text: 'Coin', group: 0 },
				{ text: 'Rubber band', group: 1 },
				{ text: 'Steel spoon', group: 0 },
				{ text: 'Plastic ruler', group: 1 },
				{ text: 'Dry stick', group: 1 },
				{ text: 'Aluminum foil', group: 0 }
			],
			why: 'Coins, steel and aluminum foil are metals, so the current can pass and the loop is closed. Try this only with a small battery, never with a wall outlet.'
		},
		{
			id: 'one-or-two-paths',
			type: 'card',
			title: 'One path or two paths',
			picture: {
				alt: 'A battery on the left feeds two bulbs. Each bulb is on its own path between the top wire and the bottom wire.',
				draw: [
					{
						line: [
							[12, 41],
							[12, 15],
							[84, 15],
							[84, 41]
						]
					},
					{
						line: [
							[12, 59],
							[12, 85],
							[84, 85],
							[84, 59]
						]
					},
					{
						line: [
							[5, 41],
							[19, 41],
							[19, 59],
							[5, 59]
						],
						closed: true
					},
					{
						line: [
							[52, 15],
							[52, 41]
						]
					},
					{
						line: [
							[52, 59],
							[52, 85]
						]
					},
					{ circle: [52, 50, 9] },
					{ circle: [84, 50, 9] },
					{ label: '1', at: [52, 50] },
					{ label: '2', at: [84, 50] },
					{ label: 'battery', at: [32, 73] }
				]
			},
			body: [
				'If two bulbs share one path, they are in **series**. The current goes through one, then the other.',
				'Here each bulb has its own path. They are in **parallel**. If bulb 1 burns out, the loop through bulb 2 is still full.',
				'The lights in a house are in parallel. You can turn one off and the others stay on.'
			]
		},
		{
			id: 'trace',
			type: 'solve',
			title: 'Trace it with your finger',
			problem: 'battery → bulb 1 → bulb 2\n→ back to the battery\nBulb 1 burns out.',
			lines: [
				{ text: 'There is only one path', note: 'The two bulbs are in series' },
				{ text: 'Bulb 1 is now a gap', note: 'The thin wire inside it is broken' },
				{
					text: 'Bulb 2 goes off',
					note: 'Its only loop is open',
					ask: {
						options: ['Bulb 2 stays the same', 'Bulb 2 gets brighter', 'Bulb 2 goes off'],
						answer: 2,
						hint: 'Start at the battery and go around. Can you get back without crossing the gap?',
						why: 'You cannot get back to the battery without crossing bulb 1. So no current goes through bulb 2, even though nothing is wrong with it.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'For each line, ask what energy goes in and what comes out.',
			problem: 'How does a dam\nlight up a bulb?',
			lines: [
				'High water has stored energy',
				'It falls and turns a big wheel',
				'The generator makes new energy',
				'The bulb gives light and heat'
			],
			answer: 2,
			fix: 'The generator turns motion into electrical energy',
			why: 'No machine makes energy from nothing. The energy comes from the height of the water. When the lake gets too low, the lights go out.'
		},
		{
			id: 'swing',
			type: 'question',
			title: 'Where is it fastest?',
			hint: 'Think of the mango. On a swing, when does stored energy turn into motion: on the way up or on the way down?',
			board: ['A child swings back and forth. Nobody pushes now. Where is the swing fastest?'],
			options: [
				'At the lowest point',
				'At the highest point',
				'Halfway up',
				'Its speed is the same everywhere'
			],
			answer: 0,
			why: 'On the way down, height turns into motion. At the lowest point most of the energy is motion. At the highest point the swing stops for a moment, so there its energy is stored.'
		},
		{
			id: 'which-lights',
			type: 'question',
			title: 'Which bulbs light up?',
			hint: 'Trace a loop for each bulb. Does the loop cross the gap?',
			picture: {
				alt: 'A battery on the left feeds two bulbs, each on its own path. On the path of bulb 1 there is a switch, and it is open. There is no switch on the path of bulb 2.',
				draw: [
					{
						line: [
							[12, 41],
							[12, 10],
							[84, 10],
							[84, 51]
						]
					},
					{
						line: [
							[12, 59],
							[12, 90],
							[84, 90],
							[84, 69]
						]
					},
					{
						line: [
							[5, 41],
							[19, 41],
							[19, 59],
							[5, 59]
						],
						closed: true
					},
					{
						line: [
							[52, 10],
							[52, 20]
						]
					},
					{ circle: [52, 20, 2], filled: true },
					{ circle: [52, 38, 2], filled: true },
					{
						line: [
							[52, 38],
							[39, 24]
						]
					},
					{
						line: [
							[52, 38],
							[52, 51]
						]
					},
					{
						line: [
							[52, 69],
							[52, 90]
						]
					},
					{ circle: [52, 60, 9] },
					{ circle: [84, 60, 9] },
					{ label: '1', at: [52, 60] },
					{ label: '2', at: [84, 60] },
					{ label: 'switch', at: [27, 31] },
					{ label: 'battery', at: [32, 73] }
				]
			},
			options: ['Only bulb 1', 'Only bulb 2', 'Both bulbs', 'No bulb'],
			answer: 1,
			why: 'The loop of bulb 1 has a gap at the switch. The loop of bulb 2 goes around the outside and is full. A gap stops only the paths that go through it.'
		},
		{
			id: 'old-bulb',
			type: 'question',
			title: 'Where does the rest go?',
			hint: 'Energy does not disappear. What do you feel if you hold your hand near an old bulb?',
			board: [
				'W (watt) tells how much energy goes in each second.',
				'An old 60 W bulb and a 9 W LED bulb give the same light. What happens to most of the energy in the old bulb?'
			],
			options: [
				'It gets used up',
				'It goes back to the outlet',
				'It stays stored in the bulb',
				'It turns into heat'
			],
			answer: 3,
			why: 'The same light needs the same light energy. The old bulb takes in much more, and the rest comes out as heat. That is why old bulbs get so hot and cost more to use.'
		}
	]
} satisfies Lesson;
