import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/force-motion-energy/1-forces-and-speed',
	steps: [
		{
			id: 'one-hour',
			type: 'card',
			title: 'Speed: how far in one hour',
			body: [
				'A bus goes 120 km in 3 hours. How far is that in one hour? 120 ÷ 3 = 40. So its speed is 40 km for each hour. We write 40 km/h.',
				'Once you know one hour, you know any time. In 5 hours the bus goes 5 × 40 = 200 km.',
				'A real bus slows down and stops, so this is its **average** speed.'
			],
			board: ['speed = distance ÷ time', 'distance = speed × time']
		},
		{
			id: 'reach-town',
			type: 'slider',
			title: 'Go 60 km in 1.5 hours',
			hint: 'At 20 km/h the jeepney gets only 30 km in that time. How far must it go?',
			scene: 'trip',
			params: { hours: 1.5 },
			label: 'Speed',
			min: 0,
			max: 80,
			step: 10,
			start: 20,
			accept: { values: [40] },
			why: '60 ÷ 1.5 = 40. In the first hour it goes 40 km, and in the last half hour 20 km more. At 60 km/h it would be there in one hour.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: use the first trip',
			hint: 'First find the speed. Then use it for the new time.',
			problem: 'A bus goes 200 km in 4 h.\nHow far does it go in 7 h?',
			lines: [
				{ text: 'speed = 200 ÷ 4', note: 'Distance, divided by time' },
				{ text: 'speed = 50 km/h', note: 'This is the distance in one hour' },
				{ text: 'distance = 50 × 7', note: 'Seven of these hours' },
				{ text: 'distance = 350 km', note: 'More than 200 km, so it makes sense' }
			]
		},
		{
			id: 'tricycle',
			type: 'solve',
			title: 'Now with minutes',
			problem: 'A tricycle goes 10 km in\n30 minutes. Speed in km/h?',
			lines: [
				{
					text: 'time = 0.5 hour',
					note: '30 minutes is half of 60 minutes',
					ask: {
						options: ['time = 0.3 hour', 'time = 0.5 hour', 'time = 30 hours'],
						answer: 1,
						hint: 'One hour has 60 minutes, not 100.',
						why: 'km/h asks for hours, so change the minutes first. 30 ÷ 60 = 0.5. You get 0.3 if you think that an hour has 100 minutes.'
					}
				},
				{
					text: 'speed = 20 km/h',
					note: '10 ÷ 0.5',
					ask: {
						options: ['speed = 5 km/h', 'speed = 10 km/h', 'speed = 300 km/h', 'speed = 20 km/h'],
						answer: 3,
						hint: 'It goes 10 km in half an hour. How far does it go in a whole hour?',
						why: 'Two half hours make one hour, so it goes 2 × 10 = 20 km in one hour. 5 is 10 × 0.5, but you must divide.'
					}
				}
			]
		},
		{
			id: 'forces',
			type: 'card',
			title: 'What is left of the forces?',
			picture: {
				alt: 'A box. A long arrow marked 50 N pulls it to the right. A shorter arrow marked 30 N pulls it to the left.',
				draw: [
					{
						line: [
							[37, 40],
							[57, 40],
							[57, 60],
							[37, 60]
						],
						closed: true
					},
					{
						line: [
							[57, 50],
							[92, 50]
						]
					},
					{
						line: [
							[87, 45],
							[92, 50],
							[87, 55]
						]
					},
					{
						line: [
							[37, 50],
							[16, 50]
						]
					},
					{
						line: [
							[21, 45],
							[16, 50],
							[21, 55]
						]
					},
					{ label: '50 N', at: [76, 36] },
					{ label: '30 N', at: [24, 36] }
				]
			},
			body: [
				'A **force** is a push or a pull. We measure it in newtons (N). Here 50 N pulls right and 30 N pulls left, so 20 N to the right is left over. The box starts to move to the right.',
				'If both were 50 N, nothing would be left over. The forces would be **balanced**.',
				'Balanced forces change nothing. A thing at rest stays at rest. A moving thing keeps its speed and direction.'
			]
		},
		{
			id: 'balanced',
			type: 'sort',
			title: 'Are the forces balanced?',
			hint: 'Ask: does its speed change? Does its direction change?',
			groups: ['Balanced', 'Not balanced'],
			items: [
				{ text: 'A book lies on a table', group: 0 },
				{ text: 'A bike slows down', group: 1 },
				{ text: 'A mango falls faster and faster', group: 1 },
				{ text: 'A car goes straight at a steady 40 km/h', group: 0 },
				{ text: 'A jeepney turns a corner', group: 1 }
			],
			why: 'The steady car is the hard one. It moves, but its speed and direction stay the same, so its forces are balanced. The bike slows down because rubbing, called **friction**, works against its motion.'
		},
		{
			id: 'tug-of-war',
			type: 'question',
			title: 'Where does the rope go?',
			hint: 'Take the smaller pull from the bigger one. Which way does the rest point?',
			board: [
				'In a tug of war, the red team pulls left with 450 N. The blue team pulls right with 400 N.'
			],
			options: ['Right, with 850 N', 'Left, with 850 N', 'Left, with 50 N', 'It does not move'],
			answer: 2,
			why: 'The pulls are against each other, so take one from the other: 450 − 400 = 50 N to the left. You add forces only when they pull the same way.'
		},
		{
			id: 'rolling-ball',
			type: 'question',
			title: 'Why does the ball stop?',
			hint: 'Its speed changes, so a force must act on it. Your foot is gone. What still touches the ball?',
			board: ['You kick a ball on flat ground. It rolls for a while, slows down and stops. Why?'],
			options: [
				'Friction acts against it',
				'The force of the kick runs out',
				'Gravity pulls it backward',
				'The ball gets heavier'
			],
			answer: 0,
			why: 'The kick ends when your foot leaves the ball, so it is not a force that runs out. The ball and the ground rub against each other, and that slows the ball down: this is friction. On smooth ice it would roll much farther.'
		},
		{
			id: 'long-walk',
			type: 'question',
			title: 'What is the average speed?',
			hint: 'Use the whole distance and the whole time. The rest is part of the time.',
			board: [
				'Ana walks 4 km in 1 hour. She rests for half an hour. Then she walks 2 km in half an hour.'
			],
			options: ['4 km/h', '3 km/h', '6 km/h', '2 km/h'],
			answer: 1,
			why: 'She went 6 km in 2 hours: 6 ÷ 2 = 3. You get 4 km/h if you forget the rest, but the clock did not stop while she sat.'
		}
	]
} satisfies Lesson;
