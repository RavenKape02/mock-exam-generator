import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/figure-series/1-one-change',
	steps: [
		{
			id: 'what-changes',
			type: 'card',
			title: 'Say what changes',
			body: [
				'A figure series is a row of pictures that follows a rule. In this row the rule is “one more dot”. So the next picture has 4 dots.',
				'To find a rule, go from one picture to the next. Check these six things, and say in words what changed.'
			],
			board: ['● → ●● → ●●● → ?', 'shape · count · size', 'shading · direction · place']
		},
		{
			id: 'turning-arrow',
			type: 'pattern',
			title: 'Where does it point next?',
			hint: 'Turn your hand the way the arrow turns, once for each picture.',
			frames: [
				{
					alt: 'An empty arrow pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 70,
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
							size: 70,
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
							size: 70,
							turn: 180
						}
					]
				},
				null
			],
			columns: 4,
			notes: [
				'One empty arrow. It points up.',
				'Still one empty arrow, but it made a **quarter turn** to the right.',
				'Another quarter turn, the way clock hands go. The rule works again.',
				'Use the rule once more. Where does the arrow point now?'
			],
			options: [
				{
					alt: 'An empty arrow pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 70,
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
							size: 70,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty arrow pointing left',
					shapes: [
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 70,
							turn: 270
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
							size: 70,
							turn: 180
						}
					]
				}
			],
			answer: 2,
			why: 'The rule is “a quarter turn, the way clock hands go”. From down, that turn goes to the left. The arrow is back up only after one more turn.'
		},
		{
			id: 'growing-dots',
			type: 'pattern',
			title: 'How many dots come next?',
			hint: 'Look at each arm of the L on its own. What does it get each time?',
			frames: [
				{
					alt: '1 dot in the bottom left corner',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						}
					]
				},
				{
					alt: '3 dots in an L: the corner dot, 1 above it and 1 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						}
					]
				},
				{
					alt: '5 dots in an L: the corner dot, 2 above it and 2 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 46,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 54,
							y: 80,
							size: 12
						}
					]
				},
				null
			],
			columns: 4,
			notes: [
				'One dot in the corner. Count it.',
				'3 dots now. Where are the new ones? One above, one to the right.',
				'5 dots. Each arm got one more dot again.',
				'Say the rule in words, then use it once more.'
			],
			options: [
				{
					alt: '6 dots in an L: the corner dot, 3 above it and 2 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 46,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 29,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 54,
							y: 80,
							size: 12
						}
					]
				},
				{
					alt: '7 dots in an L: the corner dot, 3 above it and 3 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 46,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 29,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 54,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 71,
							y: 80,
							size: 12
						}
					]
				},
				{
					alt: '9 dots in an L: the corner dot, 4 above it and 4 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 46,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 29,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 12,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 54,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 71,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 88,
							y: 80,
							size: 12
						}
					]
				},
				{
					alt: '5 dots in an L: the corner dot, 2 above it and 2 to its right',
					shapes: [
						{
							kind: 'dot',
							x: 20,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 63,
							size: 12
						},
						{
							kind: 'dot',
							x: 20,
							y: 46,
							size: 12
						},
						{
							kind: 'dot',
							x: 37,
							y: 80,
							size: 12
						},
						{
							kind: 'dot',
							x: 54,
							y: 80,
							size: 12
						}
					]
				}
			],
			answer: 1,
			why: 'Each arm gets one more dot, so every picture has 2 more: 1, 3, 5, 7. With 6 dots, only one arm grew.'
		},
		{
			id: 'shading-cycle',
			type: 'pattern',
			title: 'What comes after half?',
			hint: 'Find the picture where the row starts all over again.',
			frames: [
				{
					alt: 'A circle, empty',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 66,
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
							size: 66,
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
							size: 66,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A circle, empty',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 66,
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
							size: 66,
							shade: 'half'
						}
					]
				},
				null
			],
			columns: 6,
			notes: [
				'An empty circle.',
				'Same shape, same size. Only the shading changed: now half is filled.',
				'Now all of it is filled.',
				'Empty again. Some rules go around and start over.',
				'Half again, just like the second picture.',
				'What came after half the first time?'
			],
			options: [
				{
					alt: 'A circle, completely filled',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 66,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A circle, empty',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 66,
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
							size: 66,
							shade: 'half'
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
							size: 66,
							shade: 'full'
						}
					]
				}
			],
			answer: 0,
			why: 'The shading goes empty, half, full, and then starts over. After half comes full. The shape never changed, so it stays a circle.'
		},
		{
			id: 'moving-dot',
			type: 'pattern',
			title: 'Where does the dot go?',
			hint: 'Put your finger on the dot and move it along with the pictures.',
			frames: [
				{
					alt: 'An empty square with a dot in its top left corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 27,
							y: 27,
							size: 18
						}
					]
				},
				{
					alt: 'An empty square with a dot in its bottom left corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 27,
							y: 73,
							size: 18
						}
					]
				},
				{
					alt: 'An empty square with a dot in its bottom right corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 73,
							y: 73,
							size: 18
						}
					]
				},
				null
			],
			columns: 4,
			notes: [
				'A square with a dot in one corner.',
				'The square stays. The dot moved down to the next corner.',
				'It moved to the next corner again. Which way is it going around?',
				'Move it one more corner, the same way.'
			],
			options: [
				{
					alt: 'An empty square with a dot in its bottom left corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 27,
							y: 73,
							size: 18
						}
					]
				},
				{
					alt: 'An empty square with a dot in its top left corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 27,
							y: 27,
							size: 18
						}
					]
				},
				{
					alt: 'An empty square with a dot in its bottom right corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 73,
							y: 73,
							size: 18
						}
					]
				},
				{
					alt: 'An empty square with a dot in its top right corner',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'dot',
							x: 73,
							y: 27,
							size: 18
						}
					]
				}
			],
			answer: 3,
			why: 'The dot goes around the square one corner at a time. From the bottom right it goes up to the top right. It gets back to the top left one picture later.'
		},
		{
			id: 'two-changes',
			type: 'pattern',
			title: 'Two things change here',
			hint: 'First find how many squares. Then find how they are shaded.',
			frames: [
				{
					alt: '1 empty square',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'none'
						}
					]
				},
				{
					alt: '2 filled squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 28,
							shade: 'full'
						}
					]
				},
				{
					alt: '3 empty squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'none'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 28,
							shade: 'none'
						},
						{
							kind: 'square',
							x: 27,
							y: 73,
							size: 28,
							shade: 'none'
						}
					]
				},
				null
			],
			columns: 4,
			notes: [
				'One empty square.',
				'Two things changed: the count and the shading. Follow one at a time.',
				'The count goes 1, 2, 3. The shading goes empty, filled, empty.',
				'Now use both rules.'
			],
			options: [
				{
					alt: '4 empty squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'none'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 28,
							shade: 'none'
						},
						{
							kind: 'square',
							x: 27,
							y: 73,
							size: 28,
							shade: 'none'
						},
						{
							kind: 'square',
							x: 73,
							y: 73,
							size: 28,
							shade: 'none'
						}
					]
				},
				{
					alt: '4 filled squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 27,
							y: 73,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 73,
							size: 28,
							shade: 'full'
						}
					]
				},
				{
					alt: '3 filled squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 28,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 27,
							y: 73,
							size: 28,
							shade: 'full'
						}
					]
				},
				{
					alt: '5 filled squares',
					shapes: [
						{
							kind: 'square',
							x: 27,
							y: 27,
							size: 20,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 27,
							size: 20,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 27,
							y: 73,
							size: 20,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 73,
							y: 73,
							size: 20,
							shade: 'full'
						},
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 20,
							shade: 'full'
						}
					]
				}
			],
			answer: 1,
			why: 'The count grows by one, so 4 squares. The shading takes turns, so after empty comes filled. An answer must follow both rules.'
		},
		{
			id: 'more-sides',
			type: 'pattern',
			title: 'Which shape comes next?',
			hint: 'Count the sides of each shape.',
			frames: [
				{
					alt: 'An empty triangle',
					shapes: [
						{
							kind: 'triangle',
							x: 50,
							y: 57,
							size: 74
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
							size: 60
						}
					]
				},
				{
					alt: 'An empty pentagon',
					shapes: [
						{
							kind: 'pentagon',
							x: 50,
							y: 53,
							size: 74
						}
					]
				},
				null
			],
			columns: 4,
			options: [
				{
					alt: 'An empty star',
					shapes: [
						{
							kind: 'star',
							x: 50,
							y: 53,
							size: 74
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
							size: 74
						}
					]
				},
				{
					alt: 'An empty hexagon',
					shapes: [
						{
							kind: 'hexagon',
							x: 50,
							y: 50,
							size: 74
						}
					]
				},
				{
					alt: 'An empty pentagon',
					shapes: [
						{
							kind: 'pentagon',
							x: 50,
							y: 53,
							size: 74
						}
					]
				}
			],
			answer: 2,
			why: 'Each shape has one more side: 3, 4, 5, so the next has 6. The star has 10 sides, two for each point.'
		},
		{
			id: 'fewer-arrows',
			type: 'pattern',
			title: 'What comes next?',
			hint: 'Two things change. Count the arrows first.',
			frames: [
				{
					alt: '4 empty arrows pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 73,
							y: 27,
							size: 38,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 27,
							y: 73,
							size: 38,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 73,
							y: 73,
							size: 38,
							turn: 0
						}
					]
				},
				{
					alt: '3 empty arrows pointing down',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 180
						},
						{
							kind: 'arrow',
							x: 73,
							y: 27,
							size: 38,
							turn: 180
						},
						{
							kind: 'arrow',
							x: 27,
							y: 73,
							size: 38,
							turn: 180
						}
					]
				},
				{
					alt: '2 empty arrows pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 0
						},
						{
							kind: 'arrow',
							x: 73,
							y: 27,
							size: 38,
							turn: 0
						}
					]
				},
				null
			],
			columns: 4,
			options: [
				{
					alt: '1 empty arrow pointing down',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 180
						}
					]
				},
				{
					alt: '1 empty arrow pointing up',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 0
						}
					]
				},
				{
					alt: '2 empty arrows pointing down',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 180
						},
						{
							kind: 'arrow',
							x: 73,
							y: 27,
							size: 38,
							turn: 180
						}
					]
				},
				{
					alt: '1 empty arrow pointing right',
					shapes: [
						{
							kind: 'arrow',
							x: 27,
							y: 27,
							size: 38,
							turn: 90
						}
					]
				}
			],
			answer: 0,
			why: 'One arrow goes away each time: 4, 3, 2, 1. The direction takes turns: up, down, up, down. If you only count, 1 arrow pointing up looks right too.'
		},
		{
			id: 'gap-in-the-middle',
			type: 'pattern',
			title: 'Which one is missing?',
			hint: 'Compare the picture before the gap with the one after it.',
			frames: [
				{
					alt: 'A square with a tiny empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 14
						}
					]
				},
				null,
				{
					alt: 'A square with a medium empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 46
						}
					]
				},
				{
					alt: 'A square with a large empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 62
						}
					]
				}
			],
			columns: 4,
			options: [
				{
					alt: 'A square with a tiny empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 14
						}
					]
				},
				{
					alt: 'A square with a small filled circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 30,
							shade: 'full'
						}
					]
				},
				{
					alt: 'A square with a large empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 62
						}
					]
				},
				{
					alt: 'A square with a small empty circle in the middle',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 84
						},
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 30
						}
					]
				}
			],
			answer: 3,
			why: 'The circle grows a little each time. The missing one must be bigger than the first and smaller than the third. No circle in the row is filled, so this one is empty.'
		},
		{
			id: 'outside-inside',
			type: 'pattern',
			title: 'Follow each part by itself',
			hint: 'Cover the arrows and find the outside shape. Then look only at the arrows.',
			frames: [
				{
					alt: 'An empty square with a small filled arrow in it pointing left',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 82
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 270,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled arrow in it pointing up',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 90
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 0,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty square with a small filled arrow in it pointing right',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 82
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 90,
							shade: 'full'
						}
					]
				},
				null
			],
			columns: 4,
			options: [
				{
					alt: 'An empty square with a small filled arrow in it pointing down',
					shapes: [
						{
							kind: 'square',
							x: 50,
							y: 50,
							size: 82
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 180,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled arrow in it pointing down',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 90
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 180,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled arrow in it pointing left',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 90
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 270,
							shade: 'full'
						}
					]
				},
				{
					alt: 'An empty circle with a small filled arrow in it pointing up',
					shapes: [
						{
							kind: 'circle',
							x: 50,
							y: 50,
							size: 90
						},
						{
							kind: 'arrow',
							x: 50,
							y: 50,
							size: 42,
							turn: 0,
							shade: 'full'
						}
					]
				}
			],
			answer: 1,
			why: 'The outside goes square, circle, square, circle. The arrow makes a quarter turn like clock hands: left, up, right, down. Only one picture has both.'
		}
	]
} satisfies Lesson;
