import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/math/fractions-decimals-percent/3-work-with-fractions',
	steps: [
		{
			id: 'same-size-first',
			type: 'card',
			title: 'Add parts of one size',
			picture: {
				alt: 'Two bars of the same length. The upper one is cut into 6 parts and 5 are shaded. The lower one is cut into 2 parts and 1 is shaded.',
				scene: 'fraction-bar',
				value: 5,
				params: { parts: 6, compare: '1/2' }
			},
			body: [
				'You eat 1/2 of a bibingka and your sister eats 1/3. How much is gone? Halves and thirds have different sizes, so you cannot count them together yet.',
				'Cut everything into sixths, because 6 is a multiple of 2 and of 3. Your half is 3/6 and her third is 2/6. Together that is 5/6.',
				'The **bottom** only names the size of the parts, so it stays. Add or subtract only the **tops**.'
			],
			board: [
				'$\\frac{1}{2}$ + $\\frac{1}{3}$',
				'= $\\frac{3}{6}$ + $\\frac{2}{6}$ = $\\frac{5}{6}$'
			]
		},
		{
			id: 'shade-the-sum',
			type: 'slider',
			title: 'Shade 2/3 + 1/4',
			hint: 'The lower bar shows 2/3. How many small parts is that? How many are 1/4 of 12?',
			scene: 'fraction-bar',
			params: { parts: 12, compare: '2/3' },
			label: 'Parts shaded',
			min: 0,
			max: 12,
			step: 1,
			start: 2,
			accept: { values: [11] },
			why: '2/3 is 8 of the 12 parts, and 1/4 is 3 of them. 8 + 3 = 11, so the sum is 11/12. Adding tops and bottoms gives 3/7, which is even less than 2/3.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: trade one whole',
			hint: 'You cannot take 8 parts from 3 parts. Where can you get more parts?',
			problem:
				'A rope is 5\u00a0\u00a0$\\frac{1}{4}$ m.\nCut off 2\u00a0\u00a0$\\frac{2}{3}$ m.\nWhat is left?',
			lines: [
				{
					text: '5\u00a0\u00a0$\\frac{1}{4}$ = 5 + $\\frac{1}{4}$',
					note: 'A **mixed number**: wholes and a part'
				},
				{
					text: '(5\u00a0\u00a0$\\frac{3}{12}$) − (2\u00a0\u00a0$\\frac{8}{12}$)',
					note: 'Use twelfths. Brackets keep each number together'
				},
				{
					text: '(4\u00a0\u00a0$\\frac{15}{12}$) − (2\u00a0\u00a0$\\frac{8}{12}$)',
					note: 'Trade 1 of the 5 wholes for 12 more twelfths: 12 + 3 = 15'
				},
				{
					text: '2\u00a0\u00a0$\\frac{7}{12}$ m',
					note: 'Wholes: 4 − 2. Twelfths: 15 − 8'
				}
			]
		},
		{
			id: 'study-time',
			type: 'solve',
			title: 'How long did she study?',
			problem:
				'Saturday: 1\u00a0\u00a0$\\frac{2}{3}$ hours\nSunday: 2\u00a0\u00a0$\\frac{3}{4}$ hours',
			lines: [
				{ text: '1 + 2 = 3 whole hours', note: 'Add the wholes' },
				{
					text: '$\\frac{8}{12}$ + $\\frac{9}{12}$ = $\\frac{17}{12}$',
					note: 'Write 2/3 and 3/4 in twelfths, then add the tops',
					ask: {
						hint: 'Change 2/3 and 3/4 into twelfths. Then add only the tops.',
						options: [
							'$\\frac{2}{3}$ + $\\frac{3}{4}$ = $\\frac{5}{7}$',
							'$\\frac{8}{12}$ + $\\frac{9}{12}$ = $\\frac{17}{24}$',
							'$\\frac{8}{12}$ + $\\frac{9}{12}$ = $\\frac{17}{12}$'
						],
						answer: 2,
						why: '8 twelfths and 9 twelfths are 17 twelfths. The parts are still twelfths, so the bottom does not become 24. And both fractions are more than 1/2, so the sum must be more than 1.'
					}
				},
				{
					text: '4\u00a0\u00a0$\\frac{5}{12}$ hours',
					note: '17/12 is 1 whole and 5/12, and 3 + 1 = 4',
					ask: {
						hint: '12 twelfths make one more whole hour. How many twelfths are left?',
						options: [
							'3\u00a0\u00a0$\\frac{5}{12}$ hours',
							'4\u00a0\u00a0$\\frac{5}{12}$ hours',
							'4\u00a0\u00a0$\\frac{7}{12}$ hours'
						],
						answer: 1,
						why: '17 − 12 = 5, so 5/12 is left, and the new whole goes to the other 3. With 3\u00a0\u00a05/12 you lose that hour. Check: 1 h 40 min and 2 h 45 min are 4 h 25 min.'
					}
				}
			]
		},
		{
			id: 'part-of-a-part',
			type: 'card',
			title: 'Multiply: a part of a part',
			picture: {
				alt: 'A rectangle cut into 5 columns and 3 rows, so 15 small boxes. The boxes in the first 4 columns of the upper 2 rows have a dot.',
				draw: [
					{
						line: [
							[5, 20],
							[95, 20],
							[95, 80],
							[5, 80]
						],
						closed: true
					},
					{
						line: [
							[23, 20],
							[23, 80]
						],
						soft: true
					},
					{
						line: [
							[41, 20],
							[41, 80]
						],
						soft: true
					},
					{
						line: [
							[59, 20],
							[59, 80]
						],
						soft: true
					},
					{
						line: [
							[77, 20],
							[77, 80]
						],
						soft: true
					},
					{
						line: [
							[5, 40],
							[95, 40]
						],
						soft: true
					},
					{
						line: [
							[5, 60],
							[95, 60]
						],
						soft: true
					},
					{ circle: [14, 30, 4], filled: true },
					{ circle: [32, 30, 4], filled: true },
					{ circle: [50, 30, 4], filled: true },
					{ circle: [68, 30, 4], filled: true },
					{ circle: [14, 50, 4], filled: true },
					{ circle: [32, 50, 4], filled: true },
					{ circle: [50, 50, 4], filled: true },
					{ circle: [68, 50, 4], filled: true }
				]
			},
			body: [
				'A family plants 4/5 of its field, and 2/3 of that part is palay. Cut the field into 5 columns and 3 rows: 15 boxes. The palay fills 4 columns and 2 rows, so 8 boxes: 8/15.',
				'So **of** means ×. Multiply top by top and bottom by bottom. The bottoms do not have to be the same.',
				'When a top and a bottom share a factor, divide both by it first. The numbers stay small.'
			],
			board: ['($\\frac{2}{3}$) × ($\\frac{4}{5}$) = $\\frac{8}{15}$']
		},
		{
			id: 'smaller-recipe',
			type: 'solve',
			title: 'Make a smaller recipe',
			problem:
				'Puto needs 3\u00a0\u00a0$\\frac{3}{4}$ cups of flour.\nMake $\\frac{2}{3}$ of the recipe.',
			lines: [
				{
					text: '3\u00a0\u00a0$\\frac{3}{4}$ = $\\frac{15}{4}$',
					note: '3 wholes are 12 fourths, and 12 + 3 = 15',
					ask: {
						hint: 'How many fourths are in 3 whole cups? Then add the 3 fourths.',
						options: [
							'3\u00a0\u00a0$\\frac{3}{4}$ = $\\frac{15}{4}$',
							'3\u00a0\u00a0$\\frac{3}{4}$ = $\\frac{9}{4}$',
							'3\u00a0\u00a0$\\frac{3}{4}$ = $\\frac{33}{4}$'
						],
						answer: 0,
						why: '3 × 4 + 3 = 15 fourths. You get 9/4 if you multiply the 3 by the 3/4, but a mixed number adds them.'
					}
				},
				{
					text: '($\\frac{15}{4}$) × ($\\frac{2}{3}$) = $\\frac{5}{2}$',
					note: '15 and 3 share 3, and 2 and 4 share 2'
				},
				{
					text: '2\u00a0\u00a0$\\frac{1}{2}$ cups',
					note: '5 halves are 2 wholes and 1 half',
					ask: {
						hint: 'How many whole cups are in 5 halves?',
						options: [
							'5\u00a0\u00a0$\\frac{1}{2}$ cups',
							'3\u00a0\u00a0$\\frac{1}{2}$ cups',
							'2\u00a0\u00a0$\\frac{1}{2}$ cups'
						],
						answer: 2,
						why: '5 ÷ 2 is 2, and 1 half is left. You get 3\u00a0\u00a01/2 if you take 2/3 of the 3/4 only, but the 3 whole cups must shrink too.'
					}
				}
			]
		},
		{
			id: 'how-many-fit',
			type: 'card',
			title: 'Divide: how many fit?',
			picture: {
				alt: 'A line of 3 meters, cut into fourths. Curved marks group the fourths in threes.',
				draw: [
					{
						line: [
							[5, 55],
							[95, 55]
						]
					},
					{
						line: [
							[5, 48],
							[5, 62]
						]
					},
					{
						line: [
							[35, 48],
							[35, 62]
						]
					},
					{
						line: [
							[65, 48],
							[65, 62]
						]
					},
					{
						line: [
							[95, 48],
							[95, 62]
						]
					},
					{
						line: [
							[12.5, 52],
							[12.5, 58]
						],
						soft: true
					},
					{
						line: [
							[20, 52],
							[20, 58]
						],
						soft: true
					},
					{
						line: [
							[27.5, 52],
							[27.5, 58]
						],
						soft: true
					},
					{
						line: [
							[42.5, 52],
							[42.5, 58]
						],
						soft: true
					},
					{
						line: [
							[50, 52],
							[50, 58]
						],
						soft: true
					},
					{
						line: [
							[57.5, 52],
							[57.5, 58]
						],
						soft: true
					},
					{
						line: [
							[72.5, 52],
							[72.5, 58]
						],
						soft: true
					},
					{
						line: [
							[80, 52],
							[80, 58]
						],
						soft: true
					},
					{
						line: [
							[87.5, 52],
							[87.5, 58]
						],
						soft: true
					},
					{ arc: [16.25, 46, 10.5, 180, 360] },
					{ arc: [38.75, 46, 10.5, 180, 360] },
					{ arc: [61.25, 46, 10.5, 180, 360] },
					{ arc: [83.75, 46, 10.5, 180, 360] },
					{ label: '0', at: [5, 72], soft: true },
					{ label: '1 m', at: [35, 72], soft: true },
					{ label: '2 m', at: [65, 72], soft: true },
					{ label: '3 m', at: [94, 72], soft: true }
				]
			},
			body: [
				'How many ribbons of 3/4 m can you cut from 3 m? There are 3 × 4 = 12 fourths, and each ribbon takes 3 of them. So 12 ÷ 3 = 4 ribbons.',
				'You did × 4 and then ÷ 3. That is the same as multiplying by 4/3, the **second** fraction upside down. So to divide, flip the second fraction and multiply.'
			],
			board: ['3 ÷ ($\\frac{3}{4}$) = 3 × ($\\frac{4}{3}$) = 4']
		},
		{
			id: 'rope-pieces',
			type: 'solve',
			title: 'Cut the rope into pieces',
			problem:
				'A rope is 4\u00a0\u00a0$\\frac{1}{2}$ m.\nEach piece is $\\frac{3}{8}$ m.\nHow many pieces?',
			lines: [
				{ text: '($\\frac{9}{2}$) ÷ ($\\frac{3}{8}$)', note: '4 wholes and 1 half are 9 halves' },
				{
					text: '($\\frac{9}{2}$) × ($\\frac{8}{3}$)',
					note: 'Flip the second one and multiply',
					ask: {
						hint: 'Which of the two fractions is the size of one piece? Only that one is flipped.',
						options: [
							'($\\frac{2}{9}$) × ($\\frac{3}{8}$)',
							'($\\frac{9}{2}$) × ($\\frac{8}{3}$)',
							'($\\frac{2}{9}$) × ($\\frac{8}{3}$)',
							'($\\frac{9}{2}$) × ($\\frac{3}{8}$)'
						],
						answer: 1,
						why: 'The rope stays 9/2 and the piece 3/8 turns into 8/3. If you flip the first one or both, you no longer ask how many pieces fit into the rope.'
					}
				},
				{
					text: '12 pieces',
					note: '9 ÷ 3 = 3 and 8 ÷ 2 = 4, then 3 × 4',
					ask: {
						hint: 'Divide a top and a bottom by the same number first: 9 and 3, then 8 and 2.',
						options: ['12 pieces', '24 pieces', '3 pieces'],
						answer: 0,
						why: '72 ÷ 6 = 12. It is right that 12 is more than 4\u00a0\u00a01/2: each piece is shorter than 1 m, so more of them fit.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'In each line, look at the bottoms. Do they do what they should?',
			problem: '6 − (2\u00a0\u00a0$\\frac{3}{8}$) + $\\frac{1}{4}$',
			lines: [
				'6 = 5\u00a0\u00a0$\\frac{8}{8}$',
				'(5\u00a0\u00a0$\\frac{8}{8}$) − (2\u00a0\u00a0$\\frac{3}{8}$) = 3\u00a0\u00a0$\\frac{5}{8}$',
				'$\\frac{5}{8}$ + $\\frac{1}{4}$ = $\\frac{6}{12}$',
				'3\u00a0\u00a0$\\frac{6}{12}$ = 3\u00a0\u00a0$\\frac{1}{2}$'
			],
			answer: 2,
			fix: '$\\frac{5}{8}$ + $\\frac{2}{8}$ = $\\frac{7}{8}$',
			why: 'Here tops and bottoms were added. 6/12 is 1/2, less than the 5/8 you started with, so it cannot be right. The correct result is 3\u00a0\u00a07/8.'
		},
		{
			id: 'water-left',
			type: 'question',
			title: 'How full is the tank now?',
			hint: 'If they use 2/5 of the water, what part of the water stays?',
			board: ['A tank is $\\frac{3}{4}$ full. The family uses $\\frac{2}{5}$ of that water.'],
			options: ['$\\frac{7}{20}$', '$\\frac{3}{10}$', '$\\frac{3}{5}$', '$\\frac{9}{20}$'],
			answer: 3,
			why: '3/5 of the water stays, and (3/5) × (3/4) = 9/20. You get 7/20 from 3/4 − 2/5, but they used 2/5 of the water, not of the tank. 3/10 is the part they used.'
		},
		{
			id: 'full-packs',
			type: 'question',
			title: 'How many full packs?',
			hint: 'You ask how many times 3/8 fits into 5. Which operation is that?',
			board: ['A baker has 5 kg of dough. One pack of pandesal needs $\\frac{3}{8}$ kg.'],
			options: ['14 packs', '13 packs', '1 pack', '40 packs'],
			answer: 1,
			why: '5 ÷ (3/8) = 5 × (8/3) = 40/3, and that is 13\u00a0\u00a01/3. The last bit of dough is not enough for a 14th pack. You get only 1 pack if you multiply 5 by 3/8.'
		},
		{
			id: 'largest-answer',
			type: 'question',
			title: 'Which answer is largest?',
			hint: 'You do not have to work them all out. Which ones make 12 larger, and which one by the most?',
			board: ['Each one uses 12 and the fraction $\\frac{3}{4}$.'],
			options: [
				'12 + ($\\frac{3}{4}$)',
				'12 × ($\\frac{3}{4}$)',
				'12 ÷ ($\\frac{3}{4}$)',
				'12 − ($\\frac{3}{4}$)'
			],
			answer: 2,
			why: '12 ÷ (3/4) = 12 × (4/3) = 16. Parts smaller than 1 fit more than 12 times. But 12 × (3/4) is only a part of 12, so it is 9.'
		}
	]
} satisfies Lesson;
