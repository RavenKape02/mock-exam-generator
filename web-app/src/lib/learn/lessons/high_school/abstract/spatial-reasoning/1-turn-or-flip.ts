import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/abstract/spatial-reasoning/1-turn-or-flip',
	steps: [
		{
			id: 'letter-b',
			type: 'card',
			title: 'Can b become d?',
			picture: {
				alt: 'Three letters: b, then q with the word turned under it, then d with the word flipped under it.',
				draw: [
					{
						line: [
							[10, 28],
							[10, 62]
						]
					},
					{
						circle: [19, 53, 9]
					},
					{
						line: [
							[58, 28],
							[58, 62]
						]
					},
					{
						circle: [49, 37, 9]
					},
					{
						line: [
							[90, 28],
							[90, 62]
						]
					},
					{
						circle: [81, 53, 9]
					},
					{
						label: 'start',
						at: [16, 76],
						soft: true
					},
					{
						label: 'turned',
						at: [50, 76],
						soft: true
					},
					{
						label: 'flipped',
						at: [84, 76],
						soft: true
					}
				]
			},
			body: [
				'Write b on paper and turn the paper upside down. You see q. That is a **turn**.',
				'Now hold the b up to a mirror. You see d. That is a **flip**: left and right trade places.',
				'You can turn the paper any way you like, but b never becomes d. Only a flip can do that.'
			]
		},
		{
			id: 'pole-down',
			type: 'slider',
			title: 'Put the pole at the bottom',
			hint: 'A quarter turn is 90 degrees. Stop at each one and see where the pole is.',
			scene: 'turn',
			params: {
				kind: 'flag'
			},
			label: 'Turn',
			min: 0,
			max: 360,
			step: 45,
			start: 0,
			accept: {
				values: [270]
			},
			why: 'Clockwise means the way clock hands go. Three quarter turns make 270 degrees. One quarter turn the other way ends in the same place.'
		},
		{
			id: 'follow-the-foot',
			type: 'pattern',
			title: 'Follow one part',
			hint: 'The long part will lie flat. At which end is the foot, and where does it point?',
			frames: [
				{
					alt: 'An empty shape with a long part and a short foot. The long part stands up. The foot is at its bottom and points right',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part stands up. The foot is at its top and points left',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 180
						}
					]
				},
				null
			],
			columns: 4,
			notes: [
				'An L. The long part stands up. The foot points right.',
				'A quarter turn, the way clock hands go. The foot points down.',
				'One more quarter turn. The foot points left.',
				'Turn it once more. Follow the foot.'
			],
			options: [
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points up',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90,
							flip: true
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its right end and points up',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 270
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part stands up. The foot is at its bottom and points right',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68
						}
					]
				}
			],
			answer: 2,
			why: 'The foot goes right, down, left, and then up. In B the foot points up too, but it sits at the other end. That is a flipped L.'
		},
		{
			id: 'same-flag',
			type: 'pattern',
			title: 'Find this flag, only turned',
			hint: 'Turn each answer in your mind until the cloth is at the top. Which way does it point then?',
			frames: [
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the top and points right',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70
						}
					]
				}
			],
			columns: 1,
			options: [
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the top and points left',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70,
							flip: true
						}
					]
				},
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the bottom and points left',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70,
							turn: 180
						}
					]
				},
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the bottom and points right',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70,
							turn: 180,
							flip: true
						}
					]
				},
				{
					alt: 'An empty flag. Its pole is flat. The cloth is at the right end and points up',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70,
							turn: 90,
							flip: true
						}
					]
				}
			],
			answer: 1,
			why: 'Turn B upside down and the cloth is at the top, pointing right, like the first flag. Turn the others until the cloth is at the top, and it points left. They are flipped.'
		},
		{
			id: 'fold-a-net',
			type: 'card',
			title: 'Fold a cube in your mind',
			picture: {
				alt: 'Six squares. Four in a column, marked A, B, C and D from top to bottom. E is to the left of B and F is to the right of B.',
				draw: [
					{
						line: [
							[15.5, 27],
							[38.5, 27],
							[38.5, 50],
							[15.5, 50]
						],
						closed: true
					},
					{
						label: 'E',
						at: [27, 38.5]
					},
					{
						line: [
							[61.5, 27],
							[84.5, 27],
							[84.5, 50],
							[61.5, 50]
						],
						closed: true
					},
					{
						label: 'F',
						at: [73, 38.5]
					},
					{
						line: [
							[38.5, 4],
							[61.5, 4],
							[61.5, 27],
							[38.5, 27]
						],
						closed: true
					},
					{
						label: 'A',
						at: [50, 15.5]
					},
					{
						line: [
							[38.5, 27],
							[61.5, 27],
							[61.5, 50],
							[38.5, 50]
						],
						closed: true
					},
					{
						label: 'B',
						at: [50, 38.5]
					},
					{
						line: [
							[38.5, 50],
							[61.5, 50],
							[61.5, 73],
							[38.5, 73]
						],
						closed: true
					},
					{
						label: 'C',
						at: [50, 61.5]
					},
					{
						line: [
							[38.5, 73],
							[61.5, 73],
							[61.5, 96],
							[38.5, 96]
						],
						closed: true
					},
					{
						label: 'D',
						at: [50, 84.5]
					}
				]
			},
			body: [
				'This flat shape is a **net**. Fold it along the lines and you get a box with 6 faces.',
				'In a straight line of squares, skip one: those two end up on **opposite** sides. So A is opposite C, and B is opposite D.',
				'E and F are left. They fold up on both sides of B, so they are opposite each other.'
			]
		},
		{
			id: 'opposite-t',
			type: 'question',
			title: 'Which face is opposite T?',
			hint: 'Start with P, Q, R and S. Make pairs by skipping one square. Which two letters are left?',
			picture: {
				alt: 'Six squares. Four in a row, marked P, Q, R and S from left to right. T is above P and U is below R.',
				draw: [
					{
						line: [
							[4, 15.5],
							[27, 15.5],
							[27, 38.5],
							[4, 38.5]
						],
						closed: true
					},
					{
						label: 'T',
						at: [15.5, 27]
					},
					{
						line: [
							[4, 38.5],
							[27, 38.5],
							[27, 61.5],
							[4, 61.5]
						],
						closed: true
					},
					{
						label: 'P',
						at: [15.5, 50]
					},
					{
						line: [
							[27, 38.5],
							[50, 38.5],
							[50, 61.5],
							[27, 61.5]
						],
						closed: true
					},
					{
						label: 'Q',
						at: [38.5, 50]
					},
					{
						line: [
							[50, 38.5],
							[73, 38.5],
							[73, 61.5],
							[50, 61.5]
						],
						closed: true
					},
					{
						label: 'R',
						at: [61.5, 50]
					},
					{
						line: [
							[73, 38.5],
							[96, 38.5],
							[96, 61.5],
							[73, 61.5]
						],
						closed: true
					},
					{
						label: 'S',
						at: [84.5, 50]
					},
					{
						line: [
							[50, 61.5],
							[73, 61.5],
							[73, 84.5],
							[50, 84.5]
						],
						closed: true
					},
					{
						label: 'U',
						at: [61.5, 73]
					}
				]
			},
			options: ['P', 'Q', 'R', 'U'],
			answer: 3,
			why: 'In the row, P is opposite R and Q is opposite S. Only T and U are left, so they are a pair. P touches T, so it can never be opposite.'
		},
		{
			id: 'which-net',
			type: 'pattern',
			title: 'Which one folds into a box?',
			hint: 'A box needs 6 different faces. Look for two squares that would land on the same face.',
			frames: [],
			columns: 1,
			options: [
				{
					alt: 'Six squares. Four in a row, with one above the first square and one above the third',
					net: [
						{
							at: [0, 1]
						},
						{
							at: [1, 1]
						},
						{
							at: [2, 1]
						},
						{
							at: [3, 1]
						},
						{
							at: [0, 0]
						},
						{
							at: [2, 0]
						}
					]
				},
				{
					alt: 'Six squares. Four in a row, with one above the second square and one below the third',
					net: [
						{
							at: [0, 1]
						},
						{
							at: [1, 1]
						},
						{
							at: [2, 1]
						},
						{
							at: [3, 1]
						},
						{
							at: [1, 0]
						},
						{
							at: [2, 2]
						}
					]
				},
				{
					alt: 'Six squares. Three in a row, and three more right below them',
					net: [
						{
							at: [0, 0]
						},
						{
							at: [1, 0]
						},
						{
							at: [2, 0]
						},
						{
							at: [0, 1]
						},
						{
							at: [1, 1]
						},
						{
							at: [2, 1]
						}
					]
				},
				{
					alt: 'Six squares. Five in a row, with one below the second square',
					net: [
						{
							at: [0, 0]
						},
						{
							at: [1, 0]
						},
						{
							at: [2, 0]
						},
						{
							at: [3, 0]
						},
						{
							at: [4, 0]
						},
						{
							at: [1, 1]
						}
					]
				}
			],
			answer: 1,
			why: 'In B, four squares go around, one closes the top and one the bottom. In A both flaps close the top. In D the fifth square lands on the first. In C four squares meet at one point, so they cannot fold up.'
		},
		{
			id: 'do-the-same',
			type: 'pattern',
			title: 'Do the same in row two',
			hint: 'In the top row, is the second flag turned or flipped? Which sides trade places?',
			frames: [
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the top and points right',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70
						}
					]
				},
				{
					alt: 'An empty flag. Its pole is upright. The cloth is at the top and points left',
					shapes: [
						{
							kind: 'flag',
							x: 50,
							y: 50,
							size: 70,
							flip: true
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90
						}
					]
				},
				null
			],
			columns: 2,
			options: [
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its right end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 270,
							flip: true
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points up',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90,
							flip: true
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its right end and points up',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 270
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90
						}
					]
				}
			],
			answer: 0,
			why: 'The flag was flipped: left and right traded places. Do that to the second shape. The foot still points down, but now it is at the right end.'
		},
		{
			id: 'three-turned',
			type: 'pattern',
			title: 'One is flipped. Which one?',
			hint: 'Turn each one until the long part stands up with the foot at the bottom. Which way does the foot point?',
			frames: [],
			columns: 1,
			options: [
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its right end and points up',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 270
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part stands up. The foot is at its top and points left',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 180
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part lies flat. The foot is at its left end and points down',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 90
						}
					]
				},
				{
					alt: 'An empty shape with a long part and a short foot. The long part stands up. The foot is at its top and points right',
					shapes: [
						{
							kind: 'ell',
							x: 50,
							y: 50,
							size: 68,
							turn: 180,
							flip: true
						}
					]
				}
			],
			answer: 3,
			why: 'A, B and C are one shape, only turned. Stand them up with the foot at the bottom, and it points right. Turn D upside down and its foot points left. D is the mirror picture.'
		},
		{
			id: 'what-is-on-top',
			type: 'question',
			title: 'Which face is on top?',
			hint: 'Top and bottom are opposite faces. Find Q in its straight line.',
			picture: {
				alt: 'Six squares. Three in a row at the top, marked L, M and N from left to right. Below M come O, P and Q in a straight line down.',
				draw: [
					{
						line: [
							[15.5, 4],
							[38.5, 4],
							[38.5, 27],
							[15.5, 27]
						],
						closed: true
					},
					{
						label: 'L',
						at: [27, 15.5]
					},
					{
						line: [
							[38.5, 4],
							[61.5, 4],
							[61.5, 27],
							[38.5, 27]
						],
						closed: true
					},
					{
						label: 'M',
						at: [50, 15.5]
					},
					{
						line: [
							[61.5, 4],
							[84.5, 4],
							[84.5, 27],
							[61.5, 27]
						],
						closed: true
					},
					{
						label: 'N',
						at: [73, 15.5]
					},
					{
						line: [
							[38.5, 27],
							[61.5, 27],
							[61.5, 50],
							[38.5, 50]
						],
						closed: true
					},
					{
						label: 'O',
						at: [50, 38.5]
					},
					{
						line: [
							[38.5, 50],
							[61.5, 50],
							[61.5, 73],
							[38.5, 73]
						],
						closed: true
					},
					{
						label: 'P',
						at: [50, 61.5]
					},
					{
						line: [
							[38.5, 73],
							[61.5, 73],
							[61.5, 96],
							[38.5, 96]
						],
						closed: true
					},
					{
						label: 'Q',
						at: [50, 84.5]
					}
				]
			},
			board: ['Fold the net into a box.', 'The box stands on face Q.'],
			options: ['M', 'P', 'O', 'N'],
			answer: 2,
			why: 'M, O, P and Q are in a straight line. Skip one from Q and you get O. P is right beside Q. M touches Q too, because the line goes all the way around the box.'
		}
	]
} satisfies Lesson;
