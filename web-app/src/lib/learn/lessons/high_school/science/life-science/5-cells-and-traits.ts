import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/5-cells-and-traits',
	steps: [
		{
			id: 'tiny-town',
			type: 'card',
			title: 'A cell is like a town',
			body: [
				'Every living thing is made of **cells**, most of them too small to see. Each cell is like a busy town, and each part has a job.',
				'The **membrane** is the gate: it lets some things in and keeps others out. The **nucleus** is the town hall: it keeps the instructions. The **mitochondria** are the power plants: they get energy from food.',
				'So when you hear of a part, ask what the town would miss without it.'
			],
			board: ['Membrane: the gate', 'Nucleus: the instructions', 'Mitochondria: the energy']
		},
		{
			id: 'plant-cell',
			type: 'card',
			title: 'What plants have extra',
			picture: {
				alt: 'A plant cell shaped like a box with a double edge. Inside are a nucleus, a very big water sac and some small round chloroplasts.',
				draw: [
					{
						line: [
							[4, 16],
							[96, 16],
							[96, 82],
							[4, 82]
						],
						closed: true
					},
					{
						line: [
							[8, 20],
							[92, 20],
							[92, 78],
							[8, 78]
						],
						closed: true,
						soft: true
					},
					{ circle: [24, 34, 10] },
					{ circle: [24, 34, 2.5], filled: true },
					{
						line: [
							[44, 32],
							[56, 27],
							[74, 27],
							[84, 36],
							[85, 52],
							[78, 64],
							[62, 68],
							[46, 64],
							[40, 50]
						],
						closed: true
					},
					{ circle: [15, 62, 3.5], filled: true, soft: true },
					{ circle: [27, 65, 3.5], filled: true, soft: true },
					{ circle: [17, 72, 3.5], filled: true, soft: true },
					{ circle: [48, 73, 3.5], filled: true, soft: true },
					{
						line: [
							[27, 65],
							[38, 88]
						],
						soft: true
					},
					{ label: 'cell wall', at: [50, 8] },
					{ label: 'nucleus', at: [25, 50] },
					{ label: 'water sac', at: [63, 47] },
					{ label: 'chloroplast', at: [50, 93] }
				]
			},
			body: [
				'Plant and animal cells both have a membrane, a nucleus and mitochondria. A plant cell has three more things.',
				'The stiff **cell wall** holds it up, because a plant has no bones. The green **chloroplasts** make food with sunlight. A very big sac stores water.'
			]
		},
		{
			id: 'busy-muscle',
			type: 'question',
			title: 'What does it need more of?',
			hint: 'A leg muscle works hard. What does it use up faster than skin does?',
			board: [
				'A cell in your leg muscle has many more of one part than a cell in your skin. Which part?'
			],
			options: ['Mitochondria', 'Membranes', 'Cell walls', 'Chloroplasts'],
			answer: 0,
			why: 'Muscles need a lot of energy, and mitochondria get it from food. Your cells have no cell walls or chloroplasts at all. Those are found in plants.'
		},
		{
			id: 'plant-or-both',
			type: 'sort',
			title: 'Plant cell only, or both?',
			hint: 'Does an animal need this job done inside its cells too?',
			groups: ['Plant cell only', 'Both'],
			items: [
				{ text: 'Nucleus', group: 1 },
				{ text: 'Cell wall', group: 0 },
				{ text: 'Mitochondria', group: 1 },
				{ text: 'Chloroplast', group: 0 },
				{ text: 'Membrane', group: 1 },
				{ text: 'One big water sac', group: 0 }
			],
			why: 'Plants need mitochondria too. The chloroplasts make sugar, but the mitochondria must still get the energy out of it. And a plant cell has a membrane just inside its wall.'
		},
		{
			id: 'no-green',
			type: 'question',
			title: 'Where is it from?',
			hint: 'The wall tells you plant or animal. Then ask: which part of it never sees the sun?',
			board: [
				'A cell has a nucleus, a stiff wall and one big water sac. It has no chloroplasts. Where could it come from?'
			],
			options: [
				'The skin of a dog',
				'The blood of a person',
				'A green pechay leaf',
				'The root of a carrot'
			],
			answer: 3,
			why: 'The wall and the big sac say it is a plant. Chloroplasts work only in light, so the cells of a root do not have them. “Not green” does not mean “not a plant”.'
		},
		{
			id: 'cells-divide',
			type: 'pattern',
			title: 'One cell, many cells',
			hint: 'Every cell you see becomes two.',
			columns: 4,
			frames: [
				{ alt: 'One cell', shapes: [{ kind: 'circle', x: 50, y: 50, size: 20 }] },
				{
					alt: 'Two cells',
					shapes: [
						{ kind: 'circle', x: 32, y: 50, size: 20 },
						{ kind: 'circle', x: 68, y: 50, size: 20 }
					]
				},
				{
					alt: 'Four cells',
					shapes: [
						{ kind: 'circle', x: 32, y: 32, size: 20 },
						{ kind: 'circle', x: 68, y: 32, size: 20 },
						{ kind: 'circle', x: 32, y: 68, size: 20 },
						{ kind: 'circle', x: 68, y: 68, size: 20 }
					]
				},
				null
			],
			notes: [
				'One skin cell beside a cut',
				'It copies its instructions, then splits',
				'Both new cells split too',
				'And again. How many cells now?'
			],
			options: [
				{
					alt: 'Five cells',
					shapes: [
						{ kind: 'circle', x: 25, y: 25, size: 20 },
						{ kind: 'circle', x: 75, y: 25, size: 20 },
						{ kind: 'circle', x: 50, y: 50, size: 20 },
						{ kind: 'circle', x: 25, y: 75, size: 20 },
						{ kind: 'circle', x: 75, y: 75, size: 20 }
					]
				},
				{
					alt: 'Eight cells',
					shapes: [
						{ kind: 'circle', x: 28, y: 14, size: 20 },
						{ kind: 'circle', x: 72, y: 14, size: 20 },
						{ kind: 'circle', x: 28, y: 38, size: 20 },
						{ kind: 'circle', x: 72, y: 38, size: 20 },
						{ kind: 'circle', x: 28, y: 62, size: 20 },
						{ kind: 'circle', x: 72, y: 62, size: 20 },
						{ kind: 'circle', x: 28, y: 86, size: 20 },
						{ kind: 'circle', x: 72, y: 86, size: 20 }
					]
				},
				{
					alt: 'Six cells',
					shapes: [
						{ kind: 'circle', x: 28, y: 20, size: 20 },
						{ kind: 'circle', x: 72, y: 20, size: 20 },
						{ kind: 'circle', x: 28, y: 50, size: 20 },
						{ kind: 'circle', x: 72, y: 50, size: 20 },
						{ kind: 'circle', x: 28, y: 80, size: 20 },
						{ kind: 'circle', x: 72, y: 80, size: 20 }
					]
				},
				{
					alt: 'Sixteen cells',
					shapes: [
						{ kind: 'circle', x: 20, y: 20, size: 14 },
						{ kind: 'circle', x: 40, y: 20, size: 14 },
						{ kind: 'circle', x: 60, y: 20, size: 14 },
						{ kind: 'circle', x: 80, y: 20, size: 14 },
						{ kind: 'circle', x: 20, y: 40, size: 14 },
						{ kind: 'circle', x: 40, y: 40, size: 14 },
						{ kind: 'circle', x: 60, y: 40, size: 14 },
						{ kind: 'circle', x: 80, y: 40, size: 14 },
						{ kind: 'circle', x: 20, y: 60, size: 14 },
						{ kind: 'circle', x: 40, y: 60, size: 14 },
						{ kind: 'circle', x: 60, y: 60, size: 14 },
						{ kind: 'circle', x: 80, y: 60, size: 14 },
						{ kind: 'circle', x: 20, y: 80, size: 14 },
						{ kind: 'circle', x: 40, y: 80, size: 14 },
						{ kind: 'circle', x: 60, y: 80, size: 14 },
						{ kind: 'circle', x: 80, y: 80, size: 14 }
					]
				}
			],
			answer: 1,
			why: 'The number doubles each time: 1, 2, 4, 8. It does not go up by 2. The cell first copies its instructions, the **genes**, so each new cell has the full set. This is how you grow and how a cut heals.'
		},
		{
			id: 'two-of-each',
			type: 'card',
			title: 'You get two of each gene',
			body: [
				'A **trait** is something about a living thing, such as the color of its eyes. Many traits are set by **genes**, the instructions in its cells. For most genes you get one copy from your mother and one from your father.',
				'In pea plants, one gene sets the color of the flower. **P** makes it purple and **p** makes it white.',
				'If a plant has both, it is purple. P shows, so it is **dominant**. The p is hidden, so it is **recessive**. It shows only when there are two.'
			],
			board: ['PP: purple', 'Pp: purple, p is hidden', 'pp: white']
		},
		{
			id: 'four-boxes',
			type: 'solve',
			title: 'Fill the four boxes',
			problem: 'Two Pp plants make seeds.\nA box is one possible seed.\nHow many boxes are purple?',
			picture: {
				alt: 'A square with four empty boxes. One parent, on top, gives P or p. The other parent, on the left side, gives P or p.',
				draw: [
					{
						line: [
							[38, 32],
							[94, 32],
							[94, 88],
							[38, 88]
						],
						closed: true
					},
					{
						line: [
							[66, 32],
							[66, 88]
						]
					},
					{
						line: [
							[38, 60],
							[94, 60]
						]
					},
					{ label: 'one parent', at: [66, 8], soft: true },
					{ label: 'other', at: [13, 60], soft: true },
					{ label: 'P', at: [52, 23] },
					{ label: 'p', at: [80, 23] },
					{ label: 'P', at: [30, 46] },
					{ label: 'p', at: [30, 74] }
				]
			},
			lines: [
				{ text: 'Top left box: PP', note: 'P from above and P from the side' },
				{
					text: 'Boxes: PP, Pp, Pp, pp',
					note: 'Do the same for the other three',
					ask: {
						options: ['Boxes: PP, PP, pp, pp', 'Boxes: Pp, Pp, Pp, Pp', 'Boxes: PP, Pp, Pp, pp'],
						answer: 2,
						hint: 'For each box, take one letter from above and one from the side.',
						why: 'Two boxes have one big and one small letter. It does not matter which parent gave the P: it is Pp both times.'
					}
				},
				{
					text: 'Purple: 3 of 4',
					note: 'PP, Pp and Pp are purple',
					ask: {
						options: ['Purple: 1 of 4', 'Purple: 3 of 4', 'Purple: 2 of 4'],
						answer: 1,
						hint: 'One big P is enough. Count the boxes with at least one.',
						why: 'PP and both Pp boxes are purple. Only pp is white. If you said 1 of 4, you forgot that Pp is purple too.'
					}
				}
			]
		},
		{
			id: 'scar',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'A mother has a scar from a cut on her knee. Will her baby be born with that scar?',
			back: 'No',
			note: 'A cut changes the skin of the knee. It does not change the genes she passes on. Only what is in the genes goes to the child.'
		},
		{
			id: 'rabbits',
			type: 'question',
			title: 'What color are the babies?',
			hint: 'Which letter does every baby get from the black parent? Which from the brown one?',
			board: [
				'In rabbits, black fur (B) is dominant and brown (b) is recessive. A BB rabbit and a bb rabbit have 8 babies. How many are black?'
			],
			options: ['None', '4', '6', 'All 8'],
			answer: 3,
			why: 'Every baby gets B from one parent and b from the other, so all are Bb. One B is enough for black fur. The colors do not split in half, and they do not mix.'
		},
		{
			id: 'surprise-white',
			type: 'question',
			title: 'Where did white come from?',
			hint: 'A white flower needs two small letters. Where did each one come from?',
			board: [
				'Two purple pea plants have a young plant with white flowers. What genes do the parents have?'
			],
			options: ['Both are Pp', 'Both are PP', 'One is PP, one is Pp', 'One is PP, one is pp'],
			answer: 0,
			why: 'A white plant is pp: it got one p from each parent. The parents are purple, so each also has a P. That is how a trait can be hidden and then show up in the children.'
		},
		{
			id: 'four-seeds',
			type: 'mistake',
			title: 'Find the wrong line',
			hint: 'Do the boxes tell what must happen, or what may happen?',
			problem: 'Two Pp plants.\nSomeone plants 4 of their seeds.',
			lines: [
				'Parents give P or p.',
				'Boxes: PP, Pp, Pp, pp',
				'1 of 4 boxes is white.',
				'So exactly 1 plant will be white.'
			],
			answer: 3,
			fix: 'So about 1 in 4 is white when there are many plants.',
			why: 'Each seed has its own chance of 1 in 4. From 4 seeds you may get no white plant, or two. With hundreds of seeds, the number gets close to 1 in 4.'
		}
	]
} satisfies Lesson;
