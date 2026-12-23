import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/numbers-operations/2-factors-and-multiples',
	steps: [
		{
			id: 'split-or-repeat',
			type: 'card',
			title: 'Split it, or repeat it',
			picture: {
				alt: 'Twelve eggs in 3 equal rows of 4.',
				draw: [
					{ circle: [20, 25, 7] },
					{ circle: [40, 25, 7] },
					{ circle: [60, 25, 7] },
					{ circle: [80, 25, 7] },
					{ circle: [20, 50, 7] },
					{ circle: [40, 50, 7] },
					{ circle: [60, 50, 7] },
					{ circle: [80, 50, 7] },
					{ circle: [20, 75, 7] },
					{ circle: [40, 75, 7] },
					{ circle: [60, 75, 7] },
					{ circle: [80, 75, 7] }
				]
			},
			body: [
				'You can split 12 eggs into 3 rows of 4 with none left over. So 3 and 4 are **factors** of 12. So are 1, 2, 6 and 12.',
				'If you keep buying packs of 12, you have 12, 24, 36 and so on. These are **multiples** of 12.',
				'Factors split a number into equal parts, so they stop at the number itself. Multiples repeat it, so they never stop.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: make equal packs',
			hint: 'Factors come in pairs, such as 3 × 6 = 18. That way you do not miss any.',
			problem: '18 pens and 24 pads.\nMost equal packs?',
			lines: [
				{ text: '18: 1, 2, 3, 6, 9, 18', note: 'The number of packs must split 18 pens' },
				{ text: '24: 1, 2, 3, 4, 6, 8, 12, 24', note: 'It must also split 24 pads' },
				{ text: 'In both: 1, 2, 3, 6', note: 'These are the **common factors**' },
				{
					text: '6 packs',
					note: 'The **greatest common factor**, or GCF. Each pack has 3 pens and 4 pads'
				}
			]
		},
		{
			id: 'meet-again',
			type: 'card',
			title: 'When do they meet again?',
			body: [
				'Two jeepneys leave the terminal together. One leaves every 6 minutes, the other every 8 minutes.',
				'Now you repeat, so you list multiples. The first number in both lists is 24. They leave together again after 24 minutes.',
				'24 is the **least common multiple**, or LCM. The next numbers in both lists are its multiples: 48, 72 and so on.'
			],
			board: ['6, 12, 18, 24, 30', '8, 16, 24, 32']
		},
		{
			id: 'lights',
			type: 'solve',
			title: 'When do both lights blink?',
			problem: 'One blinks every 12 s,\nthe other every 18 s.\nBoth blink now.',
			lines: [
				{ text: '18, 36, 54, 72', note: 'List multiples of the larger number' },
				{
					text: 'Both blink after 36 s',
					note: '36 = 2 × 18 and 36 = 3 × 12',
					ask: {
						hint: 'Test the list from the left. Which number can you also split by 12?',
						options: ['Both blink after 6 s', 'Both blink after 30 s', 'Both blink after 36 s'],
						answer: 2,
						why: '36 is the first multiple of 18 that is also a multiple of 12. 6 is a common factor: no light blinks after 6 s. And 30 only adds 12 and 18.'
					}
				},
				{
					text: 'In 2 min: 3 more times',
					note: 'After 36, 72 and 108 seconds',
					ask: {
						hint: '2 minutes are 120 seconds. How many steps of 36 fit?',
						options: [
							'In 2 min: 2 more times',
							'In 2 min: 3 more times',
							'In 2 min: 10 more times'
						],
						answer: 1,
						why: 'They blink together at every multiple of 36: 36, 72 and 108. The next one, 144, is after the 2 minutes. 10 is 120 ÷ 12, the blinks of the first light alone.'
					}
				}
			]
		},
		{
			id: 'primes',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'A **prime number** has exactly two factors: 1 and itself. Which are prime: 1, 2, 9, 13?',
			back: '2 and 13',
			note: '1 has only one factor. 9 has three: 1, 3 and 9. And 2 is the only even prime, because 2 is a factor of every other even number.'
		},
		{
			id: 'which-one',
			type: 'sort',
			title: 'Factor or multiple?',
			hint: 'Do you split things into equal parts, or does something repeat until it meets?',
			groups: ['Common factor', 'Common multiple'],
			items: [
				{ text: 'Equal pieces of two ropes', group: 0 },
				{ text: 'Two bells ring together', group: 1 },
				{ text: 'Equal teams, boys and girls', group: 0 },
				{ text: 'Runners meet at the start', group: 1 },
				{ text: 'As many buns as hot dogs', group: 1 },
				{ text: 'Largest tile for a floor', group: 0 }
			],
			why: 'Ropes, teams and floors are split into equal parts. Bells and runners repeat. Buns are the hard one: you buy pack after pack until both numbers are equal, so that repeats too.'
		},
		{
			id: 'square-tiles',
			type: 'question',
			title: 'How big can the tiles be?',
			hint: 'The side of a tile must split 240 and also 180. Look for the greatest number that does.',
			board: [
				'Equal square tiles must cover a floor of 240 cm by 180 cm. No tile is cut. How long is the side of the largest tile?'
			],
			options: ['60 cm', '30 cm', '90 cm', '720 cm'],
			answer: 0,
			why: '60 splits both: 4 tiles along 240 and 3 along 180. 30 works too, but it is not the largest. 90 does not split 240, and 720 is a common multiple, larger than the floor.'
		},
		{
			id: 'one-left',
			type: 'question',
			title: 'How many mangoes?',
			hint: 'Take one mango away. What do you know about the rest?',
			board: [
				'In bags of 4, one mango is left over. In bags of 6, one is also left over. There are fewer than 20.'
			],
			options: ['11', '12', '17', '13'],
			answer: 3,
			why: 'Without the extra one, the number is a multiple of 4 and of 6: 12. So there are 12 + 1 = 13. 12 leaves none over, and 17 in bags of 6 leaves 5 over.'
		},
		{
			id: 'always-splits',
			type: 'question',
			title: 'Which is always a factor?',
			hint: 'Find the smallest multiple of both. Which of the four is a factor of that?',
			board: [
				'A number is a multiple of 6 and also of 10. Which of these is always one of its factors?'
			],
			options: ['60', '15', '12', '20'],
			answer: 1,
			why: 'The smallest such number is 30, and all the others are multiples of 30. 15 is a factor of 30, so it is a factor of them all. 60 looks right because 6 × 10 = 60, but 30 itself is smaller than 60.'
		}
	]
} satisfies Lesson;
