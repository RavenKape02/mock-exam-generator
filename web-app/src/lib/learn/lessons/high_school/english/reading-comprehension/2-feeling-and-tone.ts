import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/reading-comprehension/2-feeling-and-tone',
	texts: {
		envelope: {
			title: 'The Brown Envelope',
			paragraphs: [
				[
					'The results of the spelling contest were in a brown envelope on the teacher’s desk.',
					'Liza sat in the front row and folded the corner of her paper again and again.'
				],
				[
					'The teacher talked about the new books, the garden and the lunch menu.',
					'Liza did not hear a word of it.',
					'She looked at the envelope, then at the clock, then at the envelope again.'
				],
				[
					'“Let us open it now,” the teacher said at last.',
					'Liza’s mouth was dry, and she held her breath.'
				]
			]
		},
		lights: {
			title: 'To the Barangay Council',
			paragraphs: [
				[
					'Three street lights on Narra Street have been dark since June.',
					'The street is 200 meters long, and about 40 families live there.'
				],
				[
					'We wrote to your office in July, in August and in September.',
					'Each time, we were told that the lights would be fixed “next week.”',
					'How many more weeks must we wait?'
				],
				[
					'Many people walk home on that street after dark.',
					'Last Monday, an old man fell because he did not see a hole in the road.',
					'Please fix the lights before someone else gets hurt.'
				]
			]
		},
		boat: {
			title: 'The Paper Boat',
			paragraphs: [
				[
					'Nico’s family had moved to the town by the lake only a week ago.',
					'Every afternoon he sat alone on the steps and counted the tricycles that passed.',
					'His old friends would be playing by now, he thought, and he put his chin on his knees.'
				],
				[
					'Then a paper boat slid under the gate and stopped at his foot.',
					'There was writing on its side: “We need one more captain.”',
					'Nico read it twice, and a smile spread slowly across his face.'
				],
				[
					'Outside, two children were waiting beside a long puddle.',
					'Nico ran out so fast that he forgot to close the gate.'
				]
			]
		}
	},
	steps: [
		{
			id: 'feelings-hide',
			type: 'card',
			title: 'Feelings leave clues',
			body: [
				'A story does not always say “she was sad”. It shows you what the person does, says and thinks. Those are your clues.',
				'“Mara stared at the floor and answered in a whisper.” Would a happy girl do that? No. She may be sad or ashamed.',
				'The way a person feels in a story is called the **mood** of that person.'
			],
			board: ['1. What does she do or say?', '2. Good or bad feeling?', '3. Which one exactly?']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: name the feeling',
			hint: 'When would you count your things again and again?',
			problem:
				'Tonyo counted his coins three times. “The fare went up,” he said. “Is this enough?”',
			lines: [
				{ text: 'He counts three times.', note: 'What does he do?' },
				{ text: '“Is this enough?”', note: 'What does he say?' },
				{ text: 'A bad feeling', note: 'Good or bad? He is not sure that he can pay' },
				{
					text: 'He is worried.',
					note: 'Which one exactly? He is not angry with anyone, and nothing bad has happened yet'
				}
			]
		},
		{
			id: 'aling-rosa',
			type: 'solve',
			title: 'Your turn: at the gate',
			problem:
				'Aling Rosa held up her son’s medal so that every neighbor could see it. She wiped her eyes.',
			lines: [
				{
					text: 'A good feeling',
					note: 'She shows the medal to everyone',
					ask: {
						options: ['A bad feeling', 'A good feeling', 'No feeling at all'],
						answer: 1,
						hint: 'Look at the medal first. Do people cry only when they are sad?',
						why: 'She wants everyone to see the medal, so she is glad. Her wet eyes may look sad, but people also cry when they are very happy. Use all the clues, not just one.'
					}
				},
				{
					text: 'She is proud.',
					note: 'She is happy about what her son did',
					ask: {
						options: ['She is proud.', 'She is thankful.', 'She is surprised.', 'She is jealous.'],
						answer: 0,
						hint: 'Whose medal is it, and why does she hold it up high?',
						why: 'You feel proud when you or your family do something well, and you want others to know. She is not thanking anyone, and nothing shows that she did not expect the medal.'
					}
				}
			]
		},
		{
			id: 'tap-stops-listening',
			type: 'sentence',
			title: 'Tap: Liza is not listening',
			hint: 'One sentence tells you what her eyes do. Look for the one about her ears.',
			text: 'envelope',
			answer: 3,
			why: 'She did not hear a word, because all her thoughts were about the results. The next sentence shows what she looks at instead.'
		},
		{
			id: 'liza-feels',
			type: 'question',
			title: 'How does Liza feel?',
			hint: 'Look at the last sentence. When does your mouth get dry?',
			text: 'envelope',
			options: [
				'Bored by the teacher’s talk',
				'Angry about the contest',
				'Sure that she won',
				'Nervous about the results'
			],
			answer: 3,
			why: 'She folds her paper, looks at the envelope and holds her breath. A bored person also looks at the clock, but her eyes go back to the envelope. A person who is sure would be calm.'
		},
		{
			id: 'tone',
			type: 'card',
			title: 'The writer has feelings too',
			body: [
				'The **tone** shows how the writer feels about the topic. Two writers can tell the same fact in two different tones.',
				'Look for words that carry a feeling, such as “strong” or “ignored”. If there are none, the writer just gives facts.'
			],
			board: [
				'Only a fact:\nThe bridge is 40 years old.',
				'Proud:\nOur strong bridge has served us for 40 years.',
				'Angry:\nThey have ignored this bridge for 40 years.'
			]
		},
		{
			id: 'sort-tone',
			type: 'sort',
			title: 'What is the tone?',
			hint: 'Does the sentence have a word that shows a feeling? Is it a good or a bad one?',
			groups: ['Only a fact', 'Thankful', 'Annoyed'],
			items: [
				{ text: 'The bus leaves at six.', group: 0 },
				{ text: 'The bus is late yet again!', group: 2 },
				{ text: 'Our kind driver waited for me.', group: 1 },
				{ text: 'The bus has 50 seats.', group: 0 },
				{ text: 'Must they always play loud music?', group: 2 },
				{ text: 'How good of him to help Lola!', group: 1 }
			],
			why: 'Kind and good show thanks. “Yet again” and “Must they always” show that the writer is tired of it. A time or a number alone carries no feeling.'
		},
		{
			id: 'tap-most-impatient',
			type: 'sentence',
			title: 'Tap the most impatient line',
			hint: 'Many sentences here only give facts. Which one would you say with a loud sigh?',
			text: 'lights',
			answer: 4,
			why: 'The writers do not want a number of weeks. They ask this to show that they have waited too long. The sentence before it only reports what they were told.'
		},
		{
			id: 'letter-tone',
			type: 'question',
			title: 'What is the tone?',
			hint: 'They wrote three times. What did they get? How would you feel?',
			text: 'lights',
			options: [
				'Tired of waiting',
				'Thankful for the help',
				'Only giving facts',
				'Amused by the problem'
			],
			answer: 0,
			why: 'The letter has many facts, but it uses them to complain: three letters, the same promise and no lights. “How many more weeks” carries the feeling. The writers stay polite, but they are not thankful.'
		},
		{
			id: 'nico-at-first',
			type: 'question',
			title: 'How does Nico feel at first?',
			hint: 'Read only the first part. Who is with him, and who is he thinking about?',
			text: 'boat',
			options: [
				'Angry at his parents',
				'Lonely in the new town',
				'Afraid of the lake',
				'Glad to rest at home'
			],
			answer: 1,
			why: 'He sits alone and thinks of his old friends, so he is lonely. The text never says that he blames his parents. The lake only tells you where the town is.'
		},
		{
			id: 'tap-mood-changes',
			type: 'sentence',
			title: 'Tap where his mood turns',
			hint: 'The boat comes first. In which sentence can you see the new feeling on Nico himself?',
			text: 'boat',
			answer: 5,
			why: 'The smile shows the new feeling. The boat and the writing are the cause, but those sentences do not tell how Nico feels.'
		},
		{
			id: 'the-open-gate',
			type: 'question',
			title: 'What does the gate show?',
			hint: 'What does he want so much that he forgets everything else?',
			text: 'boat',
			board: ['He forgot to close the gate.'],
			options: [
				'He is careless with things',
				'He wants to run away',
				'He is eager to play',
				'He is afraid of the children'
			],
			answer: 2,
			why: 'He runs to the two children because he can’t wait to join them. Eager means wanting something very much. One open gate does not make him careless: the story shows why he forgot it.'
		}
	]
} satisfies Lesson;
