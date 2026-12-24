import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/9-word-pack-5',
	steps: [
		{
			id: 'exemplary',
			type: 'flashcard',
			title: 'What does it mean?',
			hint: 'Why would a teacher show this notebook to everyone?',
			front: 'Her notebook is **exemplary**, so the teacher shows it to every new class.',
			back: 'So good that others should copy it',
			note: 'Look at the start: it is like example. An exemplary student is a good example.'
		},
		{
			id: 'reckless',
			type: 'flashcard',
			title: 'What does reckless mean?',
			hint: 'What could happen on that curve?',
			front: 'The **reckless** driver passed a truck on a curve in the heavy rain.',
			back: 'Not thinking about danger',
			note: 'Synonym: careless. The ending -less means without, as in careless. Opposite: careful.'
		},
		{
			id: 'commendable',
			type: 'flashcard',
			title: 'What does it mean?',
			hint: 'Why did the mayor shake his hand?',
			front: '“Your honesty is **commendable**,” said the mayor, and he shook the boy’s hand.',
			back: 'Good, and worth praising',
			note: 'To commend someone is to praise someone.'
		},
		{
			id: 'appalling',
			type: 'flashcard',
			title: 'What does appalling mean?',
			hint: 'Why did everyone cover their noses?',
			front: 'The smell from the blocked canal was **appalling**. Everyone covered their noses.',
			back: 'Shockingly bad',
			note: 'Synonym: horrible. Be careful: appealing looks almost the same, but it means pleasant.'
		},
		{
			id: 'mediocre',
			type: 'flashcard',
			title: 'What does mediocre mean?',
			hint: 'Did anyone want more of the food?',
			front: 'The food was **mediocre**. It was not bad, but no one asked for more.',
			back: 'Only average, not very good',
			note: [
				'Trick: it starts like ',
				{
					fil: 'medyo'
				},
				'. Opposite: outstanding.'
			]
		},
		{
			id: 'least-liked',
			type: 'question',
			title: 'Who liked it the least?',
			hint: 'Put the four words in order, from the best to the worst.',
			board: ['They all saw the same play.'],
			options: [
				'Ana: “It was mediocre.”',
				'Ben: “It was exemplary.”',
				'Cora: “It was commendable.”',
				'Dan: “It was appalling.”'
			],
			answer: 3,
			why: 'Appalling means shockingly bad. Mediocre is also a complaint, but a softer one: the play was only average. The other two words praise it.'
		},
		{
			id: 'negligent',
			type: 'flashcard',
			title: 'What does negligent mean?',
			hint: 'Did the owner do what he should do?',
			front: 'The **negligent** owner did not feed his dog for two days.',
			back: 'Not giving the care that you should give',
			note: 'Look at the start: it is like neglect. Opposite: careful.'
		},
		{
			id: 'superb',
			type: 'flashcard',
			title: 'What does superb mean?',
			hint: 'Did they like the view?',
			front: 'The view from the top was **superb**. No one wanted to go back down.',
			back: 'Excellent',
			note: 'Trick: it starts like super. Opposite: terrible.'
		},
		{
			id: 'deceitful',
			type: 'flashcard',
			title: 'What does deceitful mean?',
			hint: 'Why did he hide stones under the fish?',
			front: 'The **deceitful** vendor hid stones under the fish to make them heavier.',
			back: 'Not honest, trying to trick people',
			note: 'To deceive is to trick. Synonym: dishonest. Opposite: honest.'
		},
		{
			id: 'flawless',
			type: 'flashcard',
			title: 'What does flawless mean?',
			hint: 'How many mistakes did the judges see?',
			front: 'Her dance was **flawless**. The judges could not find even one mistake.',
			back: 'Perfect',
			note: 'A flaw is a mistake or a weak spot, and -less means without.'
		},
		{
			id: 'credible',
			type: 'flashcard',
			title: 'What does credible mean?',
			hint: 'Why should we believe the story?',
			front: 'Her story is **credible**, because three other people saw the same thing.',
			back: 'Easy to believe',
			note: 'Synonym: believable. Opposite: hard to believe. A gullible person believes stories that are not credible.'
		},
		{
			id: 'does-it-match',
			type: 'sort',
			title: 'Does the word match?',
			hint: 'Does the word praise or blame? Then see if the action earns that.',
			groups: ['Match', 'No match'],
			items: [
				{
					text: 'flawless: six wrong answers',
					group: 1
				},
				{
					text: 'superb: the best meal ever',
					group: 0
				},
				{
					text: 'negligent: left a baby alone',
					group: 0
				},
				{
					text: 'deceitful: tells the truth',
					group: 1
				},
				{
					text: 'reckless: checks his brakes',
					group: 1
				},
				{
					text: 'commendable: gave back ₱500',
					group: 0
				},
				{
					text: 'mediocre: best in the school',
					group: 1
				},
				{
					text: 'credible: has clear proof',
					group: 0
				}
			],
			why: 'Flawless means without a mistake, and a reckless person does not check for danger. Mediocre may sound grand, but it only means average, so the best in the school is not mediocre.'
		}
	]
} satisfies Lesson;
