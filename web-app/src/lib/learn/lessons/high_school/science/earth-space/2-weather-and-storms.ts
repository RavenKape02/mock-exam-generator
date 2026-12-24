import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/earth-space/2-weather-and-storms',
	steps: [
		{
			id: 'layers',
			type: 'card',
			title: 'The air has layers',
			picture: {
				alt: 'Layers of air above the ground, from the bottom up: troposphere up to 12 km, stratosphere up to 50 km, mesosphere up to 85 km, and the thermosphere above it.',
				draw: [
					{
						line: [
							[4, 97],
							[96, 97]
						]
					},
					{
						line: [
							[4, 85],
							[96, 85]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[4, 53],
							[96, 53]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[4, 23],
							[96, 23]
						],
						dashed: true,
						soft: true
					},
					{ label: 'thermosphere', at: [34, 12] },
					{ label: 'mesosphere', at: [34, 38] },
					{ label: 'stratosphere', at: [34, 69] },
					{ label: 'troposphere', at: [34, 90] },
					{ label: '85 km', at: [82, 23], soft: true },
					{ label: '50 km', at: [82, 53], soft: true },
					{ label: '12 km', at: [82, 85], soft: true }
				]
			},
			body: [
				'We live in the lowest layer, the **troposphere**. Almost all clouds, rain and storms are here.',
				'The **stratosphere** holds the **ozone layer**. Ozone is a gas that stops most of the sunlight that harms our skin. In the **mesosphere**, small rocks from space burn up.',
				'The heights are averages. Above the Philippines the lowest layer reaches higher, to about 17 km.'
			]
		},
		{
			id: 'which-layer',
			type: 'sort',
			title: 'In which layer is it?',
			hint: 'Compare each height with 12 km and 50 km. No height given? Think of what happens in each layer.',
			groups: ['Troposphere', 'Stratosphere', 'Mesosphere'],
			items: [
				{ text: 'Rain cloud', group: 0 },
				{ text: 'Balloon at 30 km', group: 1 },
				{ text: 'Rock burning at 75 km', group: 2 },
				{ text: 'Top of Mount Apo, 3 km', group: 0 },
				{ text: 'Ozone layer', group: 1 },
				{ text: 'Glowing dust at 80 km', group: 2 }
			],
			why: 'Even the highest mountain on Earth, about 9 km, is still in the troposphere. The ozone layer is far above the rain clouds.'
		},
		{
			id: 'wind',
			type: 'card',
			title: 'Warm air rises, wind blows',
			picture: {
				alt: 'Hot land is on the left and the cool sea is on the right. Air rises over the land, moves out to sea high up, and sinks over the sea. Low down, wind blows from the sea to the land.',
				draw: [
					{
						line: [
							[4, 84],
							[48, 84],
							[54, 89],
							[62, 87],
							[70, 89],
							[78, 87],
							[86, 89],
							[96, 87]
						]
					},
					{
						line: [
							[18, 68],
							[18, 28]
						]
					},
					{
						line: [
							[14.6, 33],
							[18, 28],
							[21.4, 33]
						]
					},
					{
						line: [
							[26, 20],
							[74, 20]
						],
						soft: true
					},
					{
						line: [
							[69, 16.6],
							[74, 20],
							[69, 23.4]
						],
						soft: true
					},
					{
						line: [
							[82, 28],
							[82, 68]
						],
						soft: true
					},
					{
						line: [
							[85.4, 63],
							[82, 68],
							[78.6, 63]
						],
						soft: true
					},
					{
						line: [
							[74, 74],
							[28, 74]
						]
					},
					{
						line: [
							[33, 77.4],
							[28, 74],
							[33, 70.6]
						]
					},
					{ label: 'wind', at: [50, 65] },
					{ label: 'hot land', at: [25, 94] },
					{ label: 'cool sea', at: [76, 96] }
				]
			},
			body: [
				'By day the land gets hot faster than the sea. The air above it warms up and rises. Now the air presses less on the land: **low pressure**.',
				'Cool air from the sea moves in to take its place. That is **wind**. It blows from high pressure to low pressure.',
				'We name a wind after the place it comes from. This one is a **sea breeze**.'
			]
		},
		{
			id: 'night',
			type: 'solve',
			title: 'Now it is night',
			problem: 'At night the land cools\nfaster than the sea.\nWhere does the wind blow?',
			lines: [
				{
					text: 'Warmer: the sea',
					note: 'It loses its heat slowly',
					ask: {
						options: ['Warmer: the land', 'Warmer: both the same', 'Warmer: the sea'],
						answer: 2,
						hint: 'Read the problem again. Which one loses heat first?',
						why: 'The land heats fast and also cools fast. So by night the sea is the warmer one.'
					}
				},
				{ text: 'Air rises over the sea', note: 'Warm air rises, so the pressure is low there' },
				{
					text: 'Wind: from land to sea',
					note: 'From high pressure to low pressure',
					ask: {
						options: ['Wind: from land to sea', 'Wind: from sea to land', 'Wind: straight down'],
						answer: 0,
						hint: 'Air moves in where the warm air has gone up.',
						why: 'The cool air over the land moves out to take the place of the rising air. This is a **land breeze**. It helps small fishing boats go out before sunrise.'
					}
				}
			]
		},
		{
			id: 'monsoons',
			type: 'card',
			title: 'Winds for a whole season',
			body: [
				'A **monsoon** is a wind that changes direction with the season. It works like a sea breeze, but between all of Asia and the ocean.',
				'From about June to September, warm and wet air comes from the southwest: the **habagat**. It brings long rains, most of all to the west side of the country.',
				'From about November to February, cool air comes from the northeast: the **amihan**. It is dry at first, but it picks up water over the Pacific Ocean.'
			],
			board: ['Habagat: from the southwest', 'Amihan: from the northeast']
		},
		{
			id: 'january-rain',
			type: 'question',
			title: 'Which side gets the rain?',
			hint: 'Where does this wind come from, and what does it cross before it gets here?',
			board: [
				'It is January and the amihan blows. A long line of mountains runs from north to south. Where does most of the rain fall?'
			],
			options: [
				'On the west side',
				'The same on both sides',
				'Nowhere, amihan is always dry',
				'On the east side'
			],
			answer: 3,
			why: 'The wind comes over the Pacific and reaches the east side first. The mountains push the wet air up, it cools, and rain falls there. The west side gets the dry air that is left.'
		},
		{
			id: 'tools',
			type: 'card',
			title: 'One tool for one question',
			body: [
				'How hard does the air press? Use a **barometer**. If its number falls fast, a storm may be coming.',
				'How fast is the wind? An **anemometer** has cups that spin. A **wind vane** shows where the wind comes from.',
				'How much water is in the air as a gas? Use a **hygrometer**. A **rain gauge** catches the rain, so you can measure how much fell.'
			]
		},
		{
			id: 'pick-tool',
			type: 'sort',
			title: 'Which tool do you need?',
			hint: 'Is the question about pressure, about the speed of wind, or about water in the air?',
			groups: ['Barometer', 'Anemometer', 'Hygrometer'],
			items: [
				{ text: 'Is the air damp today?', group: 2 },
				{ text: 'Is wind too strong for boats?', group: 1 },
				{ text: 'Is the air pressure low?', group: 0 },
				{ text: 'Did the wind reach 90 km/h?', group: 1 },
				{ text: 'Does the air press less now?', group: 0 },
				{ text: 'Is the air dry enough for rice?', group: 2 }
			],
			why: 'Damp air holds a lot of water as a gas, so rice and clothes dry slowly. A rain gauge would not help there: it measures only the rain that has fallen.'
		},
		{
			id: 'typhoon',
			type: 'card',
			title: 'Warm sea feeds a typhoon',
			picture: {
				alt: 'A typhoon seen from above. A small circle in the center is marked eye. The ring around it is marked eyewall. Curved arrows go around it, opposite to the hands of a clock, and in toward the center.',
				draw: [
					{ circle: [50, 50, 9] },
					{ circle: [50, 50, 18], soft: true },
					{
						line: [
							[93.2, 34.3],
							[87.1, 26],
							[79.6, 19.6],
							[71.2, 15.3],
							[62.4, 13.2],
							[53.7, 13.1],
							[45.6, 15],
							[38.5, 18.5],
							[32.8, 23.4],
							[28.6, 29.1],
							[26, 35.3],
							[25, 41.6],
							[25.6, 47.6],
							[27.4, 52.8],
							[30.3, 57.2]
						]
					},
					{
						line: [
							[30.4, 51.2],
							[30.3, 57.2],
							[24.7, 54.9]
						]
					},
					{
						line: [
							[6.8, 65.7],
							[12.9, 74],
							[20.4, 80.4],
							[28.8, 84.7],
							[37.6, 86.8],
							[46.3, 86.9],
							[54.4, 85],
							[61.5, 81.5],
							[67.2, 76.6],
							[71.4, 70.9],
							[74, 64.7],
							[75, 58.4],
							[74.4, 52.4],
							[72.6, 47.2],
							[69.7, 42.8]
						]
					},
					{
						line: [
							[69.6, 48.8],
							[69.7, 42.8],
							[75.3, 45.1]
						]
					},
					{ label: 'eye', at: [50, 50] },
					{ label: 'eyewall', at: [50, 73] }
				]
			},
			body: [
				'A typhoon starts over warm sea, about 27 °C or more. Warm, wet air rises and leaves very low pressure. More air rushes in and spins.',
				'The strongest wind is in the ring called the **eyewall**. Inside it is the **eye**, which is calm.',
				'Over land the typhoon gets weaker, because it no longer gets warm, wet air from the sea.'
			]
		},
		{
			id: 'sudden-calm',
			type: 'question',
			title: 'Why is it calm now?',
			hint: 'Which part of a typhoon is calm, and has the lowest pressure?',
			board: [
				'The wind roared for hours. Then it stops within minutes. The barometer shows its lowest number of the day.'
			],
			options: [
				'The typhoon has ended',
				'The eye is above you',
				'The typhoon missed you',
				'The eyewall is above you'
			],
			answer: 1,
			why: 'Low pressure means that the center is here. After the eye comes the other side of the eyewall, with strong wind from the other direction. So stay inside until the all-clear.'
		},
		{
			id: 'signals',
			type: 'card',
			title: 'Read the wind signals',
			body: [
				'PAGASA, our weather office, raises a **wind signal** for each place. It tells how strong the wind may get there.',
				'It is raised before the wind comes. When No. 1 is first raised, the wind may still be 36 hours away. For No. 2 it is 24 hours, for No. 3 it is 18, and for No. 4 and No. 5 it is 12.',
				'The signal is only about wind. Floods can come even with No. 1.'
			],
			board: [
				'No. 1: 39 to 61 km/h',
				'No. 2: 62 to 88 km/h',
				'No. 3: 89 to 117 km/h',
				'No. 4: 118 to 184 km/h',
				'No. 5: 185 km/h or more'
			]
		},
		{
			id: 'calm-signal',
			type: 'question',
			title: 'What does the signal say?',
			hint: 'Is a signal about the wind now, or about the wind to come?',
			board: [
				'At 6 a.m. Signal No. 3 is raised for the first time in your town. The sky is clear and there is no wind.'
			],
			options: [
				'The typhoon has already gone',
				'The signal must be a mistake',
				'Very strong wind may come by midnight',
				'Heavy rain is coming, but not wind'
			],
			answer: 2,
			why: 'No. 3 gives about 18 hours: from 6 a.m. to midnight. Wind of 89 to 117 km/h may come by then. The calm hours are your time to get ready.'
		}
	]
} satisfies Lesson;
