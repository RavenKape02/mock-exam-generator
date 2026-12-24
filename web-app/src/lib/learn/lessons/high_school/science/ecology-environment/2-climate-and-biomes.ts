import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/ecology-environment/2-climate-and-biomes',
	steps: [
		{
			id: 'now-or-usual',
			type: 'card',
			title: 'Now, or most years?',
			body: [
				'It rains on a Tuesday in April. That is **weather**: what the air is like now or this week.',
				'But April is dry in Manila in most years. That is **climate**: what is usual in a place over many years, often 30.',
				'So ask: is this about one time, or about what usually happens?'
			],
			board: ['Weather: one day', 'Climate: many years']
		},
		{
			id: 'weather-climate',
			type: 'sort',
			title: 'Weather or climate?',
			hint: 'Look for words such as “now” and “today”, or for what is always or often true.',
			groups: ['Weather', 'Climate'],
			items: [
				{ text: 'It is windy this afternoon', group: 0 },
				{ text: 'Baguio is cooler than Manila', group: 1 },
				{ text: 'Monday was 36 °C', group: 0 },
				{ text: 'Deserts get little rain', group: 1 },
				{ text: 'Rain will fall tonight', group: 0 },
				{ text: 'August is often rainy here', group: 1 }
			],
			why: 'A day may be very hot or very cold, and it is still weather. Baguio may have a warm day too, but in most years it is the cooler city. That is climate.'
		},
		{
			id: 'one-hot-year',
			type: 'slider',
			title: 'Raise the average to 28',
			hint: '“Mean” is another word for average. It must go up by 1 for all five years, and one year must bring all of that.',
			scene: 'mean-bars',
			params: { others: '27,27,27,27' },
			label: 'Temperature of the last year, in °C',
			min: 24,
			max: 34,
			step: 1,
			start: 27,
			accept: { values: [32] },
			why: 'One year must be 5 °C hotter to raise the average of five years by only 1 °C. So one odd year hardly changes the climate. When the average of many years goes up, that is a real change.'
		},
		{
			id: 'greenhouse',
			type: 'card',
			title: 'Air keeps some heat in',
			picture: {
				alt: 'Sunlight goes down through a layer of gases to the ground. Heat goes up from the ground. One arrow of heat goes out to space. Another turns back at the gases and returns to the ground.',
				draw: [
					{ circle: [12, 12, 7], filled: true },
					{
						line: [
							[18, 21],
							[34, 82]
						]
					},
					{
						line: [
							[36, 76.4],
							[34, 82],
							[29.5, 78.1]
						]
					},
					{
						line: [
							[4, 86],
							[96, 86]
						]
					},
					{
						line: [
							[4, 42],
							[96, 42]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[56, 82],
							[56, 18]
						],
						soft: true
					},
					{
						line: [
							[52.6, 23],
							[56, 18],
							[59.4, 23]
						],
						soft: true
					},
					{
						line: [
							[70, 82],
							[78, 44]
						],
						soft: true
					},
					{
						line: [
							[78, 44],
							[87, 82]
						],
						soft: true
					},
					{
						line: [
							[89.2, 76.4],
							[87, 82],
							[82.6, 78]
						],
						soft: true
					},
					{ label: 'sunlight', at: [20, 60] },
					{ label: 'heat', at: [56, 65] },
					{ label: 'gases', at: [84, 35], soft: true },
					{ label: 'space', at: [56, 10], soft: true },
					{ label: 'ground', at: [50, 94] }
				]
			},
			body: [
				'Sunlight passes through the air and warms the ground. The warm ground then gives off heat.',
				'Some gases, such as **carbon dioxide** and water vapor, take in part of this heat and send some of it back. This is the **greenhouse effect**.',
				'We need it. Without it, Earth would be about −18 °C on average, not about 15 °C. The problem starts when there is too much of these gases.'
			]
		},
		{
			id: 'too-much',
			type: 'solve',
			title: 'From smoke to rising seas',
			problem: 'People burn coal, oil and\ngas for power and cars.\nWhat happens to Earth?',
			lines: [
				{ text: 'More carbon dioxide', note: 'Burning them puts this gas in the air' },
				{
					text: 'Less heat gets out',
					note: 'The extra gas sends more of it back',
					ask: {
						options: ['More sunlight comes in', 'Less heat gets out', 'Heat leaks in from space'],
						answer: 1,
						hint: 'Think of the picture. Which arrow did the gases turn back?',
						why: 'The sunlight stays the same. The gases hold back heat that is on its way out, so Earth gets warmer on average. This is **global warming**.'
					}
				},
				{
					text: 'Ice on land melts',
					note: 'It is warmer near the poles and on high mountains'
				},
				{
					text: 'The sea gets higher',
					note: 'Low coasts are flooded more often',
					ask: {
						options: ['The sea gets lower', 'The sea stays as it is', 'The sea gets higher'],
						answer: 2,
						hint: 'Where does the water from ice on land go?',
						why: 'The melted water runs into the sea. Warm water also takes up a little more space than cold water. Both make the sea level rise.'
					}
				}
			]
		},
		{
			id: 'burned-forest',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'People cut and burn a forest. Why does this warm Earth in two ways?',
			back: 'More carbon dioxide goes in, and less is taken out',
			note: 'The fire puts the gas in the air. Living trees take it in to make their food, and now those trees are gone.'
		},
		{
			id: 'biomes',
			type: 'card',
			title: 'Ask: how wet? how warm?',
			body: [
				'A **biome** is a very large area with one kind of climate, and with plants and animals that fit it.',
				'Two questions lead you to the biome: How much rain falls? How warm is it? A desert is dry. A **tundra** is so cold that the soil below stays frozen, so no trees can grow.'
			],
			board: [
				'Rainforest: warm, very wet',
				'Grassland: some rain, few trees',
				'Desert: very dry',
				'Tundra: very cold, no trees'
			]
		},
		{
			id: 'sort-biomes',
			type: 'sort',
			title: 'Where does it belong?',
			hint: 'For each one ask: does it need a lot of water, very little water, or great cold?',
			groups: ['Rainforest', 'Desert', 'Tundra'],
			items: [
				{ text: 'Plant that stores water', group: 1 },
				{ text: 'Philippine eagle', group: 0 },
				{ text: 'Moss on frozen soil', group: 2 },
				{ text: 'Trees 50 m tall', group: 0 },
				{ text: 'Camel', group: 1 },
				{ text: 'Reindeer with thick fur', group: 2 }
			],
			why: 'Tall trees need warmth and rain all year. The eagle hunts among such trees. A thick stem full of water is for places where rain is rare.'
		},
		{
			id: 'fit',
			type: 'card',
			title: 'First ask what is hard there',
			body: [
				'An **adaptation** is a body part or a habit that helps a living thing survive in its place.',
				'To explain one, first ask what is hard in that place. Then see how the part helps. In a desert, water is hard to find. A cactus has spines, not wide leaves, so it loses less water.',
				'In the Arctic it is hard to stay warm. A polar bear has thick fur, and a layer of fat under its skin.'
			]
		},
		{
			id: 'mystery',
			type: 'question',
			title: 'Which biome is this?',
			hint: 'It is dry here and it is cold. Which of the two stops the trees, even where the ground is wet?',
			board: [
				'Winter: −30 °C\nSummer: 8 °C\nRain and snow: 20 cm a year',
				'In summer the ground is wet, but there is no tree.'
			],
			options: ['Desert', 'Grassland', 'Rainforest', 'Tundra'],
			answer: 3,
			why: 'It is a tundra: very cold, with frozen soil below that keeps out deep roots. It gets as little rain as a desert, but the frozen soil holds the water on top.'
		},
		{
			id: 'open-land',
			type: 'question',
			title: 'Which body fits best?',
			hint: 'What is hard for a plant eater when there are few trees and lions are near?',
			board: [
				'A plant eater lives on a warm, open grassland. Lions hunt there. What helps it most?'
			],
			options: [
				'Long legs for running',
				'Long arms for climbing',
				'White fur for hiding',
				'Thick fat for warmth'
			],
			answer: 0,
			why: 'There is almost no place to hide, so it must run. Climbing arms fit a rainforest. White fur and thick fat fit a land of snow.'
		},
		{
			id: 'cold-morning',
			type: 'question',
			title: 'What is wrong with this?',
			hint: 'How much time is Leo talking about?',
			board: ['One morning it is only 8 °C in Baguio. Leo says, “So Earth is not getting warmer.”'],
			options: [
				'Baguio is too high to count',
				'He should measure at noon',
				'One morning is only weather',
				'8 °C is not really cold'
			],
			answer: 2,
			why: 'Global warming is about the average of the whole Earth over many years. Cold mornings still come, as in the slider: one odd number hardly moves the average.'
		}
	]
} satisfies Lesson;
