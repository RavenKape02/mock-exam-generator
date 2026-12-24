import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/statistics/3-spread-and-position',
	steps: [
		{
			id: 'same-mean',
			type: 'card',
			title: 'Same mean, not the same',
			body: [
				'Two jeepney lines come every 10 minutes on average. One takes 9 to 11 minutes, the other 1 to 30. You would not trust the second one. The **spread** is different.',
				'The **range** is the biggest number minus the smallest. One strange number can change it a lot.',
				'**Quartiles** cut the ordered list into four equal parts. The middle half lies between Q1 and Q3, and its width is the **interquartile range**, or IQR.'
			],
			board: ['range = max − min', 'IQR = Q3 − Q1']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cut it in quarters',
			hint: 'Q1 is just the median of the lower half. How many numbers stand below the 10?',
			problem: '12, 5, 9, 20, 7, 15, 10',
			lines: [
				{ text: '5, 7, 9, 10, 12, 15, 20', note: 'Put them in order. The range is 20 − 5 = 15' },
				{ text: 'median = 10', note: 'The 4th of 7. Leave it out of both halves' },
				{ text: 'Q1 = 7', note: 'The middle of the lower half: 5, 7, 9' },
				{ text: 'Q3 = 15', note: 'The middle of the upper half: 12, 15, 20' },
				{ text: 'IQR = 15 − 7 = 8', note: 'The middle half is 8 wide' }
			]
		},
		{
			id: 'travel-times',
			type: 'solve',
			title: 'Minutes to school',
			problem: '10, 12, 14, 15, 18, 20,\n22, 25, 30, 34, 60',
			lines: [
				{ text: 'median = 20', note: 'The 6th of 11. Again, leave it out of both halves' },
				{
					text: 'Q3 = 30',
					note: 'The middle of 22, 25, 30, 34, 60',
					ask: {
						hint: 'Five numbers are above the median. Which one is in their middle?',
						options: ['Q3 = 45', 'Q3 = 30', 'Q3 = 40'],
						answer: 1,
						why: 'Quartiles count places, not distances. 40 is halfway from 20 to 60, and 45 is three quarters of 60. Some books put the median in both halves and get 27.5, but here we leave it out.'
					}
				},
				{
					text: 'IQR = 30 − 14 = 16',
					note: 'Q1 is 14, the middle of 10, 12, 14, 15, 18',
					ask: {
						hint: 'Find Q1 the same way in the lower half. Then subtract.',
						options: ['IQR = 30 − 14 = 16', 'IQR = 60 − 10 = 50', 'IQR = 30 − 20 = 10'],
						answer: 0,
						why: '50 is the range, and one student who needs 60 minutes makes it that big. The IQR does not notice that student.'
					}
				}
			]
		},
		{
			id: 'percentile',
			type: 'card',
			title: 'Where do you stand?',
			body: [
				'A **percentile** tells your place in a group. At the 90th percentile, about 90% of the group scored lower than you.',
				'It says nothing about how many items you got right. In a hard test, 60% correct can be the 90th percentile.',
				'The quartiles are percentiles too.'
			],
			board: ['Q1 = 25th percentile', 'median = 50th', 'Q3 = 75th']
		},
		{
			id: 'mika',
			type: 'question',
			title: 'What does her result mean?',
			hint: 'A percentile compares her with the others. Find 80% of the group.',
			board: ['500 students take a test. Mika is at the 80th percentile.'],
			options: [
				'She got 80% of the items right',
				'About 80 students scored lower',
				'About 400 students scored higher',
				'About 400 students scored lower'
			],
			answer: 3,
			why: '80% of 500 is 400, and they are below her. About 100 did as well or better. We do not know how many items she got right.'
		},
		{
			id: 'typical-distance',
			type: 'card',
			title: 'The typical distance',
			body: [
				'The **standard deviation**, SD, says how far the numbers usually are from the mean. A small SD means they stay close to it.',
				'You cannot just average the distances, because the minus and plus ones cancel to 0. So square them first.',
				'Take the mean of the squares, called the **variance**. Then the square root brings you back to the normal unit.'
			],
			board: ['distances from the mean', 'square them', 'mean of the squares', 'square root']
		},
		{
			id: 'find-sd',
			type: 'solve',
			title: 'Find the SD',
			hint: 'The squares add up to 20, and there are 5 of them. One more thing comes after the mean.',
			problem: 'Goals of all 5 players:\n5, 7, 8, 9, 11',
			lines: [
				{ text: 'mean = 8', note: '40 ÷ 5' },
				{ text: '−3, −1, 0, 1, 3', note: 'Distances from 8. They add up to 0' },
				{ text: '9, 1, 0, 1, 9', note: 'The squares. No minus is left' },
				{
					text: 'SD = √(20 ÷ 5) = 2',
					note: 'The mean of the squares is 4, and its root is 2',
					ask: {
						options: ['SD = 20 ÷ 5 = 4', 'SD = 0 ÷ 5 = 0', 'SD = √(20 ÷ 5) = 2'],
						answer: 2,
						why: '4 is the variance, in squared goals. Its root, 2, is the typical distance. An SD of 0 would mean that all players have the same number.'
					}
				}
			]
		},
		{
			id: 'five-more',
			type: 'sort',
			title: 'Everyone gets 5 more points',
			hint: 'Think of dots on a number line that all move 5 to the right. Do the gaps between them change?',
			groups: ['Goes up by 5', 'Stays the same'],
			items: [
				{ text: 'Mean', group: 0 },
				{ text: 'Range', group: 1 },
				{ text: 'Median', group: 0 },
				{ text: 'Standard deviation', group: 1 },
				{ text: 'IQR', group: 1 },
				{ text: 'Highest score', group: 0 }
			],
			why: 'All scores move together, so every place moves by 5. But the distances between the scores do not change, and range, IQR and SD all measure distances.'
		},
		{
			id: 'bell',
			type: 'card',
			title: 'The bell curve',
			picture: {
				alt: 'A bell curve, highest at the mean. Dashed lines stand 1 and 2 SDs to the left and to the right of the mean.',
				draw: [
					{
						line: [
							[2.0, 79.3],
							[6.0, 78.5],
							[10.0, 77.1],
							[14.0, 74.7],
							[18.0, 71.1],
							[22.0, 65.7],
							[26.0, 58.6],
							[30.0, 49.8],
							[34.0, 40.0],
							[38.0, 30.2],
							[42.0, 21.8],
							[46.0, 16.0],
							[50.0, 14.0],
							[54.0, 16.0],
							[58.0, 21.8],
							[62.0, 30.2],
							[66.0, 40.0],
							[70.0, 49.8],
							[74.0, 58.6],
							[78.0, 65.7],
							[82.0, 71.1],
							[86.0, 74.7],
							[90.0, 77.1],
							[94.0, 78.5],
							[98.0, 79.3]
						]
					},
					{
						line: [
							[2, 80],
							[98, 80]
						]
					},
					{
						line: [
							[18, 80],
							[18, 71.1]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[34, 80],
							[34, 40.0]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[66, 80],
							[66, 40.0]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[82, 80],
							[82, 71.1]
						],
						dashed: true,
						soft: true
					},
					{ label: '−2', at: [18, 89] },
					{ label: '−1', at: [34, 89] },
					{ label: 'mean', at: [50, 7] },
					{ label: '+1', at: [66, 89] },
					{ label: '+2', at: [82, 89] }
				]
			},
			body: [
				'Heights of adults, and many other things, come close to a **normal** curve: most values are near the mean, and few are far away.',
				'Then the SD tells you how many are where: about 68% are within 1 SD of the mean, 95% within 2, and 99.7% within 3.',
				'Both sides are equal. So what is left outside splits into two equal ends.'
			],
			board: ['1 SD: 68%', '2 SD: 95%', '3 SD: 99.7%']
		},
		{
			id: 'tall-students',
			type: 'solve',
			title: 'What part is above 172?',
			hint: 'The 5% outside is on two sides. Which side does the question ask about?',
			picture: {
				alt: 'A bell curve over heights in cm. Its middle is at 160, and dashed lines stand at 148 and 172.',
				draw: [
					{
						line: [
							[2.0, 79.3],
							[6.0, 78.5],
							[10.0, 77.1],
							[14.0, 74.7],
							[18.0, 71.1],
							[22.0, 65.7],
							[26.0, 58.6],
							[30.0, 49.8],
							[34.0, 40.0],
							[38.0, 30.2],
							[42.0, 21.8],
							[46.0, 16.0],
							[50.0, 14.0],
							[54.0, 16.0],
							[58.0, 21.8],
							[62.0, 30.2],
							[66.0, 40.0],
							[70.0, 49.8],
							[74.0, 58.6],
							[78.0, 65.7],
							[82.0, 71.1],
							[86.0, 74.7],
							[90.0, 77.1],
							[94.0, 78.5],
							[98.0, 79.3]
						]
					},
					{
						line: [
							[2, 80],
							[98, 80]
						]
					},
					{
						line: [
							[18, 80],
							[18, 71.1]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[82, 80],
							[82, 71.1]
						],
						dashed: true,
						soft: true
					},
					{ label: '148', at: [18, 89] },
					{ label: '160', at: [50, 89] },
					{ label: '172', at: [82, 89] }
				]
			},
			problem: 'Normal curve\nmean 160 cm, SD 6 cm',
			lines: [
				{ text: '172 = 160 + 2 × 6', note: 'So 172 is 2 SDs above the mean' },
				{ text: 'Outside: 5%', note: '95% are between 148 and 172' },
				{
					text: 'Above 172: 2.5%',
					note: 'Half of the 5% is above, half is below 148',
					ask: {
						options: ['Above 172: 2.5%', 'Above 172: 5%', 'Above 172: 47.5%'],
						answer: 0,
						why: 'Both ends share the 5% equally, so 2.5% is above 172. The 47.5% is the part between the mean and 172.'
					}
				}
			]
		},
		{
			id: 'double-pay',
			type: 'question',
			title: 'What happens to the SD?',
			hint: 'One worker earns ₱40 more than the mean. How much more is it after the change?',
			board: [
				'The pay of all workers in a shop is doubled. Before, the mean was ₱500 a day and the SD ₱40.'
			],
			options: ['It stays ₱40', 'It becomes ₱540', 'It becomes ₱80', 'It becomes ₱1,600'],
			answer: 2,
			why: 'When you multiply every number by 2, the distances from the mean double too. That is different from adding the same amount to all, which keeps the SD.'
		},
		{
			id: 'two-machines',
			type: 'question',
			title: 'Which machine is better?',
			hint: 'The bags should be as near to 1,000 g as possible. Which number tells you that?',
			board: [
				'Two machines fill 1,000 g bags of sugar.',
				'A: mean 1,000 g, SD 25 g',
				'B: mean 1,000 g, SD 4 g'
			],
			options: [
				'A, because its SD is bigger',
				'B, because its SD is smaller',
				'Both, as the means are equal',
				'A, because its bags are heavier'
			],
			answer: 1,
			why: 'B’s bags are usually only about 4 g away from 1,000 g. The equal means hide the difference: A gives many bags with too much and many with too little.'
		}
	]
} satisfies Lesson;
