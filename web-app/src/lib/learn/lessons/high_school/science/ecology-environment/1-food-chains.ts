import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/ecology-environment/1-food-chains',
	steps: [
		{
			id: 'arrows',
			type: 'card',
			title: 'The arrow follows the food',
			body: [
				'In a rice field, rats eat the rice, snakes eat the rats and an eagle eats the snakes. This is a **food chain**.',
				'Read each arrow as “is eaten by”. It points to the one that gets the food and its energy.',
				'The rice makes its own food from sunlight, so it is a **producer**. The animals must eat, so they are **consumers**.'
			],
			board: ['rice → rat → snake → eagle']
		},
		{
			id: 'snakes-gone',
			type: 'solve',
			title: 'What if one is gone?',
			problem: 'rice → rat → snake → eagle\nPeople kill the snakes.',
			lines: [
				{ text: 'Rats: more', note: 'One step down: fewer snakes hunt them' },
				{
					text: 'Rice: less',
					note: 'Two steps down: more rats eat it',
					ask: {
						options: ['Rice: more', 'Rice: less', 'Rice: the same'],
						answer: 1,
						hint: 'You know what happens to the rats. What do rats do to the rice?',
						why: 'More rats eat more rice. The snakes never touch the rice, but the farmer still loses it when they are gone.'
					}
				},
				{
					text: 'Eagles: fewer',
					note: 'One step up: they lose their food',
					ask: {
						options: ['Eagles: more', 'Eagles: the same', 'Eagles: fewer'],
						answer: 2,
						hint: 'Now go up the chain. What did the eagles eat?',
						why: 'These eagles eat snakes, so they go hungry or leave. If you take out one link, check both sides: who it eats, and who eats it.'
					}
				}
			]
		},
		{
			id: 'dead-leaf',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'A dead leaf lies on the ground. After some months it is gone. What happened?',
			back: 'Decomposers broke it down',
			note: '**Decomposers**, such as molds and many bacteria, live on dead things. They put the minerals back in the soil, and plants use them again.'
		},
		{
			id: 'three-jobs',
			type: 'sort',
			title: 'Who does which job?',
			hint: 'Does it make its own food with sunlight, eat living things, or break down dead things?',
			groups: ['Producer', 'Consumer', 'Decomposer'],
			items: [
				{ text: 'Banana plant', group: 0 },
				{ text: 'Mushroom', group: 2 },
				{ text: 'Grasshopper', group: 1 },
				{ text: 'Seaweed', group: 0 },
				{ text: 'Mold on bread', group: 2 },
				{ text: 'Maya bird', group: 1 }
			],
			why: 'Seaweed makes its food with sunlight, like a plant. A mushroom does not. It lives on dead wood and leaves and breaks them down, so it is a decomposer.'
		},
		{
			id: 'less-energy',
			type: 'card',
			title: 'Less energy at each step',
			picture: {
				alt: 'Four bars, one on top of another. The widest at the bottom is rice. Above it, each one shorter, are rats, snakes and eagles.',
				draw: [
					{
						line: [
							[5, 78],
							[95, 78],
							[95, 96],
							[5, 96]
						],
						closed: true
					},
					{
						line: [
							[18, 56],
							[82, 56],
							[82, 74],
							[18, 74]
						],
						closed: true
					},
					{
						line: [
							[27, 34],
							[73, 34],
							[73, 52],
							[27, 52]
						],
						closed: true
					},
					{
						line: [
							[32, 12],
							[68, 12],
							[68, 30],
							[32, 30]
						],
						closed: true
					},
					{ label: 'rice', at: [50, 87] },
					{ label: 'rats', at: [50, 65] },
					{ label: 'snakes', at: [50, 43] },
					{ label: 'eagles', at: [50, 21] }
				]
			},
			body: [
				'A rat uses most of its food to move and to stay warm. Only a small part, about one tenth, becomes new rat that a snake can eat.',
				'The same happens at every step. So a field can have many rats, but only a few eagles. The bars show this, but not to scale.'
			]
		},
		{
			id: 'big-fish',
			type: 'slider',
			title: 'Grow 5 kg of big fish',
			hint: 'Read the numbers, because each bar has its own scale. How much big fish do you get from 20 kg of small fish?',
			scene: 'level',
			params: {
				input: 'Small fish',
				inputUnit: 'kg',
				output: 'Big fish',
				outputUnit: 'kg',
				rule: 'direct',
				k: 0.1
			},
			label: 'Small fish that get eaten',
			min: 0,
			max: 100,
			step: 10,
			start: 20,
			accept: { values: [50] },
			why: 'About one tenth is passed on, so you need ten times as much: 50 kg. The rest is used to swim and live, or is never digested. The two bars look equal only because each has its own scale.'
		},
		{
			id: 'right-order',
			type: 'question',
			title: 'Which chain is right?',
			hint: 'Start with the one that makes its own food. Then ask who eats it.',
			board: ['Cats catch maya birds. Maya birds eat rice.'],
			options: ['cat → maya → rice', 'maya → rice → cat', 'rice → maya → cat', 'rice → cat → maya'],
			answer: 2,
			why: 'The rice is eaten by the maya, and the maya is eaten by the cat. “cat → maya → rice” has the arrows backwards: it says that rice eats birds.'
		},
		{
			id: 'triton',
			type: 'question',
			title: 'What happens to the coral?',
			hint: 'Go one step at a time. First ask what happens to the starfish.',
			board: [
				'Triton snails eat crown-of-thorns starfish. The starfish eat coral. People take many triton snails for their shells.'
			],
			options: [
				'More coral can grow',
				'More coral gets eaten',
				'Nothing, snails do not eat coral',
				'Nothing, only the snails are gone'
			],
			answer: 1,
			why: 'With fewer snails, more starfish stay alive, and they eat more coral. The snails do not touch the coral, but they protect it.'
		},
		{
			id: 'corn-field',
			type: 'question',
			title: 'How does it feed the most?',
			hint: 'How many steps are there between the corn and the people?',
			board: ['A field gives 1,000 kg of corn. How can it feed the most people?'],
			options: [
				'People eat the corn',
				'Pigs eat it, people eat the pigs',
				'Hens eat it, people eat the hens',
				'All three feed the same number'
			],
			answer: 0,
			why: 'Each step loses energy. Pigs and hens use much of the corn to move and stay warm, so less is left for people. The shortest chain feeds the most.'
		}
	]
} satisfies Lesson;
