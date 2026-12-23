import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/statistics/1-mean-median-mode',
	steps: [
		{
			id: 'equal-share',
			type: 'card',
			title: 'The mean is an equal share',
			picture: {
				alt: 'Three bars of 3, 8 and 4. A dashed line marks their mean.',
				scene: 'mean-bars',
				value: 4,
				params: { others: '3,8' }
			},
			body: [
				'Three friends pick 3, 8 and 4 mangoes. They put all 15 together and share them equally: 5 each.',
				'That equal share is the **mean**, or average. Add everything, then divide by how many there are.',
				'It also works backwards: the mean times how many gives the **total**.'
			],
			board: ['15 ÷ 3 = 5', '5 × 3 = 15']
		},
		{
			id: 'make-seven',
			type: 'slider',
			title: 'Make the mean 7',
			hint: 'Four bars with a mean of 7 have the same total as four bars of 7.',
			scene: 'mean-bars',
			params: { others: '5,8,6' },
			label: 'Last bar',
			min: 0,
			max: 12,
			step: 1,
			start: 3,
			accept: { values: [9] },
			why: 'Four bars with a mean of 7 need a total of 28. The first three make 19, so the last one is 9. A last bar of 7 is not enough, because the others are below 7 on average.'
		},
		{
			id: 'middle-and-most',
			type: 'card',
			title: 'The middle, and the most',
			body: [
				'Put the numbers **in order**. The one in the middle is the **median**. As many numbers stand before it as after it.',
				'The **mode** is the number that comes up most often.',
				'Five friends have ₱50, ₱50, ₱60, ₱70 and ₱520. The mean is ₱150, but four of the five have far less. One very big number pulls the mean up. The median, ₱60, stays put.'
			],
			board: ['50, 50, 60, 70, 520', 'mode 50', 'median 60', 'mean 150']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find all three',
			hint: 'With 6 numbers there are two in the middle, the third and the fourth.',
			problem: '12, 7, 15, 7, 10, 9',
			lines: [
				{ text: '7, 7, 9, 10, 12, 15', note: 'Put them in order first' },
				{ text: 'mode = 7', note: 'It comes up twice, the others once' },
				{ text: 'median = 9.5', note: 'Two are in the middle, 9 and 10. Take the point halfway' },
				{ text: 'mean = 10', note: 'The total is 60, and 60 ÷ 6 = 10' }
			]
		},
		{
			id: 'next-score',
			type: 'solve',
			title: 'What must Mia score?',
			hint: 'The mean she wants is for 5 quizzes, not for 4.',
			problem: 'Her mean in 4 quizzes is 82. She wants 85 after 5.',
			lines: [
				{ text: 'Now: 4 × 82 = 328', note: 'Mean times how many gives her total so far' },
				{
					text: 'Goal: 5 × 85 = 425',
					note: 'The total she must have after 5 quizzes',
					ask: {
						options: ['Goal: 4 × 85 = 340', 'Goal: 328 + 85 = 413', 'Goal: 5 × 85 = 425'],
						answer: 2,
						why: 'A mean of 85 over 5 quizzes takes a total of 5 × 85. Work with totals: means of different sizes cannot simply be added.'
					}
				},
				{
					text: '425 − 328 = 97',
					note: 'The fifth quiz has to fill the gap',
					ask: {
						hint: 'She has 328 points already. How many are missing?',
						options: ['425 − 328 = 97', '85 + 3 = 88', '(82 + 85) ÷ 2 = 83.5'],
						answer: 0,
						why: 'She needs 97. That is 85, and 3 more for each of the 4 quizzes that were 3 points too low. With 88 her mean would be only 83.2.'
					}
				}
			]
		},
		{
			id: 'which-one',
			type: 'sort',
			title: 'Which one is it?',
			hint: 'Equal share, middle in order, or most often?',
			groups: ['Mean', 'Median', 'Mode'],
			items: [
				{ text: 'Shoe size sold most', group: 2 },
				{ text: 'Equal share of a bill', group: 0 },
				{ text: '5th of 9 in order', group: 1 },
				{ text: 'Total ÷ how many', group: 0 },
				{ text: 'Half earn less than it', group: 1 },
				{ text: 'Most common answer', group: 2 }
			],
			why: 'The mean uses the total, the median uses the place in the order, and the mode uses how often a value comes up.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'What must you do with a list before you look for its middle?',
			problem: 'Median of\n8, 3, 9, 3, 7',
			lines: ['There are 5 numbers', 'The middle one is 9', 'So the median is 9'],
			answer: 1,
			fix: '3, 3, 7, 8, 9: the middle one is 7',
			why: '9 only happens to be written in the middle. All the other numbers are smaller, so it is not the middle in size. Put the numbers in order first.'
		},
		{
			id: 'one-raise',
			type: 'question',
			title: 'Which one changes?',
			hint: 'Write the new list in order. Which number is in the middle now? What happens to the total?',
			board: [
				'Five workers earn ₱14,000, ₱15,000, ₱16,000, ₱17,000 and ₱18,000. The top one goes up to ₱80,000.'
			],
			options: ['Only the median', 'Only the mean', 'Mean and median', 'Neither of them'],
			answer: 1,
			why: 'The total grows, so the mean goes from ₱16,000 to ₱28,400. The middle one still earns ₱16,000. That is why the median describes a list with one very big number better.'
		},
		{
			id: 'two-sections',
			type: 'question',
			title: 'What is the mean of all 50?',
			hint: 'Find the total points of each section first.',
			board: ['30 students have a mean of 80. Another 20 students have a mean of 90.'],
			options: ['85', '86', '170', '84'],
			answer: 3,
			why: 'The totals are 2,400 and 1,800. Together that is 4,200 points for 50 students: 84. It is nearer to 80 than to 90, because more students have a mean of 80.'
		},
		{
			id: 'dots',
			type: 'question',
			title: 'What is the median?',
			hint: 'Write one number for each dot, in order. Which one is in the middle?',
			picture: {
				alt: 'Dots above the numbers 0 to 4, one dot for each student. Above 0 there are 3 dots, above 1 there are 2, above 2 and 3 there is 1 each, and above 4 there are 2.',
				draw: [
					{
						line: [
							[6, 70],
							[94, 70]
						]
					},
					{ circle: [14, 61, 4], filled: true },
					{ circle: [14, 49, 4], filled: true },
					{ circle: [14, 37, 4], filled: true },
					{ circle: [32, 61, 4], filled: true },
					{ circle: [32, 49, 4], filled: true },
					{ circle: [50, 61, 4], filled: true },
					{ circle: [68, 61, 4], filled: true },
					{ circle: [86, 61, 4], filled: true },
					{ circle: [86, 49, 4], filled: true },
					{ label: '0', at: [14, 79] },
					{ label: '1', at: [32, 79] },
					{ label: '2', at: [50, 79] },
					{ label: '3', at: [68, 79] },
					{ label: '4', at: [86, 79] },
					{ label: 'Siblings', at: [50, 92], soft: true }
				]
			},
			board: ['Each dot is a student. The number says how many siblings they have.'],
			options: ['0', '2', '1', '1.7'],
			answer: 2,
			why: 'The nine students in order are 0, 0, 0, 1, 1, 2, 3, 4, 4, and the fifth is 1. 0 is the mode, 1.7 is about the mean, and 2 is only the middle of the number line.'
		}
	]
} satisfies Lesson;
