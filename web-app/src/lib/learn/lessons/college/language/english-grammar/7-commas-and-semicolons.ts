import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/7-commas-and-semicolons',
	steps: [
		{
			id: 'two-sides',
			type: 'card',
			title: 'Cover one side',
			body: [
				'Do not place a comma where you would breathe. Cover one side of the gap and ask: can the other side stand alone? Then switch.',
				'If both sides are full sentences, a comma alone is too weak. Use a **semicolon**, or a comma with and, but, so, or, nor, for or yet.'
			],
			board: ['full ; full', 'full , and full', 'opening part , full']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: test both sides',
			hint: 'How many full sentences do you see?',
			problem: 'The tide was low ___\nthe boats could not leave.',
			lines: [
				{ text: 'The tide was low.', note: 'Left side: it can stand alone' },
				{ text: 'The boats could not leave.', note: 'Right side: it can stand alone too' },
				{ text: '✗ low, the boats', note: 'So a comma alone is too weak' },
				{
					text: 'The tide was low; the boats could not leave.',
					note: 'A semicolon can hold two full sentences'
				}
			]
		},
		{
			id: 'which-comes-first',
			type: 'card',
			title: 'Which part comes first?',
			body: [
				'“If it rains” cannot stand alone. When a part like this **opens** the sentence, put a comma after it.',
				'When it comes second, no comma is usually needed. The word if, when or because already joins the two parts.'
			],
			board: ['If it rains, we stop.', 'We stop if it rains.']
		},
		{
			id: 'sort-gaps',
			type: 'sort',
			title: 'What goes in the gap?',
			hint: 'Cover each side of the gap. Then look for so, but, if or because.',
			groups: ['comma', 'semicolon', 'nothing'],
			items: [
				{ text: 'When the rain stopped ___ we left.', group: 0 },
				{ text: 'The last bus was full ___ we walked home.', group: 1 },
				{ text: 'The last bus was full ___ so we walked home.', group: 0 },
				{ text: 'We left ___ because it was late.', group: 2 },
				{ text: 'The gates opened ___ nobody went in.', group: 1 },
				{ text: 'Call us ___ when you arrive.', group: 2 }
			],
			why: '“The last bus was full” appears twice. With “so”, a comma is enough. Without it, two full sentences meet and need a semicolon. “When” at the start takes a comma; in the middle it takes nothing.'
		},
		{
			id: 'however',
			type: 'card',
			title: 'However is not glue',
			body: [
				'However, therefore, moreover and nevertheless show how two ideas go together, but they cannot hold two sentences together.',
				'So the semicolon does the holding, and a comma follows the word. A period works too.'
			],
			board: ['It was dark; however,\nwe kept walking.', 'It was dark. However,\nwe kept walking.']
		},
		{
			id: 'leaking-roof',
			type: 'solve',
			title: 'Your turn: therefore',
			problem: 'The roof leaked therefore\nwe moved the books.',
			lines: [
				{
					text: 'leaked | therefore',
					note: 'The first full sentence ends here',
					ask: {
						options: ['roof | leaked', 'leaked | therefore', 'therefore | we'],
						answer: 1,
						hint: 'Read from the start and stop as soon as you have a full sentence.',
						why: '“The roof leaked” is complete. “Therefore” belongs to the second sentence, because it introduces the result.'
					}
				},
				{
					text: 'The roof leaked; therefore, we moved the books.',
					note: 'Semicolon before, comma after',
					ask: {
						options: [
							'The roof leaked; therefore, we moved the books.',
							'The roof leaked, therefore, we moved the books.',
							'The roof leaked, therefore; we moved the books.',
							'The roof leaked therefore, we moved the books.'
						],
						answer: 0,
						hint: 'The strong mark goes where the first sentence ends.',
						why: 'With only commas, two full sentences run together. “Therefore” cannot hold them the way “so” can: The roof leaked, so we moved the books.'
					}
				}
			]
		},
		{
			id: 'extra-information',
			type: 'card',
			title: 'Can you lift it out?',
			body: [
				'“Mt. Apo, which is in Mindanao, is our highest mountain.” Lift out the middle and the sentence still says the same. Extra information gets a comma on **both** sides.',
				'“Students who finish early may leave.” Lift out the middle and now everyone may leave. Needed information gets no commas.'
			],
			board: ['extra: , … ,', 'needed: no commas']
		},
		{
			id: 'lola-farms',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'We have only one Lola here, so her age is extra. Where does the extra part begin and end?',
			options: [
				'Lola, who is eighty still farms.',
				'Lola who is eighty, still farms.',
				'Lola, who is eighty, still farms.',
				'Lola who, is eighty, still farms.'
			],
			answer: 2,
			why: 'The commas work like two handles: lift out “who is eighty” and “Lola still farms” is left. With one comma, you cannot lift anything out.'
		},
		{
			id: 'boats-with-radios',
			type: 'question',
			title: 'What does it tell you?',
			hint: 'There are no commas. So is “that had radios” extra, or does it tell which boats?',
			board: ['The boats that had radios turned back.'],
			options: [
				'Every boat had a radio.',
				'All of the boats turned back.',
				'The boats with no radio turned back.',
				'The boats with a radio turned back.'
			],
			answer: 3,
			why: 'No commas means needed information: it picks out some boats. “The boats, which had radios, turned back” would mean that all of them had radios.'
		},
		{
			id: 'colon',
			type: 'flashcard',
			title: 'Which mark goes here?',
			hint: 'The first part is a full sentence, and then a list comes. Which mark says “here they are”?',
			front: 'Bring three things ___ rice, water and a flashlight.',
			back: 'a colon ( : )',
			note: 'A colon needs a full sentence before it. So write “We need rice, water and a flashlight”, with no colon after “need”.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Look at each comma. Are there full sentences on both sides? If so, what holds them together?',
			lines: [
				'When the bell rang, the children ran out.',
				'The sun was hot, but no one minded.',
				'Some played tag; others sat in the shade.',
				'It began to rain, however, they stayed.'
			],
			answer: 3,
			fix: 'It began to rain; however, they stayed.',
			why: '“But” can hold two sentences with a comma, as in the second line. “However” means nearly the same, but it cannot.'
		},
		{
			id: 'three-towns',
			type: 'question',
			title: 'How many places?',
			hint: 'Each town comes with its province, so each item already has a comma inside. What can stand between the items?',
			board: ['Which list shows clearly that we saw three towns?'],
			options: [
				'We saw Baler, Aurora, Taal, Batangas, and Loon, Bohol.',
				'We saw Baler, Aurora; Taal, Batangas; and Loon, Bohol.',
				'We saw Baler; Aurora, Taal; Batangas, and Loon; Bohol.',
				'We saw: Baler, Aurora, Taal, Batangas and Loon, Bohol.'
			],
			answer: 1,
			why: 'When the items have commas inside, semicolons separate them. With commas only, the list looks like six places.'
		}
	]
} satisfies Lesson;
