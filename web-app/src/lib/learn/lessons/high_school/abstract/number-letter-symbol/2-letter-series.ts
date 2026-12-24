import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/number-letter-symbol/2-letter-series',
	steps: [
		{
			id: 'letters-to-numbers',
			type: 'card',
			title: 'Turn letters into numbers',
			body: [
				'It is hard to see a rule in E, I, M, Q. Give each letter its place in the alphabet, and it gets easy: 5, 9, 13, 17. The jump is 4.',
				'You do not have to count from A every time. Learn five letters by heart: E, J, O, T and Y. They are 5, 10, 15, 20 and 25.',
				'From C on, every other letter is then only one or two steps away. Write the numbers above the letters when you solve.'
			],
			board: ['E = 5, J = 10', 'O = 15, T = 20', 'Y = 25']
		},
		{
			id: 'which-number',
			type: 'flashcard',
			title: 'Find its number fast',
			front: 'Which number is the letter **R**?',
			back: '18',
			note: 'Start at T, which is 20. S is 19 and R is 18.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: letters that skip',
			hint: 'Letters to numbers, find the jump, then back to a letter.',
			problem: 'D, H, L, P, ?',
			lines: [
				{ text: '4, 8, 12, 16', note: 'D is one before E, and P is one after O' },
				{ text: 'Jump: +4', note: 'The same jump each time' },
				{ text: '16 + 4 = 20', note: 'One more jump' },
				{ text: '20 is T', note: 'Turn the number back into a letter' }
			]
		},
		{
			id: 'backwards',
			type: 'pattern',
			title: 'Going back, faster',
			hint: 'The jumps are not all the same. Write them down and look for their rule.',
			frames: [
				{ alt: 'Z', text: 'Z' },
				{ alt: 'X', text: 'X' },
				{ alt: 'U', text: 'U' },
				{ alt: 'Q', text: 'Q' },
				null
			],
			columns: 5,
			notes: [
				'Z is 26, the last letter.',
				'X is 24. That is 2 back.',
				'U is 21. That is 3 back.',
				'Q is 17. That is 4 back.',
				'How far back is the next jump?'
			],
			options: [
				{ alt: 'M', text: 'M' },
				{ alt: 'L', text: 'L' },
				{ alt: 'N', text: 'N' },
				{ alt: 'K', text: 'K' }
			],
			answer: 1,
			why: 'The jumps are 2, 3 and 4 back, so the next one is 5 back: 17 − 5 = 12, and that is L. M goes only 4 back again.'
		},
		{
			id: 'two-in-a-group',
			type: 'pattern',
			title: 'Two letters in each box',
			hint: 'Cover the second letters. Find the rule of the first ones. Then swap.',
			frames: [
				{ alt: 'AZ', text: 'AZ' },
				{ alt: 'BY', text: 'BY' },
				{ alt: 'CX', text: 'CX' },
				null
			],
			columns: 4,
			notes: [
				'The first and the last letter of the alphabet.',
				'First letter: A to B. Second letter: Z to Y.',
				'First letter: B to C. Second letter: Y to X.',
				'Do one more step with each letter.'
			],
			options: [
				{ alt: 'DW', text: 'DW' },
				{ alt: 'DV', text: 'DV' },
				{ alt: 'EW', text: 'EW' },
				{ alt: 'DY', text: 'DY' }
			],
			answer: 0,
			why: 'The first letters go forward: A, B, C, D. The second letters go back: Z, Y, X, W. DY turns around and goes forward with the second letter.'
		},
		{
			id: 'take-turns',
			type: 'solve',
			title: 'Two series in one row',
			problem: 'B, W, D, U, F, S, ?',
			lines: [
				{
					text: 'Series of ?: B, D, F',
					note: 'The letters jump far, then back. Two series take turns',
					ask: {
						hint: 'Start at the “?” and go back. Take every second letter.',
						options: ['Series of ?: W, U, S', 'Series of ?: U, F, S', 'Series of ?: B, D, F'],
						answer: 2,
						why: 'S belongs to the other series, so the “?” goes on from F. U, F, S are just the last three letters, and they mix both series.'
					}
				},
				{
					text: 'Next letter: H',
					note: '2, 4, 6, then 8',
					ask: {
						hint: 'B is 2 and D is 4. What is F?',
						options: ['Next letter: H', 'Next letter: Q', 'Next letter: G'],
						answer: 0,
						why: 'The jump is 2, so 6 + 2 = 8, and that is H. Q comes after S in the other series: W, U, S, Q.'
					}
				}
			]
		},
		{
			id: 'groups-of-three',
			type: 'pattern',
			title: 'Which group comes next?',
			hint: 'Look inside one group first. Which letter is left out?',
			frames: [
				{ alt: 'ABD', text: 'ABD' },
				{ alt: 'EFH', text: 'EFH' },
				{ alt: 'IJL', text: 'IJL' },
				null
			],
			columns: 4,
			options: [
				{ alt: 'MNO', text: 'MNO' },
				{ alt: 'LMO', text: 'LMO' },
				{ alt: 'NOQ', text: 'NOQ' },
				{ alt: 'MNP', text: 'MNP' }
			],
			answer: 3,
			why: 'Each group has two neighbors, then skips one letter: AB, skip C, D. The first letters A, E, I jump 4 steps, so the next is M: MN, skip O, P. MNO skips nothing.'
		},
		{
			id: 'pair-of-rules',
			type: 'solve',
			title: 'One letter at a time',
			problem: 'BY, FV, JS, ?',
			lines: [
				{
					text: 'First letter: N',
					note: '2, 6, 10, then 14',
					ask: {
						hint: 'Write B, F and J as numbers.',
						options: ['First letter: M', 'First letter: N', 'First letter: K'],
						answer: 1,
						why: 'B, F, J are 2, 6, 10. The jump is 4, and 14 is N. If you count J itself as a step, you stop at M.'
					}
				},
				{
					text: 'Second letter: P',
					note: '25, 22, 19, then 16. The group is NP',
					ask: {
						hint: 'Y is 25, and T is 20. Do the second letters go forward or back?',
						options: ['Second letter: P', 'Second letter: V', 'Second letter: O'],
						answer: 0,
						why: 'Y, V, S are 25, 22, 19. They go 3 back each time, and 16 is P. V is 3 forward from S, the wrong way. O is 4 back: that is the jump of the first letters.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Use E, J, O, T and Y to check every letter and its number.',
			problem: 'M, P, S, V, ?',
			lines: [
				'M, P, S are 13, 16, 19',
				'The jump is +3',
				'V is 22, and 22 + 3 = 25',
				'25 is the letter X'
			],
			answer: 3,
			fix: '25 is the letter Y',
			why: 'Y is 25, and X is 24. The numbers were right, but the last step back to a letter went wrong. Always check it with a letter you know.'
		},
		{
			id: 'in-the-middle',
			type: 'question',
			title: 'Which letter is missing?',
			hint: 'Use the letters on both sides. What is the jump from K to H?',
			board: ['T, Q, ?, K, H'],
			options: ['M', 'O', 'N', 'P'],
			answer: 2,
			why: 'T, Q are 20, 17 and K, H are 11, 8. The jump is 3 back, so the missing one is 14, or N. Check: from N to K is 3 back as well.'
		},
		{
			id: 'past-z',
			type: 'question',
			title: 'What comes after D?',
			hint: 'After Z the alphabet starts over with A. Count the steps from U to X, and from X to A.',
			board: ['U, X, A, D, ?'],
			options: ['F', 'G', 'H', 'E'],
			answer: 1,
			why: 'U to X is 3 steps. From X, the steps Y, Z, A are 3 as well. So go 3 steps from D: E, F, G.'
		},
		{
			id: 'secret-code',
			type: 'question',
			title: 'How do you write DOG?',
			hint: 'What happens to C, to A and to T? Is it the same for each letter?',
			board: ['In a secret code, CAT is written DBU.'],
			options: ['CNF', 'FQI', 'EPG', 'EPH'],
			answer: 3,
			why: 'Each letter moves 1 step forward: C to D, A to B, T to U. So D, O, G become E, P, H. CNF goes back in place of forward, and EPG forgets the last letter.'
		}
	]
} satisfies Lesson;
