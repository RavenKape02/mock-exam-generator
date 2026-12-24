import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/earth-science/3-air-and-storms',
	steps: [
		{
			id: 'layers',
			type: 'card',
			title: 'What heats each layer?',
			picture: {
				alt: 'A graph of temperature against height, cold on the left and warm on the right. Going up, the line turns colder in the troposphere, warmer in the stratosphere, colder in the mesosphere and warmer in the thermosphere.',
				draw: [
					{
						line: [
							[6, 94],
							[94, 94]
						]
					},
					{
						line: [
							[6, 78],
							[94, 78]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[6, 51],
							[94, 51]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[6, 20],
							[94, 20]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[38, 94],
							[18, 78],
							[34, 51],
							[8, 20],
							[42, 6]
						]
					},
					{ label: 'thermosphere', at: [70, 11] },
					{ label: 'mesosphere', at: [70, 36] },
					{ label: 'stratosphere', at: [70, 65] },
					{ label: 'troposphere', at: [70, 86] }
				]
			},
			body: [
				'Do not learn the layers as a list. Ask **where does the heat come from?**',
				'The ground heats the **troposphere**, so it gets colder as you go up. All our weather is here. In the **stratosphere**, ozone takes in ultraviolet light, so that layer gets warmer with height.',
				'The **mesosphere** has little to heat it and is the coldest. The thin **thermosphere** takes in the strongest rays. Last comes the exosphere, which fades into space.'
			]
		},
		{
			id: 'balloon',
			type: 'question',
			title: 'Why does it get warmer?',
			hint: 'Which layer is just above the weather? What does that layer hold?',
			board: [
				'A weather balloon rises over Cebu. Its thermometer falls to −80 °C at 17 km. Higher up, the reading slowly climbs again.'
			],
			options: [
				'Ozone there takes in sunlight',
				'Heat rises from the ground',
				'Meteors burn up around it',
				'Warm clouds surround it'
			],
			answer: 0,
			why: 'The balloon has entered the stratosphere, where ozone takes in ultraviolet light and heats the air. Heat from the ground fades with height, clouds stay below, and meteors burn far above.'
		},
		{
			id: 'turning-wind',
			type: 'card',
			title: 'The wind turns',
			picture: {
				alt: 'A low pressure center seen from above in the northern half of the Earth. Four winds start far out. Each one passes to the right of the center, so together they turn counterclockwise around the center. A dashed line shows the straight way one of them would take.',
				draw: [
					{
						line: [
							[96, 50],
							[91.2, 41.3],
							[85, 34.6],
							[77.9, 30],
							[70.6, 27.5],
							[63.6, 27.1],
							[57.3, 28.5],
							[52.3, 31.3]
						]
					},
					{
						line: [
							[52.3, 31.3],
							[48.7, 35.1]
						]
					},
					{
						line: [
							[53.6, 34],
							[48.7, 35.1],
							[49.5, 30.1]
						]
					},
					{
						line: [
							[50, 4],
							[41.3, 8.8],
							[34.6, 15],
							[30, 22.1],
							[27.5, 29.4],
							[27.1, 36.4],
							[28.5, 42.7],
							[31.3, 47.7]
						]
					},
					{
						line: [
							[31.3, 47.7],
							[35.1, 51.3]
						]
					},
					{
						line: [
							[34, 46.4],
							[35.1, 51.3],
							[30.1, 50.5]
						]
					},
					{
						line: [
							[4, 50],
							[8.8, 58.7],
							[15, 65.4],
							[22.1, 70],
							[29.4, 72.5],
							[36.4, 72.9],
							[42.7, 71.5],
							[47.7, 68.7]
						]
					},
					{
						line: [
							[47.7, 68.7],
							[51.3, 64.9]
						]
					},
					{
						line: [
							[46.4, 66],
							[51.3, 64.9],
							[50.5, 69.9]
						]
					},
					{
						line: [
							[50, 96],
							[58.7, 91.2],
							[65.4, 85],
							[70, 77.9],
							[72.5, 70.6],
							[72.9, 63.6],
							[71.5, 57.3],
							[68.7, 52.3]
						]
					},
					{
						line: [
							[68.7, 52.3],
							[64.9, 48.7]
						]
					},
					{
						line: [
							[66, 53.6],
							[64.9, 48.7],
							[69.9, 49.5]
						]
					},
					{
						line: [
							[90, 50],
							[64, 50]
						],
						dashed: true,
						soft: true
					},
					{ label: 'low', at: [50, 50] }
				]
			},
			body: [
				'Air moves from high pressure to low pressure. But the Earth spins under it, so in the north every wind is turned to its **right**. This is the **Coriolis effect**.',
				'So the winds cannot go straight into a low. They circle it **counterclockwise** in the north, and clockwise in the south.',
				'At the equator the effect is zero, so typhoons almost never form there.'
			]
		},
		{
			id: 'wind-from',
			type: 'question',
			title: 'Where is the wind from?',
			hint: 'Draw a counterclockwise circle around the center. Which way does it move at your town?',
			picture: {
				alt: 'A map with north at the top. A typhoon center is on the right. Your town is on the left, straight west of the center.',
				draw: [
					{ circle: [68, 54, 24], dashed: true, soft: true },
					{ circle: [68, 54, 2], filled: true },
					{ label: 'center', at: [70, 64] },
					{
						line: [
							[24, 51],
							[30, 51],
							[30, 57],
							[24, 57]
						],
						closed: true
					},
					{ label: 'town', at: [27, 66] },
					{
						line: [
							[12, 34],
							[12, 14]
						]
					},
					{
						line: [
							[9.2, 18.1],
							[12, 14],
							[14.8, 18.1]
						]
					},
					{ label: 'N', at: [12, 8] }
				]
			},
			board: ['The center of a typhoon is in the sea, straight east of your town in Quezon.'],
			options: ['From the east', 'From the south', 'From the north', 'From the west'],
			answer: 2,
			why: 'Counterclockwise winds go down the west side of the center, toward the south. So in your town the wind comes from the north. “From the east” would be true if air went straight out of the storm.'
		},
		{
			id: 'humidity',
			type: 'card',
			title: 'Why rising air rains',
			body: [
				'Warm air can hold more water vapor than cool air. **Relative humidity** compares what the air holds with the most it can hold.',
				'Cool the air and that limit drops. At 100% the air is full, and the extra vapor turns into drops: dew, fog or a cloud.',
				'Rising air always cools. So whatever lifts moist air can bring rain: a hot afternoon, a mountain, a front or a typhoon.'
			],
			board: ['rises → cools → full → rain']
		},
		{
			id: 'cool-night',
			type: 'solve',
			title: 'Follow the air into the night',
			problem: 'This air has 18 g of vapor.\nLimit at 30 °C: 30 g\nLimit at 20 °C: 17 g',
			lines: [
				{
					text: 'At 30 °C: $\\frac{18}{30}$ = 60%',
					note: 'What it holds, over the most it can hold'
				},
				{
					text: 'At 20 °C: 100%',
					note: 'It can hold only 17 g now, so it is full',
					ask: {
						options: ['At 20 °C: 60%', 'At 20 °C: 100%', 'At 20 °C: 57%', 'At 20 °C: 40%'],
						answer: 1,
						hint: 'Compare 18 g with the new limit.',
						why: '18 g is more than the 17 g limit, so the air is full: 100%. The vapor did not change when the air cooled. The limit did.'
					}
				},
				{
					text: '1 g turns into drops',
					note: '18 − 17 = 1',
					ask: {
						options: [
							'18 g turns into drops',
							'13 g turns into drops',
							'12 g turns into drops',
							'1 g turns into drops'
						],
						answer: 3,
						hint: 'How much vapor has no room any more?',
						why: 'The air keeps 17 g and loses only the extra 1 g, as dew or fog. 12 g is the room left at 30 °C, and 13 g is how far the limit dropped.'
					}
				}
			]
		},
		{
			id: 'fronts',
			type: 'card',
			title: 'When two airs meet',
			picture: {
				alt: 'A cut through the air at a cold front. A steep wedge of cold air on the left moves right along the ground. Warm air in front of it is lifted up along the edge of the wedge.',
				draw: [
					{
						line: [
							[4, 84],
							[96, 84]
						]
					},
					{
						line: [
							[6, 30],
							[26, 34],
							[42, 48],
							[52, 64],
							[58, 84]
						]
					},
					{
						line: [
							[14, 72],
							[42, 72]
						]
					},
					{
						line: [
							[37.9, 69.2],
							[42, 72],
							[37.9, 74.8]
						]
					},
					{ label: 'cold air', at: [24, 60] },
					{ label: 'warm air', at: [78, 70] },
					{
						line: [
							[60, 62],
							[46, 26]
						],
						soft: true
					},
					{
						line: [
							[44.9, 30.9],
							[46, 26],
							[50.1, 28.8]
						],
						soft: true
					},
					{
						line: [
							[72, 56],
							[62, 22]
						],
						soft: true
					},
					{
						line: [
							[60.5, 26.8],
							[62, 22],
							[65.9, 25.2]
						],
						soft: true
					},
					{ label: 'cloud', at: [56, 12] }
				]
			},
			body: [
				'Cold and warm air do not mix easily. The border between them is a **front**, and the lighter warm air always goes up.',
				'At a **cold front**, cold air pushes in like a wedge. It lifts the warm air fast, so tall clouds bring short, heavy rain.',
				'At a **warm front**, warm air moves in and climbs slowly over the cold air. Its flat clouds bring light rain for many hours.'
			]
		},
		{
			id: 'sort-fronts',
			type: 'sort',
			title: 'Which front is it?',
			hint: 'Which air is moving in? It decides how fast the warm air is lifted.',
			groups: ['Cold front', 'Warm front'],
			items: [
				{ text: 'Light rain all day', group: 1 },
				{ text: 'Tall storm clouds', group: 0 },
				{ text: 'A steep wedge', group: 0 },
				{ text: 'Cooler once it passes', group: 0 },
				{ text: 'Warmer once it passes', group: 1 },
				{ text: 'Flat, wide clouds', group: 1 }
			],
			why: 'After a front passes, you are in the air that pushed in: cold after a cold front, warm after a warm front. A steep wedge lifts air fast and builds tall clouds.'
		},
		{
			id: 'typhoon',
			type: 'card',
			title: 'Typhoon and monsoon',
			body: [
				'A typhoon runs on warm sea water. Moist air rises around its calm **eye**, turns into cloud and rain, and gives off heat that keeps the air rising. PAGASA ranks the storm by its strongest steady winds, in km/h.',
				'A **monsoon** is a wind that changes with the season. The habagat blows from the southwest, about June to September, over warm seas. The amihan is cooler and comes from the northeast, about November to February.'
			],
			board: [
				'to 61: tropical depression',
				'62 to 88: tropical storm',
				'89 to 117: severe tropical storm',
				'118 to 184: typhoon',
				'185 and up: super typhoon'
			]
		},
		{
			id: 'grows',
			type: 'question',
			title: 'Name it on each day',
			hint: 'Place each wind speed in its own range. Look closely at the last one.',
			board: ['Monday: 70 km/h', 'Tuesday: 120 km/h', 'Wednesday: 190 km/h'],
			options: [
				'Depression, storm, typhoon',
				'Storm, typhoon, super typhoon',
				'Storm, typhoon, typhoon',
				'Storm, severe storm, typhoon'
			],
			answer: 1,
			why: '70 is a tropical storm, 120 is just past 118, and 190 is above 185. Older books put a super typhoon above 220 km/h, but PAGASA lowered the limit in 2022.'
		},
		{
			id: 'eye-passes',
			type: 'question',
			title: 'After the calm',
			hint: 'On which side of the center will the town be when the eye has moved on to the west?',
			board: [
				'A typhoon moves west. First a strong wind blows from the north. Then the eye passes over the town, and it is calm. What comes next?'
			],
			options: [
				'A light wind from the north',
				'A strong wind from the north',
				'Clear, calm days',
				'A strong wind from the south'
			],
			answer: 3,
			why: 'When the eye has passed, the town is east of the center, and there the winds go north. So the strong wind returns from the south. People who go out in the calm are in danger.'
		},
		{
			id: 'two-sides',
			type: 'question',
			title: 'One wind, two sides',
			hint: 'What happens to moist air when a mountain is in its way?',
			board: [
				'In August it rains hard in Zambales, on the west coast of Luzon. Across the mountains to the east it rains much less.'
			],
			options: [
				'Habagat air rises on the west side',
				'Amihan air sinks on the west side',
				'Zambales is closer to the equator',
				'A cold front stays over Zambales'
			],
			answer: 0,
			why: 'In August the habagat brings moist air from the southwest. The mountains lift it, it cools and it rains on the west side. The air that comes down on the east side is drier and gets warmer.'
		}
	]
} satisfies Lesson;
