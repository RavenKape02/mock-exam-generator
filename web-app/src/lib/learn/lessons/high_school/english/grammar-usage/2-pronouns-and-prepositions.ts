import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/2-pronouns-and-prepositions',
	steps: [
		{
			id: 'does-or-receives',
			type: 'card',
			title: 'Who does it? Who gets it?',
			body: [
				'“Paolo helped Nina.” Paolo does the action, so he is “he”. Nina gets the help, so she is “her”: he helped her.',
				'Words such as to, for, with and from also take the second kind: a gift for her, come with us.',
				[
					'Watch out for “he” and “she”. In Filipino, ',
					{ fil: 'siya' },
					' can mean a man or a woman. In English you must choose.'
				]
			],
			board: ['Does it:\nI, he, she, we, they', 'Gets it:\nme, him, her, us, them']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: cover one person',
			hint: 'You would never say “the coach called I”.',
			problem: 'The coach called\nTina and (I / me).',
			lines: [
				{ text: 'The coach called ___.', note: 'Cover “Tina and”' },
				{ text: 'The coach called me.', note: 'I get the call, so it is “me”' },
				{
					text: 'The coach called Tina and me.',
					note: 'Uncover Tina. The word stays the same'
				}
			]
		},
		{
			id: 'fruit-stand',
			type: 'solve',
			title: 'Your turn: two blanks',
			problem: 'Jessa and (I / me) sold\nfruit to (they / them).',
			lines: [
				{
					text: 'Jessa and I sold fruit',
					note: 'I sold fruit, so it is “Jessa and I”',
					ask: {
						options: [
							'Jessa and me sold fruit',
							'Jessa and I sold fruit',
							'Me and Jessa sold fruit'
						],
						answer: 1,
						hint: 'Cover “Jessa and”. Would you say “I sold fruit” or “me sold fruit”?',
						why: '“Me sold fruit” is wrong, so “Jessa and me sold fruit” is wrong too. You do the selling, so use “I”.'
					}
				},
				{
					text: 'to them.',
					note: 'They get the fruit, and “to” comes before the blank',
					ask: {
						options: ['to them.', 'to they.', 'to their.'],
						answer: 0,
						hint: 'Look at the small word “to”. Which kind of pronoun comes after it?',
						why: 'After “to”, use me, him, her, us or them. “Their” needs a noun after it, as in “their house”.'
					}
				}
			]
		},
		{
			id: 'its-card',
			type: 'flashcard',
			title: 'Its or it’s?',
			hint: '“It’s” is short for “it is”. Try “it is” in the blank.',
			front: 'The dog wagged\n___ tail.',
			back: 'its',
			note: '“The dog wagged it is tail” makes no sense, so it cannot be “it’s”. “Its” shows that something belongs to it, like “his” and “her”.'
		},
		{
			id: 'at-on-in',
			type: 'card',
			title: 'At, on, in: small to large',
			body: [
				'For time, think of size. Use “at” for one point on the clock, “on” for a day or a date, and “in” for a longer time. Learn these by heart: in the morning, in the afternoon, at night.',
				'Places are often the same. Use “at” for a point, “on” for a surface or a street, and “in” for a space, a town or a country.'
			],
			board: ['at 6 o’clock, at the gate', 'on Monday, on the table', 'in June, in Davao']
		},
		{
			id: 'sort-time',
			type: 'sort',
			title: 'At, on or in?',
			hint: 'Is it a point on the clock, a day, or longer than a day?',
			groups: ['“at”', '“on”', '“in”'],
			items: [
				{ text: 'Friday', group: 1 },
				{ text: 'December', group: 2 },
				{ text: 'noon', group: 0 },
				{ text: 'June 12', group: 1 },
				{ text: '2019', group: 2 },
				{ text: 'half past two', group: 0 }
			],
			why: 'December is a month, so it takes “in”. June 12 has a month too, but it is one day, so it takes “on”. Noon is a point on the clock: 12 o’clock.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Where two people are named, cover one of them. Then check each small word before a time or place.',
			lines: [
				'My cousin and I go to the farm in May.',
				'Uncle Ben meets us at the terminal.',
				'He is proud of my cousin and I.',
				'We go home on Sunday afternoon.'
			],
			answer: 2,
			fix: 'He is proud of my cousin and me.',
			why: 'Cover “my cousin and”: he is proud of me. “Of” works like “to” and “for”. In the first line “I” is right, because I go to the farm.'
		},
		{
			id: 'birthday',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'First blank: is it a day or a month? Second blank: is it a day or a point on the clock?',
			board: ['Lola’s birthday is ___ August 14. We will eat together ___ seven.'],
			options: ['in, on', 'on, at', 'in, at', 'at, on'],
			answer: 1,
			why: 'August 14 is one day, so it takes “on”. Only the month alone takes “in”: in August. Seven is a point on the clock, so it takes “at”.'
		},
		{
			id: 'classroom-bags',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Whose bags are they? Think of the word that is like “our” and “your”.',
			board: ['The pupils left ___ bags in the classroom.'],
			options: ['there', 'they’re', 'them', 'their'],
			answer: 3,
			why: '“Their” shows that the bags belong to them. “There” is a place, and “they’re” is short for “they are”. They sound alike, so test the meaning.'
		},
		{
			id: 'umbrella',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'Who lent the umbrella, and who got it? Read the sentence on the board again.',
			board: ['Mrs. Cruz lent her umbrella to my sister and me.'],
			options: [
				'He lent it to we.',
				'She lent it to we.',
				'She lent it to us.',
				'Her lent it to us.'
			],
			answer: 2,
			why: 'Mrs. Cruz is a woman and she does the lending, so it is “she”. My sister and I are “we”, but after “to” it becomes “us”.'
		},
		{
			id: 'house-place',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'Picture it. The chapel is on one side, and the store is on the other side.',
			board: ['Our house stands ___ the chapel and the store.'],
			options: ['between', 'among', 'from', 'into'],
			answer: 0,
			why: 'Use “between” when you name the two things on each side. “Among” is for being in the middle of a group, as in “a house among the trees”.'
		}
	]
} satisfies Lesson;
