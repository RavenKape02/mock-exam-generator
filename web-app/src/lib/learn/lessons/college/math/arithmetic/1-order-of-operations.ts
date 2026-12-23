import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/1-order-of-operations',
	steps: [
		{
			id: 'groups-first',
			type: 'card',
			title: 'Make the groups first',
			body: [
				'You buy a juice for ₱20 and 3 eggs at ₱10 each. The eggs cost ₱30, so you pay ₱50.',
				'From left to right you would get 20 + 3 = 23, then 23 × 10 = 230. Nobody pays ₱230 for that.',
				'3 × 10 is one group: the eggs. Work out the groups before you add them to anything else.'
			],
			board: ['20 + 3 × 10', '20 + 30', '50']
		},
		{
			id: 'the-order',
			type: 'card',
			title: 'Four turns, in this order',
			body: [
				'Brackets say “do this part first”. After them come powers, then × and ÷, and + and − come last.',
				'× and ÷ share one turn. Neither goes before the other, so take them **from left to right**. + and − share a turn in the same way.',
				'So 12 ÷ 2 × 3 is 6 × 3 = 18. It is not 12 ÷ 6.'
			],
			board: ['1. Brackets', '2. Powers', '3. × and ÷', '4. + and −']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: one turn at a time',
			hint: 'Copy everything you are not working on. Then nothing gets lost.',
			problem: '20 − 2 × (7 − 4)^2',
			lines: [
				{ text: '20 − 2 × 3^2', note: 'Brackets: 7 − 4 = 3' },
				{ text: '20 − 2 × 9', note: 'Powers: 3^2 is 3 × 3. The 2 in front waits' },
				{ text: '20 − 18', note: '× comes before −' },
				{ text: '2', note: 'The subtraction is last' }
			]
		},
		{
			id: 'share-a-turn',
			type: 'solve',
			title: 'Finish this one',
			hint: '÷ and × share a turn. Which of the two do you meet first?',
			problem: '(9 − 4) + 24 ÷ 4 × 2',
			lines: [
				{ text: '5 + 24 ÷ 4 × 2', note: 'Brackets first' },
				{
					text: '5 + 12 = 17',
					note: '24 ÷ 4 = 6, then 6 × 2 = 12',
					ask: {
						options: ['5 + 3 = 8', '5 + 12 = 17', '11 × 2 = 22'],
						answer: 1,
						why: 'Left to right, ÷ comes first here: 6 × 2 = 12. You get 8 if you multiply 4 × 2 too early, and 22 if you add the 5 too early.'
					}
				}
			]
		},
		{
			id: 'minus-and-power',
			type: 'solve',
			title: 'Watch the minus signs',
			hint: 'The small 2 belongs only to what it touches. Is that 3, or (−3)?',
			problem: '−3^2 + 4 × (1 − 6)',
			lines: [
				{ text: '−3^2 + 4 × (−5)', note: 'Brackets: 1 − 6 = −5' },
				{
					text: '−9 + 4 × (−5)',
					note: 'Powers: 3^2 = 9, and the minus stays in front',
					ask: {
						options: ['9 + 4 × (−5)', '−6 + 4 × (−5)', '−9 + 4 × (−5)'],
						answer: 2,
						why: 'Only the 3 is squared, and then the minus is applied: −(3 × 3) = −9. To square the minus too, you would need brackets: (−3)^2 = 9.'
					}
				},
				{
					text: '−29',
					note: '4 × (−5) = −20, then −9 − 20',
					ask: {
						hint: 'What goes first here: −9 + 4, or 4 × (−5)?',
						options: ['−29', '−11', '11', '25'],
						answer: 0,
						why: 'Multiply first: 4 × (−5) = −20. Then −9 and −20 make −29. Adding −9 + 4 first gives 25, and losing the minus of −20 gives 11.'
					}
				}
			]
		},
		{
			id: 'first-move',
			type: 'sort',
			title: 'What do you do first?',
			hint: 'Look for brackets. If there are none, look for × and ÷, and take the one on the left.',
			groups: ['Add', 'Multiply', 'Divide'],
			items: [
				{ text: '8 + 6 × 2', group: 1 },
				{ text: '18 ÷ 3 × 2', group: 2 },
				{ text: '(4 + 5) × 2', group: 0 },
				{ text: '7 + 9 ÷ 3', group: 2 },
				{ text: '5 × 4 ÷ 2', group: 1 },
				{ text: '40 ÷ (3 + 5)', group: 0 }
			],
			why: 'With × or ÷ in the line, adding comes first only when it is inside brackets. When × and ÷ stand side by side, the left one goes first.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: '+ and − share a turn. In which direction do you work?',
			problem: '40 − 12 + 8 ÷ 4',
			lines: ['40 − 12 + 2', '40 − 14', '26'],
			answer: 1,
			fix: '28 + 2',
			why: 'Adding does not go before subtracting. From left to right, 40 − 12 = 28 comes first, and the answer is 30. Here the 2 was taken away when it should be added.'
		},
		{
			id: 'inside-brackets',
			type: 'question',
			title: 'What is it worth?',
			hint: 'The four turns also hold inside a bracket. Finish both brackets, then divide.',
			board: ['(6 + 3 × 8) ÷ (10 − 4)'],
			options: ['12', '−1', '10', '5'],
			answer: 3,
			why: 'The first bracket is 6 + 24 = 30, and the second is 6, so it is 30 ÷ 6 = 5. You get 12 if you add 6 + 3 before you multiply.'
		},
		{
			id: 'three-friends',
			type: 'question',
			title: 'Which one gives the total?',
			hint: 'What does one friend pay? Make that a group.',
			board: ['3 friends go out. Each one pays ₱15 for the ride and ₱60 for lunch.'],
			options: ['3 × (15 + 60)', '3 × 15 + 60', '15 + 60 × 3', '3 + 15 + 60'],
			answer: 0,
			why: 'One friend pays 15 + 60, and that happens 3 times, so it needs brackets: 3 × 75 = 225. Without them, only the ride or only the lunch is paid 3 times.'
		},
		{
			id: 'place-brackets',
			type: 'question',
			title: 'Which one is equal to 3?',
			hint: 'Work out each one. The numbers are the same, but the first move is not.',
			options: ['18 − 6 ÷ 3 + 1', '(18 − 6) ÷ 3 + 1', '(18 − 6) ÷ (3 + 1)', '18 − (6 ÷ 3 + 1)'],
			answer: 2,
			why: '12 ÷ 4 = 3. The others give 17, 5 and 15. Brackets change what goes first, so they change the answer.'
		}
	]
} satisfies Lesson;
