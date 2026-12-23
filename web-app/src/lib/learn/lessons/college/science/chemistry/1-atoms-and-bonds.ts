import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/1-atoms-and-bonds',
	steps: [
		{
			id: 'shells',
			type: 'card',
			title: 'Count the outer electrons',
			picture: {
				alt: 'A sodium atom. Around the center are three rings. The inner ring has 2 electrons, the middle ring has 8, and the outer ring has 1.',
				draw: [
					{ circle: [50, 50, 20], soft: true },
					{ circle: [50, 50, 32], soft: true },
					{ circle: [50, 50, 44], soft: true },
					{ label: '11+', at: [50, 50] },
					{ circle: [50, 30, 2.5], filled: true },
					{ circle: [50, 70, 2.5], filled: true },
					{ circle: [82, 50, 2.5], filled: true },
					{ circle: [72.6, 27.4, 2.5], filled: true },
					{ circle: [50, 18, 2.5], filled: true },
					{ circle: [27.4, 27.4, 2.5], filled: true },
					{ circle: [18, 50, 2.5], filled: true },
					{ circle: [27.4, 72.6, 2.5], filled: true },
					{ circle: [50, 82, 2.5], filled: true },
					{ circle: [72.6, 72.6, 2.5], filled: true },
					{ circle: [94, 50, 2.5], filled: true }
				]
			},
			body: [
				'The number of **protons** names the atom: 11 protons is always sodium. An atom has as many electrons as protons.',
				'Electrons fill rings from the inside. In the first 20 elements the rings take 2, then 8, then 8. So sodium has 2, 8 and 1.',
				'The **outer electrons** decide how an atom bonds. Sodium has 1.'
			]
		},
		{
			id: 'chlorine',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Chlorine has 17 electrons. How many are in its outer ring?',
			back: '7',
			note: '2 + 8 = 10, and 17 − 10 = 7. One more would make a full ring of 8.'
		},
		{
			id: 'bonds',
			type: 'card',
			title: 'Atoms want a full ring',
			body: [
				'Most atoms bond so that they end up with 8 outer electrons. Hydrogen needs only 2.',
				'A **metal** has few outer electrons and gives them away. A nonmetal takes them. Now one is + and one is −, and they attract: an **ionic** bond.',
				'Two **nonmetals** both need more, so they share pairs of electrons: a **covalent** bond.'
			],
			board: ['metal + nonmetal:\nionic', 'nonmetal + nonmetal:\ncovalent']
		},
		{
			id: 'fill-oxygen',
			type: 'slider',
			title: 'Fill 3 oxygen atoms',
			hint: 'Oxygen has 6 outer electrons. How many does one atom need, and how many do three need?',
			scene: 'level',
			params: {
				input: 'Aluminum atoms',
				inputUnit: '',
				output: 'Electrons given',
				outputUnit: '',
				rule: 'direct',
				k: 3
			},
			label: 'Aluminum atoms',
			min: 0,
			max: 6,
			step: 1,
			start: 0,
			accept: { values: [2] },
			why: 'Each oxygen needs 2, so three need 6. Each aluminum gives 3, so two atoms are enough. That is why the formula is Al_2O_3.'
		},
		{
			id: 'sort-bonds',
			type: 'sort',
			title: 'Ionic or covalent?',
			hint: 'Is one of the two elements a metal? Sodium, calcium, magnesium and iron are metals.',
			groups: ['Ionic', 'Covalent'],
			items: [
				{ text: 'Table salt, NaCl', group: 0 },
				{ text: 'Water, H_2O', group: 1 },
				{ text: 'Carbon dioxide, CO_2', group: 1 },
				{ text: 'Rust, Fe_2O_3', group: 0 },
				{ text: 'Ammonia, NH_3', group: 1 },
				{ text: 'Quicklime, CaO', group: 0 }
			],
			why: 'Na, Fe and Ca are metals and give electrons away. H, C, N and O are nonmetals, so together they share. Oxygen is in both groups: its partner decides.'
		},
		{
			id: 'isotopes',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Carbon-12, carbon-14:\nboth are carbon.\nWhat is different?',
			back: 'The number of neutrons',
			note: 'Both have 6 protons. The number in the name is protons plus neutrons, so they have 6 and 8 neutrons. Such atoms are called isotopes.'
		},
		{
			id: 'ion-charge',
			type: 'question',
			title: 'What is its charge?',
			hint: 'Each proton is + and each electron is −. Which are there more of?',
			board: ['A magnesium particle has 12 protons, 12 neutrons and 10 electrons.'],
			options: ['2−', '2+', '10−', '14+'],
			answer: 1,
			why: 'The 10 electrons cancel 10 of the protons, and 2 protons are left over. Neutrons have no charge. An atom that loses electrons becomes positive.'
		},
		{
			id: 'calcium-chloride',
			type: 'question',
			title: 'What is the formula?',
			hint: 'How many electrons does one calcium atom give? How many can one chlorine atom take?',
			board: ['Calcium has 2 outer electrons.', 'Chlorine has 7.'],
			options: ['CaCl', 'Ca_2Cl', 'Ca_2Cl_7', 'CaCl_2'],
			answer: 3,
			why: 'Calcium gives 2, but each chlorine has room for only 1. So one calcium needs two chlorine atoms. Ca_2Cl_7 just copies the outer electrons.'
		},
		{
			id: 'like-sodium',
			type: 'question',
			title: 'Which acts like sodium?',
			hint: 'Fill the rings of each one: 2, 8, 8. Compare the outer ring.',
			board: ['Sodium is element 11. Which element reacts in the same way?'],
			options: ['Element 10', 'Element 12', 'Element 19', 'Element 17'],
			answer: 2,
			why: 'Element 19 has 2, 8, 8 and 1: one outer electron, like sodium. It is potassium. Elements 10 and 12 are the neighbors of sodium, but they have 8 and 2 outer electrons.'
		},
		{
			id: 'methane',
			type: 'question',
			title: 'How many hydrogens?',
			hint: 'How many electrons is carbon short of 8? Each hydrogen shares one with it.',
			board: [
				'Carbon has 6 electrons. Hydrogen has 1. How many hydrogen atoms bond to one carbon atom?'
			],
			options: ['4', '2', '6', '8'],
			answer: 0,
			why: 'Carbon has 2 and 4, so it needs 4 more. Each hydrogen brings one electron to share: CH_4. The 6 counts all the electrons of carbon, not the outer ones.'
		}
	]
} satisfies Lesson;
