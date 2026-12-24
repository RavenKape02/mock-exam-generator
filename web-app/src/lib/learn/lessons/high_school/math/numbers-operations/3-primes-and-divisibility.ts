import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/numbers-operations/3-primes-and-divisibility',
	steps: [
		{
			id: 'last-digits',
			type: 'card',
			title: 'Look at the last digits',
			body: [
				'Can 372 chairs stand in 4 equal rows? When no chair is left over, 372 is **divisible** by 4. You can find out without long division.',
				'Every hundred splits by 4, because 100 = 4 × 25. So 300 is fine, and only the 72 matters. 72 = 4 × 18, so the answer is yes.',
				'By 8 it works in the same way, but with the last three digits, because 1,000 = 8 × 125.'
			],
			board: [
				'By 2: ends in 0, 2, 4, 6, 8',
				'By 5: ends in 0 or 5',
				'By 10: ends in 0',
				'By 4: last 2 digits by 4',
				'By 8: last 3 digits by 8'
			]
		},
		{
			id: 'digit-sum',
			type: 'card',
			title: 'Add the digits',
			body: [
				'For 9 and 3, the last digit tells you nothing. Add all the digits instead.',
				'Put 252 into groups of 9. Each hundred leaves 1 over and each ten leaves 1 over, so 2 + 5 + 2 = 9 are left. That makes one more group, so 252 is divisible by 9.',
				'A number is divisible by 6 when it passes **two** tests: the one for 2 and the one for 3.'
			],
			board: ['By 9: digit sum splits by 9', 'By 3: digit sum splits by 3', 'By 6: even, and by 3']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: test one number',
			hint: 'Start with the last digits. Then add the digits.',
			problem: 'Which of 4, 5, 6, 8, 9\nsplit 4,716?',
			lines: [
				{ text: '5: no', note: 'It ends in 6, not in 0 or 5' },
				{ text: '4: yes', note: 'The last two digits are 16, and 16 = 4 × 4' },
				{ text: '8: no', note: '716 ÷ 8 is 89, and 4 are left over' },
				{ text: '9: yes', note: '4 + 7 + 1 + 6 = 18, and 18 = 9 × 2' },
				{ text: '6: yes', note: 'It is even, and 3 splits 18 too' }
			]
		},
		{
			id: 'four-or-nine',
			type: 'sort',
			title: 'By 4, by 9 or by both?',
			hint: 'Do both tests for each number: the last two digits, then the digit sum.',
			groups: ['Only by 4', 'Only by 9', 'By both'],
			items: [
				{ text: '2,316', group: 0 },
				{ text: '1,908', group: 2 },
				{ text: '4,509', group: 1 },
				{ text: '3,924', group: 2 },
				{ text: '702', group: 1 },
				{ text: '1,532', group: 0 }
			],
			why: '1,908 ends in 08, and 8 splits by 4. Its digits add to 18. 3,924 passes both tests too. 702 has the digit sum 9, but 02 does not split by 4: being even is not enough.'
		},
		{
			id: 'prime-or-not',
			type: 'card',
			title: 'Prime or composite?',
			body: [
				'A **prime** number has exactly two factors: 1 and itself. A **composite** number has more than two. The number 1 has only one factor, so it is neither.',
				'91 looks prime. It is not even, its digit sum is 10, and it does not end in 0 or 5. But 91 = 7 × 13, so it is composite.',
				'So test the primes in order: 2, 3, 5, 7 and so on. Stop when a prime times itself is more than your number. A larger factor would have a smaller partner, and you would have met that one already.'
			],
			board: ['Primes: 2, 3, 5, 7, 11, 13, 17, 19']
		},
		{
			id: 'test-119',
			type: 'solve',
			title: 'Is 119 a prime number?',
			hint: 'One prime is left to test. Start from 70 and count up in 7s.',
			problem: '119',
			lines: [
				{ text: 'Test 2, 3, 5 and 7', note: '11 × 11 = 121 is already more than 119' },
				{ text: 'Not by 2, 3 or 5', note: 'It ends in 9, and 1 + 1 + 9 = 11' },
				{
					text: '119 = 7 × 17',
					note: '7 × 10 = 70 and 7 × 7 = 49, together 119',
					ask: {
						options: ['119 is prime', '119 = 7 × 17', '119 = 3 × 39', '119 = 9 × 13'],
						answer: 1,
						why: '7 × 17 = 119, so it is composite. If you stop after 2, 3 and 5, it looks prime. 3 × 39 and 9 × 13 are both 117.'
					}
				}
			]
		},
		{
			id: 'factor-tree',
			type: 'card',
			title: 'Grow a factor tree',
			picture: {
				alt: 'A factor tree. 60 branches into 6 and 10. 6 branches into 2 and 3, and 10 branches into 2 and 5. The last four numbers have circles.',
				draw: [
					{
						line: [
							[44, 18],
							[31, 40]
						]
					},
					{
						line: [
							[56, 18],
							[69, 40]
						]
					},
					{
						line: [
							[24, 53],
							[17, 72]
						]
					},
					{
						line: [
							[30, 53],
							[37, 72]
						]
					},
					{
						line: [
							[70, 53],
							[63, 72]
						]
					},
					{
						line: [
							[76, 53],
							[83, 72]
						]
					},
					{ label: '60', at: [50, 12] },
					{ label: '6', at: [27, 46] },
					{ label: '10', at: [73, 46] },
					{ circle: [14, 80, 8] },
					{ circle: [39, 80, 8] },
					{ circle: [61, 80, 8] },
					{ circle: [86, 80, 8] },
					{ label: '2', at: [14, 80] },
					{ label: '3', at: [39, 80] },
					{ label: '2', at: [61, 80] },
					{ label: '5', at: [86, 80] }
				]
			},
			body: [
				'Split a number into two factors, then split those. A branch ends when it reaches a prime.',
				'You could also start with 4 × 15 or 2 × 30. The primes at the ends are always the same: 2, 2, 3 and 5. This is the **prime factorization** of 60.'
			],
			board: ['60 = 2 × 2 × 3 × 5']
		},
		{
			id: 'three-teens',
			type: 'solve',
			title: 'How old are the three?',
			problem: 'Three friends are 13 to 19.\nTheir ages multiply\nto 2,730.',
			lines: [
				{ text: '2,730 = 10 × 273', note: 'It ends in 0' },
				{ text: '273 = 3 × 91', note: 'The digit sum is 12' },
				{
					text: '2 × 3 × 5 × 7 × 13',
					note: '10 = 2 × 5 and 91 = 7 × 13',
					ask: {
						hint: 'A branch ends only at a prime. Is every number in the list prime?',
						options: ['2 × 3 × 5 × 7 × 13', '2 × 3 × 5 × 91', '3 × 7 × 10 × 13'],
						answer: 0,
						why: 'All five numbers are prime. 10 can still be split into 2 × 5. And 91 only looks prime: it is 7 × 13.'
					}
				},
				{
					text: 'Ages: 13, 14, 15',
					note: '13, then 2 × 7 and 3 × 5',
					ask: {
						hint: 'One friend must be 13. Pair the other four primes so that both ages are 13 to 19.',
						options: ['Ages: 10, 13, 21', 'Ages: 13, 15, 16', 'Ages: 13, 14, 15'],
						answer: 2,
						why: '2 × 7 = 14 and 3 × 5 = 15. 10 × 13 × 21 is also 2,730, but 10 and 21 are not from 13 to 19. 16 needs four 2s, and there is only one.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'For which numbers does the digit sum work?',
			problem: 'Can 2,145 mangoes fill\nbags of 6?',
			lines: [
				'2 + 1 + 4 + 5 = 12',
				'3 splits 12, so 3 splits 2,145',
				'6 splits 12, so 6 splits 2,145',
				'Yes, they fill bags of 6'
			],
			answer: 2,
			fix: '2,145 is odd, so 6 does not split it',
			why: 'The digit sum works only for 3 and 9. For 6 the number must also be even, and 2,145 ends in 5. With bags of 6, 3 mangoes are left over.'
		},
		{
			id: 'missing-digit',
			type: 'question',
			title: 'Which digit is missing?',
			hint: 'Add the three digits you know. What do you need to reach the next multiple of 9?',
			board: ['4,_82 is divisible by 9.'],
			options: ['1', '7', '9', '4'],
			answer: 3,
			why: '4 + 8 + 2 = 14, and 4 more makes 18. With 1 or 7 the sum is 15 or 21: that is divisible by 3, but not by 9.'
		},
		{
			id: 'find-the-prime',
			type: 'question',
			title: 'Which one is prime?',
			hint: 'Use the digit sum first. Then test 7.',
			board: ['Three of these are composite.'],
			options: ['51', '53', '57', '49'],
			answer: 1,
			why: '2, 3, 5 and 7 do not split 53, and 11 × 11 is already more. 51 = 3 × 17 and 57 = 3 × 19: their digit sums are 6 and 12. 49 = 7 × 7.'
		},
		{
			id: 'not-a-factor',
			type: 'question',
			title: 'Which cannot split 180?',
			hint: 'Split each choice into primes. Can you find all of those primes in 180?',
			board: ['180 = 2 × 2 × 3 × 3 × 5'],
			options: ['24', '18', '45', '12'],
			answer: 0,
			why: '24 = 2 × 2 × 2 × 3 needs three 2s, but 180 has only two. The others are all there: 18 = 2 × 3 × 3, 45 = 3 × 3 × 5 and 12 = 2 × 2 × 3.'
		}
	]
} satisfies Lesson;
