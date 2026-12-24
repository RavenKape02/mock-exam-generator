import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/grammar-usage/6-linking-words',
	steps: [
		{
			id: 'second-part',
			type: 'card',
			title: 'What does part two do?',
			body: [
				'A **linking word** joins two ideas and shows how they go together. To choose one, ask what the second idea does to the first.',
				'Does it add to it? Does it give the reason? Does it tell the result? Or is it a surprise, not what you would expect?'
			],
			board: ['adds: and', 'reason: because, since', 'result: so', 'surprise: but, although']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: the flooded road',
			hint: 'Which came first, the flood or the turning back?',
			problem: 'The road was flooded, ___\nthe bus turned back.',
			lines: [
				{ text: 'flood → bus turned back', note: 'Say how the ideas go together' },
				{ text: 'The second idea is the result.', note: 'The flood made it happen' },
				{
					text: 'The road was flooded, so the bus turned back.',
					note: '“Because” would say that the bus made the flood'
				}
			]
		},
		{
			id: 'missed-bus',
			type: 'sort',
			title: 'We missed the bus, …',
			hint: 'Read “We missed the bus” first. Is the new part the reason, the result, or a surprise?',
			groups: ['… because', '… so', '… but'],
			items: [
				{ text: 'we had to take the next one', group: 1 },
				{ text: 'we woke up late', group: 0 },
				{ text: 'we still arrived early', group: 2 },
				{ text: 'it left too soon', group: 0 },
				{ text: 'we had to ride a jeepney instead', group: 1 },
				{ text: 'nobody was upset', group: 2 }
			],
			why: 'Waking up late made us miss the bus: a reason. Taking the next one came after: a result. You do not expect to arrive early when you miss the bus, so that one takes “but”.'
		},
		{
			id: 'one-link',
			type: 'card',
			title: 'One link is enough',
			body: [
				'“Although it was hot, but we played.” Both words show a surprise, so one of them must go.',
				'**Although** can start the sentence, and then the second part has no “but”. It is the same with because and so: use one, not both.'
			],
			board: ['Although it was hot,\nwe played.', 'It was hot, but\nwe played.']
		},
		{
			id: 'too-many-links',
			type: 'solve',
			title: 'Your turn: too many links',
			problem: 'Because it was dark,\nso we lit some candles.',
			lines: [
				{
					text: 'because, so',
					note: 'Two linking words for two ideas: one too many',
					ask: {
						options: ['it, we', 'was, lit', 'because, so'],
						answer: 2,
						hint: 'Which words do not name a thing or an action, but join the ideas?',
						why: '“Because” gives the reason and “so” gives the result. Each one can join the two ideas alone.'
					}
				},
				{
					text: 'Because it was dark, we lit some candles.',
					note: 'Take out “so”',
					ask: {
						options: [
							'Because it was dark, we lit some candles.',
							'It was dark because we lit some candles.',
							'Because it was dark, and we lit some candles.'
						],
						answer: 0,
						hint: 'Keep one link. Then check which idea is the reason.',
						why: 'One link is left, and the dark is still the reason. If “because” moves to the candles, the sentence says that the candles made it dark.'
					}
				}
			]
		},
		{
			id: 'however-therefore',
			type: 'card',
			title: 'However and therefore',
			body: [
				'These two often start a new sentence, with a comma after them.',
				'**However** works like “but”: a surprise comes next. **Therefore** works like “so”: a result comes next.'
			],
			board: ['It rained. However,\nwe went out.', 'It rained. Therefore,\nwe stayed in.']
		},
		{
			id: 'unless',
			type: 'flashcard',
			title: 'If not, in one word',
			hint: 'It begins with “un”.',
			front:
				'You will get wet if you do **not** bring an umbrella.\nYou will get wet ___ you bring an umbrella.',
			back: 'unless',
			note: 'Unless means “if not”. The “not” is already inside it, so do not add another one.'
		},
		{
			id: 'pairs',
			type: 'card',
			title: 'Words that go in pairs',
			body: [
				'Some linking words come in twos. When you see the first one, look for its partner.',
				'The two parts should be of the same kind: not only **sings** but also **dances**.'
			],
			board: ['not only … but also', 'either … or', 'neither … nor', 'both … and']
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Count the linking words in each line. Does each pair have the right partner?',
			lines: [
				'Although the boat was small, it was fast.',
				'Both Lito and Dan can row well.',
				'Although the sea was rough, but they went on.',
				'They were careful, so nobody fell.'
			],
			answer: 2,
			fix: 'Although the sea was rough, they went on.',
			why: '“Although” and “but” do the same job, so keep only one. “The sea was rough, but they went on” is right too.'
		},
		{
			id: 'new-stall',
			type: 'question',
			title: 'Which word fits the blank?',
			hint: 'People like low prices. Does the second sentence say what you would expect?',
			board: ['The new stall had the lowest prices. ___, few people bought there.'],
			options: ['Therefore', 'However', 'Because', 'Unless'],
			answer: 1,
			why: 'Low prices should bring many buyers, so “few people” is a surprise. “Therefore” would need the result you expect, such as “many people bought there”.'
		},
		{
			id: 'tito-ramon',
			type: 'question',
			title: 'Which words fit the blank?',
			hint: 'The sentence has the first half of a pair. What is its partner?',
			board: ['Tito Ramon not only repairs motorcycles ___ paints them.'],
			options: ['and then', 'or else', 'nor', 'but also'],
			answer: 3,
			why: '“Not only” goes with “but also”. “Nor” is the partner of “neither”, and it would mean that he does not paint them.'
		},
		{
			id: 'same-meaning',
			type: 'question',
			title: 'Which means the same?',
			hint: 'What happens if they practice? What happens if they do not?',
			board: ['They cannot win unless they practice.'],
			options: [
				'If they do not practice, they cannot win.',
				'If they practice, they cannot win.',
				'They cannot win because they practice.',
				'They practice, but they cannot win.'
			],
			answer: 0,
			why: 'Put “if not” in place of “unless”: they cannot win if they do not practice. The second one leaves out the “not”, so it says the opposite.'
		}
	]
} satisfies Lesson;
