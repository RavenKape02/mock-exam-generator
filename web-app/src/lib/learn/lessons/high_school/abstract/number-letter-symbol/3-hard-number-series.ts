import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/number-letter-symbol/3-hard-number-series',
	steps: [
		{
			id: 'second-row',
			type: 'card',
			title: 'Jumps of the jumps',
			body: [
				'In 3, 4, 8, 15, 25 the jumps are 1, 4, 7 and 10. They are all different, so write a second row under them: how much does each jump grow?',
				'Here every jump is 3 bigger than the one before. So the next jump is 10 + 3 = 13, and the next number is 25 + 13 = 38.',
				'If the first row shows no rule, **go one row down**.'
			],
			board: ['3, 4, 8, 15, 25', '+1, +4, +7, +10', '+3, +3, +3']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: two rows down',
			hint: 'Start in the last row and work your way back up to the numbers.',
			problem: '2, 5, 12, 23, 38, ?',
			lines: [
				{ text: 'Jumps: 3, 7, 11, 15', note: 'First row: from each number to the next' },
				{ text: 'They grow by 4', note: 'Second row: 3 to 7, 7 to 11, 11 to 15' },
				{ text: 'Next jump: 15 + 4 = 19', note: 'Back up to the first row' },
				{ text: '38 + 19 = 57', note: 'Back up to the numbers' }
			]
		},
		{
			id: 'going-down',
			type: 'solve',
			title: 'It falls faster and faster',
			problem: '70, 69, 66, 61, 54, ?',
			lines: [
				{ text: 'Jumps: −1, −3, −5, −7', note: 'The numbers go down' },
				{
					text: 'Next jump: −9',
					note: 'Each jump takes away 2 more',
					ask: {
						hint: 'Compare 1 and 3, 3 and 5, 5 and 7.',
						options: ['Next jump: −2', 'Next jump: −7', 'Next jump: −9'],
						answer: 2,
						why: '1, 3, 5 and 7 grow by 2, so 9 comes next. The 2 is how the jumps change. It is not the jump.'
					}
				},
				{
					text: '54 − 9 = 45',
					note: 'From the last number',
					ask: {
						hint: 'Where does the next jump start?',
						options: ['70 − 9 = 61', '54 − 9 = 45', '54 + 9 = 63'],
						answer: 1,
						why: 'The jump starts at the last number, 54, and the series goes down.'
					}
				}
			]
		},
		{
			id: 'times-then-plus',
			type: 'card',
			title: 'Times, then plus',
			body: [
				'In 2, 7, 22, 67 the numbers grow very fast. Then try to multiply. 2 × 3 = 6, but you need 7, so add 1.',
				'Test the rule “times 3, then plus 1” on the next pair: 7 × 3 + 1 = 22. And 22 × 3 + 1 = 67. It works, so the next number is 67 × 3 + 1 = 202.',
				'One pair is never enough. A rule must fit **every** pair.'
			],
			board: ['2 → 7 → 22 → 67', '× 3, then + 1']
		},
		{
			id: 'find-the-rule',
			type: 'solve',
			title: 'Test it on every pair',
			problem: '5, 8, 14, 26, ?',
			lines: [
				{
					text: '× 2, then − 2',
					note: '5 × 2 − 2 = 8, 8 × 2 − 2 = 14, 14 × 2 − 2 = 26',
					ask: {
						hint: 'More than one rule makes 8 out of 5. Which one also makes 14 out of 8?',
						options: ['× 2, then − 2', '+ 3 each time', '× 3, then − 7', '× 2, then + 2'],
						answer: 0,
						why: '“× 3, then − 7” fits the first pair, but 8 × 3 − 7 = 17, not 14. “+ 3” fits the first pair too, but 8 + 3 = 11.'
					}
				},
				{
					text: '26 × 2 − 2 = 50',
					note: 'The jumps 3, 6, 12, 24 double, so they agree',
					ask: {
						hint: 'Use both parts of the rule on the last number.',
						options: ['26 × 2 = 52', '26 + 12 = 38', '26 × 2 − 2 = 50'],
						answer: 2,
						why: '52 stops after the first part of the rule. 38 uses the last jump, 12, once more.'
					}
				}
			]
		},
		{
			id: 'squares-and-cubes',
			type: 'card',
			title: 'Numbers to know by heart',
			body: [
				'A **square** is a number times itself: 4 × 4 = 16. A **cube** uses it three times: 4 × 4 × 4 = 64.',
				'Many series hide them. Look at 3, 6, 11, 18, 27. Each number is 2 more than a square: 1 + 2, 4 + 2, 9 + 2, 16 + 2, 25 + 2. The next is 36 + 2 = 38.',
				'So when a number is close to a square or a cube, check its neighbors too.'
			],
			board: ['Squares: 1, 4, 9, 16, 25,', '36, 49, 64, 81, 100', 'Cubes: 1, 8, 27, 64, 125']
		},
		{
			id: 'spot-them',
			type: 'sort',
			title: 'What is hiding in it?',
			hint: 'Take 1 away from the number. Is it a square now?',
			groups: ['Square', 'Square + 1', 'Cube'],
			items: [
				{ text: '49', group: 0 },
				{ text: '82', group: 1 },
				{ text: '27', group: 2 },
				{ text: '26', group: 1 },
				{ text: '81', group: 0 },
				{ text: '125', group: 2 },
				{ text: '50', group: 1 }
			],
			why: '82 is 81 + 1, 26 is 25 + 1 and 50 is 49 + 1. 27 is 3 × 3 × 3 and 125 is 5 × 5 × 5. 27 is close to 25, but it is 2 more.'
		},
		{
			id: 'near-cubes',
			type: 'question',
			title: 'What comes after 65?',
			hint: '65 is close to 64, and 28 is close to 27. What kind of numbers are 27 and 64?',
			board: ['2, 9, 28, 65, ?'],
			options: ['102', '125', '82', '126'],
			answer: 3,
			why: 'Each number is a cube plus 1: 1 + 1, 8 + 1, 27 + 1, 64 + 1. The next cube is 125, so the answer is 126. 102 adds the last jump, 37, again.'
		},
		{
			id: 'mixed',
			type: 'solve',
			title: 'Two hard series in one',
			problem: '1, 40, 4, 38, 9, 34,\n16, 28, 25, ?',
			lines: [
				{
					text: 'Series: 40, 38, 34, 28',
					note: 'The other one is 1, 4, 9, 16, 25',
					ask: {
						hint: 'Go back from the “?” and take every second number.',
						options: [
							'Series: 1, 4, 9, 16, 25',
							'Series: 40, 38, 34, 28',
							'Series: 34, 16, 28, 25'
						],
						answer: 1,
						why: '25 is a square and belongs to the other series. So the “?” goes on after 28.'
					}
				},
				{
					text: '28 − 8 = 20',
					note: 'The jumps are −2, −4, −6, −8',
					ask: {
						hint: 'Write down the three jumps from 40 to 28. What is their rule?',
						options: ['28 − 8 = 20', '28 − 6 = 22', '25 + 11 = 36'],
						answer: 0,
						why: 'Each jump takes away 2 more: 2, 4, 6, then 8. 22 uses the 6 twice. 36 is the next square, but that is the other series.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Say what each line is about: the numbers, the jumps, or the jumps of the jumps?',
			problem: '7, 9, 14, 22, 33, ?',
			lines: ['Jumps: 2, 5, 8, 11', 'The jumps grow by 3', 'Next jump: 3', '33 + 3 = 36'],
			answer: 2,
			fix: 'Next jump: 11 + 3 = 14',
			why: 'The 3 tells how the jumps grow. Add it to the last jump first, and only then go on: 33 + 14 = 47.'
		},
		{
			id: 'from-two',
			type: 'question',
			title: 'Which number comes next?',
			hint: 'Write down the jumps. Where have you seen these numbers before?',
			board: ['2, 5, 7, 12, 19, ?'],
			options: ['26', '31', '38', '29'],
			answer: 1,
			why: 'Each number is the sum of the two before it: 2 + 5 = 7, 5 + 7 = 12, 7 + 12 = 19, and 12 + 19 = 31. 26 adds the last jump, 7, again.'
		},
		{
			id: 'two-rules',
			type: 'question',
			title: 'What comes after 48?',
			hint: 'How do you get from 3 to 6, and from 10 to 20? And what happens in between?',
			board: ['3, 6, 10, 20, 24, 48, ?'],
			options: ['96', '72', '52', '54'],
			answer: 2,
			why: 'Two rules take turns: × 2, + 4, × 2, + 4, × 2. Now it is time for + 4 again, so 48 + 4 = 52. 96 doubles twice in a row.'
		}
	]
} satisfies Lesson;
