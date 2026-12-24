import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/4-irregular-verbs',
	steps: [
		{
			id: 'three-forms',
			type: 'card',
			title: 'Three forms of a verb',
			body: [
				'Most verbs only add -ed: walk, walked, walked. An **irregular verb** changes in its own way, so you learn three forms: go, went, gone.',
				'The second form stands alone. The third form needs a helper before it, most often has, have or had.',
				'So look for the helper first. It tells you which form to use.'
			],
			board: [
				'now: go, see, eat',
				'past, alone:\nwent, saw, ate',
				'after has, have, had:\ngone, seen, eaten'
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the helper',
			hint: 'Which form can stand next to “have”?',
			problem: 'The boys have\n(went / gone) home.',
			lines: [
				{ text: 'have', note: 'Look for has, have or had' },
				{ text: 'go, went, gone', note: 'There is a helper, so take the third form' },
				{
					text: 'The boys have gone home.',
					note: '“Went” stands alone: The boys went home'
				}
			]
		},
		{
			id: 'family-drink',
			type: 'flashcard',
			title: 'What is the third form?',
			hint: 'It has the same vowel as “sung”: sing, sang, sung.',
			front: 'drink, drank,\nhas ___',
			back: 'drunk',
			note: 'One family goes i, a, u: sing sang sung, swim swam swum, begin began begun, ring rang rung.'
		},
		{
			id: 'family-write',
			type: 'flashcard',
			title: 'What is the third form?',
			hint: 'It ends like “eaten” and “broken”.',
			front: 'write, wrote,\nhas ___',
			back: 'written',
			note: 'Many third forms end in “n”: broken, spoken, stolen, taken, driven, given. They cannot be the verb without a helper.'
		},
		{
			id: 'school-bell',
			type: 'solve',
			title: 'Your turn: two blanks',
			problem: 'Someone has ___ the bell!\nWe ___ him run away.',
			lines: [
				{
					text: 'Someone has stolen the bell!',
					note: 'steal, stole, stolen: “has” is the helper',
					ask: {
						options: [
							'Someone has stole the bell!',
							'Someone has stealed the bell!',
							'Someone has stolen the bell!'
						],
						answer: 2,
						hint: 'Which word before the blank is a helper?',
						why: 'After “has”, use the third form. “Stole” is the second form, so it stands alone: Someone stole the bell.'
					}
				},
				{
					text: 'We saw him run away.',
					note: 'see, saw, seen: no helper here',
					ask: {
						options: ['We saw him run away.', 'We seen him run away.', 'We seed him run away.'],
						answer: 0,
						hint: 'Is there a has, have or had in this sentence?',
						why: 'There is no helper, so use the second form. “Seen” cannot stand alone. You would need “we have seen”.'
					}
				}
			]
		},
		{
			id: 'pairs',
			type: 'card',
			title: 'Does it need a thing?',
			body: [
				'Three pairs look alike. In each pair, one verb needs a thing after it: you **raise** a flag, **lay** a mat, **set** a plate down.',
				'The other one needs no thing. The subject does it alone: the sun **rises**, the cat **lies** down, we **sit**.',
				'One special case: we also say that the sun **sets**, with no thing after the verb.'
			],
			board: [
				'No thing:\nrise, rose, risen\nlie, lay, lain\nsit, sat, sat',
				'With a thing:\nraise, raised, raised\nlay, laid, laid\nset, set, set'
			]
		},
		{
			id: 'lola-rests',
			type: 'solve',
			title: 'Lay or laid?',
			problem: 'Lola was tired, so she\n(lay / laid) down.',
			lines: [
				{
					text: 'The verb is lie.',
					note: 'She rests. She does not put a thing down',
					ask: {
						options: ['The verb is lay.', 'The verb is lie.'],
						answer: 1,
						hint: 'Does the sentence name a thing that Lola puts down?',
						why: 'No thing comes after the verb, so it is lie, lay, lain. With a thing it would be lay, laid, laid: she laid the mat down.'
					}
				},
				{
					text: 'She lay down.',
					note: 'lie, lay, lain: past, no helper',
					ask: {
						options: ['She laid down.', 'She lied down.', 'She lay down.', 'She lain down.'],
						answer: 2,
						hint: 'Say the three forms of “lie”. The story is in the past and there is no helper.',
						why: 'The past of “lie” is “lay”, and that is why the pair is so tricky. “Lied” means did not tell the truth.'
					}
				}
			]
		},
		{
			id: 'sort-pairs',
			type: 'sort',
			title: 'Which verbs can fit?',
			hint: 'Look for a thing right after the blank, such as a box or a plate.',
			groups: ['lie, rise or sit', 'lay, raise or set'],
			items: [
				{ text: 'Please ___ here.', group: 0 },
				{ text: '___ the flag', group: 1 },
				{ text: '___ the mat on the floor', group: 1 },
				{ text: '___ down and rest', group: 0 },
				{ text: '___ your hand', group: 1 },
				{ text: '___ up from the sea', group: 0 }
			],
			why: 'The flag, the mat and your hand each get the action, so they need lay, raise or set. “Here” tells where. It is not a thing that someone moves.'
		},
		{
			id: 'hang',
			type: 'flashcard',
			title: 'What are the other two?',
			hint: 'You would say it about lanterns or wet clothes. It does not end in -ed.',
			front: 'hang\n___ (yesterday)\nhas ___',
			back: 'hung, hung',
			note: 'We hung the lanterns. “Hanged” is used only for a person put to death by hanging, as in some history books.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Mark each helper: has, have or had. Then check the form after it.',
			lines: [
				'The river has risen since noon.',
				'It began to rise after the rain.',
				'The water has broke the bamboo bridge.',
				'We have never seen it so high.'
			],
			answer: 2,
			fix: 'The water has broken the bamboo bridge.',
			why: 'Break, broke, broken: after “has”, use the third form. “Began” is right in the second line, because it stands alone.'
		},
		{
			id: 'hens',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: 'Is there a thing after the blank? Then check the time words.',
			board: ['Our hens ___ thirty eggs last week.'],
			options: ['laid', 'lay', 'lain', 'lied'],
			answer: 0,
			why: 'The eggs are the thing, so the verb is lay, laid, laid. “Last week” is past and there is no helper, so take the second form: laid.'
		},
		{
			id: 'rice-price',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'Does someone lift the price, or does it go up alone? Then look at the helper.',
			options: [
				'The price of rice has raised.',
				'The price of rice has rose.',
				'The price of rice has rised.',
				'The price of rice has risen.'
			],
			answer: 3,
			why: 'No thing comes after the verb, so it is rise, rose, risen, and “has” takes the third form. With a thing, use raise: The store has raised the price.'
		}
	]
} satisfies Lesson;
