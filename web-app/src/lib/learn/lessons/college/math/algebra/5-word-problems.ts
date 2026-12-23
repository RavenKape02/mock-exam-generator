import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/5-word-problems',
	steps: [
		{
			id: 'two-facts',
			type: 'card',
			title: 'Two unknowns, two facts',
			body: [
				'2 banana cues and 1 juice cost ₱65. 1 banana cue and 1 juice cost ₱45. What does each cost?',
				'The first order has one more banana cue and costs ₱20 more. So a banana cue is ₱20, and the juice is ₱25.',
				'You took one fact from the other, and the juice was gone. In algebra that is called **elimination**.'
			],
			board: ['2b + j = 65', 'b + j = 45', 'b = 20']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: make a letter vanish',
			hint: 'You may multiply an equation by any number, as long as you do it to every term.',
			problem: '3x + 2y = 16\nx − y = 2',
			lines: [
				{ text: '2x − 2y = 4', note: 'Multiply the second equation by 2. Now it has −2y' },
				{ text: '5x = 20', note: 'Add it to the first: 2y and −2y make 0' },
				{ text: 'x = 4', note: 'Divide both sides by 5' },
				{ text: 'y = 2', note: 'Put 4 for x in x − y = 2' }
			]
		},
		{
			id: 'name-and-write',
			type: 'card',
			title: 'From words to equations',
			body: [
				'First give each unknown a letter. Then write one equation for each fact.',
				'“Is” becomes =. For “x is 5 more than y”, ask which one is bigger. x is bigger, so y needs 5 more to equal x.',
				'At the end, read the question again. It may ask for y, or for a total.'
			],
			board: ['x is 5 more than y', 'x = y + 5']
		},
		{
			id: 'shirt-and-cap',
			type: 'solve',
			title: 'What does the cap cost?',
			hint: 'Two caps and ₱150 make ₱550.',
			problem: 'A shirt and a cap: ₱550.\nThe shirt is ₱150 more.',
			lines: [
				{ text: 's = c + 150', note: 'First fact: the shirt costs more' },
				{ text: 's + c = 550', note: 'Second fact: the total' },
				{ text: '(c + 150) + c = 550', note: 'Put c + 150 in the place of s' },
				{
					text: 'c = 200',
					note: '2c + 150 = 550, so 2c = 400',
					ask: {
						options: ['c = 275', 'c = 350', 'c = 200', 'c = 400'],
						answer: 2,
						why: 'Take away 150, then divide by 2. ₱350 is the shirt, and ₱400 is two caps. Check: 350 + 200 = 550, and 350 is 150 more than 200.'
					}
				}
			]
		},
		{
			id: 'pool',
			type: 'solve',
			title: 'How many adults came?',
			hint: 'One equation counts people, the other counts pesos. To make c vanish, take one from the other.',
			problem: 'Adults ₱50, children ₱30.\n20 people paid ₱760.',
			lines: [
				{ text: 'a + c = 20', note: 'First fact: the number of people' },
				{
					text: '50a + 30c = 760',
					note: 'Second fact: the pesos',
					ask: {
						options: ['50a + 30c = 760', '30a + 50c = 760', '50a + 30c = 20', '80(a + c) = 760'],
						answer: 0,
						why: 'Each adult brings ₱50, so a adults bring 50a pesos, and c children bring 30c. The total in pesos is 760. The 20 counts people, not pesos.'
					}
				},
				{ text: '30a + 30c = 600', note: 'Multiply the first equation by 30' },
				{
					text: 'a = 8',
					note: 'Take it from the second: 20a = 160',
					ask: {
						options: ['a = 12', 'a = 17', 'a = 160', 'a = 8'],
						answer: 3,
						why: '50a − 30a = 20a and 760 − 600 = 160, so a = 8. The other 12 are children. Check: 400 + 360 = 760.'
					}
				}
			]
		},
		{
			id: 'say-it-in-math',
			type: 'sort',
			title: 'Match words and equations',
			hint: 'For each one, first ask which is bigger, x or y.',
			groups: ['x = y + 4', 'x = y − 4', 'x = 4y'],
			items: [
				{ text: 'x is 4 more than y', group: 0 },
				{ text: 'x is 4 times y', group: 2 },
				{ text: 'y is 4 more than x', group: 1 },
				{ text: 'y is 4 less than x', group: 0 },
				{ text: 'x is 4 less than y', group: 1 },
				{ text: 'y is a fourth of x', group: 2 }
			],
			why: 'If y is 4 less than x, then x is the bigger one, so y needs 4 more: x = y + 4. “4 more” adds, but “4 times” multiplies.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Test each line with easy ages, such as Ana 30 and Ben 10.',
			problem: 'Ana is 3 times as old as Ben. In 6 years she will be twice as old as he is then.',
			lines: ['b = 3a', 'a + 6 = 2(b + 6)', 'a + 6 = 2(3a + 6)', 'a = −1.2'],
			answer: 0,
			fix: 'a = 3b',
			why: 'Ana is older, so Ben’s age is the one to multiply by 3. A negative age is a sign to look back. The right start gives b = 6 and a = 18.'
		},
		{
			id: 'read-again',
			type: 'question',
			title: 'What is xy?',
			hint: 'Add the two equations to find x. Then finish what the question asks.',
			board: ['x + y = 14', 'x − y = 6'],
			options: ['10', '40', '84', '4'],
			answer: 1,
			why: 'Adding gives 2x = 20, so x is 10 and y is 4. The question asks for x times y, which is 40. 10 and 4 are only steps on the way.'
		},
		{
			id: 'two-buses',
			type: 'question',
			title: 'How long did that take?',
			hint: 'How far apart were they after 1 hour?',
			board: [
				'Two buses leave a terminal together. One goes north at 50 km/h, the other south at 60 km/h. Now they are 275 km apart.'
			],
			options: ['2.5 hours', '5 hours', '5.5 hours', '27.5 hours'],
			answer: 0,
			why: 'After t hours one has gone 50t and the other 60t. They move apart, so add: 110t = 275 and t = 2.5. Using the difference, 10t, gives 27.5.'
		},
		{
			id: 'rice-mix',
			type: 'question',
			title: 'How much ₱40 rice is in it?',
			hint: 'First find what the whole mix is worth: 30 kilos at ₱45.',
			board: [
				'A store mixes rice at ₱40 a kilo with rice at ₱55 a kilo. It gets 30 kilos worth ₱45 a kilo.'
			],
			options: ['10 kg', '15 kg', '20 kg', '25 kg'],
			answer: 2,
			why: 'a + b = 30 and 40a + 55b = 1,350. Take away 40a + 40b = 1,200 and 15b = 150, so b = 10 and a = 20. ₱45 is nearer to ₱40, so it makes sense that there is more of that rice.'
		}
	]
} satisfies Lesson;
