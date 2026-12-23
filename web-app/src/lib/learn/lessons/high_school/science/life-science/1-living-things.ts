import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/1-living-things',
	steps: [
		{
			id: 'ask-the-job',
			type: 'card',
			title: 'Every part has a job',
			body: [
				'You run to catch a jeepney. Your legs need two things to keep going: food and **oxygen**, a gas in the air.',
				'Your lungs take oxygen from the air into your blood. Your small intestine passes food into your blood.',
				'Your heart pumps that blood to your legs through tubes called **arteries**. Other tubes, the **veins**, bring it back to the heart.',
				'So do not only learn names. For each part ask: What comes in? What does the part do? Where does it go next?'
			]
		},
		{
			id: 'bite-of-rice',
			type: 'solve',
			title: 'Follow a bite of rice',
			problem: 'How does rice feed\nthe muscles in your legs?',
			lines: [
				{ text: 'Mouth', note: 'Teeth cut it and spit makes it soft' },
				{ text: 'Stomach', note: 'Acid turns it into a thick soup' },
				{
					text: 'Small intestine',
					note: 'Tiny bits of food go into the blood',
					ask: {
						options: ['Lungs', 'Large intestine', 'Small intestine'],
						answer: 2,
						hint: 'Which part comes right after the stomach?',
						why: 'The food is now in bits small enough to go through the thin wall of the small intestine. The large intestine comes later and mostly takes back water.'
					}
				},
				{
					text: 'Heart',
					note: 'It pumps the blood to every part',
					ask: {
						options: ['Heart', 'Kidneys', 'Large intestine'],
						answer: 0,
						hint: 'The food is in the blood now. What makes the blood move?',
						why: 'Blood carries the food, and the heart is the pump. The kidneys clean the blood, but they do not push it.'
					}
				}
			]
		},
		{
			id: 'vessels',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Which tubes carry blood away from the heart?',
			back: 'Arteries',
			note: 'Arteries carry blood away. Veins bring it back to the heart.'
		},
		{
			id: 'leaves',
			type: 'card',
			title: 'Leaves make the food',
			body: [
				'Plants do not eat soil. The roots take in water and a little bit of minerals. The stem carries the water up.',
				'The leaves take in **carbon dioxide**, a gas in the air. With the energy of sunlight they turn it and the water into sugar. This is **photosynthesis**.',
				'The sugar is the food of the plant. Oxygen goes out into the air.'
			],
			board: ['In: water, carbon dioxide', 'Energy: sunlight', 'Out: sugar, oxygen']
		},
		{
			id: 'plants-oxygen',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Do plants use oxygen too, or do they only make it?',
			back: 'They use it too',
			note: 'Plants need oxygen day and night to get energy from their food. In sunlight they make more than they use.'
		},
		{
			id: 'animal-groups',
			type: 'card',
			title: 'Group animals by their body',
			body: [
				'A bat flies, but it is not a bird. It has hair, and it feeds its young with milk. So it is a **mammal**, like a dog.',
				'Where an animal lives, or how it moves, can fool you. Look at its skin, how it breathes and how it feeds its young.'
			],
			board: [
				'Mammal: hair, milk',
				'Bird: feathers',
				'Reptile: dry scales, lungs',
				'Amphibian: moist skin',
				'Fish: gills all its life'
			]
		},
		{
			id: 'sort-animals',
			type: 'sort',
			title: 'Which group is it in?',
			hint: 'All of them live in water at least part of the time, so that does not help. Use the clue about the body.',
			groups: ['Mammal', 'Reptile', 'Fish'],
			items: [
				{ text: 'Whale shark: gills', group: 2 },
				{ text: 'Dugong: feeds milk', group: 0 },
				{ text: 'Sea turtle: dry scales', group: 1 },
				{ text: 'Dolphin: feeds milk', group: 0 },
				{ text: 'Seahorse: gills', group: 2 },
				{ text: 'Crocodile: dry scales', group: 1 }
			],
			why: 'A dolphin looks like a fish, but it breathes with lungs and feeds milk to its young. The whale shark (butanding) is as big as some whales, but it has gills, so it is a fish.'
		},
		{
			id: 'heartbeat',
			type: 'question',
			title: 'Why does it beat faster?',
			hint: 'What does blood bring to the muscles in your legs?',
			board: ['When you run, your heart beats faster. Why?'],
			options: [
				'Your blood gets thicker',
				'Your muscles need more oxygen',
				'Your lungs take in less air',
				'Your heart needs to warm up'
			],
			answer: 1,
			why: 'Working muscles use up food and oxygen faster. A faster heart brings them more blood. That is also why you breathe faster.'
		},
		{
			id: 'mango-tree',
			type: 'question',
			title: 'Where did it come from?',
			hint: 'What do the leaves use to make sugar? The tree builds its wood from that sugar.',
			board: [
				'A mango tree grew 100 kg heavier. The soil around it lost almost nothing. What is most of the new tree made from?'
			],
			options: ['Food from the soil', 'Minerals and sand', 'Sunlight', 'Water and air'],
			answer: 3,
			why: 'The tree makes sugar from water and carbon dioxide, and builds its wood and leaves with it. Sunlight gives the energy, but it has no weight. Minerals from the soil are only a small part.'
		},
		{
			id: 'mystery-animal',
			type: 'question',
			title: 'What kind of animal is it?',
			hint: 'It has gills only when it is young. Which group has moist skin?',
			board: [
				'Its skin is moist and has no scales. The young live in water and have gills. The adults have lungs.'
			],
			options: ['Fish', 'Reptile', 'Amphibian', 'Mammal'],
			answer: 2,
			why: 'Frogs are like this: a tadpole has gills, and the adult has lungs. A fish keeps its gills all its life. A reptile has dry scales and lungs from the start.'
		}
	]
} satisfies Lesson;
