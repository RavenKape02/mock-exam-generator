import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/1-cells',
	steps: [
		{
			id: 'jobs',
			type: 'card',
			title: 'Each part has a job',
			body: [
				'A cell must store its plans, build things, get energy, and guard its border. One part does each job.',
				'So do not only learn names. Ask **what work must this cell do?** Then look for the part that does it.',
				'A leg muscle works hard and needs much energy. You can guess that its cells are full of mitochondria.'
			],
			board: [
				'nucleus: keeps the plans, the DNA',
				'ribosome: builds proteins',
				'mitochondrion: releases energy',
				'membrane: lets things in and out'
			]
		},
		{
			id: 'protein-cell',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'A stomach cell makes a lot of enzymes, which are proteins. What does it have many of?',
			back: 'Ribosomes',
			note: 'Start from the job. The job is to build proteins, and ribosomes build proteins.'
		},
		{
			id: 'kinds',
			type: 'card',
			title: 'Start from the simplest',
			body: [
				'A cell of **bacteria** has the basics: a membrane, DNA and ribosomes. Its DNA lies in the open, with no nucleus.',
				'An **animal** cell also has a nucleus around its DNA, and mitochondria.',
				'A **plant** cell has all of that and more: chloroplasts that make sugar, one large vacuole that stores water, and a stiff wall.'
			],
			board: [
				'all: membrane, DNA, ribosomes',
				'+ nucleus, mitochondria',
				'+ chloroplasts, large vacuole'
			]
		},
		{
			id: 'sort-parts',
			type: 'sort',
			title: 'Which cells have it?',
			hint: 'Could any cell live without it? If yes, ask if it is only for making or storing what a plant needs.',
			groups: ['All cells', 'Plant and animal', 'Plant only'],
			items: [
				{ text: 'Nucleus', group: 1 },
				{ text: 'Ribosomes', group: 0 },
				{ text: 'Chloroplasts', group: 2 },
				{ text: 'DNA', group: 0 },
				{ text: 'Mitochondria', group: 1 },
				{ text: 'Large vacuole', group: 2 },
				{ text: 'Membrane', group: 0 }
			],
			why: 'Bacteria also need plans, proteins and a border, so DNA, ribosomes and a membrane are in all cells. DNA is not the same as a nucleus: the nucleus is only the room that holds it.'
		},
		{
			id: 'energy',
			type: 'card',
			title: 'Store energy, release it',
			body: [
				'In chloroplasts, light turns carbon dioxide and water into sugar and oxygen. This is **photosynthesis**. The energy is now stored in the sugar.',
				'In mitochondria, sugar and oxygen turn back into carbon dioxide and water. This is **respiration**. The energy is released for the cell to use.',
				'The first needs light. The second goes on day and night.'
			],
			board: ['light + CO_2 + H_2O\n→ sugar + O_2', 'sugar + O_2\n→ CO_2 + H_2O + energy']
		},
		{
			id: 'plants-too',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Plants make sugar from light. Do they still need mitochondria?',
			back: 'Yes, to get the energy out of the sugar',
			note: 'Chloroplasts only store the energy in sugar. Plant cells respire all the time, as your cells do.'
		},
		{
			id: 'most-mitochondria',
			type: 'question',
			title: 'Which has the most?',
			hint: 'Which of these cells never stops working?',
			board: ['Which human cell needs the most mitochondria?'],
			options: ['Outer skin cell', 'Red blood cell', 'Heart muscle cell', 'Fat storage cell'],
			answer: 2,
			why: 'The heart beats all your life, so its cells need energy all the time. A red blood cell is a rare exception: it carries oxygen but has no mitochondria to use it.'
		},
		{
			id: 'antibiotic',
			type: 'question',
			title: 'What stops in the cell?',
			hint: 'What is the job of a ribosome? Also check if bacteria have the parts named here.',
			board: ['A medicine blocks the ribosomes of bacteria. What can the bacteria no longer do?'],
			options: [
				'Build new proteins',
				'Open the nucleus',
				'Use their mitochondria',
				'Fill a large vacuole'
			],
			answer: 0,
			why: 'Ribosomes build proteins, and without new proteins a cell cannot grow. Bacteria have no nucleus and no mitochondria, so the medicine cannot stop those.'
		},
		{
			id: 'dark-jar',
			type: 'question',
			title: 'What happens in the jar?',
			hint: 'Which of the two processes needs light? Which one goes on?',
			board: [
				'A healthy plant stands in a closed glass jar. The jar is put in a dark room for one night. What does the CO_2 in the jar do?'
			],
			options: [
				'It goes down, since plants always take it in',
				'It stays the same, since plants rest at night',
				'It goes up, since the plant makes sugar',
				'It goes up, since the plant still respires'
			],
			answer: 3,
			why: 'Without light there is no photosynthesis, so nothing takes in CO_2. Respiration goes on and gives CO_2 off. In bright light the first process is faster, and the CO_2 goes down.'
		},
		{
			id: 'root-cells',
			type: 'question',
			title: 'How does a root get energy?',
			hint: 'The root cannot make its own sugar. What else does it need, and where could that come from?',
			board: ['The root cells of a kamote plant grow in dark soil. They have no chloroplasts.'],
			options: [
				'They take in energy from the soil water',
				'They respire with sugar from the leaves',
				'They make sugar without light',
				'They need no energy, as they do not move'
			],
			answer: 1,
			why: 'The leaves make sugar and send it down. Mitochondria in the root release its energy. Soil gives water and minerals, but those hold no energy the cell can use.'
		}
	]
} satisfies Lesson;
