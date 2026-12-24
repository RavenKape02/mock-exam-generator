import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/algebra/2-like-terms',
	steps: [
		{
			id: 'same-letter',
			type: 'card',
			title: 'Join what is alike',
			body: [
				'One mango costs m pesos. You buy 3, then 2 more, so you pay 3m + 2m = 5m. You also buy 4 bananas for b pesos each. Now you pay 5m + 4b, and it stays like that: m and b can be different prices.',
				'Plus and minus signs cut a line into pieces. Each piece is a **term**. **Like terms** have the same letter with the same power, as 3m and 2m do. Only these can be joined.',
				'A letter alone counts as one: x is 1x.'
			],
			board: ['3m + 2m = 5m', '5m + 4b stays']
		},
		{
			id: 'find-alike',
			type: 'sort',
			title: 'Which terms are alike?',
			hint: 'Cover the number in front. Look only at the letter and its power.',
			groups: ['Like 4x', 'Like 4x^2', 'Like 4'],
			items: [
				{ text: '−7x', group: 0 },
				{ text: '3x^2', group: 1 },
				{ text: '−9', group: 2 },
				{ text: 'x', group: 0 },
				{ text: '−6x^2', group: 1 },
				{ text: '12', group: 2 }
			],
			why: 'The number in front and its sign do not matter. x and x^2 are not alike: if x is 3, then x^2 is 9. Numbers without a letter go together.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: tidy it up',
			hint: 'The sign in front of a term belongs to that term.',
			problem: '6a + 9 − 4a + a − 2',
			lines: [
				{
					text: '6a − 4a + a + 9 − 2',
					note: 'Put like terms together. Each one takes its sign along'
				},
				{ text: '3a + 9 − 2', note: '6 − 4 + 1 = 3, because a is 1a' },
				{ text: '3a + 7', note: '9 − 2 = 7. The two terms are not alike, so stop here' }
			]
		},
		{
			id: 'two-letters',
			type: 'solve',
			title: 'Now with two letters',
			problem: '8x + 3y − 5x + y',
			lines: [
				{
					text: '8x − 5x + 3y + y',
					note: 'Like terms side by side',
					ask: {
						hint: 'Which sign stands in front of the 5x? And in front of the 3y?',
						options: ['8x − 5x + 3y + y', '8x + 5x − 3y + y', '8x − 5x − 3y + y'],
						answer: 0,
						why: 'The minus stands in front of 5x, so it moves with 5x. 3y and y keep their plus.'
					}
				},
				{
					text: '3x + 4y',
					note: '8 − 5 = 3 and 3 + 1 = 4',
					ask: {
						hint: 'Count the x terms first, then the y terms. How many y is a y alone?',
						options: ['3x + 3y', '7xy', '3x + 4y', '13x + 4y'],
						answer: 2,
						why: '3y + y is 4y, because y is 1y. 7xy joins two kinds that are not alike. Try x = 1 and y = 2: 3 + 8 = 11, but 7xy would be 14.'
					}
				}
			]
		},
		{
			id: 'multiply',
			type: 'card',
			title: 'Multiplying is different',
			body: [
				'You can multiply terms that are not alike. First multiply the numbers, then the letters: 3x · 2y = 6xy.',
				'If the letter is the same, it becomes a square: 3x · 2x = 6x^2, because x · x is x^2.',
				'Do not mix the two up. x + x is 2x, but x · x is x^2. With x = 5, that is 10 and 25.'
			],
			board: ['x + x = 2x', 'x · x = x^2', '3x · 2x = 6x^2']
		},
		{
			id: 'garden',
			type: 'question',
			title: 'What is the area?',
			hint: 'Multiply the two sides: first the numbers, then the letters.',
			picture: {
				alt: 'A rectangle. The long side is 5a and the short side is 4a.',
				draw: [
					{
						line: [
							[6, 18],
							[76, 18],
							[76, 74],
							[6, 74]
						],
						closed: true
					},
					{ label: '5a', at: [41, 84] },
					{ label: '4a', at: [86, 46] }
				]
			},
			options: ['20a', '20a^2', '9a^2', '18a'],
			answer: 1,
			why: '4 · 5 = 20 and a · a = a^2. 9a^2 adds the numbers. 18a is the way around: 4a + 5a + 4a + 5a.'
		},
		{
			id: 'spread',
			type: 'card',
			title: 'Give it to every term',
			picture: {
				alt: 'A rectangle 3 high. A dashed line cuts its width into a part of x and a part of 4.',
				draw: [
					{
						line: [
							[16, 34],
							[96, 34],
							[96, 61],
							[16, 61]
						],
						closed: true
					},
					{
						line: [
							[60, 34],
							[60, 61]
						],
						dashed: true,
						soft: true
					},
					{ label: 'x', at: [38, 25] },
					{ label: '4', at: [78, 25] },
					{ label: '3', at: [8, 48] },
					{ label: '3x', at: [38, 48], soft: true },
					{ label: '12', at: [78, 48], soft: true }
				]
			},
			body: [
				'3(x + 4) means 3 times all that is in the brackets. The whole rectangle is 3 high and x + 4 wide.',
				'Its two parts are 3 · x and 3 · 4. So the 3 goes to **every** term: 3x + 12, not 3x + 4.'
			],
			board: ['3(x + 4) = 3x + 12']
		},
		{
			id: 'minus-brackets',
			type: 'card',
			title: 'A minus turns the signs',
			body: [
				'You have ₱100. A snack costs x pesos, but you get ₱5 off. So you pay x − 5, and you have 100 − (x − 5) left.',
				'Take away the full x first: 100 − x. That was 5 too much, so you get 5 back: 100 − x + 5.',
				'So a minus in front of brackets turns **every** sign inside: plus becomes minus, and minus becomes plus.'
			],
			board: ['100 − (x − 5)', '= 100 − x + 5', '= 105 − x']
		},
		{
			id: 'both-brackets',
			type: 'solve',
			title: 'Open both brackets',
			problem: '4(n + 3) − (n − 5)',
			lines: [
				{ text: '4n + 12 − (n − 5)', note: 'The 4 goes to n and to 3' },
				{
					text: '4n + 12 − n + 5',
					note: 'The minus turns both signs',
					ask: {
						hint: 'Inside the brackets are n and − 5. What does the minus do to each of them?',
						options: ['4n + 12 − n − 5', '4n + 12 − n + 5', '4n + 12 + n − 5'],
						answer: 1,
						why: 'n becomes − n, and − 5 becomes + 5. Many people turn only the first sign and write − n − 5.'
					}
				},
				{
					text: '3n + 17',
					note: '4n − n and 12 + 5',
					ask: {
						hint: 'Join the n terms, then the numbers. n is 1n.',
						options: ['3n + 17', '4n + 17', '5n + 17', '20n'],
						answer: 0,
						why: '4n − n = 3n. Check with n = 1: 4 · 4 − (1 − 5) = 16 + 4 = 20, and 3 + 17 = 20.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Go term by term. Check the sign of each one after the brackets are gone.',
			problem: '9x − 2(x − 3) + 1',
			lines: ['2(x − 3) = 2x − 6', '9x − 2x − 6 + 1', '7x − 6 + 1', '7x − 5'],
			answer: 1,
			fix: '9x − 2x + 6 + 1',
			why: 'All of 2x − 6 is taken away, so its − 6 becomes + 6. It should end as 7x + 7. The last two lines are worked out well, but they start from a wrong line.'
		},
		{
			id: 'money-left',
			type: 'question',
			title: 'How much is left?',
			hint: 'Write what Lito pays in brackets. Then take all of it away from 200.',
			board: ['Lito has ₱200. He buys 3 pens for x pesos each and a notebook for ₱50.'],
			options: ['250 − 3x', '147x', '150 − 3x', '150 + 3x'],
			answer: 2,
			why: 'He pays 3x + 50, so he has 200 − (3x + 50) = 200 − 3x − 50 = 150 − 3x. In 250 − 3x the notebook gives him money. 147x joins terms that are not alike.'
		},
		{
			id: 'not-the-same',
			type: 'question',
			title: 'Which one is different?',
			hint: 'Open the brackets in each one. Give the number to both terms.',
			board: ['Three of these are the same as 6x + 12. Find the other one.'],
			options: ['6(x + 2)', '3(2x + 4)', '2(3x + 6)', '6(x + 12)'],
			answer: 3,
			why: '6(x + 12) is 6x + 72, because the 6 goes to the 12 as well. In the others the numbers fit: 6 · 2, 3 · 4 and 2 · 6 are all 12.'
		}
	]
} satisfies Lesson;
