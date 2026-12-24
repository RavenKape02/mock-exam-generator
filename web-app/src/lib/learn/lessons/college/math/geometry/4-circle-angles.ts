import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/geometry/4-circle-angles',
	steps: [
		{
			id: 'center',
			type: 'card',
			title: 'An angle at the center',
			picture: {
				alt: 'A circle with center O. Two radii go to A and B and make an angle of 72 degrees.',
				draw: [
					{ circle: [50, 50, 38] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[50, 50],
							[80.7, 27.7]
						]
					},
					{
						line: [
							[50, 50],
							[80.7, 72.3]
						]
					},
					{ arc: [50, 50, 9, -36, 36], soft: true },
					{ label: '72°', at: [69, 50] },
					{ label: 'O', at: [42, 50] },
					{ label: 'A', at: [86.8, 23.3] },
					{ label: 'B', at: [86.8, 76.7] }
				]
			},
			board: ['length = $\\frac{angle}{360}$ · 2πr'],
			body: [
				'The angle at the center O is a **central angle**. This one is 72°. The piece of the circle that it cuts off is an **arc**, and we say this arc is 72° too.',
				'A full turn is 360°. So the arc is 72/360, or 1/5, of the way around, and its length is the same part of 2πr.',
				'So an arc has two sizes: degrees tell which part of the circle it is, and centimeters tell how long it is.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: how long is the arc?',
			hint: 'First ask which part of the circle it is.',
			picture: {
				alt: 'A circle with a radius of 6 centimeters. Two radii make an angle of 60 degrees.',
				draw: [
					{ circle: [50, 50, 38] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[50, 50],
							[88, 50]
						]
					},
					{
						line: [
							[50, 50],
							[69, 17.1]
						]
					},
					{ arc: [50, 50, 9, -60, 0], soft: true },
					{ label: '60°', at: [67, 41] },
					{ label: '6 cm', at: [68, 58] }
				]
			},
			problem: 'Find the length of the\narc of 60°.',
			lines: [
				{ text: '60 ÷ 360 = $\\frac{1}{6}$', note: 'The part of the full circle' },
				{ text: '2 · π · 6 = 12π', note: 'All the way around' },
				{ text: '12π ÷ 6 = 2π cm', note: 'One sixth of it. That is about 6.3 cm' }
			]
		},
		{
			id: 'edge',
			type: 'card',
			title: 'On the edge it is half',
			picture: {
				alt: 'A circle with center O. The angle A O B at the center is 100 degrees. The lines from C on the circle to A and B make an angle of 50 degrees.',
				draw: [
					{ circle: [50, 50, 38] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[50, 50],
							[20.9, 74.4]
						],
						soft: true
					},
					{
						line: [
							[50, 50],
							[79.1, 74.4]
						],
						soft: true
					},
					{
						line: [
							[20.9, 74.4],
							[43.4, 12.6],
							[79.1, 74.4]
						]
					},
					{ label: '100°', at: [50, 66], soft: true },
					{ label: '50°', at: [45.5, 32.5] },
					{ label: 'O', at: [56, 45] },
					{ label: 'A', at: [15.1, 79.2] },
					{ label: 'B', at: [84.9, 79.2] },
					{ label: 'C', at: [42.1, 5.2] }
				]
			},
			board: ['Center: the arc', 'Edge: half of the arc'],
			body: [
				'Now look at an arc AB from a point C on the circle. This is an **inscribed angle**. C is farther away than O, so its angle is smaller: exactly half of the arc.',
				'Why half? Draw a line from C to O and a little past it. OA and OC are both radii, so triangle AOC has two equal angles. The angle outside it at O is as big as both together. The same is true on the B side.'
			]
		},
		{
			id: 'same-arc',
			type: 'solve',
			title: 'Two points see one arc',
			picture: {
				alt: 'A circle with four points on it. The lines from C to A and B make an angle of 42 degrees. The lines from D to A and B make the angle x.',
				draw: [
					{ circle: [50, 50, 38] },
					{
						line: [
							[24.6, 78.2],
							[31, 17.1],
							[75.4, 78.2]
						]
					},
					{
						line: [
							[24.6, 78.2],
							[69, 17.1],
							[75.4, 78.2]
						],
						soft: true
					},
					{ label: '42°', at: [37.8, 39] },
					{ label: 'x', at: [62.2, 38] },
					{ label: 'A', at: [19.6, 83.8] },
					{ label: 'B', at: [80.4, 83.8] },
					{ label: 'C', at: [27.3, 10.6] },
					{ label: 'D', at: [72.8, 10.6] }
				]
			},
			problem: 'How big are arc AB and x?',
			lines: [
				{
					text: 'Arc AB = 84°',
					note: 'C is on the edge',
					ask: {
						hint: 'Is C at the center or on the edge? So what is 42° half of?',
						options: ['Arc AB = 21°', 'Arc AB = 42°', 'Arc AB = 84°'],
						answer: 2,
						why: 'The angle at C is half of the arc, so the arc is 2 · 42 = 84°. It would be 42° if C were the center.'
					}
				},
				{
					text: 'x = 42°',
					note: 'D sees the same arc AB',
					ask: {
						hint: 'Which arc is across from x? Where does D lie?',
						options: ['x = 42°', 'x = 84°', 'x = 48°', 'x = 96°'],
						answer: 0,
						why: 'D is on the edge as well, so x is half of the same 84°. All points on that side of AB see the arc at the same angle.'
					}
				}
			]
		},
		{
			id: 'half-circle',
			type: 'solve',
			title: 'When the arc is a half circle',
			picture: {
				alt: 'A circle with a straight line A B through its center O. C is a point on the circle, joined to A and to B. The angle at A is 35 degrees and the angle at B is x.',
				draw: [
					{ circle: [50, 50, 38] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[12, 50],
							[88, 50],
							[63, 14.3]
						],
						closed: true
					},
					{ label: '35°', at: [35, 43.5] },
					{ label: 'x', at: [76, 43] },
					{ label: 'O', at: [50, 58] },
					{ label: 'A', at: [6, 50] },
					{ label: 'B', at: [94, 50] },
					{ label: 'C', at: [65.6, 7.2] }
				]
			},
			problem: 'AB goes through O.\nHow big is x?',
			lines: [
				{
					text: 'Angle C = 90°',
					note: 'C sees the half circle below AB',
					ask: {
						hint: 'How many degrees does the half circle have? C lies on the edge.',
						options: ['Angle C = 70°', 'Angle C = 90°', 'Angle C = 180°'],
						answer: 1,
						why: 'The arc is 180°, and an angle on the edge is half of it. So every angle in a half circle is a right angle.'
					}
				},
				{
					text: 'x = 55°',
					note: '35 + 90 + x = 180',
					ask: {
						hint: 'Use the sum of the three corners.',
						options: ['x = 35°', 'x = 65°', 'x = 145°', 'x = 55°'],
						answer: 3,
						why: '180 − 90 − 35 = 55. x is 35° only if CA and CB are equally long, and here they are not.'
					}
				}
			]
		},
		{
			id: 'right-angles',
			type: 'card',
			title: 'Two more right angles',
			picture: {
				alt: 'A circle with a line that touches it at the top. The radius to that point stands at a right angle to the line. Lower down, another line from the center meets a chord at a right angle in its middle.',
				draw: [
					{ circle: [50, 52, 34] },
					{ circle: [50, 52, 1.8], filled: true },
					{
						line: [
							[12, 18],
							[88, 18]
						]
					},
					{
						line: [
							[50, 18],
							[50, 72]
						],
						soft: true
					},
					{ right: [50, 18, 90] },
					{
						line: [
							[22.5, 72],
							[77.5, 72]
						]
					},
					{ right: [50, 72, 0] },
					{ label: 'tangent', at: [79, 10] },
					{ label: 'chord', at: [36, 65] }
				]
			},
			body: [
				'A **tangent** touches the circle at one point only. The radius to that point meets it at 90°.',
				'A **chord** joins two points of the circle. The line from the center that meets it at 90° cuts it into two equal halves.',
				'A right angle means you can use a^2 + b^2 = c^2. Draw the radius, and a right triangle appears.'
			]
		},
		{
			id: 'tangent-length',
			type: 'solve',
			title: 'How long is the tangent?',
			picture: {
				alt: 'A circle with center O and a radius of 8 to the point T. A line from P touches the circle at T. The distance from O to P is 17 and the tangent from P to T is t.',
				draw: [
					{ circle: [31, 58, 28.8] },
					{ circle: [31, 58, 1.8], filled: true },
					{
						line: [
							[31, 58],
							[44.6, 32.6],
							[92.2, 58]
						],
						closed: true
					},
					{ right: [44.6, 32.6, 118.1] },
					{ label: '8', at: [32, 44] },
					{ label: '17', at: [72, 66] },
					{ label: 't', at: [71, 40] },
					{ label: 'O', at: [24, 61] },
					{ label: 'P', at: [96.5, 58] },
					{ label: 'T', at: [46, 25] }
				]
			},
			problem: 'PT is a tangent. Find t.',
			lines: [
				{
					text: '8^2 + t^2 = 17^2',
					note: 'The right angle is at T',
					ask: {
						hint: 'Where is the right angle? Which side is across from it?',
						options: ['8^2 + 17^2 = t^2', '8^2 + t^2 = 17^2', '8 + t = 17'],
						answer: 1,
						why: 'OP is across from the right angle at T, so the 17 stands alone. With 8^2 + 17^2 you put the right angle at O.'
					}
				},
				{
					text: 't = 15',
					note: '289 − 64 = 225',
					ask: {
						hint: 'What is t^2? Or do you know the triple?',
						options: ['t = 9', 't = 19', 't = 15'],
						answer: 2,
						why: '225 = 15^2, and 8-15-17 is a triple. The 9 comes from 17 − 8 without the squares.'
					}
				}
			]
		},
		{
			id: 'chord-length',
			type: 'solve',
			title: 'How long is the chord?',
			picture: {
				alt: 'A circle with a radius of 10 centimeters. A chord lies 6 centimeters from the center. A line from the center meets the chord at a right angle.',
				draw: [
					{ circle: [50, 47, 40] },
					{ circle: [50, 47, 1.8], filled: true },
					{
						line: [
							[18, 71],
							[82, 71]
						]
					},
					{
						line: [
							[50, 47],
							[50, 71]
						],
						soft: true
					},
					{
						line: [
							[50, 47],
							[82, 71]
						]
					},
					{ right: [50, 71, 0] },
					{ label: '6', at: [44, 59] },
					{ label: '10', at: [70, 53] }
				]
			},
			problem: 'Radius 10 cm. The chord is\n6 cm from the center.',
			lines: [
				{
					text: 'half^2 = 10^2 − 6^2 = 64',
					note: 'The radius is the longest side of the right triangle'
				},
				{ text: 'half = 8 cm', note: '8 · 8 = 64' },
				{
					text: 'Chord = 16 cm',
					note: 'The two halves are equal',
					ask: {
						hint: 'What part of the chord is the side of the right triangle?',
						options: ['Chord = 8 cm', 'Chord = 12 cm', 'Chord = 20 cm', 'Chord = 16 cm'],
						answer: 3,
						why: 'The triangle gives only one half, 8 cm. The chord has two of them. 20 cm is the widest line across, through the center.'
					}
				}
			]
		},
		{
			id: 'always-right',
			type: 'sort',
			title: 'Is it always 90°?',
			hint: 'Try to draw one that is clearly not 90°. If you can, it is not always.',
			groups: ['Always 90°', 'Not always'],
			items: [
				{ text: 'Angle in a half circle', group: 0 },
				{ text: 'Two radii', group: 1 },
				{ text: 'Tangent and its radius', group: 0 },
				{ text: 'Two crossing chords', group: 1 },
				{ text: 'Center line to mid-chord', group: 0 },
				{ text: 'Edge angle of any arc', group: 1 }
			],
			why: 'Two radii can open at any angle, and chords can cross at any angle. An edge angle is 90° only when its arc is 180°.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Which one is bigger, the angle at the center or the one on the edge?',
			picture: {
				alt: 'A circle with center O. The angle at C on the circle is 50 degrees, and it sees the arc A B. A, O and B make a triangle, and y is its angle at A.',
				draw: [
					{ circle: [50, 50, 38] },
					{ circle: [50, 50, 1.8], filled: true },
					{
						line: [
							[20.9, 74.4],
							[43.4, 12.6],
							[79.1, 74.4]
						],
						soft: true
					},
					{
						line: [
							[50, 50],
							[20.9, 74.4],
							[79.1, 74.4]
						],
						closed: true
					},
					{ label: '50°', at: [45.5, 32.5] },
					{ label: 'O', at: [50, 42] },
					{ label: 'y', at: [37, 69.5] },
					{ label: 'A', at: [15.1, 79.2] },
					{ label: 'B', at: [84.9, 79.2] },
					{ label: 'C', at: [42.1, 5.2] }
				]
			},
			problem: 'How big is y?',
			lines: [
				'At O: 50 ÷ 2 = 25°',
				'OA = OB, so two angles are y',
				'y = (180 − 25) ÷ 2',
				'y = 77.5°'
			],
			answer: 0,
			fix: 'At O: 2 · 50 = 100°',
			why: 'The center has the bigger angle, twice the one on the edge. The rest of the method is right: y = (180 − 100) ÷ 2 = 40°.'
		},
		{
			id: 'four-corners',
			type: 'question',
			title: 'How big is x?',
			hint: 'Which arc does the 75° angle see? Which part of the circle is left for x?',
			picture: {
				alt: 'A shape with four corners A, B, C and D, all on a circle. The angle at A is 75 degrees. The angle at C, across from A, is x.',
				draw: [
					{ circle: [50, 50, 38] },
					{
						line: [
							[12.6, 56.6],
							[63, 85.7],
							[87.4, 43.4],
							[56.6, 12.6]
						],
						closed: true
					},
					{ label: '75°', at: [27, 53.5] },
					{ label: 'x', at: [78, 47] },
					{ label: 'A', at: [5, 57] },
					{ label: 'B', at: [65.6, 92.8] },
					{ label: 'C', at: [95, 42] },
					{ label: 'D', at: [57.9, 5.2] }
				]
			},
			options: ['75°', '105°', '150°', '15°'],
			answer: 1,
			why: 'The angle at A sees an arc of 150°. The rest is 360 − 150 = 210°, and x is half of that: 105°. So corners across from each other add up to 180° here.'
		},
		{
			id: 'bilao',
			type: 'question',
			title: 'Curved edge of one slice?',
			hint: 'Which part of the way around does one slice get?',
			picture: {
				alt: 'A round tray with a radius of 20 centimeters, cut into 8 equal slices.',
				draw: [
					{ circle: [50, 50, 38] },
					{
						line: [
							[88, 50],
							[12, 50]
						],
						soft: true
					},
					{
						line: [
							[76.9, 23.1],
							[23.1, 76.9]
						],
						soft: true
					},
					{
						line: [
							[50, 12],
							[50, 88]
						],
						soft: true
					},
					{
						line: [
							[23.1, 23.1],
							[76.9, 76.9]
						],
						soft: true
					},
					{
						line: [
							[50, 50],
							[88, 50]
						]
					},
					{
						line: [
							[50, 50],
							[76.9, 23.1]
						]
					},
					{ arc: [50, 50, 41, -45, 0] },
					{ label: '20 cm', at: [68, 57] }
				]
			},
			board: ['A round bilao is cut into 8 equal slices. Use 3.14 for π.'],
			options: ['15.7 cm', '7.85 cm', '125.6 cm', '157 cm'],
			answer: 0,
			why: 'All the way around is 2 · 3.14 · 20 = 125.6 cm, and one slice gets 1/8: 15.7 cm. The 157 comes from the area, πr^2 ÷ 8, and 7.85 forgets the 2 in 2πr.'
		}
	]
} satisfies Lesson;
