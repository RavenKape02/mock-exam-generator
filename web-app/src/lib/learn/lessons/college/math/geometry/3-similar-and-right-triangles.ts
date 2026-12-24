import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/geometry/3-similar-and-right-triangles',
	steps: [
		{
			id: 'same-shape',
			type: 'card',
			title: 'Same shape, other size',
			picture: {
				alt: 'Two triangles of the same shape. The small one has sides of 4, 5 and 6. The big one has sides of 8, 10 and 12.',
				draw: [
					{
						line: [
							[5, 72],
							[31.4, 72],
							[14.9, 57.4]
						],
						closed: true
					},
					{
						line: [
							[41, 72],
							[93.8, 72],
							[60.8, 42.9]
						],
						closed: true
					},
					{ label: '4', at: [5, 61] },
					{ label: '5', at: [28, 61.5] },
					{ label: '6', at: [18, 81] },
					{ label: '8', at: [43, 56] },
					{ label: '10', at: [86, 56] },
					{ label: '12', at: [67, 81] }
				]
			},
			board: ['$\\frac{8}{4}$ = $\\frac{10}{5}$ = $\\frac{12}{6}$ = 2'],
			body: [
				'Two triangles with the same angles have the same shape. They are **similar**, and two pairs of equal angles are enough to know it.',
				'Then every side grows by the same number, k. Here 6 becomes 12, so k = 2. The 4 becomes 8 and the 5 becomes 10.',
				'**Matching sides** lie across from equal angles. Always pair those.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: use the shadows',
			hint: 'Put height over shadow on both sides.',
			picture: {
				alt: 'A student 1.6 meters tall with a shadow of 2 meters, and a flagpole of height h with a shadow of 10 meters. The sun makes the same angle with the ground for both.',
				draw: [
					{
						line: [
							[6, 80],
							[17, 80],
							[17, 71.2]
						],
						closed: true
					},
					{
						line: [
							[34, 80],
							[89, 80],
							[89, 36]
						],
						closed: true
					},
					{ right: [89, 80, -90] },
					{ label: '1.6 m', at: [30, 71] },
					{ label: '2 m', at: [12, 89] },
					{ label: '10 m', at: [61, 89] },
					{ label: 'h', at: [95.5, 58] }
				]
			},
			problem: 'How tall is the flagpole?',
			lines: [
				{
					text: 'The triangles are similar',
					note: 'Both have a right angle, and the sun has the same slant for both'
				},
				{ text: '$\\frac{h}{10}$ = $\\frac{1.6}{2}$', note: 'Height over shadow, two times' },
				{ text: '$\\frac{h}{10}$ = 0.8', note: 'Divide 1.6 by 2' },
				{ text: 'h = 8 m', note: 'Multiply both sides by 10' }
			]
		},
		{
			id: 'inside',
			type: 'solve',
			title: 'One triangle inside another',
			picture: {
				alt: 'A triangle A B C. The line D E inside it is parallel to the base B C. A D is 4, D B is 6, D E is 5 and the base is x.',
				draw: [
					{
						line: [
							[40, 26.3],
							[8, 84],
							[90.5, 84]
						],
						closed: true
					},
					{
						line: [
							[27.2, 49.4],
							[60.2, 49.4]
						]
					},
					{ label: 'A', at: [40, 18] },
					{ label: 'B', at: [5, 93] },
					{ label: 'C', at: [94, 93] },
					{ label: 'D', at: [20, 47] },
					{ label: 'E', at: [67, 47] },
					{ label: '4', at: [27, 36] },
					{ label: '6', at: [11.5, 65] },
					{ label: '5', at: [43.5, 57] },
					{ label: 'x', at: [49, 93] }
				]
			},
			problem: 'DE and BC are parallel.\nHow long is x?',
			lines: [
				{
					text: 'ADE and ABC are similar',
					note: 'They share the angle at A, and parallel lines make the other angles equal'
				},
				{
					text: '$\\frac{x}{5}$ = $\\frac{10}{4}$',
					note: 'Big over small, two times',
					ask: {
						hint: 'x is a side of the big triangle. How long is the whole side from A to B?',
						options: [
							'$\\frac{x}{5}$ = $\\frac{6}{4}$',
							'$\\frac{x}{5}$ = $\\frac{4}{10}$',
							'$\\frac{x}{5}$ = $\\frac{10}{4}$'
						],
						answer: 2,
						why: 'The side of the big triangle is all of AB: 4 + 6 = 10. The 6 is only the lower part, not a side of a triangle.'
					}
				},
				{
					text: 'x = 12.5',
					note: '5 · 2.5',
					ask: {
						hint: 'How many times as long is the big triangle? Do the same to the 5.',
						options: ['x = 2', 'x = 12.5', 'x = 7.5', 'x = 11'],
						answer: 1,
						why: 'k is 10/4 = 2.5, and 5 · 2.5 = 12.5. The 7.5 uses the 6 in place of the 10, and 11 adds 6 in place of multiplying.'
					}
				}
			]
		},
		{
			id: 'area-k',
			type: 'card',
			title: 'Area grows faster',
			picture: {
				alt: 'A big triangle cut into four equal small triangles by lines that join the middles of its sides.',
				draw: [
					{
						line: [
							[10, 84],
							[90, 84],
							[36, 16]
						],
						closed: true
					},
					{
						line: [
							[23, 50],
							[63, 50],
							[50, 84]
						],
						closed: true,
						soft: true
					}
				]
			},
			board: ['Sides: × k', 'Area: × k^2'],
			body: [
				'Double every side and four small triangles fit inside. So with k = 2, the area is 2 · 2 = 4 times as big.',
				'The area grows by **k²**, because both the base and the height grow by k. This is true for all similar shapes, such as a photo and a bigger print of it.'
			]
		},
		{
			id: 'two-lots',
			type: 'question',
			title: 'How big is the large lot?',
			hint: 'Find k first. How many times do you use it for an area?',
			picture: {
				alt: 'Two lots of the same shape. A side of the small one is 6 meters, and the matching side of the large one is 10 meters. The small lot has an area of 27 square meters.',
				draw: [
					{
						line: [
							[6, 80],
							[36, 80],
							[30, 50],
							[10, 56]
						],
						closed: true
					},
					{
						line: [
							[44, 80],
							[94, 80],
							[84, 30],
							[50.7, 40]
						],
						closed: true
					},
					{ label: '6 m', at: [21, 89] },
					{ label: '10 m', at: [69, 89] },
					{ label: '27 m²', at: [21, 67] },
					{ label: '?', at: [70, 59] }
				]
			},
			board: ['The lots are similar.'],
			options: ['75 m^2', '45 m^2', '31 m^2', '125 m^2'],
			answer: 0,
			why: 'k = 10/6 = 5/3, so the area grows by 25/9: 27 · (25/9) = 75. The 45 m^2 uses k only once, which works for a side but not for an area.'
		},
		{
			id: 'squares',
			type: 'card',
			title: 'Squares on the sides',
			picture: {
				alt: 'A right triangle with a square drawn on each side. The squares have areas of 9, 16 and 25.',
				draw: [
					{
						line: [
							[33.2, 62.8],
							[66.8, 62.8],
							[33.2, 37.6]
						],
						closed: true
					},
					{ right: [33.2, 62.8, 0] },
					{
						line: [
							[33.2, 62.8],
							[8, 62.8],
							[8, 37.6],
							[33.2, 37.6]
						],
						soft: true
					},
					{
						line: [
							[33.2, 62.8],
							[33.2, 96.4],
							[66.8, 96.4],
							[66.8, 62.8]
						],
						soft: true
					},
					{
						line: [
							[66.8, 62.8],
							[92, 29.2],
							[58.4, 4],
							[33.2, 37.6]
						],
						soft: true
					},
					{ label: '9', at: [20.6, 50.2] },
					{ label: '16', at: [50, 79.6] },
					{ label: '25', at: [62.6, 33.4] }
				]
			},
			board: ['a^2 + b^2 = c^2'],
			body: [
				'Draw a square on each side of a right triangle. The two small ones together are as big as the large one: 9 + 16 = 25.',
				'This is the **Pythagorean theorem**. The c is always the longest side, the **hypotenuse**, across from the right angle.',
				'Three whole numbers that fit are a **triple**. Learn 3-4-5, 5-12-13, 8-15-17 and 7-24-25, and their multiples such as 6-8-10.'
			]
		},
		{
			id: 'cable',
			type: 'solve',
			title: 'How high does it reach?',
			picture: {
				alt: 'A post that stands straight up. A tight cable of 25 meters goes from its top to the ground, 7 meters from the foot of the post. The height is h.',
				draw: [
					{
						line: [
							[34, 87],
							[57.1, 87],
							[57.1, 7.8]
						],
						closed: true
					},
					{ right: [57.1, 87, -90] },
					{ label: '7 m', at: [46, 95] },
					{ label: '25 m', at: [33, 46] },
					{ label: 'h', at: [64, 48] }
				]
			},
			problem: 'Find h.',
			lines: [
				{
					text: '7^2 + h^2 = 25^2',
					note: 'The cable is the longest side',
					ask: {
						hint: 'Which side is across from the right angle?',
						options: ['7^2 + 25^2 = h^2', '7^2 + h^2 = 25^2', '7 + h = 25'],
						answer: 1,
						why: 'The 25 lies across from the right angle, so it stands alone as c. h is one of the two short sides.'
					}
				},
				{ text: 'h^2 = 625 − 49 = 576', note: 'Take 49 from both sides' },
				{
					text: 'h = 24 m',
					note: '24 · 24 = 576',
					ask: {
						hint: 'Do you know a triple with 7 and 25?',
						options: ['h = 18 m', 'h = 26 m', 'h = 288 m', 'h = 24 m'],
						answer: 3,
						why: 'It is the triple 7-24-25. The 18 takes 7 from 25 without squares, and 288 is half of 576, not its root.'
					}
				}
			]
		},
		{
			id: 'triple-card',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'The two short sides are 15 and 20. How long is the longest side?',
			back: '25',
			note: '15 and 20 are 5 times 3 and 4, so the third side is 5 times 5. Look for a triple before you square big numbers.'
		},
		{
			id: 'right-or-not',
			type: 'sort',
			title: 'Is it a right triangle?',
			hint: 'Square the two short sides and add. Do you get the square of the longest?',
			groups: ['Right triangle', 'Not a right one'],
			items: [
				{ text: '10, 24, 26', group: 0 },
				{ text: '5, 6, 7', group: 1 },
				{ text: '9, 40, 41', group: 0 },
				{ text: '4, 5, 6', group: 1 },
				{ text: '8, 12, 14', group: 1 },
				{ text: '9, 12, 15', group: 0 }
			],
			why: '10,\u00a024,\u00a026 is 2 times 5-12-13, and 9,\u00a012,\u00a015 is 3 times 3-4-5. For 9,\u00a040,\u00a041: 81 + 1,600 = 1,681, which is 41^2. For 8,\u00a012,\u00a014: 64 + 144 = 208, not 196.'
		},
		{
			id: 'boat-trip',
			type: 'question',
			title: 'How far from the start?',
			hint: 'Make one big right triangle. How far east is the boat in all, and how far north?',
			picture: {
				alt: 'The path of a boat: 9 kilometers east, then 12 kilometers north, then 7 kilometers east. A dashed line joins the start and the end.',
				draw: [
					{
						line: [
							[9, 80],
							[54, 80],
							[54, 20],
							[89, 20]
						]
					},
					{
						line: [
							[9, 80],
							[89, 20]
						],
						dashed: true,
						soft: true
					},
					{ circle: [9, 80, 1.8], filled: true },
					{ circle: [89, 20, 1.8], filled: true },
					{ label: '9 km', at: [31, 89] },
					{ label: '12 km', at: [68, 62] },
					{ label: '7 km', at: [71, 11] }
				]
			},
			board: ['How long is the dashed line?'],
			options: ['28 km', '22 km', '20 km', '400 km'],
			answer: 2,
			why: 'East: 9 + 7 = 16. North: 12. So 16^2 + 12^2 = 400, and √400 = 20. That is 4 times 3-4-5. The 22 km is 15 + 7, which bends the straight line.'
		},
		{
			id: 'street-light',
			type: 'question',
			title: 'How long is the shadow?',
			hint: 'The big triangle has the light at its top. Its base is 9 + s.',
			picture: {
				alt: 'A street light 6 meters high. A person 1.5 meters tall stands 9 meters from it. The light goes past the top of the head to the end of the shadow. The shadow s begins at the feet.',
				draw: [
					{
						line: [
							[8, 72],
							[8, 30],
							[92, 72]
						],
						closed: true
					},
					{
						line: [
							[71, 72],
							[71, 61.5]
						]
					},
					{ label: '6 m', at: [18, 61] },
					{ label: '1.5 m', at: [73, 52] },
					{ label: '9 m', at: [39.5, 81] },
					{ label: 's', at: [81.5, 81] }
				]
			},
			options: ['2.25 m', '4 m', '36 m', '3 m'],
			answer: 3,
			why: 's/1.5 = (9 + s)/6 gives 6s = 13.5 + 1.5s, so s = 3. Check: 12 m is 4 times 3 m, and 6 m is 4 times 1.5 m. The 2.25 m forgets that the big base includes the shadow.'
		}
	]
} satisfies Lesson;
