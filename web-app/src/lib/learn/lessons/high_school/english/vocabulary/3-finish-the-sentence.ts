import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/3-finish-the-sentence',
	steps: [
		{
			id: 'guess-first',
			type: 'card',
			title: 'Guess before you look',
			body: [
				'Some questions give a sentence with a missing word. Read the whole sentence first, and do not look at the options yet.',
				'Then put in **your own word**. “She drank three glasses of water” tells you that Ana was thirsty.',
				'Now look for the option that is closest to your word. A wrong option can no longer trick you easily.'
			],
			board: ['Ana was ___, so she drank three glasses of water.', 'My word: thirsty']
		},
		{
			id: 'clue-words',
			type: 'card',
			title: 'Find the clue word',
			body: [
				'A small **clue word** tells you how the two parts of a sentence go together.',
				'Some clue words say: these two parts fit together, just as you expect. Others say: here comes a surprise.'
			],
			board: [
				'As expected:\nIt rained, **so** we got wet.',
				'A surprise:\nIt rained, **but** we stayed dry.'
			]
		},
		{
			id: 'sort-clues',
			type: 'sort',
			title: 'Expected or a surprise?',
			hint: 'Make a short sentence about rain with each one. Does the word join a reason and a result, or does it work like “but”?',
			groups: ['As expected', 'A surprise'],
			items: [
				{ text: 'so', group: 0 },
				{ text: 'however', group: 1 },
				{ text: 'because', group: 0 },
				{ text: 'although', group: 1 },
				{ text: 'even though', group: 1 },
				{ text: 'that is why', group: 0 }
			],
			why: 'So, because and that is why join a reason and its result. However, although and even though work like but: one part does not match what you expect from the other.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: from clue to answer',
			hint: 'Everyone passed. What kind of test would make that a surprise?',
			problem: 'Even though the test was ___, everyone passed.\neasy, difficult, short',
			lines: [
				{ text: 'even though', note: 'Find the clue word. A surprise is coming' },
				{ text: 'My word: hard', note: 'Everyone passed. That is a surprise if the test was hard' },
				{ text: 'difficult', note: 'Find the option closest to hard' },
				{
					text: 'Even though the test was difficult, everyone passed.',
					note: 'Read it all again. With “easy” or “short” there is no surprise'
				}
			]
		},
		{
			id: 'kuya',
			type: 'solve',
			title: 'Your turn: one blank',
			problem: 'Kuya was ___ because he had slept for only two hours.',
			lines: [
				{
					text: 'My word: tired',
					note: '“Because” gives the reason: too little sleep',
					ask: {
						options: ['My word: hungry', 'My word: rested', 'My word: tired'],
						answer: 2,
						hint: 'How do you feel in the morning after only two hours of sleep?',
						why: 'The clue word is because, so the second part gives the reason. Too little sleep makes a person tired. “Rested” would need a surprise word, such as although.'
					}
				},
				{
					text: 'exhausted',
					note: 'Exhausted means very tired',
					ask: {
						options: ['exhausted', 'energetic', 'famished', 'excited'],
						answer: 0,
						hint: 'If a word is new to you, cut the ones that you know first.',
						why: 'Exhausted is the closest to tired. Energetic means full of energy, the opposite. Famished means very hungry, and nothing in the sentence is about food.'
					}
				}
			]
		},
		{
			id: 'radio',
			type: 'question',
			title: 'Which clue word fits?',
			hint: 'The radio still works. Would you expect someone to buy a new one?',
			board: ['Lola’s old radio still works, ___ Tito wants to buy her a new one.'],
			options: ['so', 'but', 'because', 'that is why'],
			answer: 1,
			why: 'If the radio works, you do not expect a new one. That is a surprise, so you need but. The other three make the working radio and the new one go together as reason and result.'
		},
		{
			id: 'two-blanks',
			type: 'card',
			title: 'Two blanks: one at a time',
			body: [
				'When there are two blanks, both words must fit. Try only one blank first and cut every option that fails there.',
				'Then test the other blank with the options that are left. Many wrong options have one good word and one bad word.'
			],
			board: [
				'The soup was too ___, so she added ___.',
				'✓ salty … water',
				'✗ salty … salt',
				'✗ watery … water'
			]
		},
		{
			id: 'path',
			type: 'solve',
			title: 'Your turn: two blanks',
			problem: 'The path was ___ after the rain, so we walked ___.',
			lines: [
				{
					text: '1st blank: slippery',
					note: 'Rain makes a path wet',
					ask: {
						options: ['1st blank: dusty', '1st blank: slippery', '1st blank: rainy'],
						answer: 1,
						hint: 'What does rain do to a path of earth and stones?',
						why: 'Rain makes a path wet and slippery. Dust comes in dry weather. Rainy describes a day or a season, not a path.'
					}
				},
				{
					text: '2nd blank: carefully',
					note: 'Now read the whole sentence again',
					ask: {
						options: [
							'2nd blank: quickly',
							'2nd blank: careful',
							'2nd blank: easily',
							'2nd blank: carefully'
						],
						answer: 3,
						hint: 'The clue word is “so”. How do people walk on a slippery path?',
						why: 'So means that you expect the next part: people take care on a slippery path. “Walked careful” has the right idea, but not the right form of the word.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which one makes no sense?',
			hint: 'Stop at each clue word. Do you expect the next part, or is it a surprise?',
			lines: [
				'The shirt was cheap, **so** I bought two.',
				'Nilo was sick, **but** he went to school.',
				'We left early **because** the trip was long.',
				'The bag was heavy, **so** she lifted it easily.'
			],
			answer: 3,
			fix: 'The bag was heavy, **but** she lifted it easily.',
			why: 'You do not expect a heavy bag to be easy to lift. That is a surprise, so the clue word must be but.'
		},
		{
			id: 'stall',
			type: 'question',
			title: 'Which pair fits?',
			hint: 'The service is fast. What does that do to a line of people? Start with the second blank.',
			board: ['Mang Ben’s stall is ___, but he works so fast that there is ___ a long line.'],
			options: ['busy … never', 'busy … always', 'empty … never', 'empty … always'],
			answer: 0,
			why: 'Fast work keeps the line short, so the second word is never. A stall with many buyers and no long line is a surprise, and that fits but. An empty stall with no line is no surprise.'
		},
		{
			id: 'village',
			type: 'question',
			title: 'Which word fits?',
			hint: 'The clue word is “although”. What kind of place would doctors not visit often?',
			board: ['Although the village is ___, doctors still visit it every week.'],
			options: ['nearby', 'peaceful', 'remote', 'lively'],
			answer: 2,
			why: 'Remote means far from other places, so weekly visits are a surprise. A nearby village is easy to visit, so there is no surprise. Peaceful and lively do not tell you if the trip is hard.'
		},
		{
			id: 'brothers',
			type: 'question',
			title: 'Which pair fits?',
			hint: '“Unlike” tells you that the brothers are opposites. Who never sits still?',
			board: ['Unlike his ___ brother, who never sits still, Paolo is ___.'],
			options: ['restless … noisy', 'lazy … calm', 'quiet … active', 'restless … calm'],
			answer: 3,
			why: 'A person who never sits still is restless, and unlike asks for the opposite: calm. In “restless … noisy” the brothers are not opposites. A lazy or quiet brother does not match “never sits still”.'
		}
	]
} satisfies Lesson;
