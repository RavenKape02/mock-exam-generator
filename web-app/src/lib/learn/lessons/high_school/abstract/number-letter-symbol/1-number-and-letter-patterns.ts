import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/number-letter-symbol/1-number-and-letter-patterns',
	steps: [
		{
			id: 'jumps',
			type: 'card',
			title: 'Write down the jumps',
			body: [
				'Look at 4, 7, 10, 13. From each number to the next you add 3. That step is the **jump**. The next number is 13 + 3 = 16.',
				'Do this with every pattern. Write the jump between each pair, find the rule of the jumps, and use it once more.',
				'It works for letters too. Count the steps in the alphabet.'
			],
			board: ['4 → 7 → 10 → 13 → ?', 'Jumps: +3, +3, +3']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: the jumps grow',
			hint: 'When the jumps are not all the same, they often have a rule of their own.',
			problem: '5, 6, 8, 11, ?',
			lines: [
				{
					text: 'Jumps: +1, +2, +3',
					note: '5 to 6, 6 to 8, 8 to 11'
				},
				{
					text: 'Next jump: +4',
					note: 'Each jump is 1 more than the one before'
				},
				{
					text: '11 + 4 = 15',
					note: 'Add the new jump to the last number'
				}
			]
		},
		{
			id: 'letter-steps',
			type: 'pattern',
			title: 'Now with letters',
			hint: 'Use your fingers. The first finger is the letter after I.',
			frames: [
				{
					alt: 'C',
					text: 'C'
				},
				{
					alt: 'F',
					text: 'F'
				},
				{
					alt: 'I',
					text: 'I'
				},
				null
			],
			columns: 4,
			notes: [
				'Start at C.',
				'Count the steps after C: D, E, F. The jump is 3.',
				'After F come G, H, I. The jump is 3 again.',
				'Count 3 steps after I.'
			],
			options: [
				{
					alt: 'K',
					text: 'K'
				},
				{
					alt: 'L',
					text: 'L'
				},
				{
					alt: 'M',
					text: 'M'
				},
				{
					alt: 'J',
					text: 'J'
				}
			],
			answer: 1,
			why: 'After I come J, K, L. If you count I itself as the first step, you stop too early, at K.'
		},
		{
			id: 'two-rows',
			type: 'solve',
			title: 'Two patterns in one',
			problem: '3, 20, 5, 18, 7, 16, ?',
			lines: [
				{
					text: 'Up, down, up, down, up',
					note: 'The numbers jump back and forth. Maybe two patterns take turns'
				},
				{
					text: 'Pattern of ?: 3, 5, 7',
					note: 'Every second number, going back from the “?”',
					ask: {
						options: [
							'Pattern of ?: 3, 5, 7',
							'Pattern of ?: 20, 18, 16',
							'Pattern of ?: 18, 7, 16'
						],
						answer: 0,
						hint: 'Start at the “?” and go back. Skip one number each time.',
						why: 'The numbers take turns: one from the first pattern, one from the second. The “?” comes right after 16, so it belongs to the other pattern.'
					}
				},
				{
					text: '7 + 2 = 9',
					note: 'The jumps in this pattern are +2',
					ask: {
						options: ['16 − 2 = 14', '7 − 2 = 5', '16 + 2 = 18', '7 + 2 = 9'],
						answer: 3,
						hint: 'Look only at 3, 5 and 7. What is the jump?',
						why: 'From 3 to 5 to 7 you add 2 each time, so 9 comes next. 14 is the number after that, in the other pattern: 20, 18, 16, 14.'
					}
				}
			]
		},
		{
			id: 'letter-and-number',
			type: 'pattern',
			title: 'Two rules in each box',
			hint: 'Cover the numbers and look only at the letters. Then do it the other way around.',
			frames: [
				{
					alt: 'A10',
					text: 'A10'
				},
				{
					alt: 'C9',
					text: 'C9'
				},
				{
					alt: 'E8',
					text: 'E8'
				},
				null
			],
			columns: 4,
			options: [
				{
					alt: 'G7',
					text: 'G7'
				},
				{
					alt: 'F7',
					text: 'F7'
				},
				{
					alt: 'G9',
					text: 'G9'
				},
				{
					alt: 'H6',
					text: 'H6'
				}
			],
			answer: 0,
			why: 'The letters jump 2 steps: A, C, E, G. The numbers go down by 1: 10, 9, 8, 7. F7 has the right number, but its letter jumps only 1 step.'
		},
		{
			id: 'big-jumps',
			type: 'question',
			title: 'Which number comes next?',
			hint: 'The jumps get big fast. Try to multiply instead of adding.',
			board: ['2, 6, 18, 54, ?'],
			options: ['72', '90', '162', '108'],
			answer: 2,
			why: 'Each number is 3 times the one before: 2 × 3 = 6, 6 × 3 = 18, 18 × 3 = 54. So the next is 54 × 3 = 162. If you add the last jump, 36, again, you get 90.'
		},
		{
			id: 'jumps-that-double',
			type: 'question',
			title: 'What comes after 23?',
			hint: 'Write down the three jumps. How does each one become the next?',
			board: ['2, 5, 11, 23, ?'],
			options: ['35', '41', '46', '47'],
			answer: 3,
			why: 'The jumps are 3, 6 and 12. Each one is double the one before, so the next jump is 24, and 23 + 24 = 47. With 35 you used the jump 12 twice.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check which letter each line starts to count from.',
			problem: 'X, U, R, ?',
			lines: [
				'X to U: W, V, U. 3 back',
				'U to R: T, S, R. 3 back',
				'After R: R, Q, P',
				'So the next letter is P'
			],
			answer: 2,
			fix: 'After R: Q, P, O',
			why: 'R is where you stand, so it is not a step. The first step back is Q. The next letter is O.'
		},
		{
			id: 'letters-that-speed-up',
			type: 'question',
			title: 'Which letter comes next?',
			hint: 'Count the steps between the letters. Are the jumps the same size?',
			board: ['A, B, D, G, ?'],
			options: ['J', 'K', 'L', 'I'],
			answer: 1,
			why: 'The jumps are 1, 2 and 3 steps, so the next one is 4: H, I, J, K. J is only 3 steps after G, the same jump as before.'
		},
		{
			id: 'symbol-22',
			type: 'question',
			title: 'What is the 22nd symbol?',
			hint: 'How many symbols are there before the row starts over? Count in groups of that size.',
			board: ['▲ ● ■ ★ ▲ ● ■ ★ ▲ …'],
			options: ['▲', '★', '●', '■'],
			answer: 2,
			why: 'The same 4 symbols repeat. Five groups of 4 make 20, so the 20th is ★. Then the 21st is ▲ and the 22nd is ●.'
		}
	]
} satisfies Lesson;
