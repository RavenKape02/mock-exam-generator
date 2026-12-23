import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/fractions-decimals-percent/1-equal-fractions',
	steps: [
		{
			id: 'same-amount',
			type: 'card',
			title: 'More parts, same amount',
			picture: {
				alt: 'Two bars of the same length. The upper one is cut into 6 parts and 3 are shaded. The lower one is cut into 2 parts and 1 is shaded. Both shaded parts end at the same place.',
				scene: 'fraction-bar',
				value: 3,
				params: { parts: 6, compare: '1/2' }
			},
			body: [
				'Cut a bar of chocolate into 2 parts and eat 1. Cut the same bar into 6 parts and eat 3. You ate the same amount.',
				'The bottom number, the **denominator**, says how many equal parts the whole has. The top number, the **numerator**, counts the parts you take.',
				'With 3 times as many parts, each part is 3 times smaller, so you take 3 times as many. **Multiply or divide the top and the bottom by the same number**, and the amount stays the same.'
			],
			board: ['Top: 1 × 3 = 3', 'Bottom: 2 × 3 = 6', '$\\frac{1}{2}$ = $\\frac{3}{6}$']
		},
		{
			id: 'two-thirds',
			type: 'slider',
			title: 'Shade as much as 2/3',
			hint: 'The upper bar has 12 parts. How many of them fit in one third?',
			scene: 'fraction-bar',
			params: { parts: 12, compare: '2/3' },
			label: 'Parts shaded',
			min: 0,
			max: 12,
			step: 1,
			start: 2,
			accept: { values: [8] },
			why: 'One third holds 4 of the 12 small parts, so two thirds hold 8. The bottom went from 3 to 12, which is 4 times, so the top is 4 times as well: 2 × 4 = 8.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: make it simple',
			hint: 'A fraction is in its simplest form when only 1 splits both numbers.',
			problem: 'Write $\\frac{18}{24}$ in its\nsimplest form',
			lines: [
				{ text: '$\\frac{18}{24}$ = $\\frac{9}{12}$', note: 'Both are even: divide both by 2' },
				{ text: '$\\frac{9}{12}$ = $\\frac{3}{4}$', note: '3 splits 9 and 12: divide both by 3' },
				{ text: '$\\frac{3}{4}$', note: 'Only 1 splits 3 and 4, so you are done' }
			]
		},
		{
			id: 'same-parts',
			type: 'card',
			title: 'Compare parts of one size',
			body: [
				'Which is more, 2/3 or 3/5? Thirds and fifths are not the same size, so you cannot just compare 2 and 3.',
				'Cut both into parts of the same size. 15 is a multiple of 3 and of 5, so use fifteenths.',
				'Now you only count parts: 10 is more than 9, so 2/3 is more than 3/5.'
			],
			board: ['$\\frac{2}{3}$ = $\\frac{10}{15}$', '$\\frac{3}{5}$ = $\\frac{9}{15}$']
		},
		{
			id: 'past-half',
			type: 'slider',
			title: 'Go just past 1/2',
			hint: 'Half of 9 is 4 and a half. Which is the first whole number of parts after that?',
			scene: 'fraction-bar',
			params: { parts: 9, compare: '1/2' },
			label: 'Parts shaded',
			min: 0,
			max: 9,
			step: 1,
			start: 2,
			accept: { values: [5] },
			why: 'Half of 9 parts is 4.5, so 4/9 is a little less than 1/2 and 5/9 is a little more. This is a quick test: compare the top with **half of the bottom**.'
		},
		{
			id: 'which-is-more',
			type: 'solve',
			title: 'Which one is larger?',
			problem: '$\\frac{5}{6}$ or $\\frac{7}{9}$',
			lines: [
				{ text: 'Use 18 parts', note: '18 is a multiple of 6 and of 9' },
				{
					text: '$\\frac{5}{6}$ = $\\frac{15}{18}$',
					note: 'Top and bottom times 3',
					ask: {
						hint: 'What did the 6 have to be multiplied by to become 18?',
						options: [
							'$\\frac{5}{6}$ = $\\frac{15}{18}$',
							'$\\frac{5}{6}$ = $\\frac{17}{18}$',
							'$\\frac{5}{6}$ = $\\frac{5}{18}$'
						],
						answer: 0,
						why: '6 × 3 = 18, so the top is 5 × 3 = 15. You get 17 if you add 12 to both, and 5/18 if you change only the bottom.'
					}
				},
				{ text: '$\\frac{7}{9}$ = $\\frac{14}{18}$', note: 'Top and bottom times 2' },
				{
					text: '$\\frac{5}{6}$ is larger',
					note: '15 parts are more than 14',
					ask: {
						hint: 'All the parts now have the same size. Count them.',
						options: ['They are equal', '$\\frac{7}{9}$ is larger', '$\\frac{5}{6}$ is larger'],
						answer: 2,
						why: '15/18 is more than 14/18. The numbers 7 and 9 are bigger than 5 and 6, but that says nothing about the amount.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'In each line, what was done to the top and to the bottom?',
			problem: 'Make $\\frac{24}{36}$ simple',
			lines: [
				'$\\frac{24}{36}$ = $\\frac{12}{18}$',
				'$\\frac{12}{18}$ = $\\frac{6}{9}$',
				'$\\frac{6}{9}$ = $\\frac{3}{6}$',
				'$\\frac{3}{6}$ = $\\frac{1}{2}$'
			],
			answer: 2,
			fix: '$\\frac{6}{9}$ = $\\frac{2}{3}$',
			why: 'Here 3 was taken away from the top and the bottom. That changes the amount. You must divide both by 3: 6 ÷ 3 = 2 and 9 ÷ 3 = 3.'
		},
		{
			id: 'missing-top',
			type: 'question',
			title: 'Which number is missing?',
			hint: '12 times a whole number is never 18. Make 10/12 simpler first.',
			board: ['10/12 = ?/18'],
			options: ['16', '12', '15', '10'],
			answer: 2,
			why: '10/12 = 5/6, and 5/6 = 15/18, with top and bottom times 3. 16 comes from adding 6 to the top because the bottom grew by 6.'
		},
		{
			id: 'two-books',
			type: 'question',
			title: 'Who read the larger part?',
			hint: 'Write each part as a fraction of that book. Then make both simpler.',
			board: ['Ben has read 45 of 60 pages. Liza has read 56 of 80 pages.'],
			options: [
				'Ben, with 3/4 of it',
				'Liza, with 7/10 of it',
				'Liza, with 56 pages',
				'Both the same part'
			],
			answer: 0,
			why: '45/60 = 3/4 = 15/20, and 56/80 = 7/10 = 14/20. Ben has read a little more of his book. Liza read more pages, but her book is longer.'
		},
		{
			id: 'in-between',
			type: 'question',
			title: 'Which one lies in between?',
			hint: 'Write 1/2 and 3/5 with the bottom 20.',
			board: ['More than $\\frac{1}{2}$, but less than $\\frac{3}{5}$'],
			options: ['$\\frac{2}{5}$', '$\\frac{11}{20}$', '$\\frac{13}{20}$', '$\\frac{2}{3}$'],
			answer: 1,
			why: '1/2 = 10/20 and 3/5 = 12/20, so 11/20 is in the middle. With tenths, 5/10 and 6/10, there seems to be no room, but smaller parts make room.'
		}
	]
} satisfies Lesson;
