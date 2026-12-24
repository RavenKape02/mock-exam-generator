import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/algebra/8-logarithms',
	steps: [
		{
			id: 'ask-the-power',
			type: 'card',
			title: 'A log is an exponent',
			board: ['log_2\u00a016 = 4', 'means', '2^4 = 16'],
			body: [
				'One person sends a message to 2 people, and each of them sends it to 2 more. The number of new readers goes 2, 4, 8, 16. In which round is it 16?',
				'You are asking: 2 to what power is 16? That power is a **logarithm**: log_2\u00a016 = 4.',
				'The small number is the **base**. With no base written it is 10, so log\u00a0100 = 2. And ln has the base e, about 2.718.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: write it as a power',
			hint: 'Give both sides the same base. Then the powers must be equal.',
			problem: 'log_9\u00a027 = n',
			lines: [
				{ text: '9^n = 27', note: 'The base keeps its place and n is the power' },
				{ text: '(3^2)^n = 3^3', note: 'Both 9 and 27 are powers of 3' },
				{ text: '2n = 3', note: 'Same base, so the powers are equal' },
				{ text: 'n = $\\frac{3}{2}$', note: 'Check: √9 = 3, and 3^3 = 27' }
			]
		},
		{
			id: 'below-zero',
			type: 'sort',
			title: 'Compare each log to 0',
			hint: 'What power gives 1? And what kind of power gives a number between 0 and 1?',
			groups: ['Below 0', 'Equal to 0', 'Above 0'],
			items: [
				{ text: 'log\u00a01,000', group: 2 },
				{ text: 'log_7\u00a01', group: 1 },
				{ text: 'log_2\u00a0(1/8)', group: 0 },
				{ text: 'log_9\u00a03', group: 2 },
				{ text: 'log\u00a00.01', group: 0 },
				{ text: 'ln\u00a01', group: 1 }
			],
			why: 'Any base to the power 0 is 1, so the log of 1 is always 0. The powers in 2^{−3} = 1/8 and 10^{−2} = 0.01 are negative. log_9\u00a03 is 1/2, the power for a square root.'
		},
		{
			id: 'rules',
			type: 'card',
			title: 'Powers add, so logs add',
			board: [
				'log\u00a0(MN) = log\u00a0M + log\u00a0N',
				'log\u00a0(M/N) = log\u00a0M − log\u00a0N',
				'log\u00a0(M^p) = p · log\u00a0M'
			],
			body: [
				'2^3 · 2^4 = 2^7. When you multiply powers of the same base, the exponents add. A log is an exponent, so the log of a product is a sum.',
				'In the same way, dividing turns into subtracting, and a power inside a log moves to the front.',
				'All the logs must have the same base. There is no rule for the log of a sum.'
			]
		},
		{
			id: 'log-of-72',
			type: 'solve',
			title: 'Build log 72 from two logs',
			problem: 'log\u00a02 ≈ 0.30\nlog\u00a03 ≈ 0.48',
			lines: [
				{ text: '72 = 2^3 · 3^2', note: 'Split 72 into 2s and 3s: 8 · 9' },
				{
					text: '3\u00a0log\u00a02 + 2\u00a0log\u00a03',
					note: 'Product rule, then power rule',
					ask: {
						hint: 'Which rule is for multiplying? Which one is for a power?',
						options: [
							'6 · log\u00a02 · log\u00a03',
							'(log\u00a02)^3 + (log\u00a03)^2',
							'3\u00a0log\u00a02 + 2\u00a0log\u00a03'
						],
						answer: 2,
						why: 'The product becomes a sum, and each power moves to the front. (log\u00a02)^3 raises the log itself, and that is something else.'
					}
				},
				{
					text: 'log\u00a072 ≈ 1.86',
					note: '0.90 + 0.96',
					ask: {
						hint: 'Put in the two values. Then check: 72 is between 10 and 100.',
						options: ['log\u00a072 ≈ 1.86', 'log\u00a072 ≈ 0.86', 'log\u00a072 ≈ 3.9'],
						answer: 0,
						why: '3 · 0.30 = 0.90 and 2 · 0.48 = 0.96, which is 1.86 together. It makes sense: 72 is between 10 and 100, so its log is between 1 and 2.'
					}
				}
			]
		},
		{
			id: 'true-or-not',
			type: 'sort',
			title: 'Is the rule used right?',
			hint: 'Look inside the log. Do the numbers there multiply, divide or add?',
			groups: ['Right', 'Wrong'],
			items: [
				{ text: 'log\u00a06 = log\u00a02 + log\u00a03', group: 0 },
				{ text: 'log\u00a05 = log\u00a02 + log\u00a03', group: 1 },
				{ text: 'log\u00a08 = 3\u00a0log\u00a02', group: 0 },
				{ text: 'log\u00a05 = log\u00a010 ÷ log\u00a02', group: 1 },
				{ text: 'log\u00a05 = log\u00a010 − log\u00a02', group: 0 },
				{ text: 'log\u00a09 = (log\u00a03)^2', group: 1 }
			],
			why: 'log\u00a02 + log\u00a03 is the log of 2 · 3, not of 2 + 3. The number 5 is 10 ÷ 2, so you subtract the logs, you do not divide them. And log\u00a09 is 2\u00a0log\u00a03.'
		},
		{
			id: 'change-base',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Your calculator has only log with base 10. How do you find log_2\u00a05?',
			back: 'log\u00a05 ÷ log\u00a02',
			note: 'This is the change of base. The small base goes to the bottom. Test it: log\u00a08\u00a0÷\u00a0log\u00a02 is 3, and 2^3 = 8.'
		},
		{
			id: 'solve-equation',
			type: 'solve',
			title: 'Solve a log equation',
			problem: 'log_2\u00a0x + log_2\u00a0(x − 2) = 3',
			lines: [
				{ text: 'log_2\u00a0(x(x − 2)) = 3', note: 'A sum of logs is the log of a product' },
				{
					text: 'x(x − 2) = 2^3',
					note: 'Write it as a power',
					ask: {
						hint: 'Which number is the base, and which is the power?',
						options: ['x(x − 2) = 3^2', 'x(x − 2) = 2^3', 'x(x − 2) = 2 · 3'],
						answer: 1,
						why: 'The base is 2 and the log is the power, so the inside is 2^3 = 8. With 3^2 you swap the base and the power.'
					}
				},
				{ text: 'x^2 − 2x − 8 = 0', note: '2^3 = 8. Make one side 0' },
				{ text: '(x − 4)(x + 2) = 0', note: 'So x could be 4 or −2' },
				{
					text: 'Only x = 4',
					note: 'Put both back into the problem',
					ask: {
						hint: 'Can you take the log of a negative number? Try each x in the problem.',
						options: ['x = 4 or x = −2', 'Only x = −2', 'Only x = 4', 'No solution'],
						answer: 2,
						why: 'log_2\u00a0(−2) does not exist, because no power of 2 is negative or 0. But x = 4 works: log_2\u00a04 + log_2\u00a02 = 2 + 1 = 3.'
					}
				}
			]
		},
		{
			id: 'scales',
			type: 'card',
			title: 'Each step is 10 times',
			board: ['pH = −log\u00a0[H^{+}]', '[H^{+}] = 0.001: pH 3', '[H^{+}] = 0.0001: pH 4'],
			body: [
				'Some amounts go from tiny to huge, so people write only the power of 10. The **pH** does this for acids: a lower pH means more acid.',
				'From pH 4 to pH 3 there are 10 times as many H^{+} ions. From pH 4 to pH 2 it is 10 · 10 = 100 times.',
				'**Decibels** for sound work the same way, but there 10 decibels more means 10 times the power.'
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'A minus between two logs stands for which operation inside one log?',
			problem: '2\u00a0log\u00a0x − log\u00a04 = 2',
			lines: [
				'log\u00a0(x^2) − log\u00a04 = 2',
				'log\u00a0(x^2 − 4) = 2',
				'x^2 − 4 = 100',
				'x = √104'
			],
			answer: 1,
			fix: 'log\u00a0(x^2/4) = 2',
			why: 'Subtracting logs means dividing inside. Then x^2/4 = 100, so x^2 = 400 and x = 20. Here −20 falls out, because log\u00a0x needs a positive x.'
		},
		{
			id: 'juice',
			type: 'question',
			title: 'Compare the two acids',
			hint: 'How many pH steps are between them? What does each step do?',
			board: [
				'Calamansi juice: pH 2.5',
				'Rain: pH 5.5',
				'A liter of juice has how many times the H^{+} ions of a liter of rain?'
			],
			options: ['3 times', '30 times', '300 times', '1,000 times'],
			answer: 3,
			why: 'The difference is 3 steps, and each step multiplies by 10: 10^3 = 1,000. The 30 adds the tens in place of multiplying them.'
		},
		{
			id: 'bacteria',
			type: 'question',
			title: 'When is it 1,000 times?',
			hint: 'First find how many times it must double: 2^n = 1,000. Take the log of both sides.',
			board: ['Bacteria in warm food double every 20 minutes.', 'log\u00a02 ≈ 0.3'],
			options: [
				'After 60 minutes',
				'After 200 minutes',
				'After 1,000 minutes',
				'After 10,000 minutes'
			],
			answer: 1,
			why: 'n · log\u00a02 = log\u00a01,000, so n ≈ 3 ÷ 0.3 = 10. Ten doublings of 20 minutes make 200 minutes. 10,000 minutes would be 500 doublings, as if each one added only 2.'
		}
	]
} satisfies Lesson;
