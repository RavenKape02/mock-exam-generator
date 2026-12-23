import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/2-genetics',
	steps: [
		{
			id: 'two-copies',
			type: 'card',
			title: 'One copy from each parent',
			body: [
				'A pea plant has two copies of the gene for height. T makes it tall, t makes it short.',
				'One T is enough to be tall, so T is **dominant**. A plant is short only with two copies of t, so t is **recessive**.',
				'Each parent gives only **one** of its two copies to each child, by chance.'
			],
			board: ['TT: tall', 'Tt: tall', 'tt: short']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: fill the square',
			hint: 'Read a box like a street corner: one letter from the top, one from the side.',
			problem: 'Tt × Tt\nWhat is the chance of a short child?',
			picture: {
				alt: 'A square with two columns and two rows. The columns are marked T and t for one parent. The rows are marked T and t for the other parent. The boxes read TT and Tt in the top row, Tt and tt in the bottom row.',
				draw: [
					{
						line: [
							[24, 20],
							[92, 20],
							[92, 88],
							[24, 88]
						],
						closed: true
					},
					{
						line: [
							[58, 20],
							[58, 88]
						]
					},
					{
						line: [
							[24, 54],
							[92, 54]
						]
					},
					{ label: 'T', at: [41, 11] },
					{ label: 't', at: [75, 11] },
					{ label: 'T', at: [14, 37] },
					{ label: 't', at: [14, 71] },
					{ label: 'TT', at: [41, 37] },
					{ label: 'Tt', at: [75, 37] },
					{ label: 'Tt', at: [41, 71] },
					{ label: 'tt', at: [75, 71] }
				]
			},
			lines: [
				{ text: 'Top: T, t. Side: T, t', note: 'Each parent gives T or t' },
				{ text: 'TT, Tt, Tt, tt', note: 'Fill the four boxes: one letter from each parent' },
				{ text: 'tall : short = 3 : 1', note: 'Three boxes have a T' },
				{ text: 'short: $\\frac{1}{4}$ = 25%', note: 'Only tt is short' }
			]
		},
		{
			id: 'half-half',
			type: 'solve',
			title: 'Now with a short parent',
			hint: 'Write the letters each parent can give. The short parent has only one kind.',
			problem: 'Tt × tt\nWhat is the chance of a short child?',
			picture: {
				alt: 'A square with two columns and two rows. The columns are marked T and t for one parent. The rows are marked t and t for the short parent. The four boxes are empty.',
				draw: [
					{
						line: [
							[24, 20],
							[92, 20],
							[92, 88],
							[24, 88]
						],
						closed: true
					},
					{
						line: [
							[58, 20],
							[58, 88]
						]
					},
					{
						line: [
							[24, 54],
							[92, 54]
						]
					},
					{ label: 'T', at: [41, 11] },
					{ label: 't', at: [75, 11] },
					{ label: 't', at: [14, 37] },
					{ label: 't', at: [14, 71] }
				]
			},
			lines: [
				{ text: 'Top: T, t. Side: t, t', note: 'The short parent can only give t' },
				{
					text: 'Tt, tt, Tt, tt',
					note: 'One letter from each parent in every box',
					ask: {
						options: ['TT, Tt, Tt, tt', 'Tt, Tt, Tt, Tt', 'Tt, tt, Tt, tt', 'TT, tt, TT, tt'],
						answer: 2,
						why: 'Every box gets a t from the short parent, and T or t from the other. TT would need a T from both, and the short parent has none.'
					}
				},
				{
					text: 'short: 50%',
					note: 'Two of the four boxes are tt',
					ask: {
						options: ['short: 25%', 'short: 50%', 'short: 75%', 'short: 100%'],
						answer: 1,
						hint: 'How many of the four boxes have no T?',
						why: 'Two of the four boxes are tt. 25% is the answer when both parents are Tt. The parents change the square, so fill it again each time.'
					}
				}
			]
		},
		{
			id: 'hidden-gene',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Two tall plants have a short child. What genes do the parents have?',
			back: 'Both are Tt',
			note: 'The child is tt, so it got one t from each parent. The parents are tall, so each also has a T.'
		},
		{
			id: 'selection',
			type: 'card',
			title: 'From genes to evolution',
			body: [
				'On brown soil live brown beetles and a few green ones. Birds see the green ones first and eat them.',
				'More brown beetles live long enough to have young, and they pass on their genes. After many years nearly all are brown. That is **natural selection**.',
				'No beetle changed its color. The difference was there first, by chance. The **group** changed.'
			],
			board: ['differences → survival → genes passed on']
		},
		{
			id: 'passed-on',
			type: 'sort',
			title: 'Can a child inherit it?',
			hint: 'Ask if it is in the genes of an egg or sperm cell, or if it only happened to the body.',
			groups: ['Yes', 'No'],
			items: [
				{ text: 'Blood type', group: 0 },
				{ text: 'A scar on the knee', group: 1 },
				{ text: 'Strength from training', group: 1 },
				{ text: 'A changed gene in an egg', group: 0 },
				{ text: 'A skin gene hurt by the sun', group: 1 },
				{ text: 'Natural hair color', group: 0 }
			],
			why: 'Only genes in egg and sperm cells go to a child. Scars, training and damage in the skin stay with one person, so selection cannot build on them.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Does the first child change what the second child can get?',
			problem: 'Albinism is recessive (a).\nBoth parents are Aa.',
			lines: [
				'Each parent: A or a',
				'Boxes: AA, Aa, Aa, aa',
				'Albinism: 25% chance',
				'So of 4 children, exactly 1 has it'
			],
			answer: 3,
			fix: 'Each child has a 25% chance',
			why: 'The square gives a chance, and it starts again for every child. With 4 children there may be none with albinism, or two. It is like tossing coins.'
		},
		{
			id: 'blood-types',
			type: 'question',
			title: 'What types are possible?',
			hint: 'Write the two letters of each parent. Type O has two copies of o.',
			board: [
				'One parent has blood type AB, the other type O.',
				'A and B both show. o is recessive.'
			],
			options: ['A or B', 'AB or O', 'Only AB', 'A, B, AB or O'],
			answer: 0,
			why: 'One parent gives A or B, the other always gives o. The boxes are Ao and Bo: type A or type B. A child can have a type that neither parent has.'
		},
		{
			id: 'work-backward',
			type: 'question',
			title: 'Find the parent’s genes',
			hint: 'Look at a white pup. Where did its two letters come from?',
			board: [
				'In guinea pigs, black (B) is dominant over white (b). A black one and a white one have 4 black and 4 white pups. What is the black parent?'
			],
			options: ['BB', 'bb', 'BB or Bb', 'Bb'],
			answer: 3,
			why: 'A white pup is bb, so it got a b from each parent. The black parent has a B because it is black, and a b to give. A BB parent would have only black pups.'
		},
		{
			id: 'resistance',
			type: 'question',
			title: 'Why did the drug fail?',
			hint: 'Think of the beetles. Did any of them change, or were some different from the start?',
			board: [
				'An antibiotic killed most of the bacteria in a patient. Weeks later the bacteria are back, and the same drug does nothing.'
			],
			options: [
				'The bacteria learned to fight the drug',
				'The patient’s body got used to the drug',
				'A few could resist, and they multiplied',
				'Each one changed its genes to survive'
			],
			answer: 2,
			why: 'By chance a few bacteria had genes that resist the drug. The others died, so the new ones all come from those few. Genes do not change because a living thing needs it.'
		}
	]
} satisfies Lesson;
