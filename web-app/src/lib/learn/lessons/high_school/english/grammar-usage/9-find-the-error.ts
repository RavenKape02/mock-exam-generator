import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/9-find-the-error',
	texts: {
		trip: {
			title: 'A trip to the falls',
			paragraphs: [
				[
					'Last Saturday, my family went to the falls near Lolo’s farm.',
					'We had packed our lunch the night before.',
					'The path was steep, so we walked slowly.',
					'My sister and I counted eleven butterflies on the way.',
					'The water felt more colder than ice!',
					'Neither of my parents wanted to swim.',
					'By four o’clock, everyone was ready to go home.'
				]
			]
		}
	},
	steps: [
		{
			id: 'five-checks',
			type: 'card',
			title: 'Five checks, in order',
			body: [
				'In this kind of question, a sentence is cut into parts. You must say which part has an error, or that there is none.',
				'Do not wait for a part to sound wrong. Go through the same five checks each time, and start with the verb. Many errors are there.'
			],
			board: [
				'1. Verb and its subject',
				'2. Verb and the time',
				'3. Pronouns: I or me?',
				'4. Word form: -ly, -er, -s',
				'5. Small words: at, of, to'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: check by check',
			hint: 'Check 1 is fine here. Which words tell the time?',
			problem: 'My cousins visit us last\nChristmas with their dog.',
			lines: [
				{ text: 'cousins visit', note: 'Check 1: many cousins, no -s on the verb. Fine' },
				{ text: 'visit … last Christmas', note: 'Check 2: the time is past, but the verb is not' },
				{ text: 'The error is in “visit us”.', note: 'Name the part' },
				{
					text: 'My cousins visited us last Christmas with their dog.',
					note: 'Fix it and read it all again. It works'
				}
			]
		},
		{
			id: 'coach-and-him',
			type: 'solve',
			title: 'Your turn: the coach',
			problem: 'Our coach and him\nhave worked well together\nfor years.',
			lines: [
				{ text: 'coach and him: two people', note: 'Check 1: “have” is right for two' },
				{ text: 'have worked … for years', note: 'Check 2: it started before now. Fine' },
				{
					text: '“him” should be “he”',
					note: 'Check 3: he does the action',
					ask: {
						options: [
							'“well” should be “good”',
							'“for” should be “since”',
							'“him” should be “he”',
							'There is no error.'
						],
						answer: 2,
						hint: 'Go on to check 3. Cover “our coach and” and read the sentence.',
						why: 'You would not say “him has worked”. “Well” is right because it tells how they worked, and “for years” tells how long.'
					}
				}
			]
		},
		{
			id: 'sort-errors',
			type: 'sort',
			title: 'What kind of error is it?',
			hint: 'Say each sentence the right way. Which word did you change?',
			groups: ['Verb', 'Pronoun', 'Word form'],
			items: [
				{ text: 'She have a cold.', group: 0 },
				{ text: 'Give it to I.', group: 1 },
				{ text: 'They sang bad.', group: 2 },
				{ text: 'He has went home.', group: 0 },
				{ text: 'Us won the game.', group: 1 },
				{ text: 'I saw two mouses.', group: 2 }
			],
			why: 'The right forms are: she has, he has gone, to me, we won, sang badly, two mice. Once you can name the kind of error, you know which check finds it.'
		},
		{
			id: 'small-words',
			type: 'card',
			title: 'Check 5: small words',
			body: [
				'Some words always bring the same small word with them. Learn the two together, as one piece.',
				'Look too for a small word that is not needed. We discuss a plan, not “discuss about” a plan.'
			],
			board: [
				'good at, afraid of',
				'interested in, proud of',
				'depend on, listen to',
				'different from'
			]
		},
		{
			id: 'thunder',
			type: 'question',
			title: 'Which part has an error?',
			hint: 'The verb and the time are fine. Which of the other checks finds something?',
			board: ['My little sister is afraid from thunder at night.'],
			options: ['My little sister', 'is afraid', 'from thunder', 'at night', 'No error'],
			answer: 2,
			why: 'We say “afraid of”, so it should be “of thunder”. “Is” matches one sister, and “at night” is right.'
		},
		{
			id: 'captain',
			type: 'question',
			title: 'Which part has an error?',
			hint: 'Check 1: there is a “nor” here. Which subject is nearest to the verb?',
			board: ['Neither the captain nor his men was on the boat when it sank.'],
			options: [
				'Neither the captain',
				'nor his men was',
				'on the boat',
				'when it sank',
				'No error'
			],
			answer: 1,
			why: 'With “nor”, the verb matches the nearest subject: his men were. “Sank” is the right past of “sink”.'
		},
		{
			id: 'no-error',
			type: 'card',
			title: 'When to say “No error”',
			body: [
				'If a part looks strange, try to fix it. If you cannot name the check and say the right form, it is probably not an error.',
				'When all five checks are clean, choose “No error” and move on. Do not make up a mistake.'
			],
			board: ['Can I name the check?', 'Can I say the right form?', 'If not: “No error”']
		},
		{
			id: 'each-of-the-girls',
			type: 'question',
			title: 'Which part has an error?',
			hint: 'Go through all five checks. What does the verb match when a sentence starts with “each of”?',
			board: ['Each of the girls has finished her drawing by herself.'],
			options: ['Each of the girls', 'has finished', 'her drawing', 'by herself', 'No error'],
			answer: 4,
			why: '“Each” counts the girls one at a time, so “has”, “her” and “herself” all match. “Girls has” may sound strange, but “girls” is not the subject.'
		},
		{
			id: 'bicycle',
			type: 'question',
			title: 'Which part has an error?',
			hint: 'Look for has, have or had. Which form of the verb must come after it?',
			board: ['Kuya has rode his bicycle to work since the fare went up.'],
			options: ['Kuya has rode', 'his bicycle to work', 'since the fare', 'went up', 'No error'],
			answer: 0,
			why: 'Ride, rode, ridden: after “has”, use the third form, “has ridden”. “Went up” is right because it stands alone and tells when it started.'
		},
		{
			id: 'the-falls',
			type: 'sentence',
			title: 'Tap the one with an error',
			hint: 'Only one sentence is wrong. Look closely at check 4, the form of each word.',
			text: 'trip',
			answer: 4,
			why: '“Colder” already compares, so it should be “felt colder than ice”. “Had packed” is right, because they packed before Saturday’s trip.'
		},
		{
			id: 'secret',
			type: 'question',
			title: 'Which part has an error?',
			hint: 'The verb is fine, so go on to check 3. Who does an action here, and who only comes after a small word?',
			board: ['This secret must stay between you and I until Sunday.'],
			options: ['This secret', 'must stay', 'between you and I', 'until Sunday', 'No error'],
			answer: 2,
			why: 'After “between”, use me, him, her, us or them: between you and me. It may sound less polite, but it is the right form.'
		}
	]
} satisfies Lesson;
