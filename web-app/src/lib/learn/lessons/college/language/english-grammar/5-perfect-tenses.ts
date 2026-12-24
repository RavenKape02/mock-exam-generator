import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/5-perfect-tenses',
	steps: [
		{
			id: 'look-back',
			type: 'card',
			title: 'Where do you stand?',
			picture: {
				alt: 'A time line with three points: then, now and later. From each point an arrow looks back to the left.',
				draw: [
					{
						line: [
							[4, 56],
							[96, 56]
						]
					},
					{
						line: [
							[91, 52],
							[96, 56],
							[91, 60]
						]
					},
					{ circle: [28, 56, 2.5], filled: true },
					{ circle: [55, 56, 2.5], filled: true },
					{ circle: [82, 56, 2.5], filled: true },
					{ arc: [20, 52, 8, 180, 360], soft: true },
					{ arc: [47, 52, 8, 180, 360], soft: true },
					{ arc: [74, 52, 8, 180, 360], soft: true },
					{
						line: [
							[9, 48],
							[12, 53],
							[16, 49]
						],
						soft: true
					},
					{
						line: [
							[36, 48],
							[39, 53],
							[43, 49]
						],
						soft: true
					},
					{
						line: [
							[63, 48],
							[66, 53],
							[70, 49]
						],
						soft: true
					},
					{ label: 'had', at: [20, 34] },
					{ label: 'has', at: [47, 34] },
					{ label: 'will have', at: [76, 34] },
					{ label: 'then', at: [28, 70], soft: true },
					{ label: 'now', at: [55, 70], soft: true },
					{ label: 'later', at: [82, 70], soft: true }
				]
			},
			body: [
				'Every perfect form stands at one point in time and looks back. The helper tells you where it stands.',
				'So do not hunt for a rule. Find the point first, and the helper follows.'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: move the point',
			hint: 'In the second sentence, “came” becomes “comes”. What does that do to the point in time?',
			problem: 'By the time the doctor came,\nthe fever ___ (drop).',
			lines: [
				{ text: 'came = a point in the past', note: 'Find where you stand' },
				{
					text: 'By the time the doctor came, the fever had dropped.',
					note: 'Look back from there: had'
				},
				{
					text: 'By the time the doctor comes, the fever will have dropped.',
					note: 'With “comes”, the point is still ahead: will have'
				}
			]
		},
		{
			id: 'tess',
			type: 'solve',
			title: 'Find the point first',
			problem: 'By next March, Tess ___\n(teach) here for ten years.',
			lines: [
				{
					text: 'The point is next March.',
					note: '“By” gives the point',
					ask: {
						options: [
							'The point is today.',
							'The point is next March.',
							'The point is ten years ago.'
						],
						answer: 1,
						hint: 'Which words tell when the ten years will be full?',
						why: '“For ten years” is the length, not the point. The ten years are full next March, so we look back from there.'
					}
				},
				{
					text: 'By next March, Tess will have taught here for ten years.',
					note: 'A point ahead: will have + taught',
					ask: {
						options: [
							'By next March, Tess has taught here for ten years.',
							'By next March, Tess will teach here for ten years.',
							'By next March, Tess will have taught here for ten years.',
							'By next March, Tess had taught here for ten years.'
						],
						answer: 2,
						hint: 'You need a form that stands in the future and still looks back.',
						why: '“Will teach” looks forward from now. “Will have taught” stands in March and looks back over all ten years.'
					}
				}
			]
		},
		{
			id: 'if-had',
			type: 'card',
			title: 'The if that never happened',
			body: [
				'“If we had left early, we would have caught the boat.” We did not leave early, and we missed it. The past is only imagined.',
				'Put had in the if part and would have in the result. “If we would have left” is a common mistake.',
				'Formal writing can drop “if” and start with had.'
			],
			board: [
				'If we had left early,\nwe would have caught it.',
				'Had we left early,\nwe would have caught it.'
			]
		},
		{
			id: 'warning-sign',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Did he stop? Then find which half of the sentence the blank is in.',
			board: ['If the driver ___ the warning sign, he would have stopped.'],
			options: ['had seen', 'has seen', 'would have seen', 'would see'],
			answer: 0,
			why: 'He did not see it and he did not stop. The if part takes “had seen”. “Would have” is already in the result, and one is enough.'
		},
		{
			id: 'ten-guests',
			type: 'question',
			title: 'An if without “if”',
			hint: 'Put “if” back: “If we had known, …”',
			board: ['Ten more guests came last night. Had we known, we ___ more rice.'],
			options: ['will have cooked', 'would have cooked', 'had cooked', 'will cook'],
			answer: 1,
			why: '“Had we known” means “if we had known”, so the other half needs “would have”. Last night is over, so nothing with “will” can fit.'
		},
		{
			id: 'sort-forms',
			type: 'sort',
			title: 'Alone, or with a helper?',
			hint: 'Try each one after “she”, then after “she has”. Only one of the two is right.',
			groups: ['She ___', 'She has ___'],
			items: [
				{ text: 'swum', group: 1 },
				{ text: 'drank', group: 0 },
				{ text: 'lain', group: 1 },
				{ text: 'sprang', group: 0 },
				{ text: 'sworn', group: 1 },
				{ text: 'rode', group: 0 }
			],
			why: 'Swim, swam, swum. Drink, drank, drunk. Lie, lay, lain. Swear, swore, sworn. Perfect tenses always take the last one. “Has drank” is heard often, but it is wrong.'
		},
		{
			id: 'hanged-hung',
			type: 'flashcard',
			title: 'Two pasts for one verb',
			hint: 'One of them is used only for a way of putting a person to death.',
			front: 'The pirate was ___ at dawn.\nThe lanterns were ___ at dusk.',
			back: 'hanged, hung',
			note: 'People are hanged; everything else is hung. Both are also the form after has and had: they have hung the lanterns.'
		},
		{
			id: 'old-letters',
			type: 'solve',
			title: 'Lie or lay, with a helper',
			problem: 'The old letters ___ (lie / lay)\nin that drawer since 1998.',
			lines: [
				{
					text: 'lie, lay, lain',
					note: 'The letters rest there. Nobody puts anything down',
					ask: {
						options: ['lay, laid, laid', 'lie, lied, lied', 'lie, lay, lain'],
						answer: 2,
						hint: 'Do the letters do something to a thing, or do they just rest?',
						why: '“Lay, laid, laid” needs a thing after it: she laid the letters down. “Lie, lied, lied” is about not telling the truth.'
					}
				},
				{
					text: 'They have lain there since 1998.',
					note: '“Since 1998” reaches now: have + the last form',
					ask: {
						options: [
							'They have laid there since 1998.',
							'They have lain there since 1998.',
							'They have lay there since 1998.',
							'They lay there since 1998.'
						],
						answer: 1,
						hint: '“Since” needs a helper. Which of the three forms follows a helper?',
						why: 'After “have”, take the last form of lie. “Have laid” is the most common mistake: it would need a thing, as in “have laid the mat”.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'In each line, find the helper. Is it in the right half, with the right form after it?',
			lines: [
				'The team had swum two laps by six.',
				'They have drunk all the water.',
				'If they would have rested, they would have won.',
				'By May, they will have trained for a year.'
			],
			answer: 2,
			fix: 'If they had rested, they would have won.',
			why: '“Would have” belongs only in the result. The if part takes had. “Had swum” and “have drunk” may sound odd, but both are right.'
		},
		{
			id: 'new-bridge',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: '“Opened” is past, but look at the first word. How far does it reach?',
			board: ['Since the new bridge opened, travel time ___ by an hour.'],
			options: ['has dropped', 'dropped', 'had dropped', 'will have dropped'],
			answer: 0,
			why: '“Since” runs from the opening up to now, so the point is now: has dropped. The past verb “opened” only marks where the time begins.'
		},
		{
			id: 'the-store',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'Two checks: does the helper reach now, and which form of “run” follows a helper?',
			options: [
				'She ran the store since 2015.',
				'She has ran the store since 2015.',
				'She had ran the store since 2015.',
				'She has run the store since 2015.'
			],
			answer: 3,
			why: 'Run, ran, run: the last form looks like the first. “Since 2015” needs “has”, and “has” needs “run”. “Ran” can only stand alone.'
		}
	]
} satisfies Lesson;
