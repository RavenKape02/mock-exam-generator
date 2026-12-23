import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/1-clues-and-word-parts',
	steps: [
		{
			id: 'clue-nearby',
			type: 'card',
			title: 'Look for a clue nearby',
			body: [
				'“The room was so **cramped** that only two people could fit inside.” What does cramped mean?',
				'The sentence helps you. Only two people fit, so cramped must mean too small, with little space.',
				'Small words often show where the clue is. After “but”, look for the opposite. After “so” or “because”, look for a result or a reason.'
			],
			board: ['but, unlike: the opposite', 'so, because: result, reason', 'such as: examples']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: use the clue',
			hint: 'The word “but” tells you that the two brothers are different.',
			problem: 'Lolo is **frugal**, but his brother buys everything he sees.',
			lines: [
				{ text: 'but = the opposite', note: 'Find the small word that helps' },
				{ text: 'The brother spends a lot.', note: 'Say the clue in your own words' },
				{ text: 'Lolo does not.', note: 'Turn it around, because of “but”' },
				{
					text: 'frugal = careful with money',
					note: 'Test it: “Lolo is careful with money, but his brother buys everything.” It fits'
				}
			]
		},
		{
			id: 'mountain-path',
			type: 'solve',
			title: 'Your turn: a mountain path',
			hint: 'What kind of path makes people fall?',
			problem: 'The path was **treacherous**. Two hikers slipped, and one broke his arm.',
			lines: [
				{ text: 'Two people got hurt.', note: 'The clue is in the next sentence' },
				{
					text: 'It was dangerous.',
					note: 'Test it: “The path was dangerous. Two hikers slipped.” It fits',
					ask: {
						options: [
							'It was very long.',
							'It was dangerous.',
							'It was hard to find.',
							'It was beautiful.'
						],
						answer: 1,
						why: 'People slipped and got hurt, so the path was dangerous. A path can also be long or hard to find, but nothing in the sentences says so.'
					}
				}
			]
		},
		{
			id: 'word-parts',
			type: 'card',
			title: 'Look inside the word too',
			body: [
				'Some words are made of parts. A part in front is a **prefix**. A part at the end is a **suffix**.',
				'Cover the prefix or suffix and read the word that is left. Then add the meaning of the part.',
				'If no real word is left, it may not be a prefix. Cover un in “uncle” and you get “cle”.'
			],
			board: ['re + write = write again', 'un + safe = not safe', 'pain + ful = full of pain']
		},
		{
			id: 'prefix-dis',
			type: 'flashcard',
			title: 'What does dis- mean?',
			hint: 'If you agree with a friend, you think the same. What if you disagree?',
			front: 'disagree\ndishonest\ndisobey',
			back: 'Not',
			note: 'A dishonest person is not honest. To disobey is to not obey.'
		},
		{
			id: 'prefix-mis',
			type: 'flashcard',
			title: 'What does mis- mean?',
			hint: 'If you misspell a word, what did you do?',
			front: 'misspell\nmisread\nmisunderstand',
			back: 'Wrongly',
			note: 'If you misread a sign, you did read it, but you read it wrongly. If you did not read it at all, that is something else.'
		},
		{
			id: 'suffix-less',
			type: 'flashcard',
			title: 'What does -less mean?',
			hint: 'Does a fearless person feel afraid?',
			front: 'fearless\nhomeless\nuseless',
			back: 'Without',
			note: 'A fearless person is without fear. The suffix -ful is often the opposite: careless, careful.'
		},
		{
			id: 'sort-prefixes',
			type: 'sort',
			title: 'What does the prefix add?',
			hint: 'Cover the prefix and read the word that is left. What did the prefix change?',
			groups: ['Not', 'Again', 'Wrongly'],
			items: [
				{ text: 'refill', group: 1 },
				{ text: 'impossible', group: 0 },
				{ text: 'miscount', group: 2 },
				{ text: 'inactive', group: 0 },
				{ text: 'rebuild', group: 1 },
				{ text: 'mispronounce', group: 2 }
			],
			why: 'In- and im- mean not, like un- and dis-. Re- means again. If you miscount your change, you do count it, but you get the wrong number.'
		},
		{
			id: 'misleading',
			type: 'question',
			title: 'What does the word mean?',
			hint: 'Use both tools. What does mis- add to “lead”? And where did the family end up?',
			board: ['The sign was **misleading**, so the family ended up in the wrong barangay.'],
			options: [
				'Pointing the wrong way',
				'Very easy to follow',
				'Too small to read',
				'Not there anymore'
			],
			answer: 0,
			why: 'Mis- means wrongly, and to lead is to show the way. The end of the sentence agrees: they reached the wrong place. A small sign is a problem too, but no part of the word says small.'
		},
		{
			id: 'reserved',
			type: 'question',
			title: 'What does the word mean?',
			hint: 'The first word is a signal. How is Bea different from her sister?',
			board: ['Unlike her talkative sister, Bea is **reserved** when she meets new people.'],
			options: ['Loud and friendly', 'Kept for someone', 'Easily angry', 'Quiet and shy'],
			answer: 3,
			why: '“Unlike” shows the opposite of talkative. A reserved seat is kept for someone, but that meaning does not fit a person here. One word can have two meanings, so let the sentence decide.'
		},
		{
			id: 'reinforced',
			type: 'question',
			title: 'What does the word mean?',
			hint: 'What must happen to an old bridge before heavy trucks can use it?',
			board: [
				'The old bridge was **reinforced** with steel so that heavy trucks could cross it safely.'
			],
			options: ['Painted again', 'Closed for a time', 'Made stronger', 'Made longer'],
			answer: 2,
			why: 'Steel and heavy trucks are the clues: the bridge needed more strength. You can also see “force” inside the word. Re- may make you think of again, but paint does not help a bridge carry trucks.'
		}
	]
} satisfies Lesson;
