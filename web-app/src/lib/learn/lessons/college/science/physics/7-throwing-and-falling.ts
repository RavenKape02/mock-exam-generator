import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/7-throwing-and-falling',
	steps: [
		{
			id: 'free-fall',
			type: 'card',
			title: 'What a fall looks like',
			body: [
				'In **free fall** only gravity acts. The speed down grows by 9.8 m/s each second. This lesson uses g = 10 m/s², which is easier.',
				'Drop a ball: it starts at 0 and has 10 m/s after one second, then 20 m/s after two. The average speed is half of the last one, so the distance is ½ gt^2.',
				'Air slows light things like paper, so we leave the air out.'
			],
			board: ['speed: v = gt', 'distance: d = ½ gt^2']
		},
		{
			id: 'two-motions',
			type: 'card',
			title: 'Two motions at once',
			picture: {
				alt: 'Two balls leave the same height at the same moment. One falls straight down, one is thrown sideways and follows a curve. Dashed lines show that both are at the same height after each second.',
				draw: [
					{
						line: [
							[14, 20],
							[38, 20]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[14, 44],
							[62, 44]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[14, 84],
							[86, 84]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[14, 12],
							[26, 14],
							[38, 20],
							[50, 30],
							[62, 44],
							[74, 62],
							[86, 84]
						]
					},
					{ circle: [14, 12, 2.6], filled: true },
					{ circle: [14, 20, 2.6], filled: true },
					{ circle: [14, 44, 2.6], filled: true },
					{ circle: [14, 84, 2.6], filled: true },
					{ circle: [38, 20, 2.6], filled: true },
					{ circle: [62, 44, 2.6], filled: true },
					{ circle: [86, 84, 2.6], filled: true },
					{ label: '1 s', at: [51, 18], soft: true },
					{ label: '2 s', at: [76, 42], soft: true },
					{ label: '3 s', at: [97, 77], soft: true }
				]
			},
			body: [
				'The thrown ball falls just as fast as the dropped one. Moving sideways does not change the fall.',
				'So split the problem. **Sideways**: the speed stays the same. **Up and down**: gravity acts.',
				'Only the **time** links the two. Find it from one side and use it on the other.'
			]
		},
		{
			id: 'cliff',
			type: 'slider',
			title: 'Land 24 m from the cliff',
			hint: 'The fall takes the same time at any speed. How far does each extra 1 m/s take the stone?',
			scene: 'level',
			params: {
				input: 'Speed sideways',
				inputUnit: 'm/s',
				output: 'Distance',
				outputUnit: 'm',
				rule: 'direct',
				k: 3
			},
			label: 'Speed off a 45 m cliff, g = 10 m/s²',
			min: 1,
			max: 15,
			step: 1,
			start: 2,
			accept: { values: [8] },
			why: 'With g = 10 m/s², the fall from 45 m takes 3 s, because ½ · 10 · 3^2 = 45. So the distance is always 3 times the speed, and 3 · 8 = 24 m.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: off the counter',
			hint: 'The height gives the time. The time gives the distance sideways.',
			problem: 'A coin leaves a 1.25 m high\ncounter at 2 m/s. How far\ndoes it get? g = 10 m/s²',
			lines: [
				{ text: '1.25 = ½ · 10 · t^2', note: 'Up and down first: d = ½ gt^2' },
				{ text: 't^2 = 1.25 ÷ 5 = 0.25', note: 'Half of 10 is 5' },
				{ text: 't = 0.5 s', note: 'Take the square root' },
				{ text: 'x = 2 · 0.5 = 1 m', note: 'Now sideways: speed · time' }
			]
		},
		{
			id: 'drone',
			type: 'solve',
			title: 'A drone drops a pack',
			problem: 'A drone flies level at 12 m/s,\n80 m up, and lets go\nof a pack. g = 10 m/s²',
			lines: [
				{
					text: 't = 4 s',
					note: '80 = 5t^2, so t^2 = 16',
					ask: {
						options: ['t = 8 s', 't = 4 s', 't = 16 s', 't = 6.7 s'],
						answer: 1,
						hint: 'Use only the height: 80 = ½ · 10 · t^2.',
						why: 't^2 = 80 ÷ 5 = 16, so t = 4. With 16 you forget the root, 8 is 80 ÷ 10, and 6.7 is 80 ÷ 12, which mixes the two directions.'
					}
				},
				{
					text: 'x = 48 m',
					note: '12 · 4',
					ask: {
						options: ['x = 48 m', 'x = 0 m', 'x = 96 m', 'x = 80 m'],
						answer: 0,
						hint: 'How fast does the pack move sideways at the moment it is let go?',
						why: 'The pack keeps the 12 m/s of the drone, so it goes 12 · 4 = 48 m forward as it falls. It does not drop straight down, so 0 m is wrong. 96 m uses 8 s, which is too long.'
					}
				}
			]
		},
		{
			id: 'parts',
			type: 'card',
			title: 'Add and split arrows',
			picture: {
				alt: 'A right triangle of arrows. One arrow is 8 to the right, one is 6 up, and the long one goes from the start to the end.',
				draw: [
					{
						line: [
							[15, 80],
							[75, 80]
						]
					},
					{
						line: [
							[69, 76.5],
							[75, 80],
							[69, 83.5]
						]
					},
					{
						line: [
							[75, 80],
							[75, 35]
						]
					},
					{
						line: [
							[71.5, 41],
							[75, 35],
							[78.5, 41]
						]
					},
					{
						line: [
							[15, 80],
							[75, 35]
						]
					},
					{
						line: [
							[71.5, 42],
							[75, 35],
							[67.3, 36.4]
						]
					},
					{ right: [75, 80, 270] },
					{ arc: [15, 80, 16, 323, 360], soft: true },
					{ label: '8', at: [45, 90] },
					{ label: '6', at: [85, 58] },
					{ label: '10', at: [39, 50] },
					{ label: 'θ', at: [37, 73], soft: true }
				]
			},
			body: [
				'A **vector** has a size and a direction. Two vectors at 90° add like the sides of a right triangle: 8 and 6 give √(8^2 + 6^2) = 10, not 14.',
				'You can also go back. A speed v at an angle θ above the ground has a part along the ground and a part up.'
			],
			board: ['along the ground: v · cos θ', 'up: v · sin θ']
		},
		{
			id: 'river',
			type: 'solve',
			title: 'Cross a river',
			picture: {
				alt: 'A river seen from above, 80 m wide. A boat points straight at the other bank at 2 m/s. The current goes to the right at 1.5 m/s.',
				draw: [
					{
						line: [
							[4, 12],
							[100, 12]
						]
					},
					{
						line: [
							[4, 88],
							[100, 88]
						]
					},
					{ circle: [30, 80, 2.4], filled: true },
					{
						line: [
							[30, 80],
							[30, 40]
						]
					},
					{
						line: [
							[26.5, 46],
							[30, 40],
							[33.5, 46]
						]
					},
					{
						line: [
							[30, 80],
							[60, 80]
						],
						soft: true
					},
					{
						line: [
							[54, 76.5],
							[60, 80],
							[54, 83.5]
						],
						soft: true
					},
					{ label: '2 m/s', at: [30, 32] },
					{ label: '1.5 m/s', at: [77, 79], soft: true },
					{
						line: [
							[97, 14],
							[97, 42]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[97, 58],
							[97, 86]
						],
						dashed: true,
						soft: true
					},
					{ label: '80 m', at: [97, 50] }
				]
			},
			problem: 'Boat: 2 m/s, straight across.\nCurrent: 1.5 m/s.',
			lines: [
				{
					text: 'real speed = 2.5 m/s',
					note: '√(2^2 + 1.5^2)',
					ask: {
						options: [
							'real speed = 3.5 m/s',
							'real speed = 0.5 m/s',
							'real speed = 2 m/s',
							'real speed = 2.5 m/s'
						],
						answer: 3,
						hint: 'The two speeds are at 90°. Which side of the triangle do you need?',
						why: '4 + 2.25 = 6.25, and √6.25 = 2.5. Adding to 3.5 works only when both point the same way, and 0.5 only when they are opposite.'
					}
				},
				{
					text: 'time to cross = 40 s',
					note: '80 ÷ 2',
					ask: {
						options: [
							'time to cross = 32 s',
							'time to cross = 23 s',
							'time to cross = 40 s',
							'time to cross = 53 s'
						],
						answer: 2,
						hint: 'Which of the speeds points at the other bank?',
						why: 'Only the 2 m/s takes the boat across: 80 ÷ 2 = 40 s. The current carries it 1.5 · 40 = 60 m down the river, but it does not change this time.'
					}
				}
			]
		},
		{
			id: 'kick',
			type: 'solve',
			title: 'Kick a ball at 30°',
			problem: 'Speed 20 m/s, angle 30°.\nsin 30° = 0.5, cos 30° = 0.87\ng = 10 m/s²',
			lines: [
				{
					text: 'up: 10 m/s',
					note: '20 · 0.5',
					ask: {
						options: ['up: 17.4 m/s', 'up: 10 m/s', 'up: 20 m/s', 'up: 15 m/s'],
						answer: 1,
						hint: 'The part up is across from the angle.',
						why: 'The part up is v · sin 30° = 10 m/s. The part along the ground is 20 · 0.87 = 17.4 m/s.'
					}
				},
				{
					text: 'time in the air: 2 s',
					note: '1 s up and 1 s down',
					ask: {
						options: [
							'time in the air: 2 s',
							'time in the air: 1 s',
							'time in the air: 4 s',
							'time in the air: 0.5 s'
						],
						answer: 0,
						hint: 'Gravity takes away 10 m/s each second. When is the part up zero? And then?',
						why: 'After 1 s the part up is zero: that is the top. Coming down takes 1 s more. With 1 s you stop at the top.'
					}
				},
				{
					text: 'distance: about 35 m',
					note: '17.4 · 2',
					ask: {
						options: [
							'distance: about 40 m',
							'distance: about 20 m',
							'distance: about 17 m',
							'distance: about 35 m'
						],
						answer: 3,
						hint: 'Which speed goes along the ground? How long does it last?',
						why: '17.4 · 2 = 34.8 m. This distance along the ground is the **range**. For 40 you use the whole 20 m/s, and 20 comes from the part up.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'At the end the ball moves sideways and down. How do two arrows at 90° add?',
			problem:
				'You throw a ball level from\n1.8 m up, at 8 m/s. How fast\ndoes it hit? g = 10 m/s²',
			lines: [
				'1.8 = 5t^2, so t = 0.6 s',
				'Down: 10 · 0.6 = 6 m/s',
				'Sideways: 8 m/s',
				'In all: 6 + 8 = 14 m/s'
			],
			answer: 3,
			fix: '√(6^2 + 8^2) = 10 m/s',
			why: 'The two parts are at 90°, so use the right triangle: 36 + 64 = 100, and √100 = 10. Sideways it still has 8 m/s, because nothing pushes it that way.'
		},
		{
			id: 'two-passes',
			type: 'question',
			title: 'Two level throws',
			hint: 'What decides the time of a fall? Is that different for the two balls?',
			board: [
				'Lea and Carlo throw level from the same height. Carlo throws twice as fast. How does his ball land?'
			],
			options: [
				'Later, twice as far',
				'Sooner, twice as far',
				'At the same time, twice as far',
				'At the same time, just as far'
			],
			answer: 2,
			why: 'Both fall from the same height, so both take the same time. In that time the ball with twice the speed goes twice the distance.'
		},
		{
			id: 'at-the-top',
			type: 'question',
			title: 'What is true at the top?',
			hint: 'If gravity stopped at the top, would the ball ever come down?',
			board: ['You throw a ball straight up. For a moment it is at its highest point.'],
			options: [
				'Speed 0,\nacceleration down',
				'Speed 0,\nacceleration 0',
				'Speed 10 m/s,\nacceleration 0',
				'Speed 0,\nacceleration up'
			],
			answer: 0,
			why: 'The speed is zero for a moment, but gravity never stops: the acceleration is still 10 m/s², down. With zero acceleration the ball would just hang there.'
		},
		{
			id: 'same-range',
			type: 'question',
			title: 'Same range, other angle',
			hint: 'Find the part up and the part along for each angle. Compare them with the ones for 30°.',
			board: [
				'A ball kicked at 30° lands 35 m away. Which other angle gives the same range at the same speed?'
			],
			options: ['15°', '60°', '45°', '90°'],
			answer: 1,
			why: 'At 60° the two parts trade places: more time in the air, but less speed along the ground. Angles that add up to 90° give the same range. 45° goes the farthest.'
		}
	]
} satisfies Lesson;
