import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-grammar/1-agreement-and-tense',
	steps: [
		{
			id: 'real-subject',
			type: 'card',
			title: 'Find the real subject',
			body: [
				'“The box of mangoes is heavy.” What is heavy? The box. So the verb is singular, even with mangoes right beside it.',
				'Word groups that start with of, in, with or together with usually do not change the subject. Cross them out, then match the verb to what is left.',
				'“Some”, “most” and “all” are different: most of the rice is, most of the boys are.'
			],
			board: ['The box (of mangoes)', 'is heavy.']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cross out and match',
			hint: 'Ask what is too high: the market, the rice or the prices?',
			problem: 'The prices of rice in this market (is / are) too high.',
			lines: [
				{ text: 'The prices of rice', note: 'Cross out “in this market”. It tells where' },
				{ text: 'The prices', note: 'Cross out “of rice”. It tells which prices' },
				{ text: 'prices = more than one', note: 'Now look at the number' },
				{ text: 'The prices are too high.', note: 'A plural subject takes “are”' }
			]
		},
		{
			id: 'sort-subjects',
			type: 'sort',
			title: 'Is it one, or more than one?',
			hint: 'Cross out the word groups that start with of, in or to. For “each” and “every”, think of the people one by one.',
			groups: ['is', 'are'],
			items: [
				{ text: 'A list of names', group: 0 },
				{ text: 'Jun and his sister', group: 1 },
				{ text: 'Each of the boys', group: 0 },
				{ text: 'The causes of the fire', group: 1 },
				{ text: 'Everyone in class', group: 0 },
				{ text: 'The keys to the gate', group: 1 }
			],
			why: '“Each” and “everyone” look at people one by one, so they take “is”. “And” joins two people into a plural subject. In the others, the first noun decides: list, causes, keys.'
		},
		{
			id: 'time-words',
			type: 'card',
			title: 'Time words pick the tense',
			body: [
				'A finished time, such as yesterday or in 2019, takes the simple past.',
				'“Since 2019” starts in the past and reaches up to now. It takes has or have.',
				'When two things happened in the past, the earlier one can take had. It shows which came first.'
			],
			board: [
				'She left in 2019.',
				'She has lived here since 2019.',
				'The bus had left when I arrived.'
			]
		},
		{
			id: 'coach',
			type: 'solve',
			title: 'Subject first, then time',
			problem: 'The coach, together with his players, ___ at the gym since six.',
			lines: [
				{
					text: 'The coach',
					note: 'The real subject',
					ask: {
						options: ['The coach', 'His players', 'The coach and his players', 'The gym'],
						answer: 0,
						hint: 'Which words can you cross out because they only add information?',
						why: '“Together with his players” is extra information between commas. Only “and” would make the subject plural.'
					}
				},
				{ text: 'since six = up to now', note: 'The time words' },
				{
					text: 'The coach has been at the gym since six.',
					note: 'One person, and up to now',
					ask: {
						options: [
							'The coach have been at the gym since six.',
							'The coach is at the gym since six.',
							'The coach has been at the gym since six.',
							'The coach was at the gym since six.'
						],
						answer: 2,
						hint: 'You need a form that is singular and that reaches from six until now.',
						why: '“Since six” reaches up to now, so use “has” or “have”. The coach is one person, so it is “has”.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Find the real subject of each line. Watch the nouns that come after of.',
			lines: [
				'Last week our barangay held a cleanup.',
				'Dozens of volunteers came.',
				'The pile of old tires were taken away.',
				'The creek has been clear since then.'
			],
			answer: 2,
			fix: 'The pile of old tires was taken away.',
			why: 'The subject is pile, which is one. The word tires stands beside the verb and pulls you toward “were”.'
		},
		{
			id: 'after-the-verb',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'The subject does not have to come first. What is on the wall?',
			board: ['On the wall of the chapel ___ two old paintings.'],
			options: ['hangs', 'is hanging', 'has hung', 'hang'],
			answer: 3,
			why: 'Turn it around: two old paintings hang on the wall. Paintings is the subject, so the verb is plural. The wall and the chapel only tell where.'
		},
		{
			id: 'two-past-events',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Two things happened in the past. Which one was finished first?',
			board: ['By the time the firefighters arrived, the neighbors ___ the fire.'],
			options: ['have put out', 'had put out', 'are putting out', 'will put out'],
			answer: 1,
			why: 'The fire was out before the firefighters arrived. For the earlier of two past events, use “had”. “Have put out” would connect it to now.'
		},
		{
			id: 'the-number-of',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'What grew: the students or the number? Then look at the time words.',
			board: ['The number of senior high school students in our town ___ since 2020.'],
			options: ['have grown', 'are growing', 'has grown', 'grow'],
			answer: 2,
			why: 'Cross out “of senior high school students in our town”. The number is one thing, and “since 2020” reaches up to now, so it is “has grown”. But “a number of students” means several students, so it takes “have”.'
		}
	]
} satisfies Lesson;
