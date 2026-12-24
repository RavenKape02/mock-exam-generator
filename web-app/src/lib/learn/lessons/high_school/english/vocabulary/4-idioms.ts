import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/4-idioms',
	steps: [
		{
			id: 'not-real-cake',
			type: 'card',
			title: 'No one ate a cake',
			body: [
				'“The quiz was a **piece of cake**,” said Ana. She means that the quiz was very easy. There was no cake.',
				'An **idiom** is a group of words with a special meaning. You cannot get that meaning from the words one by one.',
				'So do not trust the picture in your head. Use the story around the idiom.'
			],
			board: ['1. Try the real meaning', '2. Silly? It is an idiom', '3. Look at the story']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: use the story',
			hint: 'Which other word in the sentence tells you how Jun felt?',
			problem: 'Jun was **under the weather**, so the nurse sent him home.',
			lines: [
				{
					text: 'under the rain and clouds?',
					note: 'Try the real meaning. It does not fit a nurse, so it is an idiom'
				},
				{ text: 'a nurse, sent home', note: 'Find the clues in the story' },
				{ text: 'He was sick.', note: 'Guess a meaning from the clues' },
				{
					text: 'under the weather = a little sick',
					note: 'Test it: “Jun was a little sick, so the nurse sent him home.” It fits'
				}
			]
		},
		{
			id: 'spill-the-beans',
			type: 'flashcard',
			title: 'What did Carlo do?',
			hint: 'The party was a surprise. What went wrong?',
			front: 'We planned a surprise party, but Carlo **spilled the beans**. Now Mama knows.',
			back: 'He told the secret',
			note: 'Think of a jar that falls: once the beans are out, you cannot hide them again.'
		},
		{
			id: 'blue-moon',
			type: 'flashcard',
			title: 'How often does he come?',
			hint: 'Is five years between two visits short or long?',
			front:
				'Our uncle in Canada comes home **once in a blue moon**. His last visit was five years ago.',
			back: 'Very rarely, almost never',
			note: 'A blue moon is a second full moon in the same month. It does not happen often.'
		},
		{
			id: 'break-the-ice',
			type: 'solve',
			title: 'Your turn: at the camp',
			problem: 'At first no one talked. Then Bea’s joke **broke the ice**.',
			lines: [
				{
					text: 'Before the joke: silence',
					note: 'The clue comes before the idiom',
					ask: {
						options: [
							'Before the joke: silence',
							'Before the joke: cold wind',
							'Before the joke: a fight'
						],
						answer: 0,
						hint: 'Read the first sentence again. What were the campers doing?',
						why: '“No one talked” is the clue. The story says nothing about cold weather or a fight. The word ice only makes you think of cold.'
					}
				},
				{
					text: 'People began to relax.',
					note: 'To break the ice is to make people feel easy with each other',
					ask: {
						options: [
							'The drinks got cold.',
							'People became angry.',
							'People began to relax.',
							'Everyone went home.'
						],
						answer: 2,
						hint: 'They were shy and quiet. What does a good joke change?',
						why: 'A joke helps shy people laugh and talk, so the silence ended. Nothing says that they were angry or that they left.'
					}
				}
			]
		},
		{
			id: 'arm-and-leg',
			type: 'flashcard',
			title: 'What was the price like?',
			hint: 'Why did she have to save for a whole year?',
			front: 'The laptop **cost an arm and a leg**. Ate saved for a whole year to buy it.',
			back: 'It was very high',
			note: 'Your arm and your leg are worth a lot to you, so a price like that is far too high.'
		},
		{
			id: 'eye-to-eye',
			type: 'flashcard',
			title: 'What do they never do?',
			hint: 'Do the two cooks want the same thing?',
			front:
				'The two cooks never **see eye to eye**. One wants more salt, and the other wants less.',
			back: 'Agree',
			note: 'They see a thing in the same way. If two people do not see eye to eye, they disagree.'
		},
		{
			id: 'sort-real-or-idiom',
			type: 'sort',
			title: 'Real words or an idiom?',
			hint: 'Can you see it happen exactly as the words say?',
			groups: ['Real meaning', 'Idiom'],
			items: [
				{ text: 'He broke the ice with a hammer.', group: 0 },
				{ text: 'A funny game broke the ice.', group: 1 },
				{ text: 'Ben spilled the beans about the gift.', group: 1 },
				{ text: 'Ana spilled the beans on the floor.', group: 0 },
				{ text: 'Lolo ate a piece of cake.', group: 0 },
				{ text: 'The first test was a piece of cake.', group: 1 }
			],
			why: 'The same words can be an idiom in one sentence and not in another. A hammer can break real ice, but a game cannot. The rest of the sentence decides.'
		},
		{
			id: 'cold-feet',
			type: 'question',
			title: 'What does the idiom mean?',
			hint: 'What did he see just before he changed his mind?',
			board: [
				'Rey was ready to sing. But when he saw the crowd, he **got cold feet** and stayed behind the curtain.'
			],
			options: [
				'He lost his shoes',
				'He became too scared',
				'He forgot the words',
				'He caught a cold'
			],
			answer: 1,
			why: 'The crowd is the clue: he was ready, and then he lost his courage. A singer can also forget the words, but the story does not say so. Shoes and a cold come from the words one by one.'
		},
		{
			id: 'blessing',
			type: 'question',
			title: 'What does the idiom mean?',
			hint: 'First they felt bad about the boat. How did they feel when they heard about the engine?',
			board: [
				'We missed the boat, but it was a **blessing in disguise**. Its engine stopped, and the passengers waited at sea all night.'
			],
			options: [
				'A prayer before a trip',
				'Bad luck that gets worse',
				'A costume for a feast',
				'Something bad that turns out good'
			],
			answer: 3,
			why: 'Missing the boat looked like bad luck, but it saved them from a hard night. A disguise hides what something really is. Here, the good part was hidden at first.'
		},
		{
			id: 'use-it-right',
			type: 'question',
			title: 'Who uses it right?',
			hint: 'Say what the idiom means. Then put that meaning into each sentence.',
			board: ['**once in a blue moon**'],
			options: [
				'“I brush my teeth once in a blue moon, every night.”',
				'“Paint the wall once in a blue moon, not green.”',
				'“It hardly ever snows there, only once in a blue moon.”',
				'“School starts once in a blue moon, at seven.”'
			],
			answer: 2,
			why: 'Hardly ever and once in a blue moon both mean very rarely. Every night is often, so the first one is wrong. The idiom is not about a color or the time of day.'
		},
		{
			id: 'eye-to-eye-use',
			type: 'question',
			title: 'Who sees eye to eye?',
			hint: 'The idiom is not about real eyes. What do these people think?',
			options: [
				'Two friends who both like the same plan',
				'Two friends who sit face to face',
				'Two friends who wear the same glasses',
				'Two friends who argue about a plan'
			],
			answer: 0,
			why: 'To see eye to eye is to agree, and the first two friends agree about the plan. Friends who sit face to face can still disagree about everything.'
		}
	]
} satisfies Lesson;
