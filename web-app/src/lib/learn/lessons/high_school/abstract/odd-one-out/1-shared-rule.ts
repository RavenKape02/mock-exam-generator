import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/odd-one-out/1-shared-rule',
	steps: [
		{
			id: 'one-breaks-it',
			type: 'card',
			title: 'One breaks the rule',
			picture: {
				alt: 'Four shapes. A is a square, B is a triangle, C is a circle and D is a pentagon.',
				draw: [
					{
						line: [
							[16, 6],
							[44, 6],
							[44, 34],
							[16, 34]
						],
						closed: true
					},
					{
						line: [
							[80, 6],
							[95.6, 33],
							[64.4, 33]
						],
						closed: true
					},
					{
						circle: [30, 74, 15]
					},
					{
						line: [
							[80, 59],
							[95.2, 70.1],
							[89.4, 87.9],
							[70.6, 87.9],
							[64.8, 70.1]
						],
						closed: true
					},
					{
						label: 'A',
						at: [6, 20]
					},
					{
						label: 'B',
						at: [56, 20]
					},
					{
						label: 'C',
						at: [6, 74]
					},
					{
						label: 'D',
						at: [56, 74]
					}
				]
			},
			body: [
				'Three of these shapes share a rule: they have straight sides. C has none, so C is the odd one out.',
				'Do not just pick the one that looks strange. First find what the others share. Then see which one breaks it.'
			]
		},
		{
			id: 'half-filled',
			type: 'pattern',
			title: 'Which one breaks the rule?',
			hint: 'The four shapes are all different, so shape is not the rule. What else can you check?',
			frames: [],
			columns: 1,
			options: [
				{
					alt: 'A triangle, with its left half filled',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 78,
							shade: 'half'
						}
					]
				},
				{
					alt: 'A star, completely filled',
					shapes: [
						{
							kind: 'star',
							x: 50,
							y: 53,
							size: 78,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A hexagon, with its left half filled',
					shapes: [
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 78,
							shade: 'half'
						}
					]
				},
				{
					alt: 'A square, with its left half filled',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 62,
							shade: 'half'
						}
					]
				}
			],
			answer: 1,
			why: 'Three shapes are filled only on the left half. The star is filled all the way. The rule is about shading, not shape.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: check one by one',
			picture: {
				alt: 'Four pictures. A is a square with 3 dots, B is a circle with 3 dots, C is a square with 4 dots and D is a circle with 3 dots.',
				draw: [
					{
						line: [
							[16, 6],
							[48, 6],
							[48, 38],
							[16, 38]
						],
						closed: true
					},
					{
						circle: [80, 22, 17]
					},
					{
						line: [
							[16, 58],
							[48, 58],
							[48, 90],
							[16, 90]
						],
						closed: true
					},
					{
						circle: [80, 74, 17]
					},
					{
						circle: [24, 30, 1.8],
						filled: true
					},
					{
						circle: [32, 15, 1.8],
						filled: true
					},
					{
						circle: [40, 30, 1.8],
						filled: true
					},
					{
						circle: [74, 17, 1.8],
						filled: true
					},
					{
						circle: [86, 17, 1.8],
						filled: true
					},
					{
						circle: [80, 29, 1.8],
						filled: true
					},
					{
						circle: [24, 66, 1.8],
						filled: true
					},
					{
						circle: [40, 66, 1.8],
						filled: true
					},
					{
						circle: [24, 82, 1.8],
						filled: true
					},
					{
						circle: [40, 82, 1.8],
						filled: true
					},
					{
						circle: [80, 65, 1.8],
						filled: true
					},
					{
						circle: [73, 79, 1.8],
						filled: true
					},
					{
						circle: [87, 79, 1.8],
						filled: true
					},
					{
						label: 'A',
						at: [6, 22]
					},
					{
						label: 'B',
						at: [57, 22]
					},
					{
						label: 'C',
						at: [6, 74]
					},
					{
						label: 'D',
						at: [57, 74]
					}
				]
			},
			hint: 'A rule must fit three pictures and leave out one.',
			problem: 'Which is the odd one out?',
			lines: [
				{
					text: 'Shape: 2 squares, 2 circles',
					note: 'Two and two. This does not leave out just one'
				},
				{
					text: 'Size: all about the same',
					note: 'Nobody breaks this, so go on'
				},
				{
					text: 'Dots: 3, 3, 4, 3',
					note: 'Three pictures share “3 dots”'
				},
				{
					text: 'The odd one is C',
					note: 'Only C breaks the rule'
				}
			]
		},
		{
			id: 'dots-and-sides',
			type: 'sort',
			title: 'Do dots and sides match?',
			hint: 'Count the sides of the shape. Then count the dots inside.',
			groups: ['They match', 'No match'],
			items: [
				{
					cell: {
						alt: 'An empty triangle with 3 dots inside',
						shapes: [
							{
								kind: 'triangle',
								x: 50,
								y: 57,
								size: 100
							},
							{
								kind: 'dot',
								x: 50,
								y: 38,
								size: 13
							},
							{
								kind: 'dot',
								x: 37,
								y: 67,
								size: 13
							},
							{
								kind: 'dot',
								x: 63,
								y: 67,
								size: 13
							}
						]
					},
					group: 0
				},
				{
					cell: {
						alt: 'An empty pentagon with 4 dots inside',
						shapes: [
							{
								kind: 'pentagon',
								x: 50,
								y: 53,
								size: 92
							},
							{
								kind: 'dot',
								x: 38,
								y: 42,
								size: 13
							},
							{
								kind: 'dot',
								x: 62,
								y: 42,
								size: 13
							},
							{
								kind: 'dot',
								x: 38,
								y: 68,
								size: 13
							},
							{
								kind: 'dot',
								x: 62,
								y: 68,
								size: 13
							}
						]
					},
					group: 1
				},
				{
					cell: {
						alt: 'An empty square with 4 dots inside',
						shapes: [
							{
								kind: 'square',
								x: 50,
								y: 50,
								size: 80
							},
							{
								kind: 'dot',
								x: 34,
								y: 34,
								size: 13
							},
							{
								kind: 'dot',
								x: 66,
								y: 34,
								size: 13
							},
							{
								kind: 'dot',
								x: 34,
								y: 66,
								size: 13
							},
							{
								kind: 'dot',
								x: 66,
								y: 66,
								size: 13
							}
						]
					},
					group: 0
				},
				{
					cell: {
						alt: 'An empty triangle with 4 dots inside',
						shapes: [
							{
								kind: 'triangle',
								x: 50,
								y: 57,
								size: 100
							},
							{
								kind: 'dot',
								x: 50,
								y: 36,
								size: 13
							},
							{
								kind: 'dot',
								x: 32,
								y: 68,
								size: 13
							},
							{
								kind: 'dot',
								x: 50,
								y: 68,
								size: 13
							},
							{
								kind: 'dot',
								x: 68,
								y: 68,
								size: 13
							}
						]
					},
					group: 1
				},
				{
					cell: {
						alt: 'An empty pentagon with 5 dots inside',
						shapes: [
							{
								kind: 'pentagon',
								x: 50,
								y: 53,
								size: 92
							},
							{
								kind: 'dot',
								x: 50,
								y: 28,
								size: 13
							},
							{
								kind: 'dot',
								x: 32,
								y: 48,
								size: 13
							},
							{
								kind: 'dot',
								x: 68,
								y: 48,
								size: 13
							},
							{
								kind: 'dot',
								x: 39,
								y: 70,
								size: 13
							},
							{
								kind: 'dot',
								x: 61,
								y: 70,
								size: 13
							}
						]
					},
					group: 0
				},
				{
					cell: {
						alt: 'An empty square with 5 dots inside',
						shapes: [
							{
								kind: 'square',
								x: 50,
								y: 50,
								size: 80
							},
							{
								kind: 'dot',
								x: 32,
								y: 32,
								size: 13
							},
							{
								kind: 'dot',
								x: 68,
								y: 32,
								size: 13
							},
							{
								kind: 'dot',
								x: 50,
								y: 50,
								size: 13
							},
							{
								kind: 'dot',
								x: 32,
								y: 68,
								size: 13
							},
							{
								kind: 'dot',
								x: 68,
								y: 68,
								size: 13
							}
						]
					},
					group: 1
				}
			],
			why: 'A triangle needs 3 dots, a square 4 and a pentagon 5. A rule can join two parts of a picture. You see it only when you compare the parts.'
		},
		{
			id: 'inside-outside',
			type: 'pattern',
			title: 'Which one is the odd one?',
			hint: 'Compare the small shape with the big shape around it.',
			frames: [],
			columns: 1,
			options: [
				{
					alt: 'An empty square with a small filled square inside',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						},
						{
							kind: 'square',
							x: 50,
							y: 51,
							size: 26,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty pentagon with a small filled pentagon inside',
					shapes: [
						{
							kind: 'pentagon',
							x: 50,
							y: 53,
							size: 90
						},
						{
							kind: 'pentagon',
							x: 50,
							y: 51,
							size: 34,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty triangle with a small filled triangle inside',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 98
						},
						{
							kind: 'triangle',
							x: 50,
							y: 62,
							size: 34,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty hexagon with a small filled square inside',
					shapes: [
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 90
						},
						{
							kind: 'square',
							x: 50,
							y: 51,
							size: 26,
							shade: 'full'
						}
					]
				}
			],
			answer: 3,
			why: 'In three pictures the small shape is the same as the big one. The hexagon has a square inside, so it breaks the rule.'
		},
		{
			id: 'too-wide',
			type: 'card',
			title: 'Test the rule on all four',
			body: [
				'It works with words too. Look at dog, goat, bangus and carabao.',
				'“They are animals” fits all four, so nobody breaks it. That rule is too wide.',
				'“They have horns” fits only two. That rule is too narrow. “They have four legs” fits all but the bangus, so the bangus is the odd one out.'
			],
			board: ['Fits all 4: too wide', 'Fits only 2: too narrow', 'Fits 3: that is it']
		},
		{
			id: 'what-for',
			type: 'sort',
			title: 'Sort them by their use',
			hint: 'Do not think of how they look. Ask what people do with each one.',
			groups: ['Cuts', 'Measures', 'Holds food'],
			items: [
				{
					text: 'Clock',
					group: 1
				},
				{
					text: 'Plate',
					group: 2
				},
				{
					text: 'Saw',
					group: 0
				},
				{
					text: 'Ruler',
					group: 1
				},
				{
					text: 'Rice pot',
					group: 2
				},
				{
					text: 'Scissors',
					group: 0
				},
				{
					text: 'Thermometer',
					group: 1
				}
			],
			why: 'A clock and a ruler do not look alike, but both measure: one time, the other length. With words, the shared rule is often what things do.'
		},
		{
			id: 'dot-and-arrow',
			type: 'pattern',
			title: 'Which one does not belong?',
			hint: 'Each arrow points a different way, so that is not the rule. Where is the dot for each arrow?',
			frames: [],
			columns: 1,
			options: [
				{
					alt: 'An empty arrow pointing up with a dot above it',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 59,
							size: 54,
							turn: 0
						},
						{
							kind: 'dot',
							x: 50,
							y: 18,
							size: 16
						}
					]
				},
				{
					alt: 'An empty arrow pointing right with a dot to the right of it',
					shapes: [
						{
							kind: 'arrow',
							x: 41,
							y: 50,
							size: 54,
							turn: 90
						},
						{
							kind: 'dot',
							x: 82,
							y: 50,
							size: 16
						}
					]
				},
				{
					alt: 'An empty arrow pointing down with a dot above it',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 59,
							size: 54,
							turn: 180
						},
						{
							kind: 'dot',
							x: 50,
							y: 18,
							size: 16
						}
					]
				},
				{
					alt: 'An empty arrow pointing left with a dot to the left of it',
					shapes: [
						{
							kind: 'arrow',
							x: 59,
							y: 50,
							size: 54,
							turn: 270
						},
						{
							kind: 'dot',
							x: 18,
							y: 50,
							size: 16
						}
					]
				}
			],
			answer: 2,
			why: 'Three arrows point at their dot. The arrow in C points away from it. A and C both have the dot at the top, but that fits only two.'
		},
		{
			id: 'flying-animals',
			type: 'question',
			title: 'Which one does not belong?',
			hint: 'All four can fly, so that rule is too wide. What kind of animal is each one?',
			options: ['Maya', 'Bat', 'Pigeon', 'Parrot'],
			answer: 1,
			why: 'The maya, the pigeon and the parrot are birds: they have feathers and lay eggs. A bat has fur and feeds its babies milk.'
		},
		{
			id: 'odd-number',
			type: 'question',
			title: 'Which number does not fit?',
			hint: 'Odd or even gives two and two. Think about multiplying instead.',
			options: ['45', '16', '25', '36'],
			answer: 0,
			why: 'Three of them are a number times itself: 4 × 4 = 16, 5 × 5 = 25 and 6 × 6 = 36. No whole number times itself makes 45.'
		}
	]
} satisfies Lesson;
