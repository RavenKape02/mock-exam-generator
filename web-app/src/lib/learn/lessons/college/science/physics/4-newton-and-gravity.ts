import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/4-newton-and-gravity',
	steps: [
		{
			id: 'three-laws',
			type: 'card',
			title: 'Three laws, one habit',
			body: [
				'**First law:** with no net force, a thing keeps its speed and direction. Moving needs no force. Only a **change** of motion does.',
				'**Second law:** F = ma, where F is the net force.',
				'**Third law:** if A pushes B, then B pushes A just as hard, the other way.',
				'The habit: pick **one** thing and look only at the forces on it.'
			]
		},
		{
			id: 'space-probe',
			type: 'question',
			title: 'The engine stops. Then?',
			hint: 'Pick the probe. What forces act on it now?',
			board: ['Far from any star, a space probe moves at 9 km/s. Its engine shuts off for good.'],
			options: [
				'It slows down until it stops',
				'It moves until the fuel is gone',
				'It keeps its 9 km/s',
				'It speeds up bit by bit'
			],
			answer: 2,
			why: 'No force acts on it, so nothing changes its motion. On Earth things slow down only because friction and air push against them.'
		},
		{
			id: 'pairs',
			type: 'card',
			title: 'A pair is on two things',
			picture: {
				alt: 'Two boats, A and B, side by side. An arrow on A points left and an arrow of the same length on B points right.',
				draw: [
					{
						line: [
							[24, 52],
							[48, 52],
							[44, 62],
							[28, 62]
						],
						closed: true
					},
					{
						line: [
							[52, 52],
							[76, 52],
							[72, 62],
							[56, 62]
						],
						closed: true
					},
					{
						line: [
							[4, 66],
							[96, 66]
						],
						soft: true
					},
					{ label: 'A', at: [36, 46] },
					{ label: 'B', at: [64, 46] },
					{
						line: [
							[36, 34],
							[10, 34]
						]
					},
					{
						line: [
							[15, 30],
							[10, 34],
							[15, 38]
						]
					},
					{
						line: [
							[64, 34],
							[90, 34]
						]
					},
					{
						line: [
							[85, 30],
							[90, 34],
							[85, 38]
						]
					},
					{ label: 'B on A', at: [23, 24], soft: true },
					{ label: 'A on B', at: [77, 24], soft: true }
				]
			},
			body: [
				'You sit in boat A and push boat B away. Your own boat moves back too, because B pushes on A.',
				'The two forces are equal, but they never cancel. Each acts on a **different** thing.',
				'Test for a pair: swap the two names. “A on B” becomes “B on A”.'
			]
		},
		{
			id: 'sort-pairs',
			type: 'sort',
			title: 'Is it a third-law pair?',
			hint: 'Say each force as “… on …”. Can you get the second one just by swapping the names?',
			groups: ['A pair', 'Not a pair'],
			items: [
				{ text: 'Foot on floor, floor on foot', group: 0 },
				{ text: 'Earth on book, table on book', group: 1 },
				{ text: 'Earth on Moon, Moon on Earth', group: 0 },
				{ text: 'Engine on boat, water drag on boat', group: 1 },
				{ text: 'Paddle on water, water on paddle', group: 0 },
				{ text: 'Team 1 on rope, team 2 on rope', group: 1 }
			],
			why: 'In a pair the names swap. The pull of the Earth and the push of the table are both on the book. They cancel, so the book stays still, but they are no pair.'
		},
		{
			id: 'crash',
			type: 'solve',
			title: 'A bus hits a tricycle',
			problem: 'A 6,000 kg bus pushes\na 300 kg tricycle\nwith 30,000 N.',
			lines: [
				{
					text: 'On the bus: 30,000 N',
					note: 'Tricycle on bus, the other way',
					ask: {
						options: [
							'On the bus: 1,500 N',
							'On the bus: 30,000 N',
							'On the bus: 0 N',
							'On the bus: 600,000 N'
						],
						answer: 1,
						hint: 'Swap the names: bus on tricycle, tricycle on bus.',
						why: 'The two forces are a pair, so they are equal. The sizes of the vehicles do not matter here.'
					}
				},
				{ text: 'Tricycle: 30,000 ÷ 300\n= 100 m/s²', note: 'a = F ÷ m' },
				{
					text: 'Bus: 5 m/s²',
					note: '30,000 ÷ 6,000',
					ask: {
						options: ['Bus: 100 m/s²', 'Bus: 0 m/s²', 'Bus: 20 m/s²', 'Bus: 5 m/s²'],
						answer: 3,
						hint: 'Same force. Which mass does it have to move now?',
						why: 'The same force moves 20 times the mass, so the change is 20 times smaller. That is why people in the small vehicle get hurt more.'
					}
				}
			]
		},
		{
			id: 'mass-weight',
			type: 'card',
			title: 'Mass is not weight',
			body: [
				'**Mass** is how much matter you have, in kilograms. It is the same everywhere.',
				'**Weight** is a force: how hard gravity pulls you, in newtons. It changes with g.',
				'On Earth g is 9.8 m/s², often rounded to 10. On the Moon it is about 1.6.'
			],
			board: ['W = mg', 'weight = mass · g']
		},
		{
			id: 'on-the-moon',
			type: 'slider',
			title: 'Weigh 128 N on the Moon',
			hint: 'See how much weight 10 kg more gives. How many more steps do you need?',
			scene: 'level',
			params: {
				input: 'Mass',
				inputUnit: 'kg',
				output: 'Weight on the Moon',
				outputUnit: 'N',
				rule: 'direct',
				k: 1.6
			},
			label: 'Mass',
			min: 10,
			max: 100,
			step: 10,
			start: 20,
			accept: { values: [80] },
			why: '80 · 1.6 = 128 N. On Earth the mass is still 80 kg, but with g = 9.8 the weight is 784 N.'
		},
		{
			id: 'watch-lift',
			type: 'solve',
			title: 'Watch: scale in an elevator',
			hint: 'The scale shows how hard it pushes you up. Look only at the forces on you.',
			problem: 'You are 50 kg. An elevator\ngoing up gains 2 m/s\neach second. g = 10 m/s²',
			lines: [
				{ text: 'weight = 50 · 10 = 500 N', note: 'The Earth pulls you down' },
				{ text: 'net force = 50 · 2 = 100 N', note: 'Upward, as your speed grows' },
				{ text: 'push − 500 = 100', note: 'The push up must win by 100 N' },
				{ text: 'push = 600 N', note: 'More than your weight' }
			]
		},
		{
			id: 'lift-down',
			type: 'solve',
			title: 'Now it goes down',
			problem: 'You are 60 kg. An elevator\ngoing down gains 2 m/s\neach second. g = 10 m/s²',
			lines: [
				{ text: 'weight = 60 · 10 = 600 N', note: 'The Earth pulls you down' },
				{
					text: '600 − push = 120',
					note: 'Net force: 60 · 2, downward',
					ask: {
						options: ['600 − push = 120', 'push − 600 = 120', 'push = 600', '600 − push = 2'],
						answer: 0,
						hint: 'You speed up downward. Which force must be the bigger one?',
						why: 'The net force points down, so the weight wins by ma = 60 · 2 = 120 N. With push − 600 the net force would point up.'
					}
				},
				{
					text: 'push = 480 N',
					note: '600 − 120',
					ask: {
						options: ['push = 720 N', 'push = 600 N', 'push = 480 N', 'push = 120 N'],
						answer: 2,
						hint: 'What must you take from 600 to leave 120?',
						why: 'You feel lighter, but the Earth still pulls with 600 N. Only the push of the floor got smaller. 720 N is for an elevator that speeds up on its way up.'
					}
				}
			]
		},
		{
			id: 'gravity',
			type: 'card',
			title: 'Farther means weaker',
			body: [
				'All things with mass pull on each other. The pull grows with **both** masses.',
				'It gets weaker with the **square** of the distance (d) between the centers. At 2 times the distance it is 4 times weaker. At 3 times, it is 9 times weaker.',
				'G is a tiny fixed number, so you notice the pull only when one thing is huge.'
			],
			board: ['F = G · M · m ÷ d^2']
		},
		{
			id: 'satellite',
			type: 'question',
			title: 'How strong is the pull?',
			hint: 'Measure from the center of the Earth, not from the ground.',
			picture: {
				alt: 'The Earth with radius R. A satellite is at height R above the ground.',
				draw: [
					{ circle: [30, 55, 24] },
					{ circle: [30, 55, 1.2], filled: true },
					{ circle: [78, 55, 2.4], filled: true },
					{
						line: [
							[30, 55],
							[54, 55]
						]
					},
					{
						line: [
							[54, 55],
							[75, 55]
						],
						dashed: true
					},
					{ label: 'R', at: [42, 47] },
					{ label: 'R', at: [66, 47] },
					{ label: 'Earth', at: [30, 70], soft: true },
					{ label: 'satellite', at: [80, 65], soft: true }
				]
			},
			board: ['A satellite weighs 800 N on the ground. What is the pull on it at this height?'],
			options: ['800 N', '200 N', '400 N', '0 N'],
			answer: 1,
			why: 'On the ground it is 1 R from the center, and up there 2 R. Twice the distance makes the pull 4 times weaker: 800 ÷ 4 = 200 N. With 400 you forget the square.'
		},
		{
			id: 'floating',
			type: 'question',
			title: 'Why do they float?',
			hint: 'The station stays near the Earth instead of flying off. What keeps it there?',
			board: [
				'A space station circles only 400 km above the ground. The people in it float around. Why?'
			],
			options: [
				'They and the station fall together',
				'Gravity does not reach that far up',
				'There is no air inside to hold them',
				'They have no mass while in space'
			],
			answer: 0,
			why: 'Gravity up there is still about 90% as strong as on the ground, and it keeps the station on its circle. People and floor fall around the Earth together, so the floor never pushes on their feet.'
		}
	]
} satisfies Lesson;
