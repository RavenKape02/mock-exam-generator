import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/1-word-parts',
	steps: [
		{
			id: 'parts',
			type: 'card',
			title: 'Long words have parts',
			body: [
				'“His excuse was incredible.” You may not know the word, but you can take it apart.',
				'The middle part, cred, means believe. It is the **root**, and it holds the main meaning.',
				'The part in front is the **prefix**. The part at the end is the **suffix**. So an incredible excuse is one you cannot believe.'
			],
			board: ['in + cred + ible', 'not + believe + can be']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: start at the root',
			hint: 'Begin in the middle and add one part at a time.',
			problem: 'What does\nunpredictable mean?',
			lines: [
				{ text: 'dict = say', note: 'The root. You also see it in dictate' },
				{ text: 'pre + dict = say before', note: 'Pre- means before' },
				{ text: 'predict + able = can be said before', note: '-able means can be' },
				{ text: 'un + predictable = cannot be said before', note: 'Un- means not' }
			]
		},
		{
			id: 'back-to-sentence',
			type: 'card',
			title: 'Then test it in the sentence',
			body: [
				'The parts give you a rough meaning. “Cannot be said before” sounds strange, so put it back in the sentence.',
				'“The weather in July is unpredictable.” It means that nobody can tell what the weather will be.',
				'If your meaning does not fit the sentence, trust the sentence and think again.'
			],
			board: ['1. Root', '2. Prefix and suffix', '3. Back to the sentence']
		},
		{
			id: 'reef',
			type: 'solve',
			title: 'Your turn: a damaged reef',
			hint: 'You have “turn back” and “can be”. The first part, ir-, is another form of in-, as in incredible.',
			problem: 'The damage to the reef\nis irreversible.',
			lines: [
				{ text: 'vers = turn', note: 'The root' },
				{ text: 're + vers = turn back', note: 'Re- can mean back, as in return' },
				{ text: '-ible = can be', note: 'The same as -able' },
				{
					text: 'It cannot be undone.',
					note: 'Not + can be + turned back',
					ask: {
						options: [
							'It can still be undone.',
							'It happens again and again.',
							'It is hard to see.',
							'It cannot be undone.'
						],
						answer: 3,
						why: 'Damage that cannot be turned back is there to stay. “Again and again” is the other meaning of re-, but the root says turn, not happen.'
					}
				}
			]
		},
		{
			id: 'root-spect',
			type: 'flashcard',
			title: 'Find the root’s meaning',
			hint: 'What do these people and things have to do with your eyes?',
			front: 'inspector, spectator, spectacles\nWhat does spect mean?',
			back: 'Look',
			note: 'An inspector looks closely. A spectator looks on. When a root is new to you, think of words you know that have it.'
		},
		{
			id: 'root-chron',
			type: 'flashcard',
			title: 'Find the root’s meaning',
			hint: 'A chronic cough does not go away after a few days.',
			front: 'chronological, chronic, synchronize\nWhat does chron mean?',
			back: 'Time',
			note: 'Chronological order is time order. A chronic illness lasts a long time. To synchronize is to make things happen at the same time.'
		},
		{
			id: 'prefix-bene',
			type: 'flashcard',
			title: 'Find the prefix’s meaning',
			hint: 'Would you be happy to receive a benefit?',
			front: 'benefit, beneficial, benefactor\nWhat does bene mean?',
			back: 'Good',
			note: 'A benefactor does good by giving help. The opposite is mal-, which means bad: malnutrition, malfunction.'
		},
		{
			id: 'sort-prefixes',
			type: 'sort',
			title: 'What does the prefix add?',
			hint: 'Cover the prefix and read what is left. Then ask what the prefix changed.',
			groups: ['Not', 'Before', 'Too much'],
			items: [
				{ text: 'illogical', group: 0 },
				{ text: 'overpriced', group: 2 },
				{ text: 'forecast', group: 1 },
				{ text: 'irregular', group: 0 },
				{ text: 'hyperactive', group: 2 },
				{ text: 'precaution', group: 1 }
			],
			why: 'In- changes to il-, im- or ir- to match the next letter, but it still means not. Pre- and fore- mean before. Over- and hyper- mean too much.'
		},
		{
			id: 'malevolent',
			type: 'question',
			title: 'What does the word mean?',
			hint: 'The root vol means wish or will, as in volunteer.',
			board: ['The villain gave a **malevolent** smile.'],
			options: ['Full of pain', 'Wishing harm', 'Wishing well', 'Without meaning'],
			answer: 1,
			why: 'Mal- is bad and vol is wish, so a malevolent person wishes bad things on others. “Wishing well” is benevolent.'
		},
		{
			id: 'come-together',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'All four have the root ven, which means come. What do council members do when they have a meeting?',
			board: ['The barangay council will ___ on Monday to talk about the flood.'],
			options: ['intervene', 'prevent', 'convene', 'circumvent'],
			answer: 2,
			why: 'Con- means together, so to convene is to come together for a meeting. Inter- is between: to intervene is to step in between.'
		},
		{
			id: 'invaluable',
			type: 'question',
			title: 'What does the word mean?',
			hint: 'Do the parts first, then read the sentence again. Is the writer thankful or not?',
			board: ['“Your help was **invaluable**. We could not have finished without you.”'],
			options: ['Extremely useful', 'Of little use', 'Given for free', 'Not expected'],
			answer: 0,
			why: 'In- does mean not, but here it says that the value cannot be measured, because it is so great. The second sentence proves it. The word for something with no value is worthless.'
		}
	]
} satisfies Lesson;
