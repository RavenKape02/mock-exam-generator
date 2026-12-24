import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/ratio-rates/2-proportion',
	steps: [
		{
			id: 'two-equal-ratios',
			type: 'card',
			title: 'Two ratios that are equal',
			body: [
				'You need 5 calamansi for 2 glasses of juice. For 6 glasses you need 15. Both numbers are 3 times as big, so the two ratios are equal. We call that a **proportion**.',
				'There is a quick test. Multiply across the equal sign: 5 × 6 = 30 and 2 × 15 = 30. If both answers are the same, the ratios are equal.',
				'This is called **cross-multiplying**, because the two lines make an X.'
			],
			board: ['$\\frac{5}{2}$ = $\\frac{15}{6}$', '5 × 6 = 2 × 15']
		},
		{
			id: 'equal-or-not',
			type: 'sort',
			title: 'Are the ratios equal?',
			hint: 'Multiply across. Take the top of one ratio times the bottom of the other, both ways.',
			groups: ['Equal', 'Not equal'],
			items: [
				{ text: '2 : 3 and 8 : 12', group: 0 },
				{ text: '2 : 5 and 4 : 7', group: 1 },
				{ text: '4 : 6 and 6 : 9', group: 0 },
				{ text: '3 : 4 and 9 : 16', group: 1 },
				{ text: '6 : 8 and 9 : 12', group: 0 },
				{ text: '5 : 8 and 10 : 13', group: 1 }
			],
			why: '4/6 and 6/9 are equal, because 4 × 9 and 6 × 6 are both 36. From 2/5 to 4/7 somebody added 2 to both parts. That changes the ratio: 2 × 7 = 14, but 5 × 4 = 20.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the missing one',
			hint: 'First decide what goes on top. Then keep the same order on the other side.',
			problem: '8 notebooks cost ₱180.\nWhat do 14 cost?',
			lines: [
				{
					text: '$\\frac{8}{180}$ = $\\frac{14}{x}$',
					note: 'Notebooks on top and pesos below, on both sides'
				},
				{ text: '8 × x = 180 × 14', note: 'Multiply across' },
				{ text: '8x = 2,520', note: '180 × 14' },
				{ text: 'x = ₱315', note: '2,520 ÷ 8. It is a bit less than ₱360, the price of 16' }
			]
		},
		{
			id: 'puto',
			type: 'solve',
			title: 'How much flour?',
			problem: '3 cups of flour make\n24 pieces of puto.\nHow many cups for 40?',
			lines: [
				{ text: '$\\frac{3}{24}$ = $\\frac{x}{40}$', note: 'Cups on top, pieces below' },
				{
					text: '24x = 120',
					note: '24 × x and 3 × 40',
					ask: {
						hint: 'Draw the X in your mind. Which number is across from x, and which is across from 3?',
						options: ['40x = 72', '3x = 960', '24x = 120'],
						answer: 2,
						why: '24 is across from x, and 3 is across from 40. 40x = 72 multiplies top by top and bottom by bottom, but the lines must cross.'
					}
				},
				{
					text: 'x = 5 cups',
					note: '120 ÷ 24',
					ask: {
						hint: '24x means 24 times x. What undoes that?',
						options: ['x = 5 cups', 'x = 96 cups', 'x = 8 cups'],
						answer: 0,
						why: '120 ÷ 24 = 5. Check: 1 cup makes 8 pieces, and 5 × 8 = 40. 96 takes 24 away, but the 24 is multiplied.'
					}
				}
			]
		},
		{
			id: 'map',
			type: 'solve',
			title: 'Now set it up yourself',
			problem: 'On a map, 6 cm stand for\n9 km. A road is 24 km.\nHow long is it on the map?',
			lines: [
				{
					text: '$\\frac{6}{9}$ = $\\frac{x}{24}$',
					note: 'Map on top, real road below',
					ask: {
						hint: 'x is a number of centimeters. Which other number is in centimeters?',
						options: [
							'$\\frac{6}{9}$ = $\\frac{24}{x}$',
							'$\\frac{6}{9}$ = $\\frac{x}{24}$',
							'$\\frac{6}{24}$ = $\\frac{x}{9}$'
						],
						answer: 1,
						why: 'x and 6 are both centimeters on the map, so both go on top. 9 belongs to the 6, and 24 belongs to the x.'
					}
				},
				{
					text: 'x = 16 cm',
					note: '9x = 6 × 24 = 144',
					ask: {
						hint: 'Multiply across first. Then find one x.',
						options: ['x = 36 cm', 'x = 21 cm', 'x = 144 cm', 'x = 16 cm'],
						answer: 3,
						why: '9x = 144, so x = 16. You get 21 if you add 15 to both numbers, but ratios grow by multiplying. 36 is 24 × 9 ÷ 6, the other way around.'
					}
				}
			]
		},
		{
			id: 'more-means-less',
			type: 'card',
			title: 'When more means less',
			body: [
				'2 workers paint a school fence in 12 hours. How long do 4 workers need? If you cross-multiply, you get 24 hours. More help would make it slower!',
				'So before you set up a proportion, ask: **if one number grows, does the other grow too?** If it shrinks, do not cross-multiply.',
				'Find the whole job instead: 2 × 12 = 24 hours of work. 4 workers share it, so each one works 24 ÷ 4 = 6 hours.'
			],
			board: ['2 workers × 12 h = 24', '4 workers × 6 h = 24']
		},
		{
			id: 'finish-faster',
			type: 'slider',
			title: 'Finish the job in 3 hours',
			hint: 'The whole job is 24 hours of work. Watch what happens to the hours when you add workers.',
			scene: 'level',
			params: {
				input: 'Team',
				inputUnit: 'workers',
				output: 'Time',
				outputUnit: 'hours',
				rule: 'inverse',
				k: 24
			},
			label: 'Workers',
			min: 1,
			max: 12,
			step: 1,
			start: 2,
			accept: { values: [8] },
			why: '24 ÷ 3 = 8 workers. Workers times hours is always 24 here: 2 × 12, 4 × 6, 8 × 3. Twice as many workers need half the time.'
		},
		{
			id: 'which-kind',
			type: 'sort',
			title: 'Does the other one grow?',
			hint: 'Make the first thing twice as big. What happens to the second?',
			groups: ['It grows too', 'It shrinks'],
			items: [
				{ text: 'Kilos of rice, price to pay', group: 0 },
				{ text: 'Speed, time for one trip', group: 1 },
				{ text: 'Liters of gas, distance', group: 0 },
				{ text: 'Taps, time to fill one tank', group: 1 },
				{ text: 'People, days the rice lasts', group: 1 },
				{ text: 'Pages, time to read them', group: 0 }
			],
			why: 'More kilos cost more, so a proportion works. But if you drive faster, the same trip takes less time. There you find the whole first and then share it.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Look at what each number counts. Is the order the same on both sides?',
			problem: '6 eggs make 15 pancakes.\nHow many eggs for 40?',
			lines: ['$\\frac{6}{15}$ = $\\frac{40}{x}$', '6x = 15 × 40', '6x = 600', 'x = 100'],
			answer: 0,
			fix: '$\\frac{6}{15}$ = $\\frac{x}{40}$',
			why: 'The left side has eggs on top, so the right side needs eggs on top as well, and that is x. Then 15x = 240 and x = 16. 100 eggs for 40 pancakes makes no sense.'
		},
		{
			id: 'tree-shadow',
			type: 'question',
			title: 'How tall is the tree?',
			hint: 'At the same time of day, twice the height makes twice the shadow.',
			board: ['A 2 m post has a shadow of 3 m. At the same time, a tree has a shadow of 18 m.'],
			options: ['17 m', '12 m', '27 m', '9 m'],
			answer: 1,
			why: 'Height over shadow: 2/3 = x/18, so 3x = 36 and x = 12. You get 17 if you take 1 m away because the post is 1 m shorter than its shadow. 27 is taller than the shadow, so it cannot be right.'
		},
		{
			id: 'rice-lasts',
			type: 'question',
			title: 'How long does it last now?',
			hint: 'Will the rice last longer or shorter with one more person?',
			board: [
				'A sack of rice lasts 5 people 12 days. Then a cousin moves in, so there are 6 people.'
			],
			options: ['14.4 days', '11 days', '2 days', '10 days'],
			answer: 3,
			why: 'The sack holds 5 × 12 = 60 portions for one day, and 60 ÷ 6 = 10. With 14.4 the rice lasts longer for more people. One more person does not simply mean one day less.'
		},
		{
			id: 'who-walks',
			type: 'question',
			title: 'How many ride to school?',
			hint: 'The question is not about the 3. How many of every 8 students ride?',
			board: ['In a school, 3 of every 8 students walk. The others ride. There are 360 students.'],
			options: ['225', '135', '216', '600'],
			answer: 0,
			why: '5 of every 8 ride: 5/8 = x/360, so 8x = 1,800 and x = 225. 135 is the number who walk. 600 is 360 × 5 ÷ 3, but the 360 students are all 8 parts, not 3.'
		}
	]
} satisfies Lesson;
