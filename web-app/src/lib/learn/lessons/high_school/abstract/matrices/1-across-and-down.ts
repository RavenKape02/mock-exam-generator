import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/matrices/1-across-and-down',
	steps: [
		{
			id: 'two-rules',
			type: 'card',
			title: 'A rule across, a rule down',
			picture: {
				alt: 'Two rows of two boxes. Top row: a circle, then a circle with a dot in it. Bottom row: a square, then a question mark.',
				draw: [
					{
						line: [
							[3, 3],
							[47, 3],
							[47, 47],
							[3, 47]
						],
						closed: true,
						soft: true
					},
					{
						line: [
							[53, 3],
							[97, 3],
							[97, 47],
							[53, 47]
						],
						closed: true,
						soft: true
					},
					{
						line: [
							[3, 53],
							[47, 53],
							[47, 97],
							[3, 97]
						],
						closed: true,
						soft: true
					},
					{
						line: [
							[53, 53],
							[97, 53],
							[97, 97],
							[53, 97]
						],
						closed: true,
						soft: true
					},
					{
						circle: [25, 25, 12]
					},
					{
						circle: [75, 25, 12]
					},
					{
						circle: [75, 25, 2.5],
						filled: true
					},
					{
						line: [
							[14, 64],
							[36, 64],
							[36, 86],
							[14, 86]
						],
						closed: true
					},
					{
						label: '?',
						at: [75, 75]
					}
				]
			},
			body: [
				'Read the top row **across**: the picture stays the same and gets a dot. Read the first column **down**: the circle becomes a square.',
				'Now use both rules. The missing picture is a square with a dot.'
			]
		},
		{
			id: 'two-by-two',
			type: 'pattern',
			title: 'Find both rules',
			hint: 'The missing picture is in the bottom row. What did going across do in the top row?',
			frames: [
				{
					alt: '1 empty arrow pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 40,
							turn: 0
						}
					]
				},
				{
					alt: '1 empty arrow pointing right',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 40,
							turn: 90
						}
					]
				},
				{
					alt: '2 empty arrows side by side, both pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 25,
							y: 50,
							size: 40,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 75,
							y: 50,
							size: 40,
							turn: 0
						}
					]
				},
				null
			],
			columns: 2,
			notes: [
				'Start at the top left: one arrow, pointing up.',
				'**Across:** still one arrow, but it turned to the right.',
				'**Down** from the first one: now there are two arrows, still pointing up.',
				'Use the rule across on the two arrows.'
			],
			options: [
				{
					alt: '2 empty arrows side by side, both pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 25,
							y: 50,
							size: 40,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 75,
							y: 50,
							size: 40,
							turn: 0
						}
					]
				},
				{
					alt: '1 empty arrow pointing right',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 40,
							turn: 90
						}
					]
				},
				{
					alt: '2 empty arrows side by side, both pointing right',
					shapes: [
						{
							kind: 'arrow',
							x: 25,
							y: 50,
							size: 40,
							turn: 90
						},
						{
							kind: 'arrow',
							x: 75,
							y: 50,
							size: 40,
							turn: 90
						}
					]
				},
				{
					alt: '2 empty arrows side by side, both pointing down',
					shapes: [
						{
							kind: 'arrow',
							x: 25,
							y: 50,
							size: 40,
							turn: 180
						},
						{
							kind: 'arrow',
							x: 75,
							y: 50,
							size: 40,
							turn: 180
						}
					]
				}
			],
			answer: 2,
			why: 'Going across turns the arrows to the right. Going down makes two of them. One arrow pointing right follows only the rule across.'
		},
		{
			id: 'bars',
			type: 'pattern',
			title: 'Now three in a row',
			hint: 'The second row does the same thing as the first, but with standing bars.',
			frames: [
				{
					alt: '1 bar that lies flat',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 70
						}
					]
				},
				{
					alt: '2 bars that lie flat, one above the other',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 36,
							size: 70
						},
						{
							kind: 'bar',
							x: 50,
							y: 64,
							size: 70
						}
					]
				},
				{
					alt: '3 bars that lie flat, one above the other',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 24,
							size: 70
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 70
						},
						{
							kind: 'bar',
							x: 50,
							y: 76,
							size: 70
						}
					]
				},
				{
					alt: '1 bar that stands up',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 70,
							turn: 90
						}
					]
				},
				{
					alt: '2 bars that stand up, side by side',
					shapes: [
						{
							kind: 'bar',
							x: 36,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 64,
							y: 50,
							size: 70,
							turn: 90
						}
					]
				},
				null
			],
			columns: 3,
			notes: [
				'One bar that lies flat.',
				'**Across:** one more bar.',
				'One more again. The rule works for the whole row.',
				'**Down** from the first one: still one bar, but now it stands up.',
				'**Across** again: one more bar, just like in the top row.',
				'Use the rule across once more.'
			],
			options: [
				{
					alt: '3 bars that stand up, side by side',
					shapes: [
						{
							kind: 'bar',
							x: 24,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 76,
							y: 50,
							size: 70,
							turn: 90
						}
					]
				},
				{
					alt: '3 bars that lie flat, one above the other',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 24,
							size: 70
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 70
						},
						{
							kind: 'bar',
							x: 50,
							y: 76,
							size: 70
						}
					]
				},
				{
					alt: '2 bars that stand up, side by side',
					shapes: [
						{
							kind: 'bar',
							x: 36,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 64,
							y: 50,
							size: 70,
							turn: 90
						}
					]
				},
				{
					alt: '4 bars that stand up, side by side',
					shapes: [
						{
							kind: 'bar',
							x: 17,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 39,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 61,
							y: 50,
							size: 70,
							turn: 90
						},
						{
							kind: 'bar',
							x: 83,
							y: 50,
							size: 70,
							turn: 90
						}
					]
				}
			],
			answer: 0,
			why: 'Across, the count goes 1, 2, 3. Down, the bars stand up and the count stays the same. So the missing picture has 3 standing bars.'
		},
		{
			id: 'put-together',
			type: 'pattern',
			title: 'A new kind of rule',
			hint: 'Look at the first two pictures of the row together.',
			frames: [
				{
					alt: '1 bar that lies flat',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				{
					alt: '1 bar that stands up',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: '1 flat bar and 1 standing bar that cross in the middle',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: 'A large empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						}
					]
				},
				{
					alt: '1 dot in the middle',
					shapes: [
						{
							kind: 'dot',
							x: 50,
							y: 50,
							size: 22
						}
					]
				},
				null
			],
			columns: 3,
			notes: [
				'One bar that lies flat.',
				'One bar that stands up. A turn? Look at the third picture first.',
				'Both bars are here! The first two pictures were **put together**.',
				'Does it work in the next row too? Start with a circle.',
				'Then a dot.',
				'Put the first two together.'
			],
			options: [
				{
					alt: 'A large empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						}
					]
				},
				{
					alt: 'A large empty circle with 1 dot in the middle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 50,
							y: 50,
							size: 22
						}
					]
				},
				{
					alt: 'A large empty circle with 1 standing bar in it',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: '1 large dot in the middle',
					shapes: [
						{
							kind: 'dot',
							x: 50,
							y: 50,
							size: 50
						}
					]
				}
			],
			answer: 1,
			why: 'The third picture is the first two, one on top of the other. A circle and a dot make a circle with a dot in it.'
		},
		{
			id: 'same-three',
			type: 'pattern',
			title: 'The same three in each row',
			hint: 'Name the three shapes in the top row. Which of them is not yet in the middle row?',
			frames: [
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty triangle',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'none'
						}
					]
				},
				null,
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty triangle',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'none'
						}
					]
				}
			],
			columns: 3,
			options: [
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty star',
					shapes: [
						{
							kind: 'star',
							x: 50,
							y: 53,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty triangle',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'none'
						}
					]
				}
			],
			answer: 3,
			why: 'Each row has one circle, one square and one triangle. The middle row still needs its triangle. Check it down: the middle column needs a triangle too.'
		},
		{
			id: 'shape-and-shading',
			type: 'pattern',
			title: 'Which one completes it?',
			hint: 'Find the shape first by looking up the last column. Then look along the bottom row.',
			frames: [
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'none'
						}
					]
				},
				{
					alt: 'An empty triangle',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'none'
						}
					]
				},
				{
					alt: 'A circle, with its left half filled',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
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
							size: 60,
							shade: 'half'
						}
					]
				},
				{
					alt: 'A triangle, with its left half filled',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'half'
						}
					]
				},
				{
					alt: 'A circle, completely filled',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A square, completely filled',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'full'
						}
					]
				},
				null
			],
			columns: 3,
			options: [
				{
					alt: 'A triangle, completely filled',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A square, completely filled',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 60,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A triangle, with its left half filled',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 72,
							shade: 'half'
						}
					]
				},
				{
					alt: 'A circle, completely filled',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 72,
							shade: 'full'
						}
					]
				}
			],
			answer: 0,
			why: 'Every column keeps its shape, so it is a triangle. Every row keeps its shading, and the bottom row is all filled.'
		},
		{
			id: 'trade-places',
			type: 'pattern',
			title: 'What happens across?',
			hint: 'Look at the top row. Where did the small shape go?',
			frames: [
				{
					alt: 'An empty square with a small filled circle inside',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 36,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled square inside',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 88
						},
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 30,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty triangle with a small filled hexagon inside',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 98
						},
						{
							kind: 'hexagon',
							x: 50,
							y: 60,
							size: 36,
							shade: 'full'
						}
					]
				},
				null
			],
			columns: 2,
			options: [
				{
					alt: 'An empty triangle with a small filled hexagon inside',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 98
						},
						{
							kind: 'hexagon',
							x: 50,
							y: 60,
							size: 36,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty hexagon with a small filled triangle inside',
					shapes: [
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 88
						},
						{
							kind: 'triangle',
							x: 50,
							y: 53,
							size: 36,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty hexagon with a small filled hexagon inside',
					shapes: [
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 88
						},
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 36,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled triangle inside',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 88
						},
						{
							kind: 'triangle',
							x: 50,
							y: 53,
							size: 36,
							shade: 'full'
						}
					]
				}
			],
			answer: 1,
			why: 'Going across, the two shapes trade places: the inside goes out and the outside goes in. So the hexagon is now outside, with the triangle in it.'
		},
		{
			id: 'take-away',
			type: 'pattern',
			title: 'What is the rule here?',
			hint: 'Lay the second picture on top of the first. What is left when you erase it?',
			frames: [
				{
					alt: 'An empty square with 1 flat bar in it',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				{
					alt: '1 bar that lies flat',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						}
					]
				},
				{
					alt: 'An empty square with 1 standing bar in it',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty square',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 78
						}
					]
				},
				{
					alt: '1 bar that stands up',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty circle with 1 flat bar and 1 standing bar that cross in it',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: '1 bar that lies flat',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				null
			],
			columns: 3,
			options: [
				{
					alt: 'An empty circle with 1 flat bar in it',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				{
					alt: '1 flat bar and 1 standing bar that cross in the middle',
					shapes: [
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty circle with 1 standing bar in it',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'bar',
							x: 50,
							y: 50,
							size: 62,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty circle',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 84
						}
					]
				}
			],
			answer: 2,
			why: 'First picture take away second picture gives the third. Erase the flat bar, and the circle with its standing bar is left. The rule goes only across.'
		},
		{
			id: 'gap-at-the-top',
			type: 'pattern',
			title: 'Now the gap is at the top',
			hint: 'Two rows are complete. Which way do their pictures turn?',
			frames: [
				{
					alt: 'A flag with an upright pole, its cloth at the top pointing right',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 66,
							turn: 0
						}
					]
				},
				null,
				{
					alt: 'A flag with an upright pole, its cloth at the bottom pointing left',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 66,
							turn: 180
						}
					]
				},
				{
					alt: 'An L shape: the long part stands up and the foot at its bottom points right',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 66,
							turn: 0
						}
					]
				},
				{
					alt: 'An L shape: the long part lies flat and the foot at its left end points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 66,
							turn: 90
						}
					]
				},
				{
					alt: 'An L shape: the long part stands up and the foot at its top points left',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 66,
							turn: 180
						}
					]
				},
				{
					alt: 'An empty arrow pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 66,
							turn: 0
						}
					]
				},
				{
					alt: 'An empty arrow pointing right',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 66,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty arrow pointing down',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 66,
							turn: 180
						}
					]
				}
			],
			columns: 3,
			options: [
				{
					alt: 'A flag with a flat pole, its cloth at the left end pointing up',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 66,
							turn: 270
						}
					]
				},
				{
					alt: 'An L shape: the long part lies flat and the foot at its left end points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 66,
							turn: 90
						}
					]
				},
				{
					alt: 'A flag with an upright pole, its cloth at the top pointing right',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 66,
							turn: 0
						}
					]
				},
				{
					alt: 'A flag with a flat pole, its cloth at the right end pointing down',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 66,
							turn: 90
						}
					]
				}
			],
			answer: 3,
			why: 'Going across, each picture makes a quarter turn the way clock hands go. So the pole goes to the top and the cloth hangs down. In A the flag turned the other way.'
		}
	]
} satisfies Lesson;
