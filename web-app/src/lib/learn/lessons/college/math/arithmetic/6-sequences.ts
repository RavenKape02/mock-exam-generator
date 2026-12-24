import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/6-sequences',
	steps: [
		{
			id: 'count-the-steps',
			type: 'card',
			title: 'Count steps, not rows',
			body: [
				'In a covered court, the first row has 12 chairs and each next row has 4 more. How many are in row 10?',
				'From row 1 to row 10 you take only **9 steps**. So add 4 nine times: 12 + 36 = 48.',
				'A list that adds the same number each time is an **arithmetic sequence**. That number is the **common difference**, d.'
			],
			board: ['nth term = a + (n − 1)d', 'a: first term', '12 + 9 × 4 = 48']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the 25th term',
			hint: 'How many steps are there from the 1st term to the 25th?',
			problem: '7, 12, 17, 22, …',
			lines: [
				{ text: 'd = 5', note: '12 − 7 = 5, and 17 − 12 = 5 too' },
				{ text: '25 − 1 = 24 steps', note: 'The first term is there before any step' },
				{ text: '7 + 24 × 5', note: 'Start at 7 and add 5 for each step' },
				{ text: '127', note: '24 × 5 = 120' }
			]
		},
		{
			id: 'multiply-each-time',
			type: 'card',
			title: 'Or multiply each time',
			body: [
				'3, 6, 12, 24 does not add the same number. It multiplies by 2 each time, so it is a **geometric sequence**.',
				'To find the **common ratio**, r, divide any term by the one before it. It can be a fraction or a negative number.',
				'The steps work as before: the 8th term is 7 steps away from the first.'
			],
			board: ['nth term = a × r^{n − 1}', '8th: 3 × 2^7 = 384']
		},
		{
			id: 'which-kind',
			type: 'sort',
			title: 'Add, multiply, or neither?',
			hint: 'Subtract neighbors first. If the differences are not equal, divide neighbors.',
			groups: ['Arithmetic', 'Geometric', 'Neither'],
			items: [
				{ text: '5, 2, −1, −4', group: 0 },
				{ text: '80, 40, 20, 10', group: 1 },
				{ text: '1, 4, 9, 16', group: 2 },
				{ text: '2, −6, 18, −54', group: 1 },
				{ text: '0.5, 1, 1.5, 2', group: 0 },
				{ text: '1, 2, 6, 24', group: 2 }
			],
			why: 'd can be negative, like −3, and r can be 1/2 or −3. The squares grow by 3, 5, 7. In 1, 2, 6, 24 you multiply by 2, then 3, then 4, so there is no common ratio.'
		},
		{
			id: 'pairs',
			type: 'card',
			title: 'Add fast with pairs',
			body: [
				'How much is 1 + 2 + 3 and so on, up to 100? Pair the first with the last: 1 + 100 = 101. Then 2 + 99 is 101 too, and so on.',
				'100 numbers make 50 pairs, and 50 × 101 = 5,050.',
				'This works for every arithmetic sequence: **first plus last, times half the number of terms**.'
			],
			board: ['sum = (first + last) × ($\\frac{n}{2}$)', '101 × 50 = 5,050']
		},
		{
			id: 'sum-it',
			type: 'solve',
			title: 'First count, then pair',
			problem: '6 + 10 + 14 + … + 82',
			lines: [
				{ text: '(82 − 6) ÷ 4 = 19', note: 'Steps of 4 from the first to the last' },
				{
					text: 'n = 20 terms',
					note: 'One more term than steps',
					ask: {
						hint: 'Try a short one: 6, 10, 14 has 2 steps. How many terms?',
						options: ['n = 19 terms', 'n = 20 terms', 'n = 18 terms'],
						answer: 1,
						why: '19 steps have 20 terms, because the 6 is there before the first step. Counting the steps only is the most common mistake here.'
					}
				},
				{
					text: '88 × 10 = 880',
					note: 'Each pair is 6 + 82 = 88',
					ask: {
						hint: 'Each pair makes 88. How many pairs do 20 terms make?',
						options: ['88 × 10 = 880', '88 × 20 = 1,760', '88 × 19 = 1,672'],
						answer: 0,
						why: '20 terms make 10 pairs. With 88 × 20 every number is counted twice.'
					}
				}
			]
		},
		{
			id: 'never-ending',
			type: 'card',
			title: 'A sum that never ends',
			body: [
				'You walk half of a 1 km road, then half of what is left, and so on. 1/2 + 1/4 + 1/8 gets nearer and nearer to 1, and never passes it.',
				'So a geometric sum with no end can have a value, but **only when r is between −1 and 1**. The terms must shrink to 0.',
				'In 1 + 2 + 4 + 8 + … the terms grow, so there is no such number.'
			],
			board: ['sum = $\\frac{a}{1 − r}$', '0.5 ÷ (1 − 0.5) = 1']
		},
		{
			id: 'infinite',
			type: 'solve',
			title: 'Find where it ends up',
			problem: '18 + 6 + 2 + $\\frac{2}{3}$ + …',
			lines: [
				{
					text: 'r = $\\frac{1}{3}$',
					note: '6 ÷ 18. It is between −1 and 1, so the sum has a value',
					ask: {
						hint: 'Divide a term by the one before it.',
						options: ['r = 3', 'r = −12', 'r = $\\frac{1}{3}$'],
						answer: 2,
						why: '6 ÷ 18 = 1/3. You get 3 if you divide the wrong way around, and −12 if you subtract.'
					}
				},
				{
					text: '18 ÷ ($\\frac{2}{3}$) = 27',
					note: '1 − r = 2/3, and a = 18',
					ask: {
						hint: 'First work out 1 − r. Then divide the first term by it.',
						options: [
							'18 ÷ ($\\frac{2}{3}$) = 27',
							'18 × ($\\frac{2}{3}$) = 12',
							'18 ÷ ($\\frac{1}{3}$) = 54'
						],
						answer: 0,
						why: '18 ÷ (2/3) is 18 × (3/2) = 27. It cannot be 12, because the first term is already 18. For 54 you divide by r and not by 1 − r.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'The 2nd term is one step away. How many steps away is the 30th?',
			problem: '30th term of\n50, 47, 44, …',
			lines: ['d = 47 − 50 = −3', '30 × (−3) = −90', '50 − 90 = −40'],
			answer: 1,
			fix: '29 × (−3) = −87',
			why: 'The first term needs no step, so the 30th is 29 steps away: 50 − 87 = −37. With 30 steps you land on the 31st term, −40.'
		},
		{
			id: 'go-back',
			type: 'question',
			title: 'What is the first term?',
			hint: 'How many steps are between the 4th and the 10th term? How much does one step add?',
			board: ['In an arithmetic sequence, the 4th term is 11 and the 10th term is 35.'],
			options: ['−5', '3', '7', '−1'],
			answer: 3,
			why: '6 steps add 24, so d = 4. Go back 3 steps from the 4th term: 11 − 12 = −1. Going back 4 steps gives −5.'
		},
		{
			id: 'doubling-coins',
			type: 'question',
			title: 'How much is it in all?',
			hint: 'Write the sum, and below it the sum times 2. Which numbers are in both?',
			board: ['You save ₱5 on day 1 and double it every day. You do this for 8 days.'],
			options: ['₱640', '₱1,275', '₱1,280', '₱180'],
			answer: 1,
			why: 'The sum is 5 + 10 + … + 640. Twice the sum is 10 + 20 + … + 1,280. Take one from the other and only 1,280 − 5 = 1,275 is left. ₱640 is just the last day.'
		},
		{
			id: 'which-has-a-sum',
			type: 'question',
			title: 'Which sum has a value?',
			hint: 'All four go on forever. Find r in each one.',
			options: ['3 + 6 + 12 + …', '5 + 5 + 5 + …', '8 − 4 + 2 − 1 + …', '1 + 1.1 + 1.21 + …'],
			answer: 2,
			why: 'Here r = −1/2, which is between −1 and 1. The sum is 8 ÷ (3/2) = 16/3. The others have r = 2, 1 and 1.1, so they grow past every number, even if some do it slowly.'
		}
	]
} satisfies Lesson;
