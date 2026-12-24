import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/3-fix-the-sentence',
	steps: [
		{
			id: 'four-checks',
			type: 'card',
			title: 'Right first, then short',
			body: [
				'You get a weak sentence and four new versions of it. Several may sound fine, so do not choose by ear.',
				'Run these four checks in order, and cross out a version at the first check it fails. Length comes last.'
			],
			board: [
				'1. Is it one whole sentence?',
				'2. Do the parts match?',
				'3. Is each part in its place?',
				'4. Same meaning, no extra words?'
			]
		},
		{
			id: 'too-much-too-little',
			type: 'card',
			title: 'Check 1: is it whole?',
			body: [
				'“Because the pump broke.” What happened then? This is a **fragment**: half a sentence. Give it the missing half.',
				'“The pump broke, we carried water.” Two full sentences with only a comma between them are a **run-on**. Use a period or a joining word.'
			],
			board: [
				'✓ Because the pump broke,\nwe carried water.',
				'✓ The pump broke, so\nwe carried water.'
			]
		},
		{
			id: 'sort-whole',
			type: 'sort',
			title: 'Whole, too much, too little?',
			hint: 'Cover everything after the comma. Can the first part stand alone? Can the second part?',
			groups: ['Whole', 'Run-on', 'Fragment'],
			items: [
				{ text: 'The tide rose, we moved the boat.', group: 1 },
				{ text: 'As the tide rose, we moved the boat.', group: 0 },
				{ text: 'The nets drying on the sand.', group: 2 },
				{ text: 'The wind died the sea grew calm.', group: 1 },
				{ text: 'Wait for the tide.', group: 0 },
				{ text: 'When the wind died at noon.', group: 2 }
			],
			why: '“Wait for the tide” is short but whole, because an order needs no written subject. “The nets drying” lacks a helper: the nets are drying. Length tells you nothing.'
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: matching parts',
			hint: 'Read the opening words with each item alone. Which one does not fit after “is”?',
			problem: 'The work is safe, steady\nand pays well.',
			lines: [
				{ text: 'is safe\nis steady\nis pays well', note: 'Check 2: read “is” with each item' },
				{
					text: 'safe, steady + a verb',
					note: 'Two describing words, then a verb. They do not match'
				},
				{
					text: 'The work is safe, steady and well paid.',
					note: 'Now all three describe the work'
				}
			]
		},
		{
			id: 'nurse',
			type: 'solve',
			title: 'Repair the list',
			problem: 'The nurse told us to rest,\ndrinking water, and that\nwe should eat fruit.',
			lines: [
				{
					text: 'to rest, to drink, to eat',
					note: 'One form for the three actions',
					ask: {
						options: [
							'to rest, drinking, to eat',
							'to rest, drink, eating',
							'to rest, to drink, to eat'
						],
						answer: 2,
						hint: 'Take the form of the first action. Give that form to the other two.',
						why: 'The list begins with “to rest”, so the other actions take the same form. One “-ing” in the middle breaks the pattern.'
					}
				},
				{
					text: 'The nurse told us to rest, drink water and eat fruit.',
					note: 'One “to” can serve the whole list',
					ask: {
						options: [
							'The nurse told us to rest, drink water and eat fruit.',
							'The nurse told us to rest, drink water and eating fruit.',
							'The nurse told us resting, drinking water and eating fruit.',
							'The nurse told us to rest, to drink water and we eat fruit.'
						],
						answer: 0,
						hint: 'Read “told us to” with each action in turn.',
						why: 'To rest, to drink, to eat: “to” may be said once or three times. Three “-ing” words match each other, but they do not fit after “told us”.'
					}
				}
			]
		},
		{
			id: 'not-only',
			type: 'question',
			title: 'Which ending matches?',
			hint: 'Look at the word right after “not only”. What form is it?',
			board: ['The program not only trains farmers but also …'],
			options: [
				'giving them seeds.',
				'to give them seeds.',
				'it gives them seeds.',
				'gives them seeds.'
			],
			answer: 3,
			why: 'A pair such as “not only … but also” works like a list of two. “Trains” is a verb with -s, so “gives” must be too.'
		},
		{
			id: 'wallet',
			type: 'question',
			title: 'Which version is best?',
			hint: 'Use check 3. Who was walking? That word must stand next to “walking”.',
			board: ['Ben found a wallet walking home from the market.'],
			options: [
				'Walking home from the market, Ben found a wallet.',
				'Walking home from the market, a wallet was found by Ben.',
				'Ben found a wallet that was walking home from the market.',
				'Ben, walking home, found a wallet from the market.'
			],
			answer: 0,
			why: 'Now Ben is the one walking. In the second and third, the wallet walks. The last one sounds smooth, but it says that the wallet came from the market.'
		},
		{
			id: 'extra-words',
			type: 'question',
			title: 'Say it in fewer words',
			hint: 'Which words say the same thing twice? After you cut them, run check 1 again.',
			board: ['At this point in time, the final outcome is still not yet known.'],
			options: [
				'The outcome not yet known.',
				'The outcome is not yet known.',
				'The outcome will never be known.',
				'At this time, the outcome is still not known yet.'
			],
			answer: 1,
			why: '“Is not yet” already covers “at this point in time” and “still”, and an outcome is a final result. The first version has lost its verb, and “never” changes the meaning.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Run check 1 on every line. A comma is not strong enough to join two full sentences.',
			lines: [
				'Our barangay has opened a small library.',
				'After class, children read and draw there.',
				'The shelves are full, more books are coming.',
				'It opens at eight and closes at five.'
			],
			answer: 2,
			fix: 'The shelves are full, but more books are coming.',
			why: '“The shelves are full” and “more books are coming” can each stand alone, so the comma needs help. In the second line, “after class” cannot stand alone, so a comma is enough.'
		},
		{
			id: 'carla-report',
			type: 'question',
			title: 'Which version is best?',
			hint: 'One version fails check 1. In the others, find who finished the report.',
			board: ['Having finished the report, it was sent to the mayor by Carla.'],
			options: [
				'Having finished the report, it was sent by Carla to the mayor.',
				'Carla finished the report, she sent it to the mayor.',
				'Having finished the report, the mayor got it from Carla.',
				'Having finished the report, Carla sent it to the mayor.'
			],
			answer: 3,
			why: 'Carla finished the report, so her name follows the comma. Moving “by Carla” does not help, the second version is a run-on, and in the third the mayor did the work.'
		},
		{
			id: 'ferry',
			type: 'question',
			title: 'All four checks',
			hint: 'First decide what caused what. Then look for the shortest version that keeps it.',
			board: ['The reason why few people came is because of the fact that the ferry was late.'],
			options: [
				'The ferry was late because few people came.',
				'Few people came, the ferry was late.',
				'Few people came because the ferry was late.',
				'The reason few people came is because the ferry was late.'
			],
			answer: 2,
			why: '“The reason” and “because” do the same job, so one is enough. The first version turns cause and result around, and the second is a run-on.'
		}
	]
} satisfies Lesson;
