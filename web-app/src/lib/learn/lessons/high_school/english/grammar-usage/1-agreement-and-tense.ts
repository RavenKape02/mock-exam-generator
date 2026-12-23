import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/1-agreement-and-tense',
	steps: [
		{
			id: 'one-or-many',
			type: 'card',
			title: 'One, or more than one?',
			body: [
				'The **subject** is who or what the sentence is about. The verb must match it.',
				'When the subject is one person or thing, the verb in the present takes -s: the dog barks. When it is more than one, the verb has no -s: the dogs bark.',
				'I and you also take no -s: I walk, you walk. Learn these too: I am, I was, you are, you were.'
			],
			board: ['one: barks, is, was, has', 'many: bark, are, were, have']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the subject',
			hint: 'A word beside the verb is not always the subject.',
			problem: 'The wheels of the jeepney (is / are) dirty.',
			lines: [
				{ text: 'What is dirty? The wheels.', note: 'Ask who or what' },
				{
					text: 'The wheels are dirty.',
					note: 'Cover “of the jeepney”. It only tells which wheels'
				},
				{
					text: 'The wheels of the jeepney are dirty.',
					note: 'Put the words back. The verb stays the same'
				}
			]
		},
		{
			id: 'sort-subjects',
			type: 'sort',
			title: 'Which verb fits?',
			hint: 'Say each one with “plays in the park”, then with “play in the park”. Is it one, or more than one?',
			groups: ['“plays”', '“play”'],
			items: [
				{ text: 'My brother', group: 0 },
				{ text: 'Rico and Liza', group: 1 },
				{ text: 'Everybody', group: 0 },
				{ text: 'The sons of my aunt', group: 1 },
				{ text: 'The dog of my cousins', group: 0 },
				{ text: 'The children', group: 1 }
			],
			why: '“Everybody” means many people, but in grammar it counts as one: everybody plays. “Children” has no -s, but it means more than one child. For the dog and the sons, cover the words from “of” on.'
		},
		{
			id: 'time-words',
			type: 'card',
			title: 'Time words tell the tense',
			body: [
				'Next, look for words that tell when. They show which form of the verb you need.',
				'After “did” or “did not”, use the plain form of the verb. “Did” already shows the past, so it is “did not go”, not “did not went”.'
			],
			board: ['every day: goes', 'now: is going', 'yesterday: went', 'tomorrow: will go']
		},
		{
			id: 'broken-window',
			type: 'solve',
			title: 'Subject first, then time',
			problem: 'One of the windows\n___ broken last night.',
			lines: [
				{
					text: 'One',
					note: 'The subject',
					ask: {
						options: ['One', 'The windows', 'Last night'],
						answer: 0,
						hint: 'How many windows broke? Which word tells you?',
						why: '“Of the windows” tells what kind of thing it is. Only one of them broke, so the subject is “one”.'
					}
				},
				{ text: 'last night = past', note: 'The time words' },
				{
					text: 'One of the windows was broken last night.',
					note: 'One thing, in the past',
					ask: {
						options: [
							'One of the windows were broken last night.',
							'One of the windows is broken last night.',
							'One of the windows are broken last night.',
							'One of the windows was broken last night.'
						],
						answer: 3,
						hint: 'The verb must be right in two ways: for one thing, and for the past.',
						why: '“Is” and “was” go with one, and “last night” needs the past, so only “was” is right both times. “Were” is past too, but it goes with many.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'All of this happened last Saturday. Look closely at each verb.',
			lines: [
				'Last Saturday we went to the market.',
				'My mother bought fish and rice.',
				'We did not took the bus home.',
				'We walked because it was near.'
			],
			answer: 2,
			fix: 'We did not take the bus home.',
			why: '“Did” already shows the past, so the next verb goes back to its plain form: did not take. Without “did”, it would be “we took the bus”.'
		},
		{
			id: 'there-are',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: '“There” is not the subject. What can you see in the sky?',
			board: ['Look! There ___ so many stars in the sky tonight.'],
			options: ['is', 'are', 'was', 'has'],
			answer: 1,
			why: 'The subject comes after the verb here: many stars. That is more than one, so use “are”. After “there”, always look ahead to see what the sentence is about.'
		},
		{
			id: 'teacher-with-pupils',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Cover the words between the two commas and read the sentence again.',
			board: ['Our teacher, together with her pupils, ___ the garden every Friday.'],
			options: ['clean', 'are cleaning', 'cleans', 'have cleaned'],
			answer: 2,
			why: 'The subject is “our teacher”, one person. The words between the commas only add information. With “and” it would be different: our teacher and her pupils clean the garden.'
		},
		{
			id: 'rain-that-day',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'There is no word like “yesterday” here. Which other verbs show the time?',
			board: ['It ___ hard when we left the house, so we ran to the terminal.'],
			options: ['was raining', 'is raining', 'will rain', 'rains'],
			answer: 0,
			why: '“Left” and “ran” are past, so the rain was in the past too. When there are no time words, let the other verbs tell you the time.'
		},
		{
			id: 'which-is-right',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'Check each one twice: does the verb fit the subject, and does it fit the time?',
			options: [
				'She go to school by jeepney.',
				'They was late yesterday.',
				'He did not saw the sign.',
				'We ate lunch an hour ago.'
			],
			answer: 3,
			why: '“An hour ago” is past, and “ate” is the past of “eat”. The others should be “she goes”, “they were” and “he did not see”.'
		}
	]
} satisfies Lesson;
