import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/force-motion-energy/4-light-and-sound',
	steps: [
		{
			id: 'bounce-bend',
			type: 'card',
			title: 'Light can bounce or bend',
			picture: {
				alt: 'A flat mirror. A ray of light comes down from the left, hits the mirror and goes up to the right. A dashed line stands straight up from the mirror at that point. The two rays make equal angles with it.',
				draw: [
					{
						line: [
							[8, 84],
							[92, 84]
						]
					},
					{
						line: [
							[50, 84],
							[50, 24]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[7.1, 48.0],
							[50, 84],
							[92.9, 48.0]
						]
					},
					{
						line: [
							[27.0, 61.3],
							[28.6, 66.0],
							[23.7, 65.3]
						]
					},
					{
						line: [
							[88.0, 48.7],
							[92.9, 48.0],
							[91.3, 52.7]
						]
					},
					{ arc: [50, 84, 18, 220, 270], soft: true },
					{ arc: [50, 84, 18, 270, 320], soft: true },
					{ label: 'in', at: [14, 36] },
					{ label: 'out', at: [87, 36] },
					{ label: 'mirror', at: [50, 94] }
				]
			},
			body: [
				'Light moves in straight lines. When it hits a mirror, it bounces off. This is **reflection**.',
				'It leaves at the same angle as it came in. We measure both from the line that stands straight up from the mirror.',
				'When light goes from air into water or glass, it slows down, and at a slant it bends. This is **refraction**.'
			]
		},
		{
			id: 'mirror-angle',
			type: 'question',
			title: 'At what angle does it leave?',
			hint: 'Look at where the 40° is measured from. Measure the way out from the same line.',
			picture: {
				alt: 'A flat mirror. A ray of light comes down from the left and hits it. The angle between the ray and the dashed line that stands straight up from the mirror is 40 degrees.',
				draw: [
					{
						line: [
							[8, 84],
							[92, 84]
						]
					},
					{
						line: [
							[50, 84],
							[50, 24]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[10.1, 36.5],
							[50, 84]
						]
					},
					{
						line: [
							[29.4, 55.3],
							[30.1, 60.2],
							[25.4, 58.6]
						]
					},
					{ arc: [50, 84, 24, 230, 270] },
					{ label: '40°', at: [39, 47] },
					{ label: 'mirror', at: [50, 94] }
				]
			},
			board: ['How big is the angle between the dashed line and the ray that leaves?'],
			options: ['50°', '80°', '40°', '140°'],
			answer: 2,
			why: 'The ray leaves on the other side of the dashed line, at the same angle: 40°. The 50° is the angle between the ray and the mirror. The 80° is from one ray to the other.'
		},
		{
			id: 'colors',
			type: 'card',
			title: 'Why a mango looks yellow',
			body: [
				'Sunlight looks white, but it has all the colors of the rainbow in it.',
				'A thing takes in some of the colors and sends back the rest. You see what it sends back. A ripe tomato sends back mostly red light.',
				'White things send back all colors. Black things take in almost all of them, so they also get hotter in the sun.'
			],
			board: ['You see the color\nthat comes back']
		},
		{
			id: 'green-leaf',
			type: 'solve',
			title: 'A leaf in red light',
			problem: 'A green leaf is in a dark\nroom. You turn on a lamp\nthat gives only red light.',
			lines: [
				{ text: 'The leaf sends back green', note: 'It takes in the other colors' },
				{
					text: 'It takes in the red light',
					note: 'Red is one of the others',
					ask: {
						options: [
							'It sends back the red light',
							'It takes in the red light',
							'It turns the red light green'
						],
						answer: 1,
						hint: 'Red is not green. What does the leaf do with colors that are not green?',
						why: 'The leaf keeps the red light. It cannot make green light out of it: a leaf only sends back green that is already in the light.'
					}
				},
				{
					text: 'So it looks almost black',
					note: 'No green came in, so none goes out',
					ask: {
						options: [
							'So it looks almost black',
							'So it still looks green',
							'So it looks bright red'
						],
						answer: 0,
						hint: 'How much light comes back from the leaf to your eyes?',
						why: 'Almost no light comes back, and a thing that sends back no light looks black. The leaf looks green only when the light on it has green in it.'
					}
				}
			]
		},
		{
			id: 'shaking',
			type: 'card',
			title: 'Sound is shaking',
			body: [
				'Every sound starts with something that shakes, or **vibrates**: a string, a drum, your throat. It makes the air around it shake too, and the shaking travels to your ear.',
				'A bigger shake is a **louder** sound. A faster shake is a **higher** sound: it has a higher **pitch**.',
				'Sound needs a material to shake: a gas, a liquid or a solid. In empty space there is no sound. Light needs no material.'
			],
			board: ['bigger → louder', 'faster → higher']
		},
		{
			id: 'loud-or-high',
			type: 'sort',
			title: 'Louder or higher?',
			hint: 'Does it make the shake bigger, or does it make it faster?',
			groups: ['Louder', 'Higher pitch'],
			items: [
				{ text: 'Hit a drum harder', group: 0 },
				{ text: 'Make a guitar string tighter', group: 1 },
				{ text: 'Shout, do not whisper', group: 0 },
				{ text: '400 shakes a second, not 200', group: 1 },
				{ text: 'Turn up the volume', group: 0 },
				{ text: 'Use a shorter string', group: 1 }
			],
			why: 'More energy makes a bigger shake, so the sound is louder. A tight or short string shakes faster, so the sound is higher. You can play a high note softly: the two do not depend on each other.'
		},
		{
			id: 'watch-storm',
			type: 'solve',
			title: 'Watch: how far is the storm?',
			hint: 'Count the seconds from the flash to the thunder.',
			problem: 'You see lightning.\n4 seconds later you hear\nthe thunder.',
			lines: [
				{ text: 'The light takes about 0 s', note: 'Light goes 300,000 km in one second' },
				{ text: 'The sound took 4 s', note: 'Both started at the same time' },
				{ text: '340 × 4 = 1,360 m', note: 'Sound in air goes about 340 m a second' }
			]
		},
		{
			id: 'count-seconds',
			type: 'slider',
			title: 'Find the time for 1,700 m',
			hint: 'In 1 second the sound goes 340 m. How many of these make 1,700 m?',
			scene: 'level',
			params: {
				input: 'Time',
				inputUnit: 's',
				output: 'Distance',
				outputUnit: 'm',
				rule: 'direct',
				k: 340
			},
			label: 'Seconds from flash to thunder',
			min: 0,
			max: 10,
			step: 1,
			start: 1,
			accept: { values: [5] },
			why: '1,700 ÷ 340 = 5 seconds. Every 3 seconds are about 1 km. When you can hear thunder, the storm is near enough to be dangerous, so go inside.'
		},
		{
			id: 'echo',
			type: 'solve',
			title: 'How far is the cliff?',
			problem: 'You clap. The echo comes\nback from a cliff after 2 s.\nSound goes 340 m a second.',
			lines: [
				{
					text: 'The sound went 680 m',
					note: '340 × 2',
					ask: {
						options: ['The sound went 170 m', 'The sound went 342 m', 'The sound went 680 m'],
						answer: 2,
						hint: 'It goes 340 m in the first second. What about the next one?',
						why: 'Two seconds, 340 m in each: 340 × 2 = 680 m. This is the whole way of the sound, not yet the distance to the cliff.'
					}
				},
				{
					text: 'The cliff is 340 m away',
					note: 'Half of the way: 680 ÷ 2',
					ask: {
						options: [
							'The cliff is 680 m away',
							'The cliff is 340 m away',
							'The cliff is 1,360 m away'
						],
						answer: 1,
						hint: 'An echo is a sound that bounced. Which two parts does its way have?',
						why: 'The sound went to the cliff and back again. So the 680 m is two times the distance: 680 ÷ 2 = 340 m.'
					}
				}
			]
		},
		{
			id: 'two-waves',
			type: 'question',
			title: 'Compare sound B with A',
			hint: 'How tall a wave is shows how big the shake is. How many waves there are shows how fast it is.',
			picture: {
				alt: 'Two sounds drawn as waves over the same time. Wave A is tall and goes up and down 2 times. Wave B is small and goes up and down 6 times.',
				draw: [
					{
						line: [
							[16.0, 30.0],
							[17.7, 24.8],
							[19.3, 20.0],
							[21.0, 15.9],
							[22.7, 12.7],
							[24.3, 10.7],
							[26.0, 10.0],
							[27.7, 10.7],
							[29.3, 12.7],
							[31.0, 15.9],
							[32.7, 20.0],
							[34.3, 24.8],
							[36.0, 30.0],
							[37.7, 35.2],
							[39.3, 40.0],
							[41.0, 44.1],
							[42.7, 47.3],
							[44.3, 49.3],
							[46.0, 50.0],
							[47.7, 49.3],
							[49.3, 47.3],
							[51.0, 44.1],
							[52.7, 40.0],
							[54.3, 35.2],
							[56.0, 30.0],
							[57.7, 24.8],
							[59.3, 20.0],
							[61.0, 15.9],
							[62.7, 12.7],
							[64.3, 10.7],
							[66.0, 10.0],
							[67.7, 10.7],
							[69.3, 12.7],
							[71.0, 15.9],
							[72.7, 20.0],
							[74.3, 24.8],
							[76.0, 30.0],
							[77.7, 35.2],
							[79.3, 40.0],
							[81.0, 44.1],
							[82.7, 47.3],
							[84.3, 49.3],
							[86.0, 50.0],
							[87.7, 49.3],
							[89.3, 47.3],
							[91.0, 44.1],
							[92.7, 40.0],
							[94.3, 35.2],
							[96.0, 30.0]
						]
					},
					{
						line: [
							[16.0, 78.0],
							[17.1, 74.5],
							[18.2, 71.9],
							[19.3, 71.0],
							[20.4, 71.9],
							[21.6, 74.5],
							[22.7, 78.0],
							[23.8, 81.5],
							[24.9, 84.1],
							[26.0, 85.0],
							[27.1, 84.1],
							[28.2, 81.5],
							[29.3, 78.0],
							[30.4, 74.5],
							[31.6, 71.9],
							[32.7, 71.0],
							[33.8, 71.9],
							[34.9, 74.5],
							[36.0, 78.0],
							[37.1, 81.5],
							[38.2, 84.1],
							[39.3, 85.0],
							[40.4, 84.1],
							[41.6, 81.5],
							[42.7, 78.0],
							[43.8, 74.5],
							[44.9, 71.9],
							[46.0, 71.0],
							[47.1, 71.9],
							[48.2, 74.5],
							[49.3, 78.0],
							[50.4, 81.5],
							[51.6, 84.1],
							[52.7, 85.0],
							[53.8, 84.1],
							[54.9, 81.5],
							[56.0, 78.0],
							[57.1, 74.5],
							[58.2, 71.9],
							[59.3, 71.0],
							[60.4, 71.9],
							[61.6, 74.5],
							[62.7, 78.0],
							[63.8, 81.5],
							[64.9, 84.1],
							[66.0, 85.0],
							[67.1, 84.1],
							[68.2, 81.5],
							[69.3, 78.0],
							[70.4, 74.5],
							[71.6, 71.9],
							[72.7, 71.0],
							[73.8, 71.9],
							[74.9, 74.5],
							[76.0, 78.0],
							[77.1, 81.5],
							[78.2, 84.1],
							[79.3, 85.0],
							[80.4, 84.1],
							[81.6, 81.5],
							[82.7, 78.0],
							[83.8, 74.5],
							[84.9, 71.9],
							[86.0, 71.0],
							[87.1, 71.9],
							[88.2, 74.5],
							[89.3, 78.0],
							[90.4, 81.5],
							[91.6, 84.1],
							[92.7, 85.0],
							[93.8, 84.1],
							[94.9, 81.5],
							[96.0, 78.0]
						]
					},
					{ label: 'A', at: [7, 30] },
					{ label: 'B', at: [7, 78] }
				]
			},
			board: ['Both waves show the shaking of the air in the same short time.'],
			options: [
				'B is higher and louder',
				'B is lower and softer',
				'B is lower and louder',
				'B is higher and softer'
			],
			answer: 3,
			why: 'B shakes more times in the same time, so its pitch is higher. Its waves are not as tall, so it is softer. A tall wave means loud, not high.'
		},
		{
			id: 'on-the-moon',
			type: 'question',
			title: 'A hammer on the Moon',
			hint: 'The Moon has no air. Which one needs a material to travel: light or sound?',
			board: [
				'On the Moon, an astronaut hits a rock with a hammer. A second one stands far away and watches. The radio is off. What does the second one notice?'
			],
			options: [
				'Sees it, but hears nothing',
				'Hears it, but sees nothing',
				'Sees it, then hears it later',
				'Sees and hears it at once'
			],
			answer: 0,
			why: 'There is no air to shake, so no sound gets from the rock to the other astronaut. Light crosses empty space, just as sunlight does on its way to us.'
		},
		{
			id: 'bent-spoon',
			type: 'question',
			title: 'Why does it look broken?',
			hint: 'The light from the lower part goes from water into air. What happens there?',
			board: [
				'A straight spoon stands at a slant in a glass of water. It looks broken at the top of the water. Why?'
			],
			options: [
				'The water bends the metal',
				'The light bends at the water',
				'The water makes light bounce',
				'The water takes in the light'
			],
			answer: 1,
			why: 'Light from the lower part bends when it leaves the water, so that part seems to be in another place. This is refraction. Take the spoon out, and it is as straight as before.'
		}
	]
} satisfies Lesson;
