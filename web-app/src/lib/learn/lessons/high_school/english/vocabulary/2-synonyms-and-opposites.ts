import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/2-synonyms-and-opposites',
	steps: [
		{
			id: 'same-or-opposite',
			type: 'card',
			title: 'Same or opposite?',
			body: [
				'A **synonym** has almost the same meaning: big and large. An **opposite** has the other meaning: big and small. Tests also call an opposite an **antonym**.',
				'Many tests put a synonym and an opposite in the same list of options. So read the task first: which one do they want?'
			],
			board: ['big → large: synonym', 'big → small: opposite']
		},
		{
			id: 'good-or-bad',
			type: 'sort',
			title: 'Good word or bad word?',
			hint: 'Think of a place or person with this word. Would you be glad or not?',
			groups: ['Good', 'Bad'],
			items: [
				{ text: 'splendid', group: 0 },
				{ text: 'cruel', group: 1 },
				{ text: 'filthy', group: 1 },
				{ text: 'cheerful', group: 0 },
				{ text: 'honest', group: 0 },
				{ text: 'rotten', group: 1 }
			],
			why: 'Splendid means very beautiful or very good, and filthy means very dirty. You may not know the exact meaning of a word, but you often know its feeling. That is enough to cut some options.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cut the options',
			hint: 'Why does each option leave the list? There is a different reason each time.',
			problem:
				'Find the synonym: The crowd was **hostile**.\nhospital, enemy, friendly, unfriendly',
			lines: [
				{ text: 'We need the same meaning.', note: 'Read the task first' },
				{ text: 'hospital: cut', note: 'It only looks like hostile' },
				{
					text: 'enemy: cut',
					note: 'It names a person, but hostile tells what the crowd is like'
				},
				{ text: 'friendly: cut', note: 'Hostile is a bad word, and this one is good' },
				{ text: 'hostile = unfriendly', note: 'Test it: “The crowd was unfriendly.” It fits' }
			]
		},
		{
			id: 'same-kind',
			type: 'card',
			title: 'Keep the same kind of word',
			body: [
				'Some words name a thing, some tell an action, and some describe. The answer must be the same kind as the word in the test.',
				'To check, put the option in the place of the word. “A courageous boy” sounds right. “A courage boy” does not.'
			],
			board: ['a **brave** boy', '✓ a courageous boy', '✗ a courage boy']
		},
		{
			id: 'drowsy',
			type: 'solve',
			title: 'Your turn: a synonym',
			problem:
				'Find the synonym:\nAfter lunch, Sam was so **drowsy** that he closed his eyes in class.',
			lines: [
				{
					text: 'It describes Sam.',
					note: 'So the answer must describe him too',
					ask: {
						options: ['It names a place.', 'It tells an action.', 'It describes Sam.'],
						answer: 2,
						hint: 'Does “drowsy” name a thing, tell what Sam did, or tell what he was like?',
						why: '“Sam was drowsy” tells what he was like, as in “Sam was tall”. The action in the sentence is “closed”.'
					}
				},
				{
					text: 'drowsy = sleepy',
					note: 'Test it: “Sam was so sleepy that he closed his eyes.”',
					ask: {
						options: [
							'drowsy = sleep',
							'drowsy = sleepy',
							'drowsy = wide awake',
							'drowsy = drowned'
						],
						answer: 1,
						hint: 'Put each option after “Sam was so …”. Which one explains his closed eyes?',
						why: 'Sleepy fits the sentence and the clue. “So sleep” is the wrong kind of word, wide awake is the opposite, and drowned only looks like drowsy.'
					}
				}
			]
		},
		{
			id: 'spacious',
			type: 'question',
			title: 'Find the synonym',
			hint: 'Look inside the word. What does a place have a lot of if it is spacious?',
			board: ['a **spacious** classroom'],
			options: ['special', 'crowded', 'roomy', 'space'],
			answer: 2,
			why: 'Spacious means with a lot of space, and so does roomy. The word space belongs to the same family, but “a space classroom” does not work. Special only looks like spacious.'
		},
		{
			id: 'turn-it-around',
			type: 'card',
			title: 'For an opposite, turn it',
			body: [
				'If the task asks for an opposite, first say what the word means. Then turn that meaning around.',
				'Be careful: a synonym is often in the list too, and it looks right because it fits so well. Read the task again before you choose.'
			],
			board: [
				'an **ancient** church',
				'Meaning: very old',
				'Turn it: new',
				'✓ modern',
				'✗ old, the trap'
			]
		},
		{
			id: 'slack',
			type: 'solve',
			title: 'Your turn: an opposite',
			problem:
				'Find the opposite:\nThe clothesline was **slack**, so the wet shirts touched the ground.',
			lines: [
				{
					text: 'slack = loose',
					note: 'A loose line hangs low',
					ask: {
						options: ['slack = loose', 'slack = strong', 'slack = tight', 'slack = short'],
						answer: 0,
						hint: 'The shirts touched the ground. How was the line hanging?',
						why: 'The line hung so low that the shirts touched the ground, so it was loose. A tight line would keep them up.'
					}
				},
				{
					text: 'Opposite: tight',
					note: 'Turn the meaning around',
					ask: {
						options: ['Opposite: loose', 'Opposite: slick', 'Opposite: tighten', 'Opposite: tight'],
						answer: 3,
						hint: 'You have the meaning. Now turn it around, and keep a word that describes the line.',
						why: 'The other side of loose is tight. Loose is the synonym, so it is the trap here. Tighten is an action, and slick only sounds like slack.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which pair is wrong?',
			problem: 'Leo wrote four pairs of synonyms.',
			hint: 'Say what the first word of each pair means. Does the second word mean the same?',
			lines: ['vacant = empty', 'purchase = buy', 'fragile = strong', 'assist = help'],
			answer: 2,
			fix: 'fragile = easily broken',
			why: 'A fragile glass breaks easily, so strong is close to its opposite. Leo found a word that goes with fragile, but he did not check if it means the same.'
		},
		{
			id: 'reduced',
			type: 'question',
			title: 'Find the opposite',
			hint: 'What happened to the price here: did it go up or down? The answer goes the other way.',
			board: ['The store **reduced** the price of rice from ₱50 to ₱45 a kilo.'],
			options: ['raised', 'lowered', 'expensive', 'repeated'],
			answer: 0,
			why: 'To reduce is to make smaller, so the opposite is raised. Lowered is the synonym, and it fits the numbers, so it is easy to choose by mistake. Expensive describes a price, but it is not an action.'
		},
		{
			id: 'tedious',
			type: 'question',
			title: 'Find the synonym',
			hint: 'Why do people look at the clock during a speech? Is it a good word or a bad word?',
			board: ['The speech was so **tedious** that many people kept looking at the clock.'],
			options: ['exciting', 'boring', 'tidy', 'boredom'],
			answer: 1,
			why: 'Tedious means long and boring. Exciting is a good word, so you can cut it. Boredom is the name of a feeling, and “the speech was boredom” does not fit.'
		},
		{
			id: 'permit',
			type: 'question',
			title: 'Find the opposite',
			hint: 'What does a guard do if he permits you to enter? Turn that around.',
			board: ['Do they **permit** dogs in the park?'],
			options: ['allow', 'permission', 'admit', 'forbid'],
			answer: 3,
			why: 'To permit is to allow, so the opposite is to forbid: to say that something must not be done. Allow and admit (to let someone in) are the synonym traps, and permission is a thing, not an action.'
		}
	]
} satisfies Lesson;
