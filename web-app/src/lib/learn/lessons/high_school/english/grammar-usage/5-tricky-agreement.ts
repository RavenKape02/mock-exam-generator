import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/5-tricky-agreement',
	steps: [
		{
			id: 'nearest',
			type: 'card',
			title: 'Or, nor: use the nearest',
			body: [
				'“The twins **or** Ana brings the ball.” Two subjects, but which one does the verb match?',
				'With or and nor, the verb matches the subject **nearest** to it. Ana is nearest, and she is one person: Ana brings.',
				'“And” is different. It adds the two together, so they are many: The twins and Ana bring the ball.'
			],
			board: ['either … or', 'neither … nor']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: the bus',
			hint: 'Which word stands right before the verb?',
			problem: 'Neither the driver nor the\npassengers (was / were)\nhurt.',
			lines: [
				{ text: 'driver, passengers', note: 'Find the two subjects around “nor”' },
				{ text: 'the passengers', note: 'Take the one nearest to the verb. It means many' },
				{ text: 'The passengers were hurt.', note: 'Test the verb with this one alone' },
				{
					text: 'Neither the driver nor the passengers were hurt.',
					note: 'Put all the words back'
				}
			]
		},
		{
			id: 'who-cooks',
			type: 'solve',
			title: 'Your turn: who cooks?',
			problem: 'Either my aunts or my\nmother (cook) on Sundays.',
			lines: [
				{
					text: 'my mother',
					note: 'The subject nearest to the verb',
					ask: {
						options: ['my aunts', 'my mother', 'both of them'],
						answer: 1,
						hint: 'Start at the verb and go back. Which person do you meet first?',
						why: '“My mother” is nearest to the verb. “Both of them” would be right with “and”, but this sentence has “or”.'
					}
				},
				{
					text: 'my mother cooks',
					note: 'One person, so the verb takes -s',
					ask: {
						options: ['my mother cooks', 'my mother cook', 'my mother are cooking'],
						answer: 0,
						hint: 'Forget the aunts for a moment. Is “my mother” one person or many?',
						why: 'The aunts are many, but they are farther away. If you change the order, the verb changes too: Either my mother or my aunts cook.'
					}
				}
			]
		},
		{
			id: 'one-by-one',
			type: 'card',
			title: 'Each counts one by one',
			body: [
				'You know that “everybody” counts as one. So do **each**, **every**, no one, and “either of” or “neither of”: they look at people one at a time.',
				'Both, many, few and several look at people together, so they count as many.',
				'As before, cover the words from “of” on. They do not change the verb.'
			],
			board: ['Each of the boys has a hat.', 'Both of the boys have hats.']
		},
		{
			id: 'sort-has-have',
			type: 'sort',
			title: 'Has a ticket, or have?',
			hint: 'Cover the words from “of” or “in” on. Is the first word one at a time, or many together?',
			groups: ['“has”', '“have”'],
			items: [
				{ text: 'Each of my cousins', group: 0 },
				{ text: 'Several of us', group: 1 },
				{ text: 'No one in the line', group: 0 },
				{ text: 'Both of the girls', group: 1 },
				{ text: 'Neither of the men', group: 0 },
				{ text: 'Many of them', group: 1 }
			],
			why: '“Neither of the men” means not this one and not that one: one at a time, so it takes “has”. “Cousins” and “men” look like many, but they come after “of”.'
		},
		{
			id: 'one-unit',
			type: 'card',
			title: 'One group, one amount',
			body: [
				'A team has many players, but it acts as one thing: the team wins. Class, family and crowd often work the same way.',
				'An amount of money, time or distance is also one thing. You do not look at each peso: Fifty pesos is enough.'
			],
			board: ['Our team practices daily.', 'Two kilometers is not far.']
		},
		{
			id: 'number-of',
			type: 'solve',
			title: 'A number, the number',
			hint: 'Put “many” in place of the words. Does the sentence still make sense?',
			problem: 'A number of pupils (is / are) sick.\nThe number (is / are) rising.',
			lines: [
				{ text: 'a number of = many', note: 'Many pupils are sick' },
				{ text: 'A number of pupils are sick.', note: 'So it takes the verb for many' },
				{ text: 'the number = how many', note: 'One figure, such as 12' },
				{
					text: 'The number is rising.',
					note: 'One figure goes up, even when it counts many pupils',
					ask: {
						options: [
							'The number are rising.',
							'The number have risen.',
							'The number is rising.',
							'The number were rising.'
						],
						answer: 2,
						why: '“The number” is one figure, so it takes “is”. The trick is the small word: “a number of” means many, but “the number of” is one.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Find the subject in each line. Look closely at “each”, “nor” and the amounts.',
			lines: [
				'Our team has a game today.',
				'Each of the players has a new shirt.',
				'Ninety minutes is enough for one practice.',
				'Neither the coach nor the players is nervous.'
			],
			answer: 3,
			fix: 'Neither the coach nor the players are nervous.',
			why: 'With “nor”, look at the nearest subject: the players are nervous. In the third line, ninety minutes is one length of time, so “is” is right.'
		},
		{
			id: 'fare',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Do you think of each peso, or of one amount?',
			board: ['Three hundred pesos ___ too much for that short ride.'],
			options: ['are', 'is', 'were', 'have'],
			answer: 1,
			why: '₱300 is one amount, one price. “Pesos” ends in -s, but nobody is counting the coins one by one.'
		},
		{
			id: 'every-nurse-and-doctor',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Look at the first word. Does it see the people together or one at a time?',
			board: ['Every nurse and doctor at the health center ___ a mask today.'],
			options: ['have', 'wear', 'are wearing', 'needs'],
			answer: 3,
			why: '“And” usually makes many, but “every” comes first and looks at one person at a time: every nurse needs, every doctor needs.'
		},
		{
			id: 'there-number',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'After “there”, look ahead for the subject. Can you change it to “many”?',
			board: ['There ___ a number of holes in this road now.'],
			options: ['are', 'is', 'was', 'has'],
			answer: 0,
			why: '“A number of holes” means many holes, so it takes “are”. The word “a” may make you think of one, but the meaning is many.'
		},
		{
			id: 'which-is-right',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'In each one, find the subject, then ask: one, or many?',
			options: [
				'Everyone know the song.',
				'Both of the doors is open.',
				'The number of houses has grown.',
				'Either Ben or his sisters has the key.'
			],
			answer: 2,
			why: '“The number” is one figure, so “has” fits. The others should be “everyone knows”, “both are” and “his sisters have”.'
		}
	]
} satisfies Lesson;
