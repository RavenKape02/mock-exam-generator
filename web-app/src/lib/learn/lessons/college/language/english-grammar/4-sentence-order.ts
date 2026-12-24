import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/4-sentence-order',
	texts: {
		flood: {
			paragraphs: [
				['1. By six that evening, the water had gone down.'],
				['2. Heavy rain fell on the town before dawn.'],
				['3. At noon, the flood reached the chapel steps.'],
				['4. Families then returned to sweep out the mud.']
			]
		},
		turtle: {
			title: 'A mixed-up paragraph',
			paragraphs: [
				[
					'She covers them with sand and goes back to the sea.',
					'About two months later, the eggs hatch.',
					'On a quiet night, a mother turtle crawls up the beach.',
					'There she digs a hole and lays about a hundred eggs in it.',
					'The tiny turtles then hurry down to the water.'
				]
			]
		},
		radio: {
			paragraphs: [
				['1. Santos was only ten when he built it.'],
				['2. Rico Santos has built radios for fifty years.'],
				['3. His first one used parts from a broken lamp.'],
				['4. A year later, he was fixing radios for the neighbors.']
			]
		},
		straw: {
			paragraphs: [
				['1. Many farmers in our town used to burn their rice straw.'],
				['2. The smoke made the children cough.'],
				['3. Now the farmers use the straw to grow mushrooms.']
			]
		}
	},
	steps: [
		{
			id: 'chains',
			type: 'card',
			title: 'Sentences hold hands',
			body: [
				'“He thanked her for it.” Who is he? What did she give? This sentence needs another one before it.',
				'In a mixed-up paragraph, most sentences carry a small sign like that. Follow the signs and the order builds itself.'
			],
			board: [
				'1. Find the opener',
				'2. Follow he, it, this, the',
				'3. Follow time and link words',
				'4. Read it all once more'
			]
		},
		{
			id: 'sort-openers',
			type: 'sort',
			title: 'Can it come first?',
			hint: 'Imagine it as the first line of a story. Is there a word that makes you ask “which one?” or “who?”',
			groups: ['Can open', 'Needs one before it'],
			items: [
				{ text: 'It also keeps the soil cool.', group: 1 },
				{ text: 'Coral reefs grow in warm seas.', group: 0 },
				{ text: 'However, the plan failed.', group: 1 },
				{ text: 'A jeepney stopped at our gate.', group: 0 },
				{ text: 'Such storms are rare.', group: 1 },
				{ text: 'Nena Cruz runs a small bakery.', group: 0 }
			],
			why: '“It also”, “however” and “such storms” all point back to something said before. The openers name new things in full: coral reefs, a jeepney, Nena Cruz.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: three sentences',
			hint: 'Which sentence uses “a” where another one uses “the”?',
			problem:
				'1. The dog followed him home.\n2. Ben fed a stray dog.\n3. By Friday, it had a name.',
			lines: [
				{ text: '2 opens', note: '“Ben” and “a stray dog” are new. Nothing points back' },
				{ text: '2 → 1', note: '“The dog” and “him” need a dog and a boy before them' },
				{ text: '2 → 1 → 3', note: '“It” is the dog, and “by Friday” comes later' }
			]
		},
		{
			id: 'a-before-the',
			type: 'card',
			title: 'From new to known',
			body: [
				'A thing enters with “a” or “an”. After that it is “the”, “this” or “it”, because the reader knows it now.',
				'People enter with a full name. Later the writer uses the last name only, or he and she.'
			],
			board: ['a farmer → the farmer → he', 'Dr. Elena Cruz →\nDr. Cruz → she']
		},
		{
			id: 'fishing-net',
			type: 'solve',
			title: 'Your turn: the net',
			problem:
				'1. She sold it in two days.\n2. That cord made more nets.\n3. Rosa made a fishing net.\n4. The money bought cord.',
			lines: [
				{
					text: 'Sentence 3 opens.',
					note: 'It names a person and a new thing',
					ask: {
						options: [
							'Sentence 1 opens.',
							'Sentence 2 opens.',
							'Sentence 3 opens.',
							'Sentence 4 opens.'
						],
						answer: 2,
						hint: 'In which sentence is nothing pointing back? Check “she”, “that” and “the”.',
						why: '“She sold it” needs a woman and a thing. “That cord” and “the money” need them too. Only sentence 3 names everything fresh.'
					}
				},
				{
					text: '3, 1, 4, 2',
					note: 'net → sold → money → cord → more nets',
					ask: {
						options: ['3, 1, 4, 2', '3, 4, 1, 2', '3, 1, 2, 4', '3, 2, 1, 4'],
						answer: 0,
						hint: 'Where does “the money” come from? And which sentence first speaks of cord?',
						why: 'She must sell the net before there is money, and “that cord” needs the cord she bought. Each sentence holds on to the one just before.'
					}
				}
			]
		},
		{
			id: 'links',
			type: 'card',
			title: 'Links point back too',
			body: [
				'A linking word tells you what must stand before it. “For example” needs a general statement. “As a result” needs a cause.',
				'Clock times, dates and words such as then and finally give you the order at once.'
			],
			board: [
				'general idea → for example',
				'cause → as a result',
				'one side → however',
				'first → then → finally'
			]
		},
		{
			id: 'mangrove',
			type: 'question',
			title: 'Which can come next?',
			hint: 'Say what the roots do. Then ask of each option: is its first word true here?',
			board: ['Mangrove roots hold the mud of the shore in place.'],
			options: [
				'For example, crabs are sold in the town.',
				'As a result, waves wash less of it away.',
				'However, they stop the mud from moving.',
				'Finally, he planted the last seedling.'
			],
			answer: 1,
			why: 'Roots hold the mud, so less is washed away: a cause, then its result. “However” promises a change of direction, but stopping the mud is the same idea again.'
		},
		{
			id: 'flood-order',
			type: 'question',
			title: 'Put them in order',
			hint: 'Three sentences tell you a time of day. Line those up first.',
			text: 'flood',
			options: ['2, 1, 3, 4', '3, 1, 2, 4', '2, 3, 4, 1', '2, 3, 1, 4'],
			answer: 3,
			why: 'Before dawn, at noon, by six that evening. “Then” in sentence 4 needs a reason to return, and that is the water going down.'
		},
		{
			id: 'turtle-opener',
			type: 'sentence',
			title: 'Tap the opening sentence',
			hint: 'Look for “a” with a new animal. The others say “she”, “them” or “the”.',
			text: 'turtle',
			answer: 2,
			why: '“A mother turtle” brings her in. Then “there” is the beach, “them” is the eggs, and “the tiny turtles” come out of those eggs.'
		},
		{
			id: 'radio-order',
			type: 'question',
			title: 'A false opener',
			hint: 'Two sentences name Santos. Which one gives the full name? Then find what “it” is.',
			text: 'radio',
			options: ['2, 3, 1, 4', '1, 2, 3, 4', '2, 1, 3, 4', '2, 4, 1, 3'],
			answer: 0,
			why: 'Sentence 1 begins with a name, but only a last name, and “it” is not explained. “It” is “his first one”, so 3 comes just before 1. “A year later” counts from the age of ten.'
		},
		{
			id: 'where-it-fits',
			type: 'question',
			title: 'Where does it fit?',
			hint: '“So” needs a reason before it. “The practice” needs something people did.',
			board: ['So the barangay council banned the practice.'],
			text: 'straw',
			options: ['Before sentence 1', 'After sentence 1', 'After sentence 2', 'After sentence 3'],
			answer: 2,
			why: 'The practice is burning, and the coughing children are the reason for the ban. After sentence 1 the reason is still missing. “Now” shows what came after the ban.'
		}
	]
} satisfies Lesson;
