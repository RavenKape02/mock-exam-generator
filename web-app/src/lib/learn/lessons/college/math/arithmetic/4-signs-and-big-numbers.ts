import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/4-signs-and-big-numbers',
	steps: [
		{
			id: 'cancel-a-debt',
			type: 'card',
			title: 'Take away a debt',
			body: [
				'You have ₱50 and you owe ₱20, so you are worth ₱30. Then your friend cancels the debt. Now you are worth ₱50.',
				'Taking away a debt is a gain: 30 − (−20) = 30 + 20. **Subtracting a negative is adding.**',
				'For × and ÷, look at the two signs. Same signs give a positive, and different signs give a negative.'
			],
			board: ['30 − (−20) = 50', '−8 − 3 = −11', '−8 × (−3) = 24', '24 ÷ (−3) = −8']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: signs first',
			hint: 'Think of a number line. A minus moves you left, and a plus moves you right.',
			problem: '−2 × (−6) − 20 − (−3)',
			lines: [
				{ text: '12 − 20 − (−3)', note: '× goes first. Same signs give a positive' },
				{ text: '12 − 20 + 3', note: 'Subtracting −3 is adding 3' },
				{ text: '−8 + 3', note: 'From left to right: 12 − 20 goes 8 below zero' },
				{ text: '−5', note: 'From −8, go 3 to the right' }
			]
		},
		{
			id: 'which-sign',
			type: 'sort',
			title: 'Which sign comes out?',
			hint: 'First see if you add, subtract or multiply. The “same signs” rule is only for × and ÷.',
			groups: ['Positive', 'Negative'],
			items: [
				{ text: '−7 − (−10)', group: 0 },
				{ text: '−6 − 2', group: 1 },
				{ text: '−1 × (−2) × (−3)', group: 1 },
				{ text: '−18 ÷ (−3)', group: 0 },
				{ text: '(−1)^{10}', group: 0 },
				{ text: '5 + (−8)', group: 1 }
			],
			why: 'When you multiply, count the minus signs: an even number gives a positive, an odd number a negative. −6 − 2 has two of them, but nothing is multiplied. It goes further left, to −8.'
		},
		{
			id: 'move-the-point',
			type: 'card',
			title: 'Put the point aside',
			body: [
				'To multiply decimals, forget the points: 3 × 4 = 12. Then count the decimal places. 0.3 has one and 0.04 has two, so the answer has three: 0.012.',
				'To divide, move **both** points the same number of places, until you divide by a whole number.',
				'That is fair, because both numbers get the same number of times bigger, so the answer stays the same.'
			],
			board: ['0.3 × 0.04 = 0.012', '1.8 ÷ 0.06', '180 ÷ 6 = 30']
		},
		{
			id: 'no-calculator',
			type: 'solve',
			title: 'Now without a calculator',
			problem: '(0.6 × 0.05) ÷ 0.002',
			lines: [
				{
					text: '0.03 ÷ 0.002',
					note: '6 × 5 = 30, with three decimal places: 0.030',
					ask: {
						hint: '6 × 5 = 30. How many decimal places do 0.6 and 0.05 have together?',
						options: ['0.3 ÷ 0.002', '0.003 ÷ 0.002', '0.03 ÷ 0.002'],
						answer: 2,
						why: 'Three places on 30 give 0.030, which is 0.03. You get 0.003 if you drop the zero of 30 before you count the places.'
					}
				},
				{
					text: '30 ÷ 2 = 15',
					note: 'Both points move three places to the right',
					ask: {
						hint: 'How far must the point move to turn 0.002 into 2? Move the other one just as far.',
						options: ['30 ÷ 2 = 15', '3 ÷ 2 = 1.5', '0.03 ÷ 2 = 0.015'],
						answer: 0,
						why: 'Three places turn 0.002 into 2 and 0.030 into 30. In 3 ÷ 2 the first point moved only two places, so the answer is 10 times too small.'
					}
				}
			]
		},
		{
			id: 'short-form',
			type: 'card',
			title: 'A short form for big numbers',
			body: [
				'The Sun is about 150,000,000 km away. Move the point 8 places to the left and you have 1.5, so write 1.5 × 10^8 km.',
				'This is **scientific notation**: a number from 1 up to, but not including, 10, times a power of 10.',
				'A small number gets a negative power. In 0.00004 the point moves 5 places to the right.'
			],
			board: ['150,000,000 = 1.5 × 10^8', '0.00004 = 4 × 10^{−5}']
		},
		{
			id: 'multiply',
			type: 'solve',
			title: 'Multiply the two parts',
			hint: '12 becomes 1.2, so it got 10 times smaller. What must the power of 10 do?',
			problem: '(4 × 10^7) × (3 × 10^{−2})',
			lines: [
				{ text: '4 × 3 = 12', note: 'First the numbers in front' },
				{ text: '12 × 10^5', note: 'Then the powers: 7 + (−2) = 5' },
				{
					text: '1.2 × 10^6',
					note: '12 is too big to stand in front',
					ask: {
						options: ['1.2 × 10^4', '1.2 × 10^6', '1.2 × 10^5'],
						answer: 1,
						why: '12 = 1.2 × 10, and that 10 joins the power: 5 + 1 = 6. When the front gets smaller, the power gets bigger. Check: 40,000,000 × 0.03 = 1,200,000.'
					}
				}
			]
		},
		{
			id: 'add',
			type: 'solve',
			title: 'Adding needs equal powers',
			problem: '3 × 10^5 + 4 × 10^4',
			lines: [
				{
					text: '30 × 10^4 + 4 × 10^4',
					note: 'Make both powers the same',
					ask: {
						hint: '3 × 10^5 is 300,000. How many ten thousands is that?',
						options: ['30 × 10^4 + 4 × 10^4', '3 × 10^4 + 4 × 10^4', '(3 + 4) × 10^9'],
						answer: 0,
						why: '300,000 is 30 ten thousands. The power went down by 1, so the front must grow 10 times. Powers add up only when you multiply.'
					}
				},
				{
					text: '34 × 10^4 = 3.4 × 10^5',
					note: '30 + 4 = 34, then back to the short form',
					ask: {
						hint: 'Count the ten thousands. Then move the point so one digit stands in front.',
						options: ['34 × 10^8 = 3.4 × 10^9', '34 × 10^4 = 3.4 × 10^3', '34 × 10^4 = 3.4 × 10^5'],
						answer: 2,
						why: '30 and 4 ten thousands are 34 ten thousands, or 340,000. The power stays 4 while you add. It grows to 5 only when 34 becomes 3.4.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'When you divide, you take one power away from the other. What sign does the second one have?',
			problem: '(6 × 10^2) ÷ (3 × 10^{−4})',
			lines: ['Front: 6 ÷ 3 = 2', 'Powers: 2 − 4 = −2', 'Answer: 2 × 10^{−2}'],
			answer: 1,
			fix: 'Powers: 2 − (−4) = 6',
			why: 'The second power is −4, and taking away −4 is adding 4. That gives 2 × 10^6. Dividing 600 by a tiny number has to give a big one.'
		},
		{
			id: 'freezer',
			type: 'question',
			title: 'How cold is it now?',
			hint: 'How much does it warm up in all? Start at −18 and move right.',
			board: [
				'A freezer is at −18 °C. The power goes out, and it warms up 4 °C each hour for 3 hours.'
			],
			options: ['−30 °C', '−6 °C', '6 °C', '−14 °C'],
			answer: 1,
			why: '−18 + 3 × 4 = −18 + 12 = −6. You get −30 if you move left, which is colder. −14 counts one hour only.'
		},
		{
			id: 'sand-and-virus',
			type: 'question',
			title: 'How many times as wide?',
			hint: '“How many times” means divide. Be careful when you take away the second power.',
			board: ['A grain of sand is 5 × 10^{−4} m wide. A virus is 1 × 10^{−7} m wide.'],
			options: ['5 × 10^{−11} times', '5 × 10^{11} times', '5 × 10^{−3} times', '5 × 10^3 times'],
			answer: 3,
			why: '−4 − (−7) = −4 + 7 = 3, so the grain is 5,000 times as wide. A negative power would make the sand narrower than the virus. The 11 comes from adding 4 and 7.'
		},
		{
			id: 'small-bottles',
			type: 'question',
			title: 'How many bottles get full?',
			hint: 'How many times does 0.06 fit into 1.5? Move both points the same way.',
			board: ['You have 1.5 liters of vinegar. Each small bottle holds 0.06 liter.'],
			options: ['250', '25', '9', '4'],
			answer: 1,
			why: '1.5 ÷ 0.06 = 150 ÷ 6 = 25. With 250 the points did not move equally far. 9 comes from multiplying, and 4 from dividing the wrong way around.'
		}
	]
} satisfies Lesson;
