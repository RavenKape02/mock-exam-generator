import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/ratio-rates/1-ratio-and-speed',
	steps: [
		{
			id: 'two-to-three',
			type: 'card',
			title: 'A ratio compares parts',
			picture: {
				alt: 'Two rows of equal boxes. The row marked rice has 2 boxes and the row marked water has 3 boxes.',
				draw: [
					{ label: 'Rice', at: [16, 32] },
					{
						line: [
							[34, 22],
							[54, 22],
							[54, 42],
							[34, 42]
						],
						closed: true
					},
					{
						line: [
							[54, 22],
							[74, 22],
							[74, 42],
							[54, 42]
						],
						closed: true
					},
					{ label: 'Water', at: [16, 68] },
					{
						line: [
							[34, 58],
							[54, 58],
							[54, 78],
							[34, 78]
						],
						closed: true
					},
					{
						line: [
							[54, 58],
							[74, 58],
							[74, 78],
							[54, 78]
						],
						closed: true
					},
					{
						line: [
							[74, 58],
							[94, 58],
							[94, 78],
							[74, 78]
						],
						closed: true
					}
				]
			},
			body: [
				'You cook 2 cups of rice with 3 cups of water. The **ratio** of rice to water is 2 : 3.',
				'Every box holds the same amount. If one box is 1 cup, you have 2 and 3 cups. If one box is 4 cups, you have 8 and 12 cups. It is the same mix.',
				'So first ask: **how much is one part?** Then you can find everything else.'
			],
			board: ['2 : 3 = 8 : 12']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: share by a ratio',
			hint: 'Think of boxes: Ana has 3, Ben has 4, and each box holds the same money.',
			problem: 'Ana to Ben is 3 : 4.\nThey share ₱350.',
			lines: [
				{ text: '3 + 4 = 7 parts', note: 'The whole ₱350 fills all the boxes' },
				{ text: 'One part: 350 ÷ 7 = ₱50', note: 'What one box holds' },
				{ text: 'Ana: 3 × 50 = ₱150', note: 'Three boxes' },
				{ text: 'Ben: 4 × 50 = ₱200', note: 'Check: 150 + 200 = 350' }
			]
		},
		{
			id: 'cement',
			type: 'solve',
			title: 'How much cement?',
			hint: 'The 35 pails are only sand. How many parts of the mix are sand?',
			problem: 'Cement to sand is 2 : 5.\nSand: 35 pails.',
			lines: [
				{ text: 'One part: 35 ÷ 5 = 7 pails', note: 'The sand fills 5 parts' },
				{
					text: 'Cement: 14 pails',
					note: '2 parts of 7 pails',
					ask: {
						options: ['Cement: 10 pails', 'Cement: 32 pails', 'Cement: 14 pails'],
						answer: 2,
						why: 'Cement has 2 parts: 2 × 7 = 14. 10 is right only if 35 is the whole mix. 32 takes 3 away, but a ratio works by multiplying.'
					}
				}
			]
		},
		{
			id: 'one-hour',
			type: 'card',
			title: 'Speed: find one hour',
			body: [
				'A bus goes 150 km in 3 hours. In one hour it goes 150 ÷ 3 = 50 km. So its speed is 50 kilometers per hour, or 50 km/h.',
				'It is the same idea as one part. Once you know one hour, multiply to get the distance for any time.',
				'If you need the time, ask how many times one hour fits: 200 km at 50 km/h takes 200 ÷ 50 = 4 hours.'
			],
			board: ['speed = distance ÷ time', 'distance = speed × time', 'time = distance ÷ speed']
		},
		{
			id: 'reach-town',
			type: 'slider',
			title: 'Go 100 km in 2.5 hours',
			hint: '2.5 hours are 5 half hours. How far must the jeepney go in one half hour?',
			scene: 'trip',
			params: { hours: 2.5 },
			label: 'Speed',
			min: 0,
			max: 80,
			step: 10,
			start: 20,
			accept: { values: [40] },
			why: '100 ÷ 2.5 = 40. Check: 40 km in the first hour, 40 in the second and 20 in the last half hour make 100. At 50 km/h it would take only 2 hours.'
		},
		{
			id: 'boat',
			type: 'solve',
			title: 'How long does it take?',
			problem: 'A boat goes 36 km in 2 h.\nHow long for 90 km?',
			lines: [
				{
					text: 'Speed: 18 km/h',
					note: '36 ÷ 2',
					ask: {
						hint: 'How far does it go in one hour?',
						options: ['Speed: 72 km/h', 'Speed: 18 km/h', 'Speed: 38 km/h', 'Speed: 45 km/h'],
						answer: 1,
						why: 'One hour is half of 2 hours, so it is half of 36 km. 72 multiplies, but in one hour the boat goes less far than in two.'
					}
				},
				{
					text: 'Time: 5 hours',
					note: '90 ÷ 18',
					ask: {
						hint: 'Each hour adds 18 km. How many of them make 90?',
						options: ['Time: 5 hours', 'Time: 2.5 hours', 'Time: 10 hours', 'Time: 45 hours'],
						answer: 0,
						why: '18 fits 5 times in 90. 2.5 is 90 ÷ 36, but the boat needs 2 hours for each 36 km, so it is 2.5 × 2 = 5 hours.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Who fills the 40 seats: the girls only, or the boys and the girls?',
			problem: 'Boys to girls is 3 : 5.\n40 students in all.\nHow many are boys?',
			lines: ['One part: 40 ÷ 5 = 8', 'Boys: 3 × 8 = 24', 'Girls: 40 − 24 = 16'],
			answer: 0,
			fix: 'One part: 40 ÷ 8 = 5',
			why: 'The 40 students fill all 3 + 5 = 8 parts. So one part is 5, with 15 boys and 25 girls. The first try gives more boys than girls, and that does not fit 3 : 5.'
		},
		{
			id: 'pens',
			type: 'question',
			title: 'Which pack is the best buy?',
			hint: 'Find the price of one pen in each pack.',
			board: ['The same pens in four packs:'],
			options: ['1 pen for ₱15', '3 pens for ₱42', '8 pens for ₱108', '5 pens for ₱65'],
			answer: 3,
			why: 'One pen costs ₱15, ₱14, ₱13.50 and ₱13. The biggest pack is not always the cheapest for one pen.'
		},
		{
			id: 'map',
			type: 'question',
			title: 'How far is it in real life?',
			hint: 'How many kilometers does 1 cm on the map stand for?',
			board: ['On a map, 2 cm stand for 5 km. Two towns are 7 cm apart on the map.'],
			options: ['10 km', '17.5 km', '35 km', '2.8 km'],
			answer: 1,
			why: '1 cm stands for 5 ÷ 2 = 2.5 km, and 7 × 2.5 = 17.5. You get 10 if you add 3, because 5 is 3 more than 2, and 35 if you take 5 km for each centimeter.'
		},
		{
			id: 'minutes',
			type: 'question',
			title: 'How far does it get?',
			hint: '24 km is for 60 minutes. What part of an hour are 20 minutes?',
			board: ['A tricycle drives at 24 km/h for 20 minutes.'],
			options: ['4.8 km', '480 km', '8 km', '12 km'],
			answer: 2,
			why: '20 minutes are one third of an hour, and 24 ÷ 3 = 8. You get 4.8 if you write 20 minutes as 0.2 hour, and 480 if you forget that the speed is for an hour.'
		}
	]
} satisfies Lesson;
