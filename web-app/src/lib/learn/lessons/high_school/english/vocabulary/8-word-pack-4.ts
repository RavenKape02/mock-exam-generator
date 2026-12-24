import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/8-word-pack-4',
	steps: [
		{
			id: 'scarce',
			type: 'flashcard',
			title: 'What does scarce mean?',
			hint: 'Why could each family get only two pails?',
			front: 'Water was **scarce** that summer, so each family could get only two pails a day.',
			back: 'Hard to find, not enough for everyone',
			note: 'Opposite: plentiful, or easy to find in large amounts.'
		},
		{
			id: 'abundant',
			type: 'flashcard',
			title: 'What does abundant mean?',
			hint: 'Are mangoes easy or hard to find in this market?',
			front: 'Mangoes are **abundant** this month. Every stall in the market has baskets of them.',
			back: 'More than enough, a lot',
			note: 'Synonym: plentiful. Opposite: scarce.'
		},
		{
			id: 'ample',
			type: 'flashcard',
			title: 'What does ample mean?',
			hint: 'Do you need to hurry?',
			front: 'Do not run. We have **ample** time before the bus leaves.',
			back: 'Enough, and a little more',
			note: 'With ample time you can walk slowly and still arrive early.'
		},
		{
			id: 'meager',
			type: 'flashcard',
			title: 'What does meager mean?',
			hint: 'Would this meal make you full?',
			front: 'His **meager** dinner was half a cup of rice and a pinch of salt.',
			back: 'Very small, and less than you need',
			note: 'Opposite: ample. We often use it for food, pay or savings.'
		},
		{
			id: 'excessive',
			type: 'flashcard',
			title: 'What does excessive mean?',
			hint: 'Is ten spoons of sugar a good amount?',
			front: 'Ten spoons of sugar in one glass of juice is **excessive**!',
			back: 'Too much',
			note: 'Look inside: excess is the part that goes over the limit. Abundant can be good, but excessive is a complaint.'
		},
		{
			id: 'how-much',
			type: 'sort',
			title: 'Too little or too much?',
			hint: 'Think about what the people need. Is the amount below it, a little above it, or far above it?',
			groups: ['Meager', 'Ample', 'Excessive'],
			items: [
				{
					text: '1 egg for 8 people',
					group: 0
				},
				{
					text: '6 chairs for 5 guests',
					group: 1
				},
				{
					text: '9 spoons of salt for 1 egg',
					group: 2
				},
				{
					text: '₱20 for a week of lunches',
					group: 0
				},
				{
					text: '1 hour for a 40-minute trip',
					group: 1
				},
				{
					text: '12 hours of games a day',
					group: 2
				}
			],
			why: 'Meager is less than you need, and ample is enough with a little extra. Excessive goes so far over the limit that it is bad for you.'
		},
		{
			id: 'immense',
			type: 'flashcard',
			title: 'What does immense mean?',
			hint: 'Compare the ship with the bus. What size is it?',
			front: 'The ship was **immense**. Our bus looked like a toy beside it.',
			back: 'Very, very big',
			note: 'Synonym: huge or enormous. Opposite: tiny.'
		},
		{
			id: 'minute',
			type: 'flashcard',
			title: 'What does minute mean?',
			hint: 'Can you pick up just one piece of flour with your fingers?',
			front: 'Flour is made of **minute** pieces that you can hardly see one by one.',
			back: 'Very, very small',
			note: 'It is spelled like the minute on a clock, but you say it my-NOOT. Synonym: tiny.'
		},
		{
			id: 'numerous',
			type: 'flashcard',
			title: 'What does numerous mean?',
			hint: 'Why did they stop counting?',
			front: 'The stars were so **numerous** that we stopped counting at two hundred.',
			back: 'Many',
			note: 'Look at the start: it is like number. Synonym: many. Opposite: few.'
		},
		{
			id: 'sparse',
			type: 'flashcard',
			title: 'What does sparse mean?',
			hint: 'Is there much space between the trees?',
			front: 'Trees are **sparse** on this hill. You must walk far from one to the next.',
			back: 'Few and far apart',
			note: 'Opposite: dense, or close together. A thin beard can be sparse too.'
		},
		{
			id: 'adequate',
			type: 'flashcard',
			title: 'What does adequate mean?',
			hint: 'Did they need more rice? Was there a lot left?',
			front: 'One pot of rice was **adequate**. Everyone was full, and nothing was left.',
			back: 'Enough for what you need',
			note: 'Synonym: enough. Adequate is just enough, but ample is enough and a little more.'
		},
		{
			id: 'same-or-opposite',
			type: 'sort',
			title: 'Same or opposite?',
			hint: 'Picture the first word. Is it a lot, a little or just enough? Then do the same for the second word.',
			groups: ['Same', 'Opposite'],
			items: [
				{
					text: 'immense, tiny',
					group: 1
				},
				{
					text: 'abundant, plentiful',
					group: 0
				},
				{
					text: 'numerous, many',
					group: 0
				},
				{
					text: 'scarce, plentiful',
					group: 1
				},
				{
					text: 'minute, huge',
					group: 1
				},
				{
					text: 'adequate, enough',
					group: 0
				},
				{
					text: 'sparse, dense',
					group: 1
				},
				{
					text: 'excessive, too much',
					group: 0
				}
			],
			why: 'Abundant and plentiful both mean a lot, so scarce is the opposite of both. Minute means very small here. It has nothing to do with time.'
		}
	]
} satisfies Lesson;
