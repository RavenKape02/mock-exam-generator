import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/3-animal-groups',
	steps: [
		{
			id: 'backbone-first',
			type: 'card',
			title: 'First ask: a backbone?',
			body: [
				'Touch the middle of your back. The row of bumps is your **backbone**, a chain of small bones.',
				'Animals with a backbone are **vertebrates**. Animals with none are **invertebrates**. Most kinds of animals have none.',
				'So always ask this first. It cuts the choices before you look at anything else.'
			],
			board: [
				'Backbone: fish, amphibians, reptiles, birds, mammals',
				'No backbone: insects, worms, snails, and many more'
			]
		},
		{
			id: 'long-or-hard',
			type: 'sort',
			title: 'Does it have a backbone?',
			hint: 'A long body or a hard shell tells you nothing. Is there a chain of bones inside?',
			groups: ['Backbone', 'No backbone'],
			items: [
				{ text: 'Snake', group: 0 },
				{ text: 'Shrimp', group: 1 },
				{ text: 'Eel', group: 0 },
				{ text: 'Octopus', group: 1 },
				{ text: 'Earthworm', group: 1 },
				{ text: 'Turtle', group: 0 }
			],
			why: 'A snake and an eel look like worms, but they are full of small bones. A shrimp is hard only on the outside. The backbone of a turtle is joined to the inside of its shell.'
		},
		{
			id: 'warm-or-cold',
			type: 'card',
			title: 'Next ask: warm or cold?',
			body: [
				'Your body stays near 37 °C on a hot day and on a cold night. You make your own heat from food. Animals like this are **warm-blooded**.',
				'A **cold-blooded** animal gets its heat from outside. Its blood is not always cold: in warm air it gets warm too.',
				'Of the five groups with a backbone, only birds and mammals are warm-blooded.'
			]
		},
		{
			id: 'warm-the-lizard',
			type: 'slider',
			title: 'Warm the lizard to 35 °C',
			hint: 'Move the air a little. What does the lizard do?',
			scene: 'level',
			params: {
				input: 'Air',
				inputUnit: '°C',
				output: 'Lizard',
				outputUnit: '°C',
				rule: 'direct',
				k: 1
			},
			label: 'Air in the shade',
			min: 15,
			max: 40,
			step: 5,
			start: 20,
			accept: { values: [35] },
			why: 'A lizard that stays in the shade is about as warm as the air. To get warmer than that, it must find the sun. Your own body would stay near 37 °C the whole time.'
		},
		{
			id: 'penguin',
			type: 'solve',
			title: 'What is a penguin?',
			problem: 'It swims and cannot fly.\nIt has feathers and\nstays warm on ice.',
			lines: [
				{ text: 'It has a backbone', note: 'Ask this first' },
				{
					text: 'It is a bird or a mammal',
					note: 'It makes its own heat',
					ask: {
						options: [
							'It is a fish or a reptile',
							'It is a bird or a mammal',
							'It is a reptile or a bird'
						],
						answer: 1,
						hint: 'It stays warm on ice. Where does that heat come from?',
						why: 'Only birds and mammals are warm-blooded. Fish and reptiles get their heat from outside, so they are out.'
					}
				},
				{
					text: 'It is a bird',
					note: 'It has feathers and lays eggs',
					ask: {
						options: ['It is a mammal', 'It is a fish', 'It is a bird'],
						answer: 2,
						hint: 'Read the problem again. Which clue fits only one group?',
						why: 'Feathers are found only on birds. Flying is not the test: penguins and ostriches cannot fly, and a bat can.'
					}
				}
			]
		},
		{
			id: 'frog-or-lizard',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'A frog and a house lizard both have four legs and eat insects. What shows that they are in different groups?',
			back: 'Their skin',
			note: 'A frog has moist skin with no scales: an amphibian. A lizard has dry scales: a reptile.'
		},
		{
			id: 'no-backbone-clues',
			type: 'card',
			title: 'No backbone? Look again',
			body: [
				'Now look at the body. Legs that bend at joints, with a hard cover outside, mean an **arthropod**. This is the biggest group of all.',
				'Then count the legs. **Insects** have 6. **Arachnids**, such as spiders, have 8. Most big **crustaceans**, such as crabs, have 10.'
			],
			board: [
				'Legs with joints: arthropods',
				'Soft body, often a shell: snail, oyster, squid',
				'Spiny skin: starfish',
				'Stinging arms: jellyfish, coral',
				'Long and no legs: worms'
			]
		},
		{
			id: 'count-legs',
			type: 'sort',
			title: 'Count the legs',
			hint: 'Six, eight or ten? Wings do not count as legs.',
			groups: ['Insect', 'Arachnid', 'Crustacean'],
			items: [
				{ text: 'Mosquito', group: 0 },
				{ text: 'Tarantula', group: 1 },
				{ text: 'Lobster', group: 2 },
				{ text: 'Tick on a dog', group: 1 },
				{ text: 'Butterfly', group: 0 },
				{ text: 'Shrimp', group: 2 }
			],
			why: 'A tarantula is a big spider, not an insect: it has 8 legs and no wings. An adult tick has 8 legs too. Insects have 6.'
		},
		{
			id: 'morning-sun',
			type: 'question',
			title: 'Why lie in the sun?',
			hint: 'To which group does it belong? Where do animals of that group get their heat?',
			board: [
				'After a cool night, a crocodile lies in the morning sun and hardly moves. What does it get from this?'
			],
			options: [
				'Heat for its body',
				'Food from sunlight',
				'Dry skin to breathe',
				'Milk for its young'
			],
			answer: 0,
			why: 'A crocodile is a reptile, so it is cold-blooded. The sun warms its body, and then it can move fast. Only plants and some tiny living things make food from sunlight.'
		},
		{
			id: 'pangolin',
			type: 'question',
			title: 'It has scales, but wait',
			hint: 'Scales are one clue. Which clue here belongs to only one group?',
			board: [
				'The pangolin of Palawan is covered with hard scales. It has some hair on its belly, and it feeds its baby with milk. What is it?'
			],
			options: ['A reptile', 'A fish', 'An amphibian', 'A mammal'],
			answer: 3,
			why: 'Only mammals have hair and make milk. The scales look like those of a reptile, but they are made of the same material as your nails.'
		},
		{
			id: 'soft-or-spiny',
			type: 'question',
			title: 'Which one is different?',
			hint: 'Do not look for a shell. Think of how the skin feels.',
			board: ['Three of these belong to one group. Which one does not?'],
			options: ['Snail', 'Squid', 'Sea urchin', 'Mussel'],
			answer: 2,
			why: 'Snails, mussels and squids have soft bodies: they are **mollusks**. A squid keeps its thin shell inside. A sea urchin has a hard shell too, but it is covered with spines, so it goes with the starfish.'
		},
		{
			id: 'octopus-notes',
			type: 'mistake',
			title: 'Find the wrong note',
			hint: 'Go through the questions in order. Which note skips the first one?',
			problem: 'Notes about the octopus',
			lines: [
				'It lives in the sea.',
				'It swims, so it is a fish.',
				'Its body is soft.',
				'It has eight arms.'
			],
			answer: 1,
			fix: 'It has no backbone, so it is not a fish.',
			why: 'Many animals swim. A fish must have a backbone, and an octopus has no bones at all. Its soft body puts it with the squid and the snail.'
		}
	]
} satisfies Lesson;
