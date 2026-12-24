import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/earth-space/4-space',
	steps: [
		{
			id: 'eight',
			type: 'card',
			title: 'Eight planets, two kinds',
			body: [
				'The four planets nearest the Sun are small and made of rock. After them comes a belt of rocks. Then come four giants, made mostly of gas and ice.',
				'To remember the order, take the first letters of: Many Vendors Earn More, Just Selling Ube Nilupak.',
				'Pluto is a **dwarf planet**. It is round and goes around the Sun, but it is small and shares its path with many other icy bodies. Ceres, in the belt of rocks, is one too.'
			],
			board: ['Mercury, Venus, Earth, Mars', 'Jupiter, Saturn, Uranus, Neptune']
		},
		{
			id: 'sort-planets',
			type: 'sort',
			title: 'Rocky, giant or dwarf?',
			hint: 'Say the eight planets in order. The first four are rocky. Which two names are not on that list?',
			groups: ['Rocky planet', 'Giant planet', 'Dwarf planet'],
			items: [
				{ text: 'Saturn', group: 1 },
				{ text: 'Mars', group: 0 },
				{ text: 'Pluto', group: 2 },
				{ text: 'Neptune', group: 1 },
				{ text: 'Ceres', group: 2 },
				{ text: 'Mercury', group: 0 }
			],
			why: 'Neptune is the last of the eight and still a giant, almost 4 times as wide as Earth. Pluto is smaller than our Moon.'
		},
		{
			id: 'venus',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Mercury is closest to the Sun, but Venus is hotter. Why?',
			back: 'The thick air of Venus traps heat',
			note: 'Its air is almost all carbon dioxide, a gas that holds heat in. Mercury has almost no air, so its night side gets very cold.'
		},
		{
			id: 'small-bodies',
			type: 'card',
			title: 'Rocks, ice and light',
			body: [
				'An **asteroid** is a large rock that goes around the Sun. Most are in the belt between Mars and Jupiter.',
				'A **comet** is a ball of ice and dust. Near the Sun it warms up, and gas and dust come off. Sunlight and particles from the Sun push them away: that is the tail.',
				'A **meteor** is the streak of light when a small rock burns in our air. If a piece reaches the ground, it is a **meteorite**.'
			]
		},
		{
			id: 'comet-tail',
			type: 'question',
			title: 'Where is the tail?',
			hint: 'What makes the tail? In which direction does it push?',
			picture: {
				alt: 'The Sun is on the left. A comet is in the middle. An arrow marked path points from the comet to the right, away from the Sun.',
				draw: [
					{ circle: [12, 50, 10], filled: true },
					{ circle: [50, 50, 4], filled: true },
					{
						line: [
							[58, 50],
							[88, 50]
						],
						dashed: true
					},
					{
						line: [
							[83, 46.6],
							[88, 50],
							[83, 53.4]
						]
					},
					{ label: 'Sun', at: [12, 70] },
					{ label: 'comet', at: [50, 66] },
					{ label: 'path', at: [74, 38], soft: true }
				]
			},
			board: ['This comet was near the Sun and now flies away from it. Where does its tail point?'],
			options: [
				'Left, back along its path',
				'Up, because hot gas rises',
				'Nowhere, it has lost its tail',
				'Right, ahead of the comet'
			],
			answer: 3,
			why: 'The tail always points away from the Sun, whichever way the comet flies. On the way out it goes in front. It is not like smoke behind a truck, because there is no air in space to blow it back.'
		},
		{
			id: 'tides',
			type: 'card',
			title: 'The Moon pulls the sea',
			picture: {
				alt: 'In one line from left to right: Earth, the Moon and the Sun. The sea around Earth is stretched to the left and to the right.',
				draw: [
					{ circle: [26, 50, 12] },
					{
						line: [
							[48, 50],
							[47.3, 53.6],
							[45.1, 57],
							[41.6, 59.9],
							[37, 62.1],
							[31.7, 63.5],
							[26, 64],
							[20.3, 63.5],
							[15, 62.1],
							[10.4, 59.9],
							[6.9, 57],
							[4.7, 53.6],
							[4, 50],
							[4.7, 46.4],
							[6.9, 43],
							[10.4, 40.1],
							[15, 37.9],
							[20.3, 36.5],
							[26, 36],
							[31.7, 36.5],
							[37, 37.9],
							[41.6, 40.1],
							[45.1, 43],
							[47.3, 46.4]
						],
						closed: true,
						soft: true
					},
					{ circle: [62, 50, 4], filled: true },
					{ circle: [88, 50, 9], filled: true },
					{ label: 'Earth', at: [26, 50] },
					{ label: 'sea', at: [26, 74], soft: true },
					{ label: 'Moon', at: [62, 66] },
					{ label: 'Sun', at: [88, 70] }
				]
			},
			body: [
				'The gravity of the Moon stretches the sea on two sides of Earth. As Earth spins, the water at a coast goes up and down: **tides**. The picture is not to scale.',
				'The Sun pulls too, but less. When all three are in one line, the pulls add up. High tide is extra high and low tide is extra low: a **spring tide**.',
				'When the Moon is to the side, the Sun works against it. Then high tide and low tide differ least: a **neap tide**.'
			]
		},
		{
			id: 'make-neap',
			type: 'slider',
			title: 'Make a neap tide',
			hint: 'Sunlight comes from the right. Do the Sun, Earth and Moon make a line, or a square corner?',
			scene: 'orbit',
			params: { mode: 'moon' },
			label: 'Place of the Moon',
			min: 0,
			max: 360,
			step: 45,
			start: 45,
			accept: { values: [90, 270] },
			why: 'At a neap tide the Moon is to the side, at a square corner to the Sun. You see a half Moon on those days. At New Moon and at Full Moon the three are in line, so those are the days of spring tides.'
		},
		{
			id: 'next-neap',
			type: 'question',
			title: 'When is the tide weakest?',
			hint: 'From one Full Moon to the next is about 29.5 days. Which part of that round must the Moon go?',
			board: [
				'Tonight there is a Full Moon and a very high tide. In about how many days comes the next neap tide?'
			],
			options: ['About 3 days', 'About 7 days', 'About 15 days', 'About 30 days'],
			answer: 1,
			why: 'From Full Moon to half Moon is a quarter of the round: 29.5 ÷ 4 is about 7. After 15 days it is New Moon. All three are in line again, so that is another spring tide.'
		},
		{
			id: 'light-year',
			type: 'card',
			title: 'Light is our ruler',
			body: [
				'A **star** makes its own light. The Sun is a star, the one nearest to us. Planets only send back the light of the Sun.',
				'Other stars are so far away that kilometers get too long to write. So we use the **light-year**: how far light goes in one year.',
				'It sounds like a time, but it is a distance. And it tells you how old the light is when you see it.'
			],
			board: ['1 second: 300,000 km', '1 year: about 9.5 trillion km']
		},
		{
			id: 'sun-distance',
			type: 'solve',
			title: 'How far is the Sun?',
			problem: 'Light goes 300,000 km in\n1 second. From the Sun it\nneeds about 500 seconds.',
			lines: [
				{ text: 'distance = speed × time', note: 'The same rule as for a bus' },
				{
					text: '= 300,000 × 500',
					note: '500 seconds, each with 300,000 km',
					ask: {
						options: ['= 300,000 ÷ 500', '= 300,000 + 500', '= 300,000 × 500'],
						answer: 2,
						hint: 'How far does light go in 2 seconds? Do the same for 500.',
						why: 'Each second adds another 300,000 km, so you multiply. Dividing would put the Sun only 600 km away.'
					}
				},
				{
					text: '= 150,000,000 km',
					note: '3 × 5 = 15, then add 7 zeros',
					ask: {
						options: ['= 150,000,000 km', '= 15,000,000 km', '= 1,500,000,000 km'],
						answer: 0,
						hint: 'First 3 × 5. Then count the zeros in both numbers.',
						why: '300,000 has five zeros and 500 has two, so write 15 and seven zeros. That is 150 million km. We see the Sun as it was about 8 minutes ago.'
					}
				}
			]
		},
		{
			id: 'birthday-star',
			type: 'question',
			title: 'Which star fits Mia?',
			hint: 'How many years did that light travel?',
			board: [
				'Mia turns 12 today. She wants a star whose light left it when she was born, and reaches her tonight.'
			],
			options: [
				'One 12 light-years away',
				'One 1 light-year away',
				'One 24 light-years away',
				'One 144 light-years away'
			],
			answer: 0,
			why: 'Light needs 12 years to cross 12 light-years, so it left when Mia was born. You do not double it: the light comes only one way.'
		},
		{
			id: 'streak',
			type: 'question',
			title: 'What did they see?',
			hint: 'It lasted only a second. Which of these happens close to us?',
			board: [
				'Ben and Lia look at the night sky. A thin line of light flashes by and is gone in one second.'
			],
			options: [
				'A star that fell from its place',
				'A comet that passed close to Earth',
				'A small rock burning in our air',
				'An asteroid in the belt of rocks'
			],
			answer: 2,
			why: 'That is a meteor. People call it a shooting star, but it is often no bigger than a grain of sand. A real star is a far sun. A comet can be seen for many nights.'
		}
	]
} satisfies Lesson;
