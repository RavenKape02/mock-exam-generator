import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/2-pronouns-and-modifiers',
	steps: [
		{
			id: 'other-person',
			type: 'card',
			title: 'Take the other person out',
			body: [
				'“Lola gave Ana and I a mango.” Is that right? Take Ana out and listen: “Lola gave I a mango.” That is wrong.',
				'It must be “Lola gave me a mango”, so it is “Ana and me” too. Another person in the sentence does not change your pronoun.',
				'I, he, she, we and they do the action. Me, him, her, us and them receive it, or come after words such as for, to and between.'
			],
			board: ['Lola gave (Ana and) me', 'a mango.']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: who or whom?',
			hint: 'Turn the question into an answer that uses “he” or “him”.',
			problem: '(Who / Whom) did you\nsee at the terminal?',
			lines: [
				{ text: 'You saw ___ at the terminal.', note: 'Turn the question into an answer' },
				{ text: 'You saw him.', note: 'Try “he” and “him”. “You saw he” is wrong' },
				{ text: 'him → whom', note: '“He” goes with “who”, “him” with “whom”' },
				{ text: 'Whom did you see?', note: 'This is the formal form that tests ask for' }
			]
		},
		{
			id: 'who-is-doing-it',
			type: 'card',
			title: 'Who is doing it?',
			body: [
				'“Walking to school, the rain soaked Ana.” Who was walking? This sentence says that the rain was.',
				'Opening words like these describe the first noun or pronoun after the comma. So the person who was walking must come right there.',
				'It is the same for every describing word: put it next to the thing it describes.'
			],
			board: ['✗ Walking to school,\nthe rain soaked Ana.', '✓ Walking to school,\nAna got soaked.']
		},
		{
			id: 'late-for-the-bus',
			type: 'solve',
			title: 'Repair this sentence',
			problem: 'Running to the terminal,\nthe bus left without Leo.',
			lines: [
				{
					text: 'It says: the bus was running to the terminal.',
					note: 'Read the noun after the comma'
				},
				{
					text: 'Leo was running.',
					note: 'Ask who really did it',
					ask: {
						options: ['The terminal was running.', 'Leo was running.', 'The driver was running.'],
						answer: 1,
						hint: 'Who was late?',
						why: 'Leo wanted to catch the bus, so he was the one running. No driver is named in the sentence.'
					}
				},
				{
					text: 'Running to the terminal, Leo missed the bus.',
					note: 'Put Leo right after the comma',
					ask: {
						options: [
							'Running to the terminal, Leo missed the bus.',
							'Running to the terminal, Leo’s bus left.',
							'Running to the terminal, the bus left Leo.'
						],
						answer: 0,
						hint: 'Look only at the first noun after each comma.',
						why: 'Now the runner comes right after the comma. In “Leo’s bus left”, the noun is “bus”. “Leo’s” just tells whose bus it is.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Where two people are named, take one of them out and read the line again.',
			lines: [
				'My cousin and I run a small bakery.',
				'Our aunt taught she and I to bake.',
				'Customers often thank her and me.',
				'Working fast, we sell out by noon.'
			],
			answer: 1,
			fix: 'Our aunt taught her and me to bake.',
			why: 'Take one person out each time: “taught her”, “taught me”. “She and I” sounds polite, but here the two receive the action.'
		},
		{
			id: 'shared-prize',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Take “him and” out of the sentence and read it again.',
			board: ['The prize was shared by him and ___.'],
			options: ['I', 'myself', 'me', 'mine'],
			answer: 2,
			why: '“Shared by me” is right, so “by him and me” is right too. Use “myself” only when “I” is already in the sentence, as in “I hurt myself.”'
		},
		{
			id: 'hired',
			type: 'question',
			title: 'Pick the formal form',
			hint: 'Make a sentence with the last part: “The city hired …” Is it “he” or “him”?',
			board: ['The engineer ___ the city hired is from Iloilo.'],
			options: ['whom', 'who', 'which', 'whose'],
			answer: 0,
			why: 'The city hired him, so the formal word is “whom”. “Who” would be right in “the engineer who built the bridge”, because he built it.'
		},
		{
			id: 'after-reading',
			type: 'question',
			title: 'Which ending is right?',
			hint: 'Who read the letter? That person must come first.',
			board: ['After reading the letter, …'],
			options: [
				'Mia’s eyes filled with tears.',
				'tears ran down Mia’s face.',
				'the news made Mia cry.',
				'Mia began to cry.'
			],
			answer: 3,
			why: 'Mia is the one who read the letter. Eyes, tears and news cannot read. In “Mia’s eyes”, the noun after the comma is “eyes”, not Mia.'
		},
		{
			id: 'only-rice',
			type: 'question',
			title: 'Which one says the same?',
			hint: '“Only” describes the word that comes right after it.',
			board: ['Nena bought rice and nothing else.'],
			options: [
				'Only Nena bought rice.',
				'Nena bought only rice.',
				'Nena bought the only rice.',
				'Nena bought rice only once.'
			],
			answer: 1,
			why: '“Only rice” means rice and nothing else. “Only Nena” means that nobody else bought rice. When the small word moves, the meaning changes.'
		},
		{
			id: 'who-cried',
			type: 'question',
			title: 'Which one is clear?',
			hint: 'In each sentence, ask who “she” could be.',
			board: ['Which sentence leaves no doubt about who was crying?'],
			options: [
				'When Ana met Joy, she was crying.',
				'Ana met Joy while she was crying.',
				'Joy was crying when Ana met her.',
				'Ana told Joy that she was crying.'
			],
			answer: 2,
			why: 'In the other three, “she” could be Ana or Joy. A pronoun must point to one person. If it can point to two, use the name.'
		}
	]
} satisfies Lesson;
