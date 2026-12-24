import type { DrawPart, Lesson } from '#lib/learn/types.js';

/** The tall columns of the table, periods 1 to 4, with a dot for each element that has no name here. */
const table = (...marks: [symbol: string, column: number, period: number][]): DrawPart[] => {
	const at = (column: number, period: number): [number, number] => [
		10 + column * 10.5,
		8 + period * 19
	];
	const parts: DrawPart[] = [];
	for (let column = 1; column <= 8; column++) {
		parts.push({ label: String(column), at: at(column, 0), soft: true });
	}
	for (let period = 1; period <= 4; period++) {
		parts.push({ label: String(period), at: at(0, period), soft: true });
		for (let column = 1; column <= 8; column++) {
			// Period 1 has only hydrogen and helium.
			if (period === 1 && column > 1 && column < 8) continue;
			const mark = marks.find(([, c, p]) => c === column && p === period);
			const [x, y] = at(column, period);
			parts.push(
				mark ? { label: mark[0], at: [x, y] } : { circle: [x, y, 1], filled: true, soft: true }
			);
		}
	}
	return parts;
};

export default {
	id: 'college/science/chemistry/5-periodic-table',
	steps: [
		{
			id: 'map',
			type: 'card',
			title: 'The table is a map',
			picture: {
				alt: 'The tall columns of the periodic table. Across the top are the numbers 1 to 8, and down the side are the periods 1 to 4. Sodium, Na, is in column 1 and period 3. Oxygen, O, is in column 6 and period 2.',
				draw: table(['Na', 1, 3], ['O', 6, 2])
			},
			body: [
				'A row is a **period**. Its number tells how many electron shells the atom has: sodium, Na, has 3.',
				'A column is a **group**. Its atoms have the same number of outer electrons, or **valence electrons**: the number on top here. So they react alike.',
				'The groups are numbered 1 to 18. For groups 13 to 18, drop the 1: oxygen is in group 16 and has 6. Only helium is different, with 2.'
			]
		},
		{
			id: 'next-atom',
			type: 'pattern',
			title: 'Which atom comes next?',
			hint: 'Read across a row, then down a column. What changes, and what stays?',
			columns: 3,
			frames: [
				{ alt: 'Electrons in the shells: 2, 1', text: '2, 1' },
				{ alt: 'Electrons in the shells: 2, 2', text: '2, 2' },
				{ alt: 'Electrons in the shells: 2, 3', text: '2, 3' },
				{ alt: 'Electrons in the shells: 2, 8, 1', text: '2, 8, 1' },
				{ alt: 'Electrons in the shells: 2, 8, 2', text: '2, 8, 2' },
				null
			],
			options: [
				{ alt: 'Electrons in the shells: 2, 9, 2', text: '2, 9, 2' },
				{ alt: 'Electrons in the shells: 2, 8, 3', text: '2, 8, 3' },
				{ alt: 'Electrons in the shells: 2, 8, 8', text: '2, 8, 8' },
				{ alt: 'Electrons in the shells: 2, 3, 8', text: '2, 3, 8' }
			],
			answer: 1,
			why: 'Across a period, each atom gets one more outer electron. Down a group, each atom gets one more shell and keeps its outer count. This one is aluminum, below boron.'
		},
		{
			id: 'sulfur',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'Sulfur is in period 3 and group 16. How many shells and outer electrons does it have?',
			back: '3 shells and 6 outer electrons',
			note: 'Its shells hold 2, 8 and 6. That makes 16 electrons, so sulfur is also element 16.'
		},
		{
			id: 'size',
			type: 'card',
			title: 'Which atoms are larger?',
			picture: {
				alt: 'Three atoms drawn to scale. Sodium, Na, is on the left. Chlorine, Cl, from the same period, is on the right and smaller. Potassium, K, is below sodium and larger.',
				draw: [
					{ circle: [25, 24, 16.6] },
					{ circle: [76, 24, 10.2] },
					{ circle: [25, 70, 20.3] },
					{ label: 'Na', at: [25, 24] },
					{ label: 'Cl', at: [76, 24] },
					{ label: 'K', at: [25, 70] },
					{ label: 'across: smaller', at: [66, 45], soft: true },
					{ label: 'down: larger', at: [74, 70], soft: true }
				]
			},
			body: [
				'**Down** a group, each atom has one more shell, so it is larger.',
				'**Across** a period, the number of shells stays the same, but there are more protons. A stronger center pulls the same shells in, so the atom is smaller.'
			],
			board: ['largest: bottom left', 'smallest: top right']
		},
		{
			id: 'watch-size',
			type: 'solve',
			title: 'Watch: order three atoms',
			hint: 'Compare the rows first. In the same row, look left and right.',
			picture: {
				alt: 'The table with three elements marked. Mg is in column 2, period 3. Cl is in column 7, period 3. K is in column 1, period 4.',
				draw: table(['Mg', 2, 3], ['Cl', 7, 3], ['K', 1, 4])
			},
			problem: 'Mg, Cl, K\nfrom largest to smallest',
			lines: [
				{ text: 'K is the largest', note: 'Lowest row and farthest left' },
				{ text: 'Mg is larger than Cl', note: 'Same row, and Mg is farther left' },
				{ text: 'K, Mg, Cl', note: 'Put them together' }
			]
		},
		{
			id: 'hold',
			type: 'card',
			title: 'Small atoms hold on tight',
			body: [
				'In a small atom the outer electrons are close to the center, so they are held tightly.',
				'**Ionization energy** is the energy needed to take one electron away. **Electronegativity** is how strongly an atom pulls on the electrons it shares in a bond.',
				'Both go the opposite way from size: they grow toward the **top right**. Fluorine pulls the hardest in a bond. Noble gases hold tightest of all, but they rarely bond.'
			],
			board: ['larger atom:\nloses electrons easily', 'smaller atom:\nholds and pulls']
		},
		{
			id: 'order-energy',
			type: 'solve',
			title: 'Order the ionization energy',
			picture: {
				alt: 'The table with three elements marked. F is in column 7, period 2. Na is in column 1, period 3. P is in column 5, period 3.',
				draw: table(['F', 7, 2], ['Na', 1, 3], ['P', 5, 3])
			},
			problem: 'F, Na, P\nfrom lowest to highest',
			lines: [
				{
					text: 'Na is the lowest',
					note: 'It is the largest atom of the three',
					ask: {
						options: ['Na is the lowest', 'F is the lowest', 'P is the lowest'],
						answer: 0,
						hint: 'Which of the three atoms is the largest? How well does it hold its outer electron?',
						why: 'Na is farthest to the left, so it is the largest and gives up its one outer electron easily. F is small and holds on: it is the highest.'
					}
				},
				{
					text: 'Na, P, F',
					note: 'F is higher up and farther right than P',
					ask: {
						options: ['F, P, Na', 'P, Na, F', 'Na, F, P', 'Na, P, F'],
						answer: 3,
						hint: 'Now compare P and F. Which one is nearer to the top right corner?',
						why: 'The energy grows toward the top right, and F is nearest to it. F, P, Na is the order by size, which goes the opposite way.'
					}
				}
			]
		},
		{
			id: 'families',
			type: 'card',
			title: 'Meet the families',
			body: [
				'Group 1, the **alkali metals**: soft metals that lose 1 electron and react with water. Lower ones react faster, because the electron is farther away.',
				'Group 17, the **halogens**: they need 1 electron. Upper ones react faster, because small atoms pull harder. Group 18, the **noble gases**, hardly react.',
				'Group 2, the **alkaline earth metals**, lose 2 electrons. The **transition metals** in the middle, like iron and copper, often make more than one kind of ion.'
			]
		},
		{
			id: 'sort-families',
			type: 'sort',
			title: 'Which family is it?',
			hint: 'Ask what each one does with electrons: lose one, take one, or leave things as they are.',
			groups: ['Alkali metals', 'Halogens', 'Noble gases'],
			items: [
				{ text: 'Glows in a sign, never burns', group: 2 },
				{ text: 'Makes 1− ions', group: 1 },
				{ text: 'Soft, and fizzes in water', group: 0 },
				{ text: 'Has 7 outer electrons', group: 1 },
				{ text: 'Makes 1+ ions', group: 0 },
				{ text: 'Has a full outer shell', group: 2 }
			],
			why: 'With 1 outer electron, losing it is easiest: 1+. With 7, taking one is easiest: 1−. A full shell has no reason to change, so the gas in a neon sign does not burn.'
		},
		{
			id: 'big-jump',
			type: 'question',
			title: 'Which group is it in?',
			hint: 'Between which two numbers is the big jump? What does it say about that electron?',
			board: [
				'Energy to take away the electrons of one element, in kJ/mol:',
				'1st: 740\n2nd: 1,450\n3rd: 7,730'
			],
			options: ['Group 1', 'Group 13', 'Group 2', 'Group 17'],
			answer: 2,
			why: 'Two electrons leave easily. The third needs five times as much, because it comes from a full inner shell. So the outer shell had 2. It is magnesium.'
		},
		{
			id: 'same-electrons',
			type: 'question',
			title: 'Which ion is the largest?',
			hint: 'The electrons are the same in all four. What is not the same in the center?',
			board: [
				'All four have 10 electrons in 2 shells.',
				'Protons: O has 8, F has 9, Na has 11 and Mg has 12.'
			],
			options: ['Mg^{2+}', 'O^{2−}', 'Na^{+}', 'F^{−}'],
			answer: 1,
			why: 'O^{2−} has only 8 protons to hold 10 electrons, so they spread out the most. Mg^{2+} has 12 protons and is the smallest. More protons do not make it larger here.'
		},
		{
			id: 'most-violent',
			type: 'question',
			title: 'Which reacts the most?',
			hint: 'A metal reacts by losing electrons. Which of these loses one most easily?',
			board: [
				'Four metals are dropped in water.',
				'Group 1, top to bottom:\nLi, Na, K',
				'Mg stands to the right of Na.'
			],
			options: ['Lithium', 'Magnesium', 'Sodium', 'Potassium'],
			answer: 3,
			why: 'Potassium has the most shells, so its outer electron is far away and leaves easily. Halogens go the other way: there the small ones at the top react the most.'
		}
	]
} satisfies Lesson;
