import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/force-motion-energy/5-simple-machines',
	steps: [
		{
			id: 'ramp',
			type: 'card',
			title: 'Push less, but push longer',
			picture: {
				alt: 'A ramp with a box on it. The ramp is 4 m long and goes up to a height of 1 m.',
				draw: [
					{
						line: [
							[8, 72],
							[88, 72],
							[88, 52]
						],
						closed: true
					},
					{
						line: [
							[42, 63.5],
							[58, 59.5],
							[54.5, 45.5],
							[38.5, 49.5]
						],
						closed: true
					},
					{ label: '4 m', at: [24, 56] },
					{ label: '1 m', at: [95, 40] },
					{
						line: [
							[95, 47],
							[95, 72]
						],
						soft: true
					}
				]
			},
			body: [
				'A box weighs 600 N. To lift it 1 m straight up into a truck, you need 600 N. On a smooth ramp of 4 m, a push of 150 N is enough.',
				'Force × distance is called **work**. It is the same both ways. The ramp does not save work: it trades a small force for a long way.',
				'All **simple machines** make such a trade, or let you push in an easier direction.'
			],
			board: ['Lift: 600 N × 1 m = 600', 'Ramp: 150 N × 4 m = 600']
		},
		{
			id: 'longer-ramp',
			type: 'slider',
			title: 'Push with only 120 N',
			hint: 'Force × distance must stay 600. What do you multiply by 120 to get 600?',
			scene: 'level',
			params: {
				input: 'Ramp length',
				inputUnit: 'm',
				output: 'Push',
				outputUnit: 'N',
				rule: 'inverse',
				k: 600
			},
			label: 'Length of the ramp',
			min: 1,
			max: 6,
			step: 1,
			start: 2,
			accept: { values: [5] },
			why: '120 × 5 = 600, so the ramp must be 5 m long. The box still goes up only 1 m. On a real ramp there is friction, so you would push a little harder.'
		},
		{
			id: 'six',
			type: 'card',
			title: 'Six machines, two families',
			body: [
				'Three are slopes. A ramp is an **inclined plane**. A **wedge** is a slope that you drive into something to split it. A **screw** is a slope that winds around a rod.',
				'Three move around a point. A **lever** is a bar that tilts. A **wheel and axle** is a big wheel fixed to a thin rod, like a doorknob. A **pulley** is a wheel with a rope.'
			],
			board: ['Slopes: inclined plane, wedge, screw', 'Turners: lever, wheel and axle, pulley']
		},
		{
			id: 'which-slope',
			type: 'sort',
			title: 'Which kind of slope?',
			hint: 'Do things move up along it, does it split something, or does it wind around?',
			groups: ['Inclined plane', 'Wedge', 'Screw'],
			items: [
				{ text: 'Blade of a bolo', group: 1 },
				{ text: 'Cap of a water bottle', group: 2 },
				{ text: 'Wheelchair ramp', group: 0 },
				{ text: 'Bolt on a bicycle', group: 2 },
				{ text: 'Tip of a nail', group: 1 },
				{ text: 'Road up a hill', group: 0 }
			],
			why: 'You turn a bottle cap, but look at its inside: a slope winds around it, so it is a screw. A nail tip is a wedge, because it pushes the wood apart.'
		},
		{
			id: 'flagpole',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'One pulley is fixed at the top of a flagpole. How does it help you?',
			back: 'It changes the direction of your pull',
			note: 'You pull down and the flag goes up. The force stays the same. You save force only when a pulley moves with the load, and then you must pull more rope.'
		},
		{
			id: 'lever',
			type: 'card',
			title: 'A lever can balance',
			picture: {
				alt: 'A seesaw that is level. On the left, 750 N sits 1 m from the middle point. On the right, 250 N sits 3 m from it.',
				draw: [
					{
						line: [
							[8, 58],
							[92, 58]
						]
					},
					{
						line: [
							[50, 58],
							[44, 74],
							[56, 74]
						],
						closed: true
					},
					{
						line: [
							[30, 58],
							[44, 58],
							[44, 36],
							[30, 36]
						],
						closed: true
					},
					{
						line: [
							[85, 58],
							[93, 58],
							[93, 46],
							[85, 46]
						],
						closed: true
					},
					{ label: '750 N', at: [37, 28] },
					{ label: '250 N', at: [86, 38] },
					{ label: '1 m', at: [34, 67] },
					{ label: '3 m', at: [74, 67] },
					{ label: 'fulcrum', at: [50, 83], soft: true }
				]
			},
			body: [
				'A lever turns around one point, the **fulcrum**. A father of 750 N sits near it and a child of 250 N sits far away. Still, the seesaw stays level.',
				'To check a lever, multiply force by distance from the fulcrum on each side. If both sides are equal, it balances. This is not work: here the distance is how far you sit from the fulcrum, not how far something moves.'
			],
			board: ['Left: 750 × 1 = 750', 'Right: 250 × 3 = 750']
		},
		{
			id: 'watch-seesaw',
			type: 'solve',
			title: 'Watch: find the place',
			hint: 'Force × distance must be the same on both sides.',
			problem: 'Ben, 400 N, sits 1.5 m from\nthe fulcrum. Where must\nCarla, 300 N, sit?',
			lines: [
				{ text: 'Ben: 400 × 1.5 = 600', note: 'Start with the side you know fully' },
				{ text: 'Carla: 300 × ? = 600', note: 'Both sides must be equal' },
				{ text: '? = 600 ÷ 300 = 2', note: 'Undo the multiplying' },
				{ text: 'Carla sits at 2 m', note: 'She is lighter, so she sits farther out' }
			]
		},
		{
			id: 'lift-rock',
			type: 'solve',
			title: 'Lift a rock with a bar',
			problem: 'An 800 N rock is 0.5 m\nfrom the fulcrum. You push\n2 m away, on the other side.',
			lines: [
				{
					text: 'Rock: 800 × 0.5 = 400',
					note: 'The side you know fully',
					ask: {
						options: ['Rock: 800 × 2 = 1,600', 'Rock: 800 ÷ 0.5 = 1,600', 'Rock: 800 × 0.5 = 400'],
						answer: 2,
						hint: 'Use the distance from the fulcrum to the rock, not to you.',
						why: 'Each force goes with its own distance. The 2 m belongs to your push.'
					}
				},
				{
					text: 'Your push = 200 N',
					note: '400 ÷ 2',
					ask: {
						options: ['Your push = 200 N', 'Your push = 400 N', 'Your push = 800 N'],
						answer: 0,
						hint: 'Your push × 2 must be 400.',
						why: '200 × 2 = 400, so this balances the rock. A bit more lifts it. You are 4 times as far away, so you need only a quarter of the force.'
					}
				}
			]
		},
		{
			id: 'middle',
			type: 'card',
			title: 'What is in the middle?',
			body: [
				'A lever has three places: the fulcrum, the **load** (what you move) and the **effort** (your push or pull). The one in the middle gives the class.',
				'On a seesaw the fulcrum is in the middle: first class. On a wheelbarrow the load is, between the wheel and your hands: second class.',
				'On tweezers your fingers press in the middle: third class. This one needs more force, but the tips move more than your fingers do.'
			],
			board: ['1st: fulcrum', '2nd: load', '3rd: effort']
		},
		{
			id: 'sort-levers',
			type: 'sort',
			title: 'Find the middle part',
			hint: 'First find the point that stays in place. Then see where your hand goes.',
			groups: ['Fulcrum', 'Load', 'Effort'],
			items: [
				{ text: 'Scissors', group: 0 },
				{ text: 'Calamansi squeezer', group: 1 },
				{ text: 'Barbecue tongs', group: 2 },
				{ text: 'Pliers', group: 0 },
				{ text: 'Fishing rod', group: 2 },
				{ text: 'Bottle opener', group: 1 }
			],
			why: 'Tongs and the squeezer both have the fulcrum at one end. You press the tongs in the middle and hold the meat at the tip. In the squeezer the calamansi is in the middle and your hand is at the end. On a fishing rod one hand keeps the end still, and the other hand lifts in the middle.'
		},
		{
			id: 'two-ramps',
			type: 'question',
			title: 'Compare the two ramps',
			hint: 'The box ends at the same height both times. Which number stays the same?',
			board: [
				'Two smooth ramps go up to the same truck. Ramp B is twice as long as ramp A. You push the same box up. What do you need on ramp B?'
			],
			options: [
				'Half the force and half the work',
				'Half the force, but the same work',
				'The same force and twice the work',
				'Twice the force, but the same work'
			],
			answer: 1,
			why: 'Twice the distance with half the force gives the same work. A machine makes a job feel easier, but it never cuts the work.'
		},
		{
			id: 'heavy-stone',
			type: 'question',
			title: 'Where do you put the stone?',
			hint: 'The wheel is the fulcrum. How can you make force × distance small for the stone?',
			board: [
				'You put one heavy stone in a wheelbarrow. Where must it be, so that the handles are easiest to lift?'
			],
			options: [
				'Close to the handles',
				'In the middle',
				'It makes no difference',
				'Close to the wheel'
			],
			answer: 3,
			why: 'Near the fulcrum the stone has a small distance, so your hands need less force. Near the handles you carry almost all of its weight. The weight is the same, but the place matters.'
		}
	]
} satisfies Lesson;
