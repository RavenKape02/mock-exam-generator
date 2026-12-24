import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/5-word-pack-3',
	steps: [
		{
			id: 'fluctuate',
			type: 'flashcard',
			title: 'What does fluctuate mean?',
			hint: 'Does the price move in only one direction?',
			front: 'Onion prices **fluctuate**: ₱90 a kilo in March, ₱160 in May and ₱110 in June.',
			back: 'To go up and down again and again',
			note: 'Think of waves. Opposite: stay steady.'
		},
		{
			id: 'deteriorate',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'What will the road be like next year if no one repairs it?',
			front:
				'No one repaired the road, and it **deteriorated** until even jeepneys had to turn back.',
			back: 'To become worse over time',
			note: 'Health, buildings and friendships can all deteriorate. Opposite: improve.'
		},
		{
			id: 'alleviate',
			type: 'flashcard',
			title: 'What does alleviate mean?',
			hint: 'Is the headache gone, or only easier to bear?',
			front: 'A cold towel **alleviated** her headache, but it did not cure it.',
			back: 'To make pain or a problem less severe',
			note: 'Synonym: ease. The cause may still be there. Opposite: aggravate.'
		},
		{
			id: 'aggravate',
			type: 'flashcard',
			title: 'What does aggravate mean?',
			hint: 'Did running help the ankle?',
			front: 'He ran on his sprained ankle and **aggravated** the injury. Now he cannot walk.',
			back: 'To make something bad even worse',
			note: 'Grav- means heavy, as in gravity. To aggravate a problem is to add weight to it.'
		},
		{
			id: 'curtail',
			type: 'flashcard',
			title: 'What does curtail mean?',
			hint: 'Did the family travel more or less after the price went up?',
			front: 'When fuel prices rose, the family **curtailed** its weekend trips.',
			back: 'To cut short or reduce',
			note: 'Synonym: limit. Opposite: extend.'
		},
		{
			id: 'which-way',
			type: 'sort',
			title: 'Which way does it go?',
			hint: 'Picture a line on a graph after each sentence. Where does it go?',
			groups: ['Better', 'Worse', 'Up and down'],
			items: [
				{
					text: 'Shade alleviates the heat.',
					group: 0
				},
				{
					text: 'The old pier deteriorates.',
					group: 1
				},
				{
					text: 'Scratching aggravates a rash.',
					group: 1
				},
				{
					text: 'Her weight fluctuates.',
					group: 2
				},
				{
					text: 'The syrup alleviates a cough.',
					group: 0
				},
				{
					text: 'The water level fluctuates.',
					group: 2
				}
			],
			why: 'Alleviate and aggravate look alike, but they are opposites: one takes weight away and the other adds it. Fluctuate does not say whether the change is good or bad.'
		},
		{
			id: 'augment',
			type: 'flashcard',
			title: 'What does augment mean?',
			hint: 'Why would a teacher sell cakes on weekends?',
			front: 'She **augments** her salary by selling cakes on weekends.',
			back: 'To add to something and make it larger',
			note: 'Synonym: increase. Opposite: reduce.'
		},
		{
			id: 'stagnate',
			type: 'flashcard',
			title: 'What does stagnate mean?',
			hint: 'Is the business growing, shrinking, or neither?',
			front: 'With no new ideas, the shop **stagnated**. It sold the same few items for ten years.',
			back: 'To stop growing or moving forward',
			note: 'Stagnant water does not flow, so it begins to smell. Opposite: progress.'
		},
		{
			id: 'revert',
			type: 'flashcard',
			title: 'What does revert mean?',
			hint: 'Where did he start, and where is he now?',
			front: 'He used a planner for a week, and then he **reverted** to writing notes on his hand.',
			back: 'To go back to an earlier state or habit',
			note: 'Re- is back and vert is turn, so to revert is to turn back.'
		},
		{
			id: 'dwindle',
			type: 'flashcard',
			title: 'What does dwindle mean?',
			hint: 'Compare the first number with the last one.',
			front: 'The club **dwindled** from forty members to twelve, and then to three.',
			back: 'To become smaller, little by little',
			note: 'Synonym: shrink. Opposite: grow.'
		},
		{
			id: 'amend',
			type: 'flashcard',
			title: 'What does amend mean?',
			hint: 'Did they write new rules or change an old one?',
			front:
				'The council **amended** the curfew rule: students with night classes may now go home at ten.',
			back: 'To change a law or a text in order to improve it',
			note: 'You amend a rule or a statement. You mend a shirt or a net.'
		},
		{
			id: 'same-or-opposite',
			type: 'sort',
			title: 'Same or opposite?',
			hint: 'Say what each word does to a number or a problem. Do both words push it the same way?',
			groups: ['Same', 'Opposite'],
			items: [
				{
					text: 'augment, reduce',
					group: 1
				},
				{
					text: 'dwindle, shrink',
					group: 0
				},
				{
					text: 'stagnate, progress',
					group: 1
				},
				{
					text: 'curtail, extend',
					group: 1
				},
				{
					text: 'revert, go back',
					group: 0
				},
				{
					text: 'deteriorate, improve',
					group: 1
				},
				{
					text: 'alleviate, ease',
					group: 0
				},
				{
					text: 'amend, revise',
					group: 0
				}
			],
			why: 'Curtail sounds like tail: think of cutting the end off a trip. Do not mix up augment with argument. To augment is to add.'
		}
	]
} satisfies Lesson;
