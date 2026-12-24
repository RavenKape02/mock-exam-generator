import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/6-work-and-momentum',
	steps: [
		{
			id: 'work',
			type: 'card',
			title: 'Work needs movement',
			body: [
				'A force does **work** when something moves along its direction. Lift a sack and you do work on it. Hold it still and you do none, even if your arms get tired.',
				'Only the part of the force **along the motion** counts. At 90° to the motion, that part is zero.',
				'**Power** is how fast the work is done. 1 watt is 1 joule per second.'
			],
			board: ['work = force · distance', 'power = work ÷ time']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: lift the rice',
			hint: 'To lift something at a steady speed, your force must equal its weight.',
			problem: 'You lift a 25 kg sack of rice\n1.2 m in 2 s.\ng = 10 m/s²',
			lines: [
				{ text: 'force = 25 · 10 = 250 N', note: 'As much as the weight' },
				{ text: 'work = 250 · 1.2 = 300 J', note: 'Force and motion both go up' },
				{ text: 'power = 300 ÷ 2 = 150 W', note: 'Work divided by time' }
			]
		},
		{
			id: 'pull-cart',
			type: 'solve',
			title: 'Pull at an angle',
			picture: {
				alt: 'A cart on flat ground. A rope pulls it with 80 N, 60° above the ground. The cart moves to the right.',
				draw: [
					{
						line: [
							[6, 80],
							[94, 80]
						],
						soft: true
					},
					{
						line: [
							[14, 56],
							[48, 56],
							[48, 72],
							[14, 72]
						],
						closed: true
					},
					{ circle: [22, 76, 4] },
					{ circle: [40, 76, 4] },
					{
						line: [
							[48, 64],
							[70, 26]
						]
					},
					{
						line: [
							[64, 29],
							[70, 26],
							[71, 33]
						]
					},
					{
						line: [
							[48, 64],
							[86, 64]
						],
						dashed: true,
						soft: true
					},
					{ arc: [48, 64, 13, 300, 360] },
					{ label: '60°', at: [71, 55] },
					{ label: '80 N', at: [76, 18] }
				]
			},
			problem: 'You pull a cart 30 m\nwith 80 N at 60°.\ncos 60° = 0.5',
			lines: [
				{
					text: 'forward: 40 N',
					note: '80 · cos 60°',
					ask: {
						options: ['forward: 80 N', 'forward: 69 N', 'forward: 40 N', 'forward: 160 N'],
						answer: 2,
						hint: 'The forward part is next to the angle. Is that sine or cosine?',
						why: '80 · 0.5 = 40 N points along the motion. The other part, 69 N, points up and does no work.'
					}
				},
				{
					text: 'work = 1,200 J',
					note: '40 · 30',
					ask: {
						options: ['work = 2,400 J', 'work = 1,200 J', 'work = 70 J', 'work = 600 J'],
						answer: 1,
						hint: 'Which force counts now: 80 N or 40 N?',
						why: 'Only the forward 40 N counts: 40 · 30 = 1,200 J. The answer 2,400 J uses the whole pull.'
					}
				}
			]
		},
		{
			id: 'sort-work',
			type: 'sort',
			title: 'Does this force do work?',
			hint: 'Does anything move? If so, is a part of the force along the motion?',
			groups: ['Does work', 'Does no work'],
			items: [
				{ text: 'You lift a pail', group: 0 },
				{ text: 'You push a wall', group: 1 },
				{ text: 'You push a cart uphill', group: 0 },
				{ text: 'You hold a bag still', group: 1 },
				{ text: 'Gravity on falling rain', group: 0 },
				{ text: 'Gravity on a cart on flat road', group: 1 }
			],
			why: 'The wall and the bag do not move. The cart on the flat road moves, but gravity pulls down, at 90° to the motion, so it does no work there.'
		},
		{
			id: 'momentum',
			type: 'card',
			title: 'Hard to stop',
			body: [
				'**Momentum** is mass times velocity. A thing that is heavier or faster has more of it.',
				'To change it you need a force for some time. Force times time is the **impulse**, and it equals the change in momentum.',
				'So for the same stop, more time means a smaller force. That is why you bend your knees when you land.'
			],
			board: ['momentum p = mv', 'F · t = change in mv']
		},
		{
			id: 'soft-catch',
			type: 'slider',
			title: 'Catch it with only 60 N',
			hint: 'The force times the time is always the same here. How many times smaller must the force be?',
			scene: 'level',
			params: {
				input: 'Stopping time',
				inputUnit: 'ms',
				output: 'Force',
				outputUnit: 'N',
				rule: 'inverse',
				k: 6000
			},
			label: 'Stopping time, in thousandths of a second',
			min: 20,
			max: 200,
			step: 20,
			start: 20,
			accept: { values: [100] },
			why: 'A 0.6 kg basketball at 10 m/s has a momentum of 6 kg·m/s. In 0.1 s you need 6 ÷ 0.1 = 60 N to stop it. Pull your hands back as you catch, and it hurts less.'
		},
		{
			id: 'conserved',
			type: 'card',
			title: 'The total stays the same',
			body: [
				'When two things hit, they push each other equally hard, the opposite way. What one gains the other loses. So with no force from outside, the **total momentum** stays the same.',
				'Direction counts: call right plus and left minus.',
				'In an **elastic** hit, the total motion energy stays the same too. In an **inelastic** one, some of it becomes heat, sound or dents.'
			],
			board: ['total mv before\n= total mv after']
		},
		{
			id: 'stick-together',
			type: 'solve',
			title: 'Two carts stick together',
			problem: 'A 3 kg cart at 4 m/s hits\na 1 kg cart at rest.\nThey move on as one.',
			lines: [
				{ text: 'before: 3 · 4 + 1 · 0 = 12', note: 'Total momentum, in kg·m/s' },
				{
					text: 'after: v = 3 m/s',
					note: '12 = (3 + 1) · v',
					ask: {
						options: [
							'after: v = 4 m/s',
							'after: v = 12 m/s',
							'after: v = 2 m/s',
							'after: v = 3 m/s'
						],
						answer: 3,
						hint: 'The total is still 12. How many kilograms move now?',
						why: '4 kg now share the 12, so v = 12 ÷ 4 = 3. The speed cannot stay 4 m/s, because more mass is moving.'
					}
				},
				{ text: 'energy before:\n½ · 3 · 4^2 = 24 J', note: 'Now check the motion energy' },
				{
					text: 'energy after: 18 J',
					note: '½ · 4 · 3^2',
					ask: {
						options: [
							'energy after: 18 J',
							'energy after: 24 J',
							'energy after: 6 J',
							'energy after: 36 J'
						],
						answer: 0,
						hint: 'Use ½ mv^2 with the new mass and the new speed.',
						why: '½ · 4 · 9 = 18. The other 6 J became heat and sound, so this hit is inelastic. Momentum stayed the same, but motion energy did not. 36 forgets the ½.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Draw an arrow for each cart. Do they point the same way?',
			problem: '2 kg goes right at 5 m/s.\n3 kg goes left at 4 m/s.\nThe two carts hit and stick.',
			lines: [
				'First: 2 · 5 = 10, to the right',
				'Second: 3 · 4 = 12, to the left',
				'Total: 10 + 12 = 22',
				'v = 22 ÷ 5 = 4.4 m/s'
			],
			answer: 2,
			fix: '10 − 12 = −2',
			why: 'The carts move in opposite directions, so one momentum is negative. The sizes 10 and 12 are fine. The pair moves at −2 ÷ 5 = −0.4 m/s: slowly to the left.'
		},
		{
			id: 'push-off',
			type: 'question',
			title: 'How fast is the adult?',
			hint: 'Both stood still at first. So what must the two momentums add up to?',
			board: [
				'Two skaters stand still, then push each other away. The 40 kg child leaves at 3 m/s. The adult is 60 kg.'
			],
			options: ['3 m/s', '2 m/s', '4.5 m/s', '0 m/s'],
			answer: 1,
			why: 'The total was 0 and stays 0. The child has 40 · 3 = 120, so the adult needs 120 the other way: 120 ÷ 60 = 2 m/s. After a push like this, the heavier one moves slower.'
		},
		{
			id: 'pendulum',
			type: 'question',
			title: 'How fast at the bottom?',
			hint: 'The string pulls at 90° to the motion, so it does no work. Which energy becomes which?',
			picture: {
				alt: 'A ball on a string. It is let go at A, which is 0.8 m higher than the lowest point B.',
				draw: [
					{
						line: [
							[30, 6],
							[74, 6]
						]
					},
					{
						line: [
							[52, 6],
							[12.8, 45.2]
						],
						soft: true
					},
					{
						line: [
							[52, 6],
							[52, 61.4]
						]
					},
					{ circle: [12.8, 45.2, 4] },
					{ circle: [52, 61.4, 4] },
					{ arc: [52, 6, 55.4, 95, 130], soft: true },
					{
						line: [
							[18, 45.2],
							[90, 45.2]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[58, 61.4],
							[90, 61.4]
						],
						dashed: true,
						soft: true
					},
					{ label: 'A', at: [12, 57] },
					{ label: 'B', at: [52, 74] },
					{ label: '0.8 m', at: [79, 53.3] }
				]
			},
			board: ['The ball is let go at A. How fast is it at B? No friction, g = 10 m/s²'],
			options: ['16 m/s', '8 m/s', '4 m/s', '2.8 m/s'],
			answer: 2,
			why: 'All the height energy becomes motion: mgh = ½ mv^2, so v^2 = 2 · 10 · 0.8 = 16 and v = 4 m/s. The mass cancels. With 16 you forget the square root, and 2.8 comes from forgetting the 2.'
		},
		{
			id: 'stairs',
			type: 'question',
			title: 'Who does more work?',
			hint: 'Work uses force and height. Which of the two formulas has the time in it?',
			board: [
				'Ana and Ben both weigh 500 N and climb the same stairs. Ana takes 10 s and Ben takes 20 s.'
			],
			options: [
				'Same work, same power for both',
				'Same work, Ana has twice the power',
				'Same work, Ben has twice the power',
				'Ben does twice the work of Ana'
			],
			answer: 1,
			why: 'Same weight and same height mean the same work. Ana does it in half the time, so her power is double. Taking longer does not add work.'
		}
	]
} satisfies Lesson;
