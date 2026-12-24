import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/5-proportion',
	steps: [
		{
			id: 'same-quotient',
			type: 'card',
			title: 'The quotient stays the same',
			body: [
				'2 kilos of rice cost ₱104 and 5 kilos cost ₱260. Divide the price by the kilos and you get 52 both times.',
				'When y ÷ x never changes, y is **directly proportional** to x. The fixed number is the **constant**, k. Here it is the price of one kilo.',
				'Tests also say “y varies directly as x”. If x doubles, y doubles too.'
			],
			board: ['k = $\\frac{y}{x}$', 'y = kx']
		},
		{
			id: 'same-product',
			type: 'card',
			title: 'The product stays the same',
			body: [
				'A trip takes 3 hours at 20 km/h and 2 hours at 30 km/h. Now multiply: 20 × 3 and 30 × 2 are both 60, the length of the road.',
				'When x × y never changes, y is **inversely proportional** to x. If x doubles, y is cut in half.',
				'So before you calculate, ask: which one stays the same, the quotient or the product?'
			],
			board: ['k = xy', 'y = $\\frac{k}{x}$']
		},
		{
			id: 'what-stays',
			type: 'sort',
			title: 'What stays the same?',
			hint: 'Each pair is (x, y). Work out y ÷ x for both pairs, then x × y for both.',
			groups: ['y ÷ x', 'x × y', 'Neither'],
			items: [
				{ text: '(2, 10), (3, 15)', group: 0 },
				{ text: '(2, 12), (4, 6)', group: 1 },
				{ text: '(2, 5), (4, 7)', group: 2 },
				{ text: '(4, 6), (6, 9)', group: 0 },
				{ text: '(1, 4), (2, 3)', group: 2 },
				{ text: '(3, 8), (6, 4)', group: 1 }
			],
			why: 'Growing together is not enough. From (2, 5) to (4, 7) x doubles, but y does not. And from (1, 4) to (2, 3) y falls, but the products are 4 and 6.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find k first',
			hint: 'The word “inversely” tells you what stays the same.',
			problem: 'y varies inversely as x.\ny = 8 when x = 6.\nFind y when x = 16.',
			lines: [
				{ text: 'k = 6 × 8 = 48', note: 'Inverse: the product stays the same' },
				{ text: '16 × y = 48', note: 'The new pair has the same product' },
				{ text: 'y = 3', note: 'Divide by 16. x went up, so y had to go down' }
			]
		},
		{
			id: 'trip-time',
			type: 'slider',
			title: 'Arrive in 2.5 hours',
			hint: 'Speed times hours is the length of the road. Read both gauges and multiply.',
			scene: 'level',
			params: {
				input: 'Speed',
				inputUnit: 'km/h',
				output: 'Time',
				outputUnit: 'hours',
				rule: 'inverse',
				k: 150
			},
			label: 'Speed of the bus',
			min: 10,
			max: 75,
			step: 5,
			start: 25,
			accept: { values: [60] },
			why: 'The road is 25 × 6 = 150 km long, and 150 ÷ 2.5 = 60. The first extra km/h save a lot of time, and the later ones save less and less.'
		},
		{
			id: 'road-workers',
			type: 'solve',
			title: 'Workers and days',
			problem: '12 workers need 10 days\nto fix a road. How many\nmore finish in 8 days?',
			lines: [
				{
					text: 'Job: 12 × 10 = 120',
					note: 'The job, counted in days of one worker',
					ask: {
						hint: 'More workers need fewer days. What stays the same then, a quotient or a product?',
						options: ['Job: 12 × 10 = 120', 'Rate: 12 ÷ 10 = 1.2', 'Sum: 12 + 10 = 22'],
						answer: 0,
						why: 'The job does not change, so workers × days stays 120. The quotient would stay the same only if more workers needed more days.'
					}
				},
				{ text: '120 ÷ 8 = 15', note: 'So many workers finish it in 8 days' },
				{
					text: 'They need 3 more',
					note: '15 − 12, because 12 are there already',
					ask: {
						hint: 'Read the question again. Does it ask for all the workers?',
						options: ['They need 15 more', 'They need 2 more', 'They need 3 more'],
						answer: 2,
						why: '15 is the whole team, and 12 of them are already working. Two days less does not mean two workers more.'
					}
				}
			]
		},
		{
			id: 'one-worker-one-hour',
			type: 'card',
			title: 'Three things at once',
			body: [
				'6 people pack 180 boxes in 3 hours. How many do 4 people pack in 5 hours?',
				'Go down to **one person in one hour** first. The 180 boxes took 6 × 3 = 18 hours of work, so one person packs 10 boxes in an hour.',
				'Now build up again: 4 people × 5 hours × 10 boxes.'
			],
			board: ['180 ÷ (6 × 3) = 10', '4 × 5 × 10 = 200 boxes']
		},
		{
			id: 'uniforms',
			type: 'solve',
			title: 'Go down to one, then up',
			problem: '5 tailors make 120 uniforms\nin 4 days. How long do 8\ntailors need for 240?',
			lines: [
				{
					text: '120 ÷ (5 × 4) = 6',
					note: 'Uniforms of one tailor in one day',
					ask: {
						hint: 'If one tailor did it all alone, how many days would the 120 uniforms take?',
						options: ['120 ÷ 5 = 24', '120 ÷ (5 × 4) = 6', '120 ÷ (5 + 4) ≈ 13'],
						answer: 1,
						why: '5 tailors for 4 days are 20 days of work, and 120 ÷ 20 = 6. The 24 is what one tailor makes in all 4 days.'
					}
				},
				{ text: '8 × 6 = 48', note: 'Uniforms of 8 tailors in one day' },
				{
					text: '240 ÷ 48 = 5 days',
					note: 'Days until 240 are done',
					ask: {
						hint: 'They finish 48 each day. How many days until they have them all?',
						options: ['120 ÷ 48 = 2.5 days', '240 ÷ 48 = 5 days', '240 ÷ 24 = 10 days'],
						answer: 1,
						why: '5 × 48 = 240. With 2.5 days only 120 uniforms are done, which was the old order.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Should more pumps need more hours, or fewer?',
			problem: '8 pumps empty a pool in 6 h.\nHow long do 12 take?',
			lines: ['$\\frac{8}{6}$ = $\\frac{12}{x}$', '8x = 72', 'x = 9 hours'],
			answer: 0,
			fix: '8 × 6 = 12 × x',
			why: 'Equal fractions are for direct proportion. Here the product stays the same: 48 = 12x, so x = 4 hours. More pumps cannot take longer than 6 hours.'
		},
		{
			id: 'with-a-square',
			type: 'question',
			title: 'What is y when x = 5?',
			hint: 'Here y ÷ x^2 stays the same. Find that number first.',
			board: ['y varies directly as x^2.', 'y = 12 when x = 2.'],
			options: ['30', '4.8', '60', '75'],
			answer: 3,
			why: 'k = 12 ÷ 2^2 = 3, so y = 3 × 5^2 = 75. You get 30 if you forget the square and use k = 6.'
		},
		{
			id: 'two-changes',
			type: 'question',
			title: 'What happens to w?',
			hint: 'Do one change at a time. Then put in easy numbers to check.',
			board: ['w varies directly as x and inversely as y.', 'x is tripled and y is doubled.'],
			options: [
				'It is multiplied by $\\frac{3}{2}$',
				'It is multiplied by $\\frac{2}{3}$',
				'It is multiplied by 6',
				'It is multiplied by 5'
			],
			answer: 0,
			why: 'Tripling x makes w 3 times as big. Doubling y cuts that in half, so it is 3/2. Multiplying by 6 treats y as if it were direct too.'
		},
		{
			id: 'relief-goods',
			type: 'question',
			title: 'How long will the rest last?',
			hint: 'When the new families come, how many days of food are left for the first 60?',
			board: [
				'A shelter has food for 60 families for 10 days. After 4 days, 30 more families come.'
			],
			options: ['9 days', '6 days', '4 days', '3 days'],
			answer: 2,
			why: 'Food for 60 × 6 = 360 family-days is left, and 360 ÷ 90 = 4. It would be 6 days if nobody came. With 9 days, food would last longer when more people eat.'
		}
	]
} satisfies Lesson;
