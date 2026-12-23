import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/algebra/1-letters-for-numbers',
	steps: [
		{
			id: 'any-number',
			type: 'card',
			title: 'A letter holds a number',
			body: [
				'A boat ticket costs ₱15. For 4 people you pay 15 × 4 = ₱60. For 10 people you pay 15 × 10.',
				'For any number of people, write n for that number. Then you pay 15 × n. We leave out the × and write 15n.',
				'To use it, put a number in the place of the letter. With n = 4, 15n is 60. It is not 154.'
			],
			board: ['15n means 15 × n', 'n = 4: 15 × 4 = 60']
		},
		{
			id: 'words-to-math',
			type: 'sort',
			title: 'Match words and letters',
			hint: 'Try it with n = 20. What would you do with the 20?',
			groups: ['n + 5', 'n − 5', '5n'],
			items: [
				{ text: '5 more than n', group: 0 },
				{ text: '5 times n', group: 2 },
				{ text: '5 less than n', group: 1 },
				{ text: 'n bags of 5 kg', group: 2 },
				{ text: 'n pesos, then spend 5', group: 1 },
				{ text: 'Age n, in 5 years', group: 0 }
			],
			why: '“5 less than n” starts with n and takes 5 away, so it is n − 5, not 5 − n. Bags of 5 kg repeat the 5, so you multiply.'
		},
		{
			id: 'balance-it',
			type: 'slider',
			title: 'Make both sides equal',
			hint: 'Leave the 3 small blocks alone. How much must the two x blocks weigh together?',
			scene: 'balance',
			params: { left: '2,3', right: 11 },
			label: 'x',
			min: 0,
			max: 8,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: 'The left side is 2x + 3. With x = 4 it is 8 + 3 = 11, just like the right side. The two x blocks weigh 8 together, not 11, because the 3 small ones count too.'
		},
		{
			id: 'undo',
			type: 'card',
			title: 'Undo it to find x',
			body: [
				'You do not have to try numbers. In 2x + 3 = 11, x was first multiplied by 2, and then 3 was added.',
				'Undo that **backwards**: first take 3 away, then divide by 2. Adding and taking away undo each other. So do multiplying and dividing.',
				'Do the same on **both sides**, so the scale stays level.'
			],
			board: ['2x + 3 = 11', '2x = 8', 'x = 4']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find x, then check',
			hint: 'What was done to x last? Undo that first.',
			problem: '3x − 4 = 17',
			lines: [
				{ text: '3x = 21', note: 'Add 4 to both sides. That undoes − 4' },
				{ text: 'x = 7', note: 'Divide both sides by 3. That undoes × 3' },
				{ text: '3 × 7 − 4 = 17', note: 'Put 7 in the place of x. It fits' }
			]
		},
		{
			id: 'finish-it',
			type: 'solve',
			title: 'Finish this one',
			hint: '5n means 5 × n. What undoes that?',
			problem: '5n + 10 = 45',
			lines: [
				{ text: '5n = 35', note: 'Take 10 from both sides' },
				{
					text: 'n = 7',
					note: 'Divide both sides by 5',
					ask: {
						options: ['n = 30', 'n = 7', 'n = 11'],
						answer: 1,
						why: '35 ÷ 5 = 7, and 5 × 7 + 10 = 45. 30 takes 5 away, but the 5 is multiplied. 11 comes from 55 ÷ 5: there the 10 was added in place of taken away.'
					}
				}
			]
		},
		{
			id: 'mangoes',
			type: 'solve',
			title: 'What does one mango cost?',
			problem: 'A bag and 4 mangoes\ncost ₱120.\nThe bag is ₱20.',
			lines: [
				{
					text: '4m + 20 = 120',
					note: 'm is the price of one mango',
					ask: {
						hint: 'What do 4 mangoes cost if one costs m pesos? What else is in the ₱120?',
						options: ['24m = 120', '4m + 20 = 120', '4m = 120 + 20', 'm + 20 = 120'],
						answer: 1,
						why: '4 mangoes cost 4m, and the bag adds ₱20 once. 24m would mean 24 mangoes, and m + 20 counts only one.'
					}
				},
				{ text: '4m = 100', note: 'Take 20 from both sides' },
				{
					text: 'm = 25',
					note: 'Divide both sides by 4',
					ask: {
						hint: 'The 4 mangoes cost ₱100 together.',
						options: ['m = 25', 'm = 96', 'm = 30', 'm = 35'],
						answer: 0,
						why: '100 ÷ 4 = 25. Check: 4 × 25 + 20 = 120. 30 is 120 ÷ 4, which forgets the bag.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Put 3 in the place of x. Does it fit? Then look for the step that does not undo.',
			problem: '4x − 8 = 20',
			lines: ['4x = 20 − 8', '4x = 12', 'x = 3'],
			answer: 0,
			fix: '4x = 20 + 8',
			why: 'To undo − 8, you add 8. Then 4x = 28 and x = 7. The check shows that 3 is wrong: 4 × 3 − 8 = 4, not 20.'
		},
		{
			id: 'sticks',
			type: 'question',
			title: 'How many sticks for n?',
			hint: 'Count the sticks for 1, 2 and 3 squares. How many does each new square add?',
			picture: {
				alt: 'Sticks make 3 squares in a row. Squares that are side by side share one stick.',
				draw: [
					{
						line: [
							[6, 34],
							[94, 34]
						]
					},
					{
						line: [
							[6, 63.3],
							[94, 63.3]
						]
					},
					{
						line: [
							[6, 34],
							[6, 63.3]
						]
					},
					{
						line: [
							[35.3, 34],
							[35.3, 63.3]
						]
					},
					{
						line: [
							[64.7, 34],
							[64.7, 63.3]
						]
					},
					{
						line: [
							[94, 34],
							[94, 63.3]
						]
					},
					{ circle: [6, 34, 1.6], filled: true },
					{ circle: [35.3, 34, 1.6], filled: true },
					{ circle: [64.7, 34, 1.6], filled: true },
					{ circle: [94, 34, 1.6], filled: true },
					{ circle: [6, 63.3, 1.6], filled: true },
					{ circle: [35.3, 63.3, 1.6], filled: true },
					{ circle: [64.7, 63.3, 1.6], filled: true },
					{ circle: [94, 63.3, 1.6], filled: true }
				]
			},
			board: ['The row goes on until there are n squares.'],
			options: ['4n', 'n + 3', '3n + 1', '4n − 1'],
			answer: 2,
			why: 'The first stick stands alone. Then each square adds 3 more: 4, 7, 10 sticks. 4n counts the shared sticks twice, and 4n − 1 fits only for 2 squares.'
		},
		{
			id: 'put-it-in',
			type: 'question',
			title: 'What is it when n = 4?',
			hint: 'What does 3n mean? Work that out before you take anything away.',
			board: ['20 − 3n'],
			options: ['68', '13', '12', '8'],
			answer: 3,
			why: '3n is 3 × 4 = 12, and 20 − 12 = 8. You get 68 if you do 20 − 3 first, and 13 if you add 3 and 4 in place of multiplying.'
		},
		{
			id: 'ages',
			type: 'question',
			title: 'How old is Ana?',
			hint: 'Call Ana’s age a. How do you write Ben’s age?',
			board: ['Ben is 3 years older than Ana. Together they are 25 years old.'],
			options: ['11', '14', '22', '12.5'],
			answer: 0,
			why: 'a + (a + 3) = 25, so 2a = 22 and a = 11. Ben is 14. 22 is two times Ana’s age. 12.5 is half of 25, but then both would be equally old.'
		}
	]
} satisfies Lesson;
