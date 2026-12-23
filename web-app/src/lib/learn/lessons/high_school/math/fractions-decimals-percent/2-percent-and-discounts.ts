import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/fractions-decimals-percent/2-percent-and-discounts',
	steps: [
		{
			id: 'out-of-100',
			type: 'card',
			title: 'Percent means out of 100',
			picture: {
				alt: 'A square cut into 100 small squares. 35 of them are shaded.',
				scene: 'percent-grid',
				value: 35
			},
			body: [
				'35 of the 100 squares are shaded. That is 35 **percent**, or 35%.',
				'You can write it in three ways: 35%, 35/100 or 0.35. All three say the same.',
				'The whole is always 100%. So 65% of the square is not shaded.'
			]
		},
		{
			id: 'two-fifths',
			type: 'slider',
			title: 'Shade 2/5 of the square',
			hint: 'Cut the 100 squares into 5 equal parts. How many squares does one part have?',
			scene: 'percent-grid',
			label: 'Percent',
			min: 0,
			max: 100,
			step: 5,
			start: 10,
			accept: { values: [40] },
			why: '100 ÷ 5 = 20, so one fifth is 20% and two fifths are 40%. The digits of 2/5 do not make 25%: that is one fourth.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: start with 10%',
			hint: '10% is one tenth, so divide by 10. From there you can build other percents.',
			problem: 'What is 35% of ₱240?',
			lines: [
				{ text: '10% is ₱24', note: 'Divide 240 by 10' },
				{ text: '30% is ₱72', note: '3 times as much' },
				{ text: '5% is ₱12', note: 'Half of 10%' },
				{ text: '35% is ₱84', note: 'Add 30% and 5%: 72 + 12' }
			]
		},
		{
			id: 'what-is-left',
			type: 'card',
			title: 'You pay what is left',
			body: [
				'A ₱300 cap is 20% off. 10% is ₱30, so 20% is ₱60. That is the **discount**: the money you save.',
				'You pay the rest: 300 − 60 = ₱240.',
				'There is also a shorter way. The whole price is 100%. If 20% is off, you pay 80%. And 8 × 30 = 240.'
			],
			board: ['100% − 20% = 80%', '80% of ₱300 = ₱240']
		},
		{
			id: 'shoes',
			type: 'solve',
			title: 'What do you pay today?',
			problem: 'Shoes for ₱1,200.\nToday: 15% off.',
			lines: [
				{ text: '10% is ₱120', note: 'Divide 1,200 by 10' },
				{
					text: 'Discount: ₱180',
					note: '10% and 5%: 120 + 60',
					ask: {
						hint: '15% is 10% and 5%. How much is 5%?',
						options: ['Discount: ₱125', 'Discount: ₱180', 'Discount: ₱15'],
						answer: 1,
						why: '5% is half of ₱120, so ₱60, and 120 + 60 = 180. You get ₱125 if you add 5 pesos in place of 5 percent.'
					}
				},
				{
					text: 'You pay ₱1,020',
					note: '1,200 − 180',
					ask: {
						hint: '₱180 is the money you save.',
						options: ['You pay ₱180', 'You pay ₱1,185', 'You pay ₱1,380', 'You pay ₱1,020'],
						answer: 3,
						why: 'Take the discount from the price: 1,200 − 180 = 1,020. ₱180 is only what you save, and ₱1,380 adds it to the price.'
					}
				}
			]
		},
		{
			id: 'same-value',
			type: 'sort',
			title: 'Which ones are the same?',
			hint: 'Turn each one into percent. The whole is 100%.',
			groups: ['25%', '50%', '75%'],
			items: [
				{ text: '3/4', group: 2 },
				{ text: '0.5', group: 1 },
				{ text: '1/4', group: 0 },
				{ text: '5 of 20', group: 0 },
				{ text: '0.75', group: 2 },
				{ text: '20 of 40', group: 1 }
			],
			why: '5 of 20 is 5/20 = 1/4, so 25%. 20 of 40 is one half, 50%. And 0.5 is 0.50, which is 50 hundredths, not 5%.'
		},
		{
			id: 'test-score',
			type: 'question',
			title: 'What is his score in %?',
			hint: 'Write the score as a fraction. Make it as simple as you can.',
			board: ['Paolo has 18 of 24 points right.'],
			options: ['75%', '18%', '94%', '82%'],
			answer: 0,
			why: '18/24 = 3/4 = 75%. 94% takes 6 percent away for the 6 lost points. But one point is more than 1% here, because the whole test has only 24.'
		},
		{
			id: 'two-stores',
			type: 'question',
			title: 'Where do you pay less?',
			hint: 'Find the discount in pesos for each store. Take it from the old price, then compare.',
			board: ['The same bag:', 'Store A: ₱500, 30% off', 'Store B: ₱400, 10% off'],
			options: ['Store B, by ₱100', 'Store B, by ₱10', 'Store A, by ₱10', 'The price is the same'],
			answer: 2,
			why: 'Store A: 500 − 150 = ₱350. Store B: 400 − 40 = ₱360. So A is ₱10 cheaper. ₱100 is the gap between the old prices.'
		},
		{
			id: 'whole-class',
			type: 'question',
			title: 'How big is the class?',
			hint: '12 students are 40%. How many students are 10%?',
			board: ['12 students walk to school. That is 40% of the class.'],
			options: ['28 students', '30 students', '48 students', '52 students'],
			answer: 1,
			why: '40% is 12, so 10% is 12 ÷ 4 = 3, and 100% is 30. Check: 40% of 30 is 12. You get 52 if you add 12 and 40.'
		},
		{
			id: 'off-twice',
			type: 'question',
			title: 'What do you pay now?',
			hint: 'What does the shirt cost after the first discount? The 10% is taken from that price.',
			board: [
				'A shirt for ₱500 is 20% off. At the counter you get another 10% off the lower price.'
			],
			options: ['₱350', '₱390', '₱470', '₱360'],
			answer: 3,
			why: 'After 20% off it costs ₱400. 10% of 400 is 40, so you pay ₱360. For ₱350 you would need 30% off ₱500, but the second 10% is part of a smaller price.'
		}
	]
} satisfies Lesson;
