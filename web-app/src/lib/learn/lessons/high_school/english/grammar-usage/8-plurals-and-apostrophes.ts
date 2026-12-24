import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/8-plurals-and-apostrophes',
	steps: [
		{
			id: 'look-at-the-end',
			type: 'card',
			title: 'More than one: the ending',
			body: [
				'The form for more than one is the **plural**. Most words add -s, but look at the last letters first.',
				'After s, x, ch or sh, add -es. When y comes after a consonant, change the y to “ies”: baby, babies. When it comes after a vowel, just add -s: day, days.',
				'A **vowel** is a, e, i, o or u. All the other letters are **consonants**.'
			],
			board: ['bag → bags', 'box → boxes', 'baby → babies', 'day → days']
		},
		{
			id: 'sort-endings',
			type: 'sort',
			title: 'Which ending is right?',
			hint: 'Look at the last two letters. For a word with y, check the letter before the y.',
			groups: ['-s', '-es', '-ies'],
			items: [
				{ text: 'monkey', group: 0 },
				{ text: 'dish', group: 1 },
				{ text: 'lady', group: 2 },
				{ text: 'bus', group: 1 },
				{ text: 'story', group: 2 },
				{ text: 'toy', group: 0 }
			],
			why: 'In “monkey” and “toy”, a vowel comes before the y, so just add -s. In “lady” and “story”, a consonant comes before it: ladies, stories.'
		},
		{
			id: 'thief',
			type: 'flashcard',
			title: 'What is the plural?',
			hint: 'Think of “loaf” and “loaves”.',
			front: 'one thief,\ntwo ___',
			back: 'thieves',
			note: 'Some words with f or fe take -ves: knives, wolves, shelves, halves. Others just add -s: roofs, beliefs, cuffs.'
		},
		{
			id: 'sheep',
			type: 'flashcard',
			title: 'What is the plural?',
			hint: 'This word does not follow the -s rule. Think of “deer”.',
			front: 'one sheep,\nten ___',
			back: 'sheep',
			note: 'It does not change. Deer and aircraft stay the same too. Other words have a new form: tooth, teeth; foot, feet; man, men; child, children.'
		},
		{
			id: 'farm-visit',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'What are the plurals of “man” and “tooth”? Change “woman” and “goose” like them.',
			board: ['Two ___ were feeding five ___ by the pond.'],
			options: ['womans, geese', 'womens, gooses', 'women, geese', 'women, gooses'],
			answer: 2,
			why: 'Woman changes like man: women. Goose changes like tooth: geese. They already mean more than one, so they need no -s.'
		},
		{
			id: 'owner',
			type: 'card',
			title: 'Who owns it?',
			body: [
				'The mark ’ is an **apostrophe**. It can show that something belongs to someone.',
				'Write the owner first, one or many. Does that word end in the -s of a plural? Then add only ’. If not, add ’s.',
				'A plural alone takes no mark: two boys, three bags. In “it’s”, the mark has another job. It stands for the missing letter in “it is”.'
			],
			board: [
				'one boy: the boy’s bag',
				'two boys: the boys’ bags',
				'children:\nthe children’s bags'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: tails of two dogs',
			hint: 'Write the owner first, before you think about the mark.',
			problem: 'the tails of the two dogs',
			lines: [
				{ text: 'the two dogs', note: 'Who owns the tails?' },
				{ text: '“dogs” ends in -s', note: 'It is a plural with -s, so add only ’' },
				{ text: 'the two dogs’ tails', note: 'One dog would be: the dog’s tail' }
			]
		},
		{
			id: 'fishermen',
			type: 'solve',
			title: 'Your turn: the boats',
			problem: 'the boats of the fishermen',
			lines: [
				{
					text: 'The owners: fishermen',
					note: 'Write the owner first',
					ask: {
						options: ['The owners: boats', 'The owners: fishermen', 'The owners: fishermens'],
						answer: 1,
						hint: 'Who has the boats? Is that word already a plural?',
						why: 'The boats belong to the fishermen. That word already means more than one, so it takes no -s.'
					}
				},
				{
					text: 'the fishermen’s boats',
					note: 'It does not end in -s, so add ’s',
					ask: {
						options: [
							'the fishermen’s boats',
							'the fishermens’ boats',
							'the fishermens boats',
							'the fisherman’s boats'
						],
						answer: 0,
						hint: 'Look at the last letter of “fishermen”.',
						why: 'There is no such word as “fishermens”. “Fisherman’s” is a real word, but it means only one man.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'At each apostrophe, ask: who owns something here?',
			lines: [
				'My aunt’s house is near the sea.',
				'The children’s shoes are full of sand.',
				'The babies are asleep in the shade.',
				'My cousin’s are swimming.'
			],
			answer: 3,
			fix: 'My cousins are swimming.',
			why: 'The cousins own nothing in this sentence. There are just many of them, so add -s with no apostrophe.'
		},
		{
			id: 'cat-in-rain',
			type: 'question',
			title: 'Which words fit the blanks?',
			hint: 'Try “it is” in each blank. Where does it make sense?',
			board: ['___ raining, so the cat is hiding in ___ box.'],
			options: ['Its, it’s', 'It’s, its', 'It’s, it’s', 'Its, its'],
			answer: 1,
			why: '“It is raining” works, so write “it’s”. “In it is box” does not. Like “his”, the owner word “its” has no apostrophe.'
		},
		{
			id: 'store-sign',
			type: 'question',
			title: 'Which sign is right?',
			hint: 'The signs only name what is for sale. Does anything belong to someone?',
			options: [
				'Fresh egg’s for sale',
				'Fresh eggs’ for sale',
				'Fresh egges for sale',
				'Fresh eggs for sale'
			],
			answer: 3,
			why: 'There are many eggs and nobody owns anything, so just add -s. An apostrophe never makes a plural on a sign like this.'
		},
		{
			id: 'how-many-brothers',
			type: 'question',
			title: 'What does it tell you?',
			hint: 'Look at where the apostrophe is. What is the word before it?',
			board: ['This is my brothers’ room.'],
			options: [
				'I have one brother, and the room is his.',
				'My one brother has many rooms.',
				'My brothers share one room.',
				'My brothers have many rooms.'
			],
			answer: 2,
			why: 'The word before the mark is “brothers”, so there are two or more. “Room” has no -s, so there is only one. For one brother, write “my brother’s room”.'
		}
	]
} satisfies Lesson;
