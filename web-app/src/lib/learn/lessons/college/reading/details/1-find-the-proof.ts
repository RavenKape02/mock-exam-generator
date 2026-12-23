import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/details/1-find-the-proof',
	texts: {
		water: {
			title: 'Water for Sitio Malinaw',
			paragraphs: [
				[
					'Until last year, the families of Sitio Malinaw bought their water from a truck that came twice a week.',
					'A drum cost fifty pesos, and in the dry months the truck sometimes did not come at all.'
				],
				[
					'In March, the sitio finished a pipe that carries water from a spring two kilometers up the hill.',
					'The town paid for the materials, but the digging was done by the residents themselves, in teams of ten, every weekend for five months.'
				],
				[
					'Each home now pays thirty pesos a month.',
					'The money does not go to the town.',
					'It is kept by a committee of five residents, who use it to replace worn parts and to pay the man who checks the pipe after heavy rain.',
					'The truck still passes through the sitio, but only on its way to somewhere else.'
				]
			]
		},
		boarders: {
			title: 'A Note for New Boarders',
			paragraphs: [
				[
					'Welcome to the house.',
					'The gate is locked at ten every night, but boarders who work late may ask me for a key of their own.'
				],
				[
					'Rent is due on the fifth of the month.',
					'If you know that you will be late, tell me before that day and there will be no extra charge.',
					'Water is included in the rent, while the electric bill is divided equally among the rooms in use.'
				],
				[
					'You may cook in the shared kitchen until nine.',
					'Rice cookers are allowed in the rooms, but anything with an open flame is not, since the walls are old, dry wood.'
				],
				[
					'Visitors are welcome in the sala until the gate closes.',
					'They may not stay the night, not even family, unless I have agreed to it a day ahead.',
					'If something breaks, tell me early, while the repair is still small.'
				]
			]
		},
		turtles: {
			title: 'Under the Sand',
			paragraphs: [
				[
					'From the beach, a nest of sea turtle eggs looks like nothing at all.',
					'The mother digs the hole at night, covers her eggs with sand and returns to the water, and she does not come back to care for them.'
				],
				[
					'About two months later, the eggs hatch.',
					'The warmth of the sand has already decided something important: cooler nests produce mostly males, and warmer ones mostly females.',
					'The young turtles usually wait below the surface until dark, when the sand has cooled and fewer birds are hunting.',
					'They then crawl toward the brightest part of the view, which on a natural beach is the sky over the sea.'
				],
				[
					'Near resorts, the brightest part may be a row of lamps along the road.',
					'That is why some coastal towns ask owners to turn off the lights that face the beach in the hatching months.'
				]
			]
		}
	},
	steps: [
		{
			id: 'on-the-page',
			type: 'card',
			title: 'The answer is on the page',
			body: [
				'Some questions ask what the text says, not what you know or believe. For each of them, one place in the text is your **proof**.',
				'Find that place before you choose. If you cannot point to it, you are guessing.'
			],
			board: [
				'1. Pick the key words in the question',
				'2. Find the sentence about them',
				'3. Compare it with each option'
			]
		},
		{
			id: 'watch',
			type: 'card',
			title: 'Watch: find the key words',
			body: [
				'“The first boat to the island leaves at seven. On Sundays it waits until eight, so that churchgoers can ride too.”',
				'**Question:** Who is the reason for the later Sunday trip?',
				'**Key words:** later, Sunday. The text never says “later”, but “waits until eight” means the same.',
				'**Answer:** people coming from church. Tourists may ride on Sundays too, but the text does not say so.'
			]
		},
		{
			id: 'tap-fees',
			type: 'sentence',
			title: 'Tap what the fees pay for',
			hint: 'Two sentences are near the answer. One says how much, one says where the money does not go. Keep reading.',
			text: 'water',
			answer: 6,
			why: '“Use it to replace worn parts and to pay the man” says where the money goes. The sentence with thirty pesos only gives the amount.'
		},
		{
			id: 'traps',
			type: 'card',
			title: 'Three traps in the options',
			body: [
				'**Twisted:** it uses words from the text, but changes who, when or how much.',
				'**True, but not there:** it is right in real life, but this text does not say it.',
				'**Too strong:** the text says “some” or “usually”, and the option says “all” or “always”.'
			],
			board: ['Text: some boats leave at six', 'Trap: all boats leave at six']
		},
		{
			id: 'which-fact',
			type: 'question',
			title: 'Which does the text say?',
			hint: 'Point to a sentence for each option. Check who did it, and how much it cost.',
			text: 'water',
			options: [
				'The town paid workers to dig for the pipe',
				'Spring water is cleaner than water from a truck',
				'People of the sitio gave up weekends to dig',
				'Each home now pays fifty pesos a month'
			],
			answer: 2,
			why: 'The residents dug “every weekend for five months”. The town paid only for materials, and fifty pesos was the price of a drum. Clean water may be true in life, but it is not in the text.'
		},
		{
			id: 'late-rent',
			type: 'question',
			title: 'What should Ramon do?',
			hint: 'Find the sentence about paying late. Which day does “that day” mean?',
			text: 'boarders',
			board: ['Ramon can only pay his rent on the 8th. He wants no extra charge.'],
			options: [
				'Tell the owner before the 5th',
				'Tell the owner before the 8th',
				'Ask the owner for his own key',
				'Pay his electric bill earlier'
			],
			answer: 0,
			why: '“That day” is the day the rent is due, the fifth, and not the day when Ramon pays. If he speaks up on the 7th, it is already too late.'
		},
		{
			id: 'tap-stove',
			type: 'sentence',
			title: 'Tap the ban on gas stoves',
			hint: 'The note never says “gas stove”. What does a gas stove have that a rice cooker does not?',
			text: 'boarders',
			answer: 6,
			why: 'A gas stove has an open flame, and old, dry wood burns easily. The sentence about the shared kitchen gives only a place and a time.'
		},
		{
			id: 'tap-night',
			type: 'sentence',
			title: 'Tap why they wait for dark',
			hint: 'The question is about the young turtles, not the mother.',
			text: 'turtles',
			answer: 4,
			why: 'It gives two reasons: the sand is cooler, and fewer birds are hunting. The sentence with “night” is about the mother, and it gives no reason.'
		},
		{
			id: 'not-in-text',
			type: 'question',
			title: 'Which is NOT in the text?',
			hint: 'Find the proof for three options. The one left without proof is your answer.',
			text: 'turtles',
			options: [
				'Mother turtles do not guard their eggs',
				'Warm sand gives mostly female turtles',
				'Lamps can lead young turtles the wrong way',
				'Birds eat most of the young turtles'
			],
			answer: 3,
			why: 'The text says only that fewer birds hunt after dark. It never says how many turtles they eat. The lamps are there in other words: the young crawl toward the brightest part, and that may be the road.'
		}
	]
} satisfies Lesson;
