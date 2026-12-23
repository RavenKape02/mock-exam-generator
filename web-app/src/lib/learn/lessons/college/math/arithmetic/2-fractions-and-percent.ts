import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/2-fractions-and-percent',
	steps: [
		{
			id: 'same-size',
			type: 'card',
			title: 'Parts of the same size',
			body: [
				'You eat half of a bibingka, then a quarter of it. A half is as much as two quarters, so you ate three quarters.',
				'The bottom number says how big the parts are: 4 means quarters. The top number counts them.',
				'You can add or subtract only parts of the same size. So change the fractions until the bottoms match.'
			],
			board: ['$\\frac{1}{2}$ + $\\frac{1}{4}$', '$\\frac{2}{4}$ + $\\frac{1}{4}$ = $\\frac{3}{4}$']
		},
		{
			id: 'shade',
			type: 'slider',
			title: 'Shade as much as 3/4',
			hint: 'How many of the 12 small parts fit in one quarter?',
			scene: 'fraction-bar',
			params: { parts: 12, compare: '3/4' },
			label: 'Parts shaded',
			min: 0,
			max: 12,
			step: 1,
			start: 3,
			accept: { values: [9] },
			why: 'Each quarter holds 3 of the small parts, so three quarters hold 9. The top and the bottom are both multiplied by 3, and the amount stays the same.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: match the bottoms',
			hint: 'Look for a number that both 6 and 4 divide.',
			problem: '$\\frac{5}{6}$ − $\\frac{3}{4}$',
			lines: [
				{
					text: '$\\frac{10}{12}$ − $\\frac{3}{4}$',
					note: '6 and 4 both divide 12. For the first, multiply top and bottom by 2'
				},
				{
					text: '$\\frac{10}{12}$ − $\\frac{9}{12}$',
					note: 'For the second, multiply top and bottom by 3'
				},
				{ text: '$\\frac{1}{12}$', note: 'Subtract the tops. The size of the parts stays 12' }
			]
		},
		{
			id: 'percent',
			type: 'card',
			title: 'Percent of what?',
			body: [
				'**Percent** means out of 100. 15% is 15/100, or 0.15.',
				'After a fraction or a percent, “of” means multiply. So 15% of 80 is 0.15 × 80 = 12.',
				'Always ask “of what?” The number after “of” is the whole, the 100%. If 20% is taken off, 80% of the whole is left.'
			],
			board: ['15% of 80', '0.15 × 80 = 12']
		},
		{
			id: 'discount',
			type: 'solve',
			title: 'What do you pay?',
			hint: '10% of ₱650 is ₱65. How many of those do you still pay?',
			problem: 'A bag costs ₱650.\nToday it is 20% off.',
			lines: [
				{ text: '100% − 20% = 80%', note: 'The part of the price you still pay' },
				{
					text: '0.80 × 650 = 520',
					note: '80% of ₱650',
					ask: {
						options: ['0.20 × 650 = 130', '650 − 20 = 630', '0.80 × 650 = 520'],
						answer: 2,
						why: '80% of 650 is 520. ₱130 is what you save, not what you pay. And 20% is not ₱20: it is 20 out of every 100 pesos.'
					}
				}
			]
		},
		{
			id: 'backwards',
			type: 'solve',
			title: 'Find the old price',
			hint: 'Is ₱900 the whole price, or a part of it?',
			problem: 'After 25% off,\nshoes cost ₱900.',
			lines: [
				{ text: '100% − 25% = 75%', note: 'The part of the old price that is left' },
				{
					text: '0.75 × p = 900',
					note: 'p is the old price, the whole',
					ask: {
						options: ['0.75 × 900 = p', '0.75 × p = 900', '1.25 × 900 = p', '0.25 × p = 900'],
						answer: 1,
						why: 'The 25% was taken from the old price, so ₱900 is 75% of p. Adding 25% of ₱900 uses the wrong whole.'
					}
				},
				{
					text: 'p = 1,200',
					note: '900 ÷ 0.75, or 900 ÷ 3 × 4',
					ask: {
						hint: '75% is three quarters. If three quarters are ₱900, how much is one?',
						options: ['p = 1,200', 'p = 1,125', 'p = 675', 'p = 3,600'],
						answer: 0,
						why: 'If three quarters are ₱900, one quarter is ₱300 and four are ₱1,200. Check: 25% of 1,200 is 300, and 1,200 − 300 = 900.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'For each line ask: 10% of what?',
			problem: 'Rice costs ₱40. It goes up 10%, then down 10%.',
			lines: ['10% of 40 is 4', '40 + 4 = 44', '44 − 4 = 40', 'The price is ₱40 again'],
			answer: 2,
			fix: '44 − 4.40 = 39.60',
			why: 'The second 10% is taken from the new price, ₱44, so it is ₱4.40. The whole has changed, so equal percents do not cancel out.'
		},
		{
			id: 'what-is-left',
			type: 'question',
			title: 'How much of it is left?',
			hint: 'After the fare, how much is left? Food takes a third of that, so what stays?',
			board: [
				'Liza spends $\\frac{1}{4}$ of her allowance on fares. Then $\\frac{1}{3}$ of what is left goes to food.'
			],
			options: ['$\\frac{5}{12}$', '$\\frac{7}{12}$', '$\\frac{1}{4}$', '$\\frac{1}{2}$'],
			answer: 3,
			why: '3/4 is left after the fares, and 2/3 of that stays: 2/3 × 3/4 = 6/12 = 1/2. You get 5/12 if you take 1/3 of the whole allowance.'
		},
		{
			id: 'percent-up',
			type: 'question',
			title: 'By what percent did it rise?',
			hint: 'Percent of what? A change is measured against the old price.',
			board: ['A ride cost ₱12. Now it costs ₱15.'],
			options: ['3%', '25%', '20%', '80%'],
			answer: 1,
			why: 'It rose by ₱3, and 3 out of the old ₱12 is 1/4, or 25%. 20% compares the ₱3 with the new price, and 3% treats pesos as percent.'
		},
		{
			id: 'two-groups',
			type: 'question',
			title: 'What percent of all walk?',
			hint: 'Count the students first. How many girls walk? How many boys?',
			board: [
				'A class has 30 girls and 20 boys. 60% of the girls and 40% of the boys walk to school.'
			],
			options: ['52%', '50%', '100%', '26%'],
			answer: 0,
			why: '18 girls and 8 boys walk: 26 of 50 students, which is 52%. The average of 60% and 40% is 50%, but there are more girls, so they count for more.'
		}
	]
} satisfies Lesson;
