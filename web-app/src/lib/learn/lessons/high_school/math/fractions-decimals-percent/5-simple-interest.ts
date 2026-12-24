import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/fractions-decimals-percent/5-simple-interest',
	steps: [
		{
			id: 'pay-for-money',
			type: 'card',
			title: 'Interest is pay for money',
			body: [
				'Your aunt borrows ₱2,000 from a cooperative for 3 years, at 5% a year. For each year she pays 5% of ₱2,000, which is ₱100. That extra money is the **interest**.',
				'In 3 years it is 3 × ₱100 = ₱300. With **simple interest** you always take the percent from the first amount.',
				'If you save money, it works the other way: the bank uses your money and pays you.'
			],
			board: [
				'I = P × r × t',
				'P: the first amount, the **principal**',
				'r: rate for 1 year',
				't: time in years'
			]
		},
		{
			id: 'slide-the-time',
			type: 'slider',
			title: 'Get ₱450 of interest',
			hint: 'Read the interest for 1 year first. How many times does it fit into 450?',
			scene: 'level',
			params: {
				input: 'Time',
				inputUnit: 'years',
				output: 'Interest',
				outputUnit: 'pesos',
				rule: 'direct',
				k: 180
			},
			label: 'Years, for ₱3,000 at 6%',
			min: 0,
			max: 5,
			step: 0.5,
			start: 1,
			accept: { values: [2.5] },
			why: 'One year gives 6% of ₱3,000, which is ₱180. Two years give ₱360, and half a year adds ₱90. Every year adds the same amount, because the principal stays ₱3,000.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: one year first',
			hint: 'First one year, then all the years, then the total.',
			problem: 'Borrow ₱8,000 for 2 years\nat 6% a year.\nHow much to pay back?',
			lines: [
				{ text: '1 year: ₱480', note: '1% of ₱8,000 is ₱80, and 6 × 80 = 480' },
				{ text: '2 years: ₱960', note: 'I = P × r × t = 8,000 × 0.06 × 2' },
				{ text: 'Pay back ₱8,960', note: 'The principal and the interest: 8,000 + 960' }
			]
		},
		{
			id: 'savings',
			type: 'solve',
			title: 'How much is it later?',
			problem: 'Save ₱15,000 for 3 years\nat 4% a year.',
			lines: [
				{
					text: 'Interest: ₱1,800',
					note: '4% of ₱15,000 is ₱600 a year, and 3 × 600 = 1,800',
					ask: {
						hint: '1% of ₱15,000 is ₱150. Find 4%, then think of all the years.',
						options: ['Interest: ₱600', 'Interest: ₱1,800', 'Interest: ₱18,000'],
						answer: 1,
						why: '4 × 150 = 600 for one year, so 1,800 for three. ₱600 forgets the time. ₱18,000 is more than the savings themselves, so 1% was taken wrongly.'
					}
				},
				{
					text: 'In all: ₱16,800',
					note: '15,000 + 1,800',
					ask: {
						hint: 'What is in the account: only the interest, or more?',
						options: ['In all: ₱16,800', 'In all: ₱15,600', 'In all: ₱13,200'],
						answer: 0,
						why: 'The first amount is still there, and the interest is added. ₱15,600 has the interest of one year only.'
					}
				}
			]
		},
		{
			id: 'months',
			type: 'card',
			title: 'Months are part of a year',
			body: [
				'The rate is for **one year**. So the time must be in years too. A year has 12 months, so write the months over 12.',
				'9 months are 9/12 of a year. Make it simple: 3/4. So you get 3/4 of the interest for one year.',
				'Be careful with decimals: 6 months are half a year, or 0.5. They are not 0.6 of a year.'
			],
			board: [
				'3 months = $\\frac{3}{12}$ = $\\frac{1}{4}$ year',
				'9 months = $\\frac{9}{12}$ = $\\frac{3}{4}$ year',
				'18 months = 1\u00a0\u00a0$\\frac{1}{2}$ years'
			]
		},
		{
			id: 'eight-months',
			type: 'solve',
			title: 'Now with months',
			problem: 'Borrow ₱6,000 for\n8 months at 9% a year.\nFind the interest.',
			lines: [
				{ text: '1 year: ₱540', note: '9% of ₱6,000 is 9 × 60' },
				{
					text: 't = $\\frac{2}{3}$ year',
					note: '8/12, with top and bottom divided by 4',
					ask: {
						hint: 'Write 8 over the number of months in a year. Then make it simpler.',
						options: ['t = 8 years', 't = $\\frac{4}{5}$ year', 't = $\\frac{2}{3}$ year'],
						answer: 2,
						why: '8/12 = 2/3. You get 4/5 from 8/10, but a year has 12 months, not 10.'
					}
				},
				{
					text: 'Interest: ₱360',
					note: '540 ÷ 3 = 180, and 2 × 180 = 360',
					ask: {
						hint: 'First find one third of ₱540.',
						options: ['Interest: ₱360', 'Interest: ₱432', 'Interest: ₱4,320'],
						answer: 0,
						why: 'One third of 540 is 180, so two thirds are 360. ₱4,320 uses t = 8. It must be less than ₱540, because 8 months are less than a year.'
					}
				}
			]
		},
		{
			id: 'work-back',
			type: 'card',
			title: 'When something is missing',
			body: [
				'Sometimes you know the interest and look for the time or the rate. Again, start with **one year**.',
				'Time missing: ₱4,000 at 5% gives ₱200 a year. For ₱600 you need 600 ÷ 200 = 3 years.',
				'Rate missing: ₱4,000 gives ₱640 in 2 years. That is ₱320 a year. Now ask what part of ₱4,000 that is: 320/4,000 = 8/100, so 8%.'
			],
			board: ['t = $\\frac{I}{P × r}$', 'r = $\\frac{I}{P × t}$']
		},
		{
			id: 'find-the-rate',
			type: 'solve',
			title: 'What is the rate?',
			problem: '₱5,000 earns ₱900\nin 3 years.',
			lines: [
				{
					text: '1 year: ₱300',
					note: '900 ÷ 3',
					ask: {
						hint: 'The ₱900 is for all 3 years, and every year gives the same.',
						options: ['1 year: ₱900', '1 year: ₱300', '1 year: ₱2,700'],
						answer: 1,
						why: '3 equal years make ₱900, so one year is ₱300. ₱2,700 multiplies by 3 again, but the 3 years are already in the ₱900.'
					}
				},
				{
					text: 'Rate: 6% a year',
					note: '300/5,000 = 6/100',
					ask: {
						hint: 'How much is 1% of ₱5,000? How many times does that fit into the interest of one year?',
						options: ['Rate: 18% a year', 'Rate: 3% a year', 'Rate: 6% a year'],
						answer: 2,
						why: '1% of ₱5,000 is ₱50, and 300 ÷ 50 = 6. You get 18% if you use the ₱900 of all 3 years, but a rate is for one year.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check the unit of the time.',
			problem: 'Borrow ₱4,000 at 9%\na year for 4 months.\nHow much to pay back?',
			lines: ['1 year: ₱360', '4 months = 0.4 year', 'Interest: ₱144', 'Pay back ₱4,144'],
			answer: 1,
			fix: '4 months = $\\frac{1}{3}$ year',
			why: '0.4 is 4/10, but a year has 12 months: 4/12 = 1/3. So the interest is 360 ÷ 3 = ₱120, and you pay back ₱4,120.'
		},
		{
			id: 'how-long',
			type: 'question',
			title: 'How long does it take?',
			hint: 'Find the interest for one year. Then ask how many years make ₱500.',
			board: ['₱2,500 at 8% a year.', 'When is the interest ₱500?'],
			options: ['2 years 5 months', '2 years', '4 years', '2 years 6 months'],
			answer: 3,
			why: 'One year gives ₱200, and 500 ÷ 200 = 2.5 years. The .5 is half a year, so 6 months. It is not 5 months.'
		},
		{
			id: 'two-loans',
			type: 'question',
			title: 'Which loan costs less?',
			hint: 'Work out the interest in pesos for each one. Look at the time too, not only at the rate.',
			board: [
				'You need ₱10,000.\nThe rates are for one year.',
				'Loan A: 5%, for 2 years',
				'Loan B: 12%, for 9 months'
			],
			options: ['Loan B, by ₱100', 'Loan A, by ₱200', 'Loan A, by ₱700', 'They cost the same'],
			answer: 0,
			why: 'A: ₱500 a year, so ₱1,000. B: ₱1,200 a year, and 3/4 of that is ₱900. If you compare only one year of each, A seems to cost ₱700 less.'
		},
		{
			id: 'find-the-principal',
			type: 'question',
			title: 'How much was borrowed?',
			hint: 'The ₱5,600 is the loan and its interest. What percent of the loan is that?',
			board: ['After 1 year at 12%, Mang Ben pays back ₱5,600 in all.'],
			options: ['₱4,928', '₱5,000', '₱5,588', '₱4,400'],
			answer: 1,
			why: 'The loan is 100% and the interest is 12%, so ₱5,600 is 112%. Then 1% is ₱50 and the loan was ₱5,000. ₱4,928 takes 12% off ₱5,600, but the 12% belongs to the smaller loan.'
		}
	]
} satisfies Lesson;
