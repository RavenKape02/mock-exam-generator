import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/numbers-operations/1-place-value-and-order',
	steps: [
		{
			id: 'same-digit',
			type: 'card',
			title: 'The place gives the value',
			body: [
				'You have three ₱1,000 bills, three ₱100 bills and three ₱1 coins. That is ₱3,303.',
				'Each 3 counts three things, but the things are not worth the same. The **place** of a digit tells you what it counts.',
				'One place to the left is worth 10 times as much. To the right of the decimal point it goes on in the same way: tenths, hundredths, thousandths.'
			],
			board: ['4.73', '4 ones', '7 tenths', '3 hundredths']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: take it apart',
			hint: 'Go from left to right and name the place of each digit.',
			problem: 'What is each digit worth\nin 3,052.08?',
			lines: [
				{ text: '3 thousands = 3,000', note: 'The first digit has the largest place' },
				{ text: '5 tens = 50', note: '0 hundreds add nothing' },
				{ text: '2 ones = 2', note: 'The ones stand just before the point' },
				{ text: '8 hundredths = 0.08', note: '0 tenths add nothing' },
				{
					text: '3,000 + 50 + 2 + 0.08',
					note: 'The zeros add nothing, but they keep the other digits in place'
				}
			]
		},
		{
			id: 'from-the-left',
			type: 'card',
			title: 'Compare from the left',
			body: [
				'Which is more, 0.7 or 0.65? The number 65 looks bigger than 7. But 0.7 has 7 tenths, and 0.65 has only 6 tenths. So 0.7 is more.',
				'Write the numbers with their points under each other. Start at the largest place. The **first place where they differ** decides.',
				'An empty place at the end counts as 0, so 0.7 is the same as 0.70.'
			],
			board: ['0.70', '0.65', '7 tenths beat 6 tenths']
		},
		{
			id: 'in-order',
			type: 'solve',
			title: 'Put them in order',
			hint: 'Two of them have 4 tenths. Which place decides between those two?',
			problem: '2.5, 2.45 and 2.405\nSmallest first',
			lines: [
				{ text: '2.500, 2.450, 2.405', note: 'Fill the empty places with 0' },
				{
					text: '2.5 is the largest',
					note: 'The ones are equal. It has 5 tenths, the others have 4'
				},
				{
					text: '2.405, 2.45, 2.5',
					note: 'In the hundredths, 0 is less than 5',
					ask: {
						options: ['2.5, 2.45, 2.405', '2.45, 2.405, 2.5', '2.405, 2.45, 2.5'],
						answer: 2,
						why: '2.405 has 0 hundredths and 2.45 has 5, so 2.405 is smaller. If you read 5, 45 and 405 like whole numbers, you get the order backwards.'
					}
				}
			]
		},
		{
			id: 'race',
			type: 'solve',
			title: 'Who won the race?',
			problem: 'Ana 14.3 s, Bea 14.28 s,\nCara 14.09 s',
			lines: [
				{ text: '14.30, 14.28, 14.09', note: 'Give each time two decimal places' },
				{
					text: 'Cara won',
					note: '0 tenths is less than 2 or 3 tenths',
					ask: {
						hint: 'The winner needs the least time. Look at the tenths.',
						options: ['Ana won', 'Cara won', 'Bea won'],
						answer: 1,
						why: 'All have 14 seconds. Cara has 0 tenths, Bea 2 and Ana 3. Ana’s time looks short because it has fewer digits, but 14.3 is the largest of them.'
					}
				},
				{
					text: 'Bea beat Ana by 0.02 s',
					note: '14.30 − 14.28',
					ask: {
						hint: 'Think of 30 hundredths and 28 hundredths.',
						options: ['Bea beat Ana by 0.02 s', 'Bea beat Ana by 0.25 s', 'Bea beat Ana by 0.2 s'],
						answer: 0,
						why: '30 hundredths − 28 hundredths = 2 hundredths, or 0.02. You get 0.25 if you take 3 from 28, but that 3 counts tenths.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'For each digit, ask which place it is in.',
			problem: 'Which bag is heavier,\n5.09 kg or 5.1 kg?',
			lines: ['Both have 5 ones', 'Tenths: 9 is more than 1', '5.09 kg is heavier'],
			answer: 1,
			fix: 'Tenths: 0 is less than 1',
			why: 'The 9 stands for hundredths. In the tenths place, 5.09 has a 0. So 5.1 kg is heavier: 5.10 is more than 5.09.'
		},
		{
			id: 'two-eights',
			type: 'question',
			title: 'How many times as much?',
			hint: 'What is each 8 worth? Each step to the left is 10 times as much.',
			board: ['8,280', 'The first 8 is worth how many times the second 8?'],
			options: ['1,000 times', '10 times', 'The same', '100 times'],
			answer: 3,
			why: 'The first 8 is worth 8,000 and the second is worth 80. They are two places apart, and each place is 10 times: 10 × 10 = 100.'
		},
		{
			id: 'change-a-digit',
			type: 'question',
			title: 'How much more is it now?',
			hint: 'The digit goes up by 2. What does that digit count?',
			board: ['A town has 46,215 people. In the next count, the 6 has become an 8.'],
			options: ['2,000 more', '200 more', '2 more', '20,000 more'],
			answer: 0,
			why: 'The 6 is in the thousands place, so 6,000 has become 8,000. That is 2 more thousands. Only the 4 counts ten thousands.'
		},
		{
			id: 'four-cards',
			type: 'question',
			title: 'Which number is smallest?',
			hint: 'Which place matters most? What is the smallest digit that may stand there?',
			board: ['Cards: 5, 0, 8, 3', 'Use all four to make a 4-digit number.'],
			options: ['0,358', '3,085', '3,058', '5,038'],
			answer: 2,
			why: 'The thousands matter most, so use the 3 there. After it, put the rest from small to large: 0, 5, 8. With 0 in front you have only 358, a 3-digit number.'
		},
		{
			id: 'closest',
			type: 'question',
			title: 'Which is closest to 3 kg?',
			hint: 'A bag may be a little under or a little over. How far is each one from 3.00?',
			board: ['A seller weighs four bags of rice.'],
			options: ['3.05 kg', '2.97 kg', '2.9 kg', '3.2 kg'],
			answer: 1,
			why: 'The gaps are 0.05, 0.03, 0.10 and 0.20 kg. The smallest gap is 0.03, so it is 2.97 kg. 2.9 is 2.90, and that is a whole tenth away.'
		}
	]
} satisfies Lesson;
