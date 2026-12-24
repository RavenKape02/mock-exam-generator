import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/earth-science/2-plates-and-earthquakes',
	steps: [
		{
			id: 'three-moves',
			type: 'card',
			title: 'Three ways plates move',
			body: [
				'At the edge of two plates only three things can happen. Ask **which way did each side move?** The rest follows.',
				'When plates push together, a thin, heavy sea plate sinks under the other: **subduction**. The Philippine Trench, east of Mindanao, is made this way. Two land plates are too light to sink, so they fold up.',
				'When plates slide past each other, nothing is made or lost, but the ground breaks and shifts. The Philippine Fault moves like this, from Luzon to Mindanao.'
			],
			board: [
				'apart → ridge or rift, new crust',
				'together → trench or mountains',
				'past → a sideways shift'
			]
		},
		{
			id: 'sort-edges',
			type: 'sort',
			title: 'How did the sides move?',
			hint: 'Is there a gap being filled, a squeeze, or a line that was cut and moved?',
			groups: ['Apart', 'Together', 'Past'],
			items: [
				{ text: 'Deep sea trench', group: 1 },
				{ text: 'Fence cut and shifted', group: 2 },
				{ text: 'Rift valley that widens', group: 0 },
				{ text: 'Folded rock layers', group: 1 },
				{ text: 'River that jumps aside', group: 2 },
				{ text: 'Youngest sea floor', group: 0 }
			],
			why: 'New sea floor and rifts need a gap. Trenches and folds need a squeeze. A fence or river that no longer lines up shows two sides that slid past each other.'
		},
		{
			id: 'faults',
			type: 'card',
			title: 'Read a fault',
			picture: {
				alt: 'Two cuts through the ground, each with a slanted fault. On the left, marked normal, the sides are pulled apart and the right block, which rests on the slope, is lower. On the right, marked reverse, the sides are pushed together and the right block is higher.',
				draw: [
					{
						line: [
							[4, 34],
							[20, 34],
							[36, 74],
							[4, 74]
						],
						closed: true
					},
					{
						line: [
							[24, 44],
							[46, 44],
							[46, 74],
							[36, 74]
						]
					},
					{
						line: [
							[4, 50],
							[26.4, 50]
						],
						soft: true
					},
					{
						line: [
							[30.4, 60],
							[46, 60]
						],
						soft: true
					},
					{
						line: [
							[19, 18],
							[8, 18]
						]
					},
					{
						line: [
							[12.1, 20.8],
							[8, 18],
							[12.1, 15.2]
						]
					},
					{
						line: [
							[27, 18],
							[38, 18]
						]
					},
					{
						line: [
							[33.9, 15.2],
							[38, 18],
							[33.9, 20.8]
						]
					},
					{
						line: [
							[54, 44],
							[74, 44],
							[86, 74],
							[54, 74]
						],
						closed: true
					},
					{
						line: [
							[74, 44],
							[70, 34],
							[96, 34],
							[96, 74],
							[86, 74]
						]
					},
					{
						line: [
							[54, 60],
							[80.4, 60]
						],
						soft: true
					},
					{
						line: [
							[76.4, 50],
							[96, 50]
						],
						soft: true
					},
					{
						line: [
							[60, 18],
							[71, 18]
						]
					},
					{
						line: [
							[66.9, 15.2],
							[71, 18],
							[66.9, 20.8]
						]
					},
					{
						line: [
							[92, 18],
							[81, 18]
						]
					},
					{
						line: [
							[85.1, 20.8],
							[81, 18],
							[85.1, 15.2]
						]
					},
					{ label: 'normal', at: [25, 86] },
					{ label: 'reverse', at: [75, 86] }
				]
			},
			body: [
				'A fault is often slanted, so one block rests on the slope of the other. Watch the block **on top of the slope**.',
				'Pull the sides apart and it slips down: a **normal** fault. Push them together and it is forced up: a **reverse** fault.',
				'If both sides stay level and only shift sideways, it is a **strike-slip** fault.'
			]
		},
		{
			id: 'road-cut',
			type: 'question',
			title: 'What made this fault?',
			hint: 'First find the block that rests on the slope. Then ask if it went up or down.',
			picture: {
				alt: 'A cut through the ground with a fault that slants down to the left. The left block rests on the slope. One marked layer is higher in the left block than in the right block.',
				draw: [
					{
						line: [
							[8, 26],
							[70, 26],
							[38, 86],
							[8, 86]
						],
						closed: true
					},
					{
						line: [
							[62, 41],
							[92, 41],
							[92, 86],
							[38, 86]
						]
					},
					{
						line: [
							[8, 42],
							[61.5, 42]
						]
					},
					{
						line: [
							[8, 50],
							[57.2, 50]
						]
					},
					{
						line: [
							[53.5, 57],
							[92, 57]
						]
					},
					{
						line: [
							[49.2, 65],
							[92, 65]
						]
					},
					{ label: 'layer', at: [28, 46] },
					{ label: 'layer', at: [76, 61] }
				]
			},
			options: [
				'The ground was pulled apart',
				'The ground was pushed together',
				'The two sides slid sideways',
				'The right side was washed away'
			],
			answer: 1,
			why: 'The left block rests on the slope, and its layer is higher, so it was forced up. That takes a push from both sides: a reverse fault. A pull would let that block slip down.'
		},
		{
			id: 'waves',
			type: 'card',
			title: 'Where an earthquake starts',
			picture: {
				alt: 'A cut through the ground. The focus is a dot deep below. A dashed line goes straight up from it to the epicenter on the surface. Rings of waves spread from the focus. A station stands on the surface far to the right.',
				draw: [
					{
						line: [
							[4, 34],
							[96, 34]
						]
					},
					{
						line: [
							[34, 74],
							[34, 34]
						],
						dashed: true,
						soft: true
					},
					{ circle: [34, 74, 2], filled: true },
					{ circle: [34, 34, 2], filled: true },
					{ circle: [34, 74, 9], soft: true },
					{ arc: [34, 74, 18, 180, 360], soft: true },
					{ arc: [34, 74, 27, 200, 340], soft: true },
					{
						line: [
							[56, 64],
							[80, 42]
						]
					},
					{
						line: [
							[75.1, 42.7],
							[80, 42],
							[78.9, 46.9]
						]
					},
					{
						line: [
							[80, 34],
							[84, 24],
							[88, 34]
						]
					},
					{ label: 'focus', at: [34, 92] },
					{ label: 'epicenter', at: [34, 24] },
					{ label: 'station', at: [84, 16] }
				]
			},
			body: [
				'The rock first slips at the **focus**, deep underground. The point on the surface straight above it is the **epicenter**.',
				'Two kinds of waves leave at the same time. **P waves** push and pull, and they are faster. **S waves** shake the ground across their path and come second. They cannot pass through a liquid.',
				'It is like two runners with different speeds: the longer the race, the wider the gap between them.'
			]
		},
		{
			id: 'watch-gap',
			type: 'solve',
			title: 'Watch: from gap to distance',
			hint: 'P is faster. What does a longer wait for S tell you?',
			problem: 'P wave arrives at 8:20:10\nS wave arrives at 8:20:25\nHow far is the epicenter?',
			lines: [
				{ text: 'Gap: 25 − 10 = 15 seconds', note: 'Subtract the two arrival times' },
				{
					text: 'About 8 km for each second',
					note: 'A good rough value for a quake this close'
				},
				{ text: '15 × 8 = 120 km', note: 'A longer gap means a farther quake' },
				{
					text: 'Draw a circle, radius 120 km',
					note: 'One station gives the distance, never the direction'
				}
			]
		},
		{
			id: 'slide-gap',
			type: 'slider',
			title: 'Put the quake 96 km away',
			hint: 'Each second of gap adds 8 km. How many eights are in 96?',
			scene: 'level',
			params: {
				input: 'Gap',
				inputUnit: 'seconds',
				output: 'Distance',
				outputUnit: 'km',
				rule: 'direct',
				k: 8
			},
			label: 'Seconds between P and S',
			min: 0,
			max: 30,
			step: 1,
			start: 4,
			accept: { values: [12] },
			why: '96 ÷ 8 = 12 seconds. Close to the epicenter the two waves come almost together. Far away, people feel a small jolt first and the stronger shaking later.'
		},
		{
			id: 'your-gap',
			type: 'solve',
			title: 'Now you find the distance',
			problem: 'P wave arrives at 2:14:50\nS wave arrives at 2:15:15\nWhere is the epicenter?',
			lines: [
				{
					text: 'Gap: 25 seconds',
					note: '10 seconds to 2:15:00, then 15 more',
					ask: {
						options: ['Gap: 35 seconds', 'Gap: 65 seconds', 'Gap: 25 seconds', 'Gap: 15 seconds'],
						answer: 2,
						hint: 'Count up from 2:14:50 to the next full minute first.',
						why: 'From 2:14:50 to 2:15:00 is 10 seconds, and 15 more makes 25. 50 − 15 = 35 forgets that a new minute began.'
					}
				},
				{
					text: 'Anywhere 200 km from here',
					note: '25 × 8 = 200, but in no known direction',
					ask: {
						options: [
							'Anywhere 200 km from here',
							'200 km to the east of here',
							'Anywhere 25 km from here',
							'200 km straight down'
						],
						answer: 0,
						hint: 'Change seconds to km. Then ask if one station can tell the direction.',
						why: '25 × 8 = 200 km. One station knows only how far, so every point on that circle is still possible.'
					}
				}
			]
		},
		{
			id: 'three-stations',
			type: 'question',
			title: 'Where is the epicenter?',
			hint: 'The epicenter must be at the right distance from every station, not only from two.',
			picture: {
				alt: 'A map with three stations, 1, 2 and 3. Around each station is a circle at its distance from the epicenter. Four points are marked: W where only circles 1 and 2 cross, X in the middle of the stations, Y where circles 1, 2 and 3 cross, and Z on circle 2 only.',
				draw: [
					{ circle: [36, 50, 26], soft: true },
					{ circle: [56, 34, 26.3], soft: true },
					{ circle: [38, 72, 25], soft: true },
					{
						line: [
							[34, 52],
							[36, 48],
							[38, 52]
						],
						closed: true
					},
					{
						line: [
							[54, 36],
							[56, 32],
							[58, 36]
						],
						closed: true
					},
					{
						line: [
							[36, 74],
							[38, 70],
							[40, 74]
						],
						closed: true
					},
					{ label: '1', at: [29, 50], soft: true },
					{ label: '2', at: [63, 34], soft: true },
					{ label: '3', at: [31, 73], soft: true },
					{ circle: [31.5, 24.4, 1.6], filled: true },
					{ circle: [46, 56, 1.6], filled: true },
					{ circle: [60, 60, 1.6], filled: true },
					{ circle: [82.3, 34, 1.6], filled: true },
					{ label: 'W', at: [25, 18] },
					{ label: 'X', at: [52, 52] },
					{ label: 'Y', at: [67, 64] },
					{ label: 'Z', at: [89, 34] }
				]
			},
			options: ['Point W', 'Point X', 'Point Y', 'Point Z'],
			answer: 2,
			why: 'Only at Y do all three circles meet, so only Y has the right distance to all three stations. Two circles still leave two places, W and Y. The middle of the stations means nothing.'
		},
		{
			id: 'size-or-shaking',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'One earthquake has one **magnitude**. Why does it have many **intensities**?',
			back: 'Magnitude is the energy of the whole quake. Intensity is the shaking in one place, and each place shakes differently.',
			note: 'One step up in magnitude is about 32 times the energy. In the Philippines, intensity is reported on the PEIS, from I to X.'
		},
		{
			id: 'two-towns',
			type: 'question',
			title: 'Read the report',
			hint: 'Which of the two numbers belongs to the earthquake, and which to the place?',
			board: [
				'Magnitude 6.8 offshore quake',
				'Coastal town: Intensity VII',
				'City 300 km away: Intensity III'
			],
			options: [
				'The town and the city had two quakes',
				'The magnitude dropped to 3 in the city',
				'The instruments in the city were wrong',
				'It was one quake, felt less far away'
			],
			answer: 3,
			why: 'The magnitude, 6.8, is the same for everyone. Waves lose strength as they spread, so the far city shook less. Soft ground or weak buildings can also raise the intensity in one place.'
		},
		{
			id: 'deeper-west',
			type: 'question',
			title: 'What is below Mindanao?',
			hint: 'Imagine a line through all the points where the quakes start. What shape does it make?',
			board: [
				'The Philippine Trench lies east of Mindanao. Near the trench, earthquakes start close to the surface. Farther west, under the island, many start deeper and deeper.'
			],
			options: [
				'A sea plate slopes down to the west',
				'Two plates are moving apart there',
				'The sea floor slides to the north',
				'The land plate sinks under the sea'
			],
			answer: 0,
			why: 'The quakes follow the plate as it sinks: shallow at the trench, deeper farther in. Plates that move apart or slide past each other have only shallow quakes, with no slope going down.'
		}
	]
} satisfies Lesson;
