import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/7-interest',
	steps: [
		{
			id: 'what-grows',
			type: 'card',
			title: 'Does the interest earn too?',
			body: [
				'You put ₱10,000 in a cooperative at 10% a year. After one year you have ₱11,000.',
				'With **simple interest**, the 10% is always taken from the first ₱10,000. Year 2 adds ₱1,000 again.',
				'With **compound interest**, the 10% is taken from all you have now. Year 2 adds 10% of ₱11,000, which is ₱1,100. The interest earns interest.'
			],
			board: ['Simple: ₱12,000', 'Compound: ₱12,100']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: one factor a year',
			hint: 'You keep the 100% you had and get 10% more. What is that as one decimal?',
			problem: '₱30,000 for 3 years at 10%,\ncompounded yearly',
			lines: [
				{ text: 'Each year: × 1.10', note: '100% + 10% = 110%' },
				{ text: '3 years: × 1.10^3', note: 'The same factor three times' },
				{ text: '1.10^3 = 1.331', note: '1.1 × 1.1 = 1.21, and 1.21 × 1.1 = 1.331' },
				{ text: '₱39,930', note: '30,000 × 1.331. Simple interest would give ₱39,000' }
			]
		},
		{
			id: 'two-formulas',
			type: 'card',
			title: 'Two formulas to know',
			body: [
				'P is the **principal**, the money at the start. r is the yearly rate as a decimal, t is the years and A is the amount at the end.',
				'In the simple one, the years **multiply** the rate. In the compound one, the years are a **power**.',
				'Read the question to the end. It may ask for the amount A, or only for the interest, A − P.'
			],
			board: ['Simple: A = P(1 + rt)', 'Compound: A = P(1 + r)^t']
		},
		{
			id: 'simple-or-compound',
			type: 'sort',
			title: 'Simple or compound?',
			hint: 'Does it add the same number each year, or multiply by the same number?',
			groups: ['Simple', 'Compound'],
			items: [
				{ text: 'Same interest each year', group: 0 },
				{ text: '100, 110, 121, 133.10', group: 1 },
				{ text: 'P × 1.05^3', group: 1 },
				{ text: '100, 110, 120, 130', group: 0 },
				{ text: 'Interest earns interest', group: 1 },
				{ text: 'P × (1 + 0.05 × 3)', group: 0 }
			],
			why: 'Simple interest adds the same amount each year, like an arithmetic sequence. Compound interest multiplies by the same factor, like a geometric one.'
		},
		{
			id: 'compare',
			type: 'solve',
			title: 'How much more do you get?',
			problem: '₱50,000 for 2 years at 6%.\nCompare both kinds.',
			lines: [
				{ text: 'Simple: ₱56,000', note: '6% is ₱3,000, two times' },
				{
					text: 'Compound: ₱56,180',
					note: '50,000 × 1.06^2 = 50,000 × 1.1236',
					ask: {
						hint: 'After year 1 you have ₱53,000. What is 6% of that?',
						options: ['Compound: ₱56,180', 'Compound: ₱53,180', 'Compound: ₱68,000'],
						answer: 0,
						why: 'Year 2 adds 6% of 53,000, which is 3,180. So you get 53,000 + 3,180. The ₱53,180 forgets the ₱3,000 of year 1, and ₱68,000 uses 1.36 for 1.06^2.'
					}
				},
				{
					text: '₱180 more',
					note: '56,180 − 56,000',
					ask: {
						hint: 'Compare the two amounts at the end, not the start.',
						options: ['₱6,180 more', '₱3,180 more', '₱180 more'],
						answer: 2,
						why: 'The ₱180 is 6% of the first year’s ₱3,000: interest on interest. ₱6,180 is all the interest, not the difference.'
					}
				}
			]
		},
		{
			id: 'many-times-a-year',
			type: 'card',
			title: 'Many times a year',
			body: [
				'“12% a year, compounded monthly” does not mean 12% each month. The year’s 12% is shared by 12 months: 1% each time.',
				'So change two things. **Divide the rate** by the times per year, n, and **multiply the years** by n.',
				'Half-yearly, or semiannually, means n = 2, quarterly n = 4 and monthly n = 12.'
			],
			board: ['A = P(1 + $\\frac{r}{n}$)^{nt}', '12% monthly, 2 years:', 'P × 1.01^{24}']
		},
		{
			id: 'half-yearly',
			type: 'solve',
			title: 'Twice a year',
			problem: '₱40,000 for 1 year at 8%,\ncompounded half-yearly',
			lines: [
				{
					text: 'Rate each time: 4%',
					note: '8% ÷ 2',
					ask: {
						hint: 'The 8% is for the whole year. How many times is interest added in a year?',
						options: ['Rate each time: 8%', 'Rate each time: 4%', 'Rate each time: 16%'],
						answer: 1,
						why: 'Two times a year share the 8%, so each one gets 4%. If each half-year gave 8%, the bank would pay about twice as much.'
					}
				},
				{ text: 'Times: 2', note: '2 per year × 1 year' },
				{
					text: '40,000 × 1.04^2',
					note: '40,000 × 1.0816 = ₱43,264',
					ask: {
						hint: 'Which factor is one half-year, and how many times do you use it?',
						options: ['40,000 × 1.04^2', '40,000 × 1.08^2', '40,000 × 1.04 × 2'],
						answer: 0,
						why: 'Two half-years, each × 1.04, give ₱43,264. That is ₱64 more than 8% once a year. 1.08^2 would be two full years.'
					}
				}
			]
		},
		{
			id: 'grow-and-shrink',
			type: 'card',
			title: 'Growing and shrinking',
			body: [
				'The same idea works for a town that grows 3% a year: multiply by 1.03 for each year.',
				'A phone that loses 20% of its value each year keeps 80%. So multiply by 0.80, **the part that is left**.',
				'After 2 years a ₱15,000 phone is worth 15,000 × 0.80^2 = ₱9,600.'
			],
			board: ['Grows 3%: × 1.03', 'Shrinks 20%: × 0.80']
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'In year 2, the 10% is taken from which price?',
			problem:
				'A ₱90,000 motorcycle loses\n10% of its value each year.\nWhat is left after 3 years?',
			lines: ['Each year 90% is left', '3 years: 70% is left', 'So ₱63,000 is left'],
			answer: 1,
			fix: '3 years: 0.90^3 = 72.9%',
			why: 'Each 10% is taken from a smaller price, so you cannot add them up to 30%. The motorcycle is worth 90,000 × 0.729 = ₱65,610.'
		},
		{
			id: 'which-is-most',
			type: 'question',
			title: 'Which one gives the most?',
			hint: 'All four have the same rate. When does the interest start to earn too?',
			board: ['You save ₱20,000 for 1 year at 6% a year.'],
			options: [
				'Simple interest',
				'Compounded yearly',
				'Compounded quarterly',
				'Compounded monthly'
			],
			answer: 3,
			why: 'With monthly interest, the first pesos start to earn after one month. In one year, simple interest and yearly compounding both give ₱1,200. They differ only from year 2 on.'
		},
		{
			id: 'doubling-town',
			type: 'question',
			title: 'How many live there then?',
			hint: 'How many times does 20 fit into 60? What happens each time?',
			board: ['A town has 3,000 people. The number doubles every 20 years. Look 60 years ahead.'],
			options: ['9,000', '18,000', '24,000', '12,000'],
			answer: 2,
			why: '60 years are 3 doublings: 6,000, then 12,000, then 24,000. So the town gets 2^3 = 8 times as big. You get 18,000 if you use 3 × 2 = 6, and 9,000 if you only multiply by 3.'
		},
		{
			id: 'find-the-rate',
			type: 'question',
			title: 'What is the yearly rate?',
			hint: 'By what number was the money multiplied in 2 years? Which factor, used twice, gives that?',
			board: ['₱10,000 in a small business grows to ₱14,400 in 2 years, compounded yearly.'],
			options: ['22%', '20%', '44%', '12%'],
			answer: 1,
			why: '14,400 ÷ 10,000 = 1.44, and √1.44 = 1.2, so it grew 20% a year. 22% is half of 44%, which is right for simple interest only.'
		}
	]
} satisfies Lesson;
