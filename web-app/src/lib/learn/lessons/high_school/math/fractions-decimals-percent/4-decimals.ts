import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/fractions-decimals-percent/4-decimals',
	steps: [
		{
			id: 'line-up',
			type: 'card',
			title: 'Line up the points',
			picture: {
				alt: '0.50 with 0.35 written under it and 0.85 under a line. The three points stand under each other.',
				draw: [
					{ label: '0', at: [42, 18] },
					{ label: '.', at: [47.5, 18] },
					{ label: '5', at: [53, 18] },
					{ label: '0', at: [62, 18] },
					{ label: '0', at: [42, 42] },
					{ label: '.', at: [47.5, 42] },
					{ label: '3', at: [53, 42] },
					{ label: '5', at: [62, 42] },
					{ label: '0', at: [42, 76] },
					{ label: '.', at: [47.5, 76] },
					{ label: '8', at: [53, 76] },
					{ label: '5', at: [62, 76] },
					{ label: '+', at: [28, 42] },
					{
						line: [
							[24, 58],
							[70, 58]
						]
					}
				]
			},
			body: [
				'Which piece of ribbon is longer, 0.5 m or 0.35 m? Fill the empty place with a 0: 0.50 and 0.35. Now it is 50 hundredths against 35, so 0.5 m is longer.',
				'Do the same when you add or subtract. Write the **points under each other**, fill the empty places with 0, and then work as with whole numbers.',
				'The point of the answer goes right under the other points: 0.50 + 0.35 = 0.85.'
			]
		},
		{
			id: 'market-bag',
			type: 'solve',
			title: 'How much more fits?',
			problem: 'A bag can hold 5 kg.\nRice: 3.2 kg\nFish: 0.75 kg',
			lines: [
				{
					text: 'In the bag: 3.95 kg',
					note: '3.20 + 0.75',
					ask: {
						hint: 'Write 3.2 with two decimal places first.',
						options: ['In the bag: 1.07 kg', 'In the bag: 3.95 kg', 'In the bag: 3.77 kg'],
						answer: 1,
						why: '20 hundredths and 75 hundredths are 95 hundredths. You get 3.77 if you add the 2 to the 5, but the 2 counts tenths and the 5 counts hundredths.'
					}
				},
				{
					text: 'Room for 1.05 kg',
					note: '5.00 − 3.95',
					ask: {
						hint: 'Write 5 as 5.00. How far is it from 3.95 to 4, and then to 5?',
						options: ['Room for 2.05 kg', 'Room for 1.95 kg', 'Room for 1.05 kg'],
						answer: 2,
						why: 'From 3.95 to 4 it is 0.05, and from 4 to 5 it is 1. If you only take 3 from 5, you get 2.05 and forget that the 95 hundredths need part of the next kilo.'
					}
				}
			]
		},
		{
			id: 'count-places',
			type: 'card',
			title: 'Multiply: count the places',
			body: [
				'What is 0.3 × 0.2? That is 3 tenths of 2 tenths. A tenth of a tenth is a **hundredth**, so you get 6 hundredths: 0.06.',
				'So leave the points out and multiply whole numbers. Then count the decimal places of **both** numbers together. The answer gets that many.',
				'Too few digits? Put zeros in front: with two places, 6 becomes 0.06.'
			],
			board: ['0.3 × 0.2', '1 place + 1 place = 2 places', '0.06']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: put the point back',
			hint: 'The point comes last. Before that, work with whole numbers.',
			problem: '2.4 × 0.35',
			lines: [
				{ text: '24 × 35 = 840', note: 'Leave the points out' },
				{ text: '1 + 2 = 3 places', note: '2.4 has one, 0.35 has two' },
				{ text: '0.840', note: 'Count 3 places from the right of 840' },
				{
					text: '0.84',
					note: 'Drop the last 0 only now. Check: about a third of 2.4 is 0.8'
				}
			]
		},
		{
			id: 'divide',
			type: 'card',
			title: 'Divide by a whole number',
			body: [
				'How many 25-centavo coins make ₱6? That is 6 ÷ 0.25, which looks hard. Count in centavos instead: 600 ÷ 25 = 24 coins.',
				'When you make **both** numbers 10 or 100 times as large, the answer stays the same. So move both points the same number of places to the right, until the second number is whole.'
			],
			board: ['4.5 ÷ 0.15', '= 450 ÷ 15', '= 30']
		},
		{
			id: 'oil-bottles',
			type: 'solve',
			title: 'How many bottles of oil?',
			problem: 'A store has 7.2 L of oil.\nOne bottle holds 0.45 L.',
			lines: [
				{
					text: '720 ÷ 45',
					note: 'Move both points 2 places to the right',
					ask: {
						hint: 'How many places does 0.45 need to become whole? Move the other point just as far.',
						options: ['720 ÷ 45', '72 ÷ 45', '7.2 ÷ 45'],
						answer: 0,
						why: '0.45 needs two places, so 7.2 also moves two: 7.20 becomes 720. With 72 ÷ 45 one point moved once and the other twice.'
					}
				},
				{
					text: '16 bottles',
					note: '45 × 16 = 720',
					ask: {
						hint: '10 bottles use 4.5 L. How much oil is left after that?',
						options: ['160 bottles', '1.6 bottles', '16 bottles'],
						answer: 2,
						why: '10 bottles hold 4.5 L and 6 more hold 2.7 L, together 7.2 L. But 1.6 bottles would hold less than 1 L.'
					}
				}
			]
		},
		{
			id: 'more-or-less',
			type: 'sort',
			title: 'More than 8 or less?',
			hint: 'Do not calculate. Is the second number more or less than 1, and what does the sign do with it?',
			groups: ['Less than 8', 'More than 8'],
			items: [
				{ text: '8 × 0.5', group: 0 },
				{ text: '8 ÷ 0.5', group: 1 },
				{ text: '8 × 1.2', group: 1 },
				{ text: '8 ÷ 1.6', group: 0 },
				{ text: '8 × 0.99', group: 0 },
				{ text: '8 ÷ 0.25', group: 1 }
			],
			why: 'Times a number below 1 takes only a part, so the answer shrinks. Divided by a number below 1 asks how many small parts fit, so it grows: 8 ÷ 0.5 = 16. Use this to check where your point goes.'
		},
		{
			id: 'there-and-back',
			type: 'solve',
			title: 'To a fraction and back',
			problem: 'Write 0.36 as a fraction\nand $\\frac{5}{8}$ as a decimal.',
			lines: [
				{ text: '0.36 = $\\frac{36}{100}$', note: 'Read it aloud: 36 hundredths' },
				{
					text: '0.36 = $\\frac{9}{25}$',
					note: 'Divide top and bottom by 4',
					ask: {
						hint: 'Which number splits both 36 and 100?',
						options: ['0.36 = $\\frac{18}{5}$', '0.36 = $\\frac{9}{25}$', '0.36 = $\\frac{3}{6}$'],
						answer: 1,
						why: '36 ÷ 4 = 9 and 100 ÷ 4 = 25. You get 18/5 from 36/10, but two decimal places mean hundredths. It is also more than 1, and 0.36 is not.'
					}
				},
				{
					text: '$\\frac{5}{8}$ = 0.625',
					note: 'The line means divide: 5.000 ÷ 8',
					ask: {
						hint: 'Divide the top by the bottom. Write 5 as 5.000 so that you have digits to bring down.',
						options: [
							'$\\frac{5}{8}$ = 0.625',
							'$\\frac{5}{8}$ = 0.58',
							'$\\frac{5}{8}$ = 1.6',
							'$\\frac{5}{8}$ = 0.85'
						],
						answer: 0,
						why: '50 ÷ 8 is 6 and leaves 2, 20 ÷ 8 is 2 and leaves 4, 40 ÷ 8 is 5. You get 1.6 from 8 ÷ 5, but 5/8 is less than 1.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check the number of places in each line. Then check that the places are lined up.',
			problem: '1.5 × 0.04 + 0.5',
			lines: ['15 × 4 = 60', 'Places: 1 + 2 = 3', '1.5 × 0.04 = 0.060', '0.060 + 0.5 = 0.065'],
			answer: 3,
			fix: '0.060 + 0.500 = 0.560',
			why: 'The 5 in 0.5 counts tenths, but here it was added as thousandths. 0.065 is even less than the 0.5 that was added. Line 3 looks strange, but 0.060 is right: it is 0.06.'
		},
		{
			id: 'in-between',
			type: 'question',
			title: 'Which one lies in between?',
			hint: 'Give all the numbers three decimal places.',
			board: ['More than 0.35, but less than 0.5'],
			options: ['0.305', '0.045', '0.53', '0.4'],
			answer: 3,
			why: '0.4 is 0.400, between 0.350 and 0.500. But 0.305 has 0 hundredths, so it is less than 0.35. 0.045 has no tenths at all.'
		},
		{
			id: 'use-what-you-know',
			type: 'question',
			title: 'Use what you know',
			hint: 'The digits stay the same. Only the point changes. Count the places of both numbers.',
			board: ['36 × 14 = 504', 'What is 3.6 × 0.14?'],
			options: ['5.04', '50.4', '0.504', '0.0504'],
			answer: 2,
			why: '1 place and 2 places are 3 places, so 504 becomes 0.504. Check: 3.6 × 0.1 is 0.36, so 0.504 has the right size and 5.04 is too much.'
		},
		{
			id: 'price-per-kilo',
			type: 'question',
			title: 'What does 1 kg cost?',
			hint: 'Which operation gives the price of one kilo? Then make the second number whole.',
			board: ['2.5 kg of sugar cost ₱212.50.'],
			options: ['₱8.50', '₱85', '₱210', '₱531.25'],
			answer: 1,
			why: '212.50 ÷ 2.5 = 2,125 ÷ 25 = 85. Check: 2 kg cost ₱170 and half a kilo ₱42.50, together ₱212.50. You get ₱531.25 if you multiply, but one kilo must cost less than 2.5 kg.'
		}
	]
} satisfies Lesson;
