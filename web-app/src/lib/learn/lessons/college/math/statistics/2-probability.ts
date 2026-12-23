import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/statistics/2-probability',
	steps: [
		{
			id: 'multiply-choices',
			type: 'card',
			title: 'Multiply the choices',
			picture: {
				alt: 'A tree of choices. From one start there are lines to three shirts, A, B and C. Each shirt has lines to two pants, 1 and 2.',
				draw: [
					{
						line: [
							[8, 50],
							[44, 18]
						]
					},
					{
						line: [
							[8, 50],
							[44, 50]
						]
					},
					{
						line: [
							[8, 50],
							[44, 82]
						]
					},
					{
						line: [
							[52, 17],
							[84, 9]
						]
					},
					{
						line: [
							[52, 19],
							[84, 27]
						]
					},
					{
						line: [
							[52, 49],
							[84, 41]
						]
					},
					{
						line: [
							[52, 51],
							[84, 59]
						]
					},
					{
						line: [
							[52, 81],
							[84, 73]
						]
					},
					{
						line: [
							[52, 83],
							[84, 91]
						]
					},
					{ label: 'A', at: [48, 18] },
					{ label: 'B', at: [48, 50] },
					{ label: 'C', at: [48, 82] },
					{ label: '1', at: [89, 9] },
					{ label: '2', at: [89, 27] },
					{ label: '1', at: [89, 41] },
					{ label: '2', at: [89, 59] },
					{ label: '1', at: [89, 73] },
					{ label: '2', at: [89, 91] }
				]
			},
			body: [
				'You have 3 shirts and 2 pairs of pants. Each shirt goes with 2 pairs, so there are 2 + 2 + 2 = 6 outfits.',
				'You do not need the drawing. When you choose one thing **and then** another, multiply the number of choices.'
			],
			board: ['3 × 2 = 6 outfits']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: fill the places',
			hint: 'Draw a line for each place and write how many choices it has.',
			problem: 'Use 1, 2, 3, 4, 5 with no repeats.\nHow many 3-digit numbers?',
			lines: [
				{ text: '5 × __ × __', note: 'Any of the 5 digits can go first' },
				{ text: '5 × 4 × __', note: 'One digit is used, so 4 are left' },
				{ text: '5 × 4 × 3', note: 'Two are used, so 3 are left' },
				{ text: '60', note: 'Multiply the choices' }
			]
		},
		{
			id: 'good-over-all',
			type: 'card',
			title: 'Good ways over all ways',
			body: [
				'A bag has 3 red and 2 blue balls. You take one without looking. 3 of the 5 balls are red, so the **probability** of red is 3/5.',
				'Count the ways you want, and divide by all the ways. This works when every way is equally likely.',
				'A probability is never more than 1. The chance that something does **not** happen is 1 minus the chance that it does.'
			],
			board: ['red: $\\frac{3}{5}$', 'not red: 1 − $\\frac{3}{5}$ = $\\frac{2}{5}$']
		},
		{
			id: 'two-draws',
			type: 'solve',
			title: 'What if you take two?',
			hint: 'First one thing and then another. What do you do with the two chances?',
			problem: '3 red and 2 blue balls.\nTake 2. Chance of two reds?',
			lines: [
				{ text: 'First: $\\frac{3}{5}$', note: '3 of the 5 balls are red' },
				{
					text: 'Second: $\\frac{2}{4}$',
					note: 'One red ball is out: 2 red are left among 4'
				},
				{
					text: '$\\frac{3}{5}$ × $\\frac{2}{4}$ = $\\frac{3}{10}$',
					note: 'The first is red, and then the second too',
					ask: {
						options: [
							'$\\frac{3}{5}$ × $\\frac{3}{5}$ = $\\frac{9}{25}$',
							'$\\frac{3}{5}$ × $\\frac{2}{4}$ = $\\frac{3}{10}$',
							'$\\frac{3}{5}$ + $\\frac{2}{4}$ = $\\frac{11}{10}$'
						],
						answer: 1,
						why: '“And then” multiplies: 6/20 = 3/10. Adding gives more than 1, which no chance can be. 9/25 would be right if you put the first ball back.'
					}
				}
			]
		},
		{
			id: 'pick-two',
			type: 'solve',
			title: 'Ana and Ben, by lot',
			hint: 'Is “Ana, then Ben” a different pair from “Ben, then Ana”?',
			problem: 'Two of 6 players are drawn by lot. Chance of Ana and Ben?',
			lines: [
				{ text: '6 × 5 = 30', note: 'Choices for the first name, then for the second' },
				{
					text: '30 ÷ 2 = 15 pairs',
					note: 'Each pair was counted twice',
					ask: {
						options: ['30 ÷ 6 = 5 pairs', '30 × 2 = 60 pairs', '30 ÷ 2 = 15 pairs'],
						answer: 2,
						why: 'The 30 counts Ana, Ben and also Ben, Ana, but that is one pair. So every pair is in there twice, and you divide by 2.'
					}
				},
				{
					text: 'The chance is $\\frac{1}{15}$',
					note: 'One good pair among 15',
					ask: {
						hint: 'Good ways over all ways. How many of the pairs are Ana and Ben?',
						options: [
							'The chance is $\\frac{1}{15}$',
							'The chance is $\\frac{2}{15}$',
							'The chance is $\\frac{2}{6}$',
							'The chance is $\\frac{1}{30}$'
						],
						answer: 0,
						why: 'Only 1 of the 15 pairs is Ana and Ben. With all 30 orders you get the same: 2 of them are good, and 2/30 = 1/15.'
					}
				}
			]
		},
		{
			id: 'does-order-matter',
			type: 'sort',
			title: 'Does the order matter?',
			hint: 'Swap two of them. Is the result something new?',
			groups: ['It matters', 'It does not'],
			items: [
				{ text: 'A 4-digit PIN', group: 0 },
				{ text: '3 friends for a group', group: 1 },
				{ text: '1st, 2nd and 3rd place', group: 0 },
				{ text: '2 fruits for one shake', group: 1 },
				{ text: 'A president and a treasurer', group: 0 },
				{ text: '5 of 8 books to pack', group: 1 }
			],
			why: 'If a swap gives something new, count every order. If it does not, you counted the same choice more than once, so divide.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Can two tosses both be tails? What does that say about the chance of a head?',
			problem: 'Toss a coin twice. Chance of at least one head?',
			lines: [
				'Once: $\\frac{1}{2}$',
				'Twice: $\\frac{1}{2}$ + $\\frac{1}{2}$ = 1',
				'You always get a head'
			],
			answer: 1,
			fix: '1 − $\\frac{1}{2}$ × $\\frac{1}{2}$ = $\\frac{3}{4}$',
			why: 'Adding counts the case with two heads twice. For “at least one”, find the chance of none and take it from 1. Both tosses are tails in 1 of 4 cases.'
		},
		{
			id: 'two-dice',
			type: 'question',
			title: 'What is the chance of a 10?',
			hint: 'Think of a red die and a blue one. There are 6 × 6 results. Which ones make 10?',
			board: ['You roll two dice and add the dots.'],
			options: ['$\\frac{1}{11}$', '$\\frac{1}{18}$', '$\\frac{1}{6}$', '$\\frac{1}{12}$'],
			answer: 3,
			why: '4 + 6, 6 + 4 and 5 + 5 are 3 of the 36 results: 3/36 = 1/12. There are 11 sums from 2 to 12, but they are not equally likely, so 1/11 is wrong.'
		},
		{
			id: 'even-numbers',
			type: 'question',
			title: 'How many are even?',
			hint: 'One of the three places has a rule. Fill that place first.',
			board: ['Use 1, 2, 3, 4, 5 with no repeats to write a 3-digit number.'],
			options: ['24', '30', '40', '50'],
			answer: 0,
			why: 'The last digit must be 2 or 4: 2 choices. Then 4 digits are left for the first place and 3 for the middle: 2 × 4 × 3 = 24. 50 lets digits repeat.'
		},
		{
			id: 'counted-twice',
			type: 'question',
			title: 'What is the chance to win?',
			hint: 'Count the winning tickets. Is there a number that is in both groups?',
			board: ['Tickets have the numbers 1 to 20. A multiple of 2 or of 5 wins.'],
			options: ['$\\frac{7}{10}$', '$\\frac{1}{10}$', '$\\frac{3}{5}$', '$\\frac{1}{2}$'],
			answer: 2,
			why: '10 tickets are multiples of 2 and 4 are multiples of 5. But 10 and 20 are in both groups, so 10 + 4 − 2 = 12 tickets win: 12/20 = 3/5. 7/10 counts those two twice.'
		}
	]
} satisfies Lesson;
