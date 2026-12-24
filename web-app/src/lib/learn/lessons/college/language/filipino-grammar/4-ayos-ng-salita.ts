import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/filipino-grammar/4-ayos-ng-salita',
	steps: [
		{
			id: 'predicate-first',
			type: 'card',
			title: 'Start with the news',
			body: [
				'English starts with who: “Maria cooked.” Filipino usually starts with the news about Maria: what she did, what she is like, or what she is. This part is the **predicate**.',
				[
					'You can also say ',
					{ fil: 'Si Maria ay nagluto' },
					'. The order with ',
					{ fil: 'ay' },
					' is correct, but it sounds formal. You will meet it more in books and speeches than in talk.'
				]
			],
			board: [{ fil: 'Nagluto si Maria.' }, { fil: 'Masipag si Maria.' }, { fil: 'Guro si Maria.' }]
		},
		{
			id: 'second-place',
			type: 'card',
			title: 'Short words go second',
			body: [
				[
					'Some short words cannot start a sentence: ',
					{ fil: 'na, pa, ba, daw, din' },
					', and the pronouns ',
					{ fil: 'ka, ko, mo' },
					'. They follow the first word. Longer pronouns such as ',
					{ fil: 'siya' },
					' and ',
					{ fil: 'sila' },
					' usually follow it too.'
				],
				[
					'If the sentence starts with ',
					{ fil: 'hindi' },
					' or ',
					{ fil: 'bakit' },
					', that is the first word, so the short words and pronouns move up and stand right after it.'
				],
				['Names and nouns do not move: ', { fil: 'Hindi pa umuuwi si Ben' }, '.']
			],
			board: [
				{ fil: 'Umuwi **siya**.' },
				{ fil: 'Hindi **siya** umuwi.' },
				{ fil: 'Bakit **siya** umuwi?' }
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: build a sentence',
			hint: 'Find the first word, then the short words that follow it, then the rest.',
			problem: [
				'I have not read the book yet.\n ',
				{ fil: 'ang libro / ko / nababasa / hindi / pa' }
			],
			lines: [
				{
					text: { fil: 'Hindi …' },
					note: [{ fil: 'Hindi' }, ' comes before the verb, so it is the first word']
				},
				{
					text: { fil: 'Hindi ko pa …' },
					note: ['The short words ', { fil: 'ko' }, ' and ', { fil: 'pa' }, ' stand right after it']
				},
				{
					text: { fil: 'Hindi ko pa nababasa …' },
					note: 'Now the verb'
				},
				{
					text: { fil: 'Hindi ko pa nababasa ang libro.' },
					note: 'The noun does not move, so it goes last'
				}
			]
		},
		{
			id: 'line-up',
			type: 'card',
			title: 'Short words line up',
			body: [
				[
					'When there are two or more short words, they stand in a fixed order. The one-syllable pronouns ',
					{ fil: 'ka, ko, mo' },
					' go first. The longer ones, such as ',
					{ fil: 'siya' },
					' and ',
					{ fil: 'sila' },
					', go last.'
				],
				[
					'Between them, ',
					{ fil: 'na' },
					' or ',
					{ fil: 'pa' },
					' comes before ',
					{ fil: 'din' },
					' and ',
					{ fil: 'daw' },
					', and ',
					{ fil: 'ba' },
					' comes after them.'
				]
			],
			board: [
				{ fil: '1. ka, ko, mo' },
				{ fil: '2. na, pa' },
				{ fil: '3. din, daw' },
				{ fil: '4. ba' },
				{ fil: '5. siya, ako, kami, sila' },
				{ fil: 'Umalis ka na ba?' },
				{ fil: 'Umalis na ba siya?' }
			]
		},
		{
			id: 'finished',
			type: 'solve',
			title: 'Your turn: ask a friend',
			problem: ['Are you finished already?\n ', { fil: 'ba / na / tapos / ka' }],
			lines: [
				{
					text: { fil: 'Tapos …' },
					note: 'The predicate: what you ask about',
					ask: {
						options: [{ fil: 'Tapos …' }, { fil: 'Ka …' }, { fil: 'Ba …' }],
						answer: 0,
						hint: 'What do you want to know about your friend?',
						why: [
							{ fil: 'Tapos' },
							' is the news in this sentence. ',
							{ fil: 'Ka' },
							' and ',
							{ fil: 'ba' },
							' are short words that must follow something. In English the question starts with “are you”, but Filipino does not copy that.'
						]
					}
				},
				{
					text: { fil: 'Tapos ka na ba?' },
					note: 'Pronoun, already, question',
					ask: {
						options: [
							{ fil: 'Tapos na ka ba?' },
							{ fil: 'Tapos ka ba na?' },
							{ fil: 'Tapos ka na ba?' }
						],
						answer: 2,
						hint: [
							'Is ',
							{ fil: 'ka' },
							' a short pronoun or a long one? Then place ',
							{ fil: 'ba' },
							' after ',
							{ fil: 'na' },
							'.'
						],
						why: [
							{ fil: 'Ka' },
							' has one syllable, so it goes before ',
							{ fil: 'na' },
							'. With a longer pronoun it turns around: ',
							{ fil: 'Tapos na ba siya?' }
						]
					}
				}
			]
		},
		{
			id: 'sort-natural',
			type: 'sort',
			title: 'Natural or not?',
			hint: 'Say each one aloud. Then check the first word and the line of short words after it.',
			groups: ['Natural', 'Not natural'],
			items: [
				{
					text: { fil: 'Uuwi sila na.' },
					group: 1
				},
				{
					text: { fil: 'Aalis ka na ba?' },
					group: 0
				},
				{
					text: { fil: 'Hindi pa siya gutom.' },
					group: 0
				},
				{
					text: { fil: 'Pagod na ka ba?' },
					group: 1
				},
				{
					text: { fil: 'Hindi nakita ko ito.' },
					group: 1
				},
				{
					text: { fil: 'Kumain na sila.' },
					group: 0
				}
			],
			why: [
				{ fil: 'Sila' },
				' is a longer pronoun, so it goes after ',
				{ fil: 'na' },
				', but ',
				{ fil: 'ka' },
				' goes before it. After ',
				{ fil: 'hindi' },
				', the short words move up: ',
				{ fil: 'Hindi ko ito nakita' },
				'.'
			]
		},
		{
			id: 'without-ay',
			type: 'solve',
			title: 'Take away the ay',
			problem: ['Say it in the everyday order:\n ', { fil: 'Siya ay pagod na.' }],
			lines: [
				{
					text: { fil: 'Pagod …' },
					note: ['The predicate is the part after ', { fil: 'ay' }],
					ask: {
						options: [{ fil: 'Siya …' }, { fil: 'Pagod …' }, { fil: 'Na …' }],
						answer: 1,
						hint: 'Which word tells the news about the person?',
						why: [
							'The sentence says that the person is tired, so ',
							{ fil: 'pagod' },
							' goes first. ',
							{ fil: 'Siya' },
							' starts a sentence with ',
							{ fil: 'ay' },
							', but here it must follow another word.'
						]
					}
				},
				{
					text: { fil: 'Pagod na siya.' },
					note: 'The two short words follow, in their fixed order',
					ask: {
						options: [
							{ fil: 'Pagod siya na.' },
							{ fil: 'Pagod na siya.' },
							{ fil: 'Pagod na ay siya.' }
						],
						answer: 1,
						hint: ['How many syllables does ', { fil: 'siya' }, ' have?'],
						why: [
							{ fil: 'Siya' },
							' has two syllables, so it goes after ',
							{ fil: 'na' },
							'. The ',
							{ fil: 'ay' },
							' is needed only when the predicate is not first.'
						]
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is not natural?',
			hint: 'In each line, find the first word. Are the short words right after it?',
			lines: [
				{ fil: 'Dumating na ba ang bus?' },
				{ fil: 'Hindi nahanap ko ang susi.' },
				{ fil: 'Maliit pa ang mga mangga.' },
				{ fil: 'Bumalik na raw sila.' }
			],
			answer: 1,
			fix: { fil: 'Hindi ko nahanap ang susi.' },
			why: [
				{ fil: 'Hindi' },
				' is the first word, so ',
				{ fil: 'ko' },
				' must stand right after it. ',
				{ fil: 'Ang bus' },
				' and ',
				{ fil: 'ang mga mangga' },
				' are nouns, so they may stay at the end.'
			]
		},
		{
			id: 'they-say',
			type: 'question',
			title: 'Which order is natural?',
			hint: [
				'Three short words follow the verb. Where does ',
				{ fil: 'na' },
				' go, and where does ',
				{ fil: 'siya' },
				' go?'
			],
			board: ['They say that he has already left.'],
			options: [
				{ fil: 'Umalis siya na raw.' },
				{ fil: 'Umalis daw na siya.' },
				{ fil: 'Raw umalis na siya.' },
				{ fil: 'Umalis na raw siya.' }
			],
			answer: 3,
			why: [
				'The order is ',
				{ fil: 'na' },
				', then ',
				{ fil: 'raw' },
				', then the longer pronoun. In English “they say” comes first, but ',
				{ fil: 'raw' },
				' can never start a sentence.'
			]
		},
		{
			id: 'the-letter',
			type: 'question',
			title: 'Ask about the letter',
			hint: [{ fil: 'Mo' }, ' has one syllable. What does that tell you about its place?'],
			board: ['Have you read the letter?'],
			options: [
				{ fil: 'Nabasa mo na ba ang sulat?' },
				{ fil: 'Nabasa na mo ba ang sulat?' },
				{ fil: 'Nabasa ba mo na ang sulat?' },
				{ fil: 'Nabasa mo ba na ang sulat?' }
			],
			answer: 0,
			why: [
				{ fil: 'Mo' },
				' goes before ',
				{ fil: 'na' },
				', and ',
				{ fil: 'ba' },
				' comes after ',
				{ fil: 'na' },
				'. The second option uses the order for longer pronouns, as in ',
				{ fil: 'Nabasa na ba nila' },
				'.'
			]
		},
		{
			id: 'rain',
			type: 'question',
			title: 'Build the sentence',
			hint: 'Which word must come first? Then ask which word is short and which is a noun.',
			board: ['The rain has not stopped yet.', { fil: 'ang ulan / tumitigil / pa / hindi' }],
			options: [
				{ fil: 'Hindi tumitigil pa ang ulan.' },
				{ fil: 'Hindi ang ulan pa tumitigil.' },
				{ fil: 'Hindi pa tumitigil ang ulan.' },
				{ fil: 'Tumitigil hindi pa ang ulan.' }
			],
			answer: 2,
			why: [
				{ fil: 'Pa' },
				' moves up to stand right after ',
				{ fil: 'hindi' },
				'. ',
				{ fil: 'Ang ulan' },
				' is a noun, so it stays after the verb.'
			]
		},
		{
			id: 'ben-to-siya',
			type: 'question',
			title: 'Change the name to siya',
			hint: 'A name does not move, but a pronoun does. After which word will it stand?',
			board: [{ fil: 'Hindi pa kumakain si Ben.' }],
			options: [
				{ fil: 'Hindi pa kumakain siya.' },
				{ fil: 'Hindi pa siya kumakain.' },
				{ fil: 'Hindi kumakain pa siya.' },
				{ fil: 'Hindi siya pa kumakain.' }
			],
			answer: 1,
			why: [
				'It is a mistake to put ',
				{ fil: 'siya' },
				' exactly where the name was. A pronoun moves up behind ',
				{ fil: 'hindi' },
				', and a long one stands after ',
				{ fil: 'pa' },
				'.'
			]
		}
	]
} satisfies Lesson;
