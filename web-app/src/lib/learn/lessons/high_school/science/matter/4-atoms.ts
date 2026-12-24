import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/matter/4-atoms',
	steps: [
		{
			id: 'inside',
			type: 'card',
			title: 'Three parts of an atom',
			picture: {
				alt: 'A model of a lithium atom. In the center, 3 plus signs and 4 empty circles are close together. Around them, on two rings, are 3 dots.',
				draw: [
					{ circle: [50, 50, 32], soft: true },
					{ circle: [50, 50, 45], soft: true },
					{ circle: [50, 50, 7] },
					{ circle: [64, 50, 7] },
					{ circle: [57, 62.1, 7] },
					{ circle: [43, 62.1, 7] },
					{ circle: [36, 50, 7] },
					{ circle: [43, 37.9, 7] },
					{ circle: [57, 37.9, 7] },
					{ label: '+', at: [50, 50] },
					{ label: '+', at: [64, 50] },
					{ label: '+', at: [43, 37.9] },
					{ circle: [50, 18, 3.5], filled: true },
					{ circle: [50, 82, 3.5], filled: true },
					{ circle: [95, 50, 3.5], filled: true }
				]
			},
			body: [
				'The center of an atom is the **nucleus**. It holds **protons**, which have a + charge, and **neutrons**, which have no charge. In the picture, the neutrons are the empty circles.',
				'Around it move the **electrons**, the dots on the rings. Each has a − charge and almost no mass.',
				'In a real atom the electrons are much farther out. If the nucleus were a marble, the atom would be bigger than a football field.'
			]
		},
		{
			id: 'who-am-i',
			type: 'sort',
			title: 'Which part is it?',
			hint: 'Two parts are in the center. Only one of these two has a charge.',
			groups: ['Proton', 'Neutron', 'Electron'],
			items: [
				{ text: 'Moves around the center', group: 2 },
				{ text: 'Has a + charge', group: 0 },
				{ text: 'Has no charge', group: 1 },
				{ text: 'By far the lightest', group: 2 },
				{ text: 'Pulls electrons in', group: 0 },
				{ text: 'Has a − charge', group: 2 }
			],
			why: 'Plus and minus pull on each other, so the protons hold the electrons. A trick for the names: **p**roton is **p**ositive, **neutr**on is **neutr**al.'
		},
		{
			id: 'two-numbers',
			type: 'card',
			title: 'Two numbers tell it all',
			body: [
				'The **atomic number** is the number of protons. It names the element: 6 protons is always carbon, 8 is always oxygen.',
				'The **mass number** counts the heavy parts, so it is protons plus neutrons. Electrons are too light to count.',
				'An atom is **neutral**: its + and − charges cancel. So it has as many electrons as protons.'
			],
			board: ['atomic number = protons', 'mass number =\nprotons + neutrons']
		},
		{
			id: 'watch-sodium',
			type: 'solve',
			title: 'Watch: an atom of sodium',
			hint: 'Start with the protons. The other two parts come from them.',
			problem: 'Sodium: atomic number 11,\nmass number 23.\nHow many of each part?',
			lines: [
				{ text: '11 protons', note: 'The atomic number' },
				{ text: '11 electrons', note: 'An atom is neutral, so + equals −' },
				{ text: '23 − 11 = 12 neutrons', note: 'Take the protons from the mass number' }
			]
		},
		{
			id: 'aluminum',
			type: 'solve',
			title: 'Now an atom of aluminum',
			problem: 'Aluminum:\natomic number 13,\nmass number 27.',
			lines: [
				{
					text: '14 neutrons',
					note: 'What is left in the nucleus',
					ask: {
						options: ['14 neutrons', '27 neutrons', '40 neutrons'],
						answer: 0,
						hint: 'The 27 counts two kinds of parts. How many of them are protons?',
						why: 'The mass number is protons and neutrons together: 27 − 13 = 14. You get 40 if you add the two numbers, but the protons are already in the 27.'
					}
				},
				{
					text: '13 electrons',
					note: 'The atom is neutral',
					ask: {
						options: ['14 electrons', '27 electrons', '13 electrons'],
						answer: 2,
						hint: 'Which part has the charge that electrons must cancel?',
						why: 'The 13 plus charges need 13 minus charges. Neutrons have no charge, so the 14 does not matter here.'
					}
				}
			]
		},
		{
			id: 'ions',
			type: 'card',
			title: 'When an atom gets a charge',
			body: [
				'Atoms can lose or gain electrons. Then + and − do not cancel anymore, and we call it an **ion**.',
				'A sodium atom can lose one electron. Now it has 11 protons and 10 electrons, so one + is left over: its charge is 1+.',
				'Take care: an atom that loses electrons becomes **positive**. The protons stay where they are, so it is still sodium.'
			],
			board: ['11 protons: 11+', '10 electrons: 10−', 'left over: 1+']
		},
		{
			id: 'count-charge',
			type: 'sort',
			title: 'What is its charge?',
			hint: 'p is protons, n is neutrons, e is electrons. Which two do you compare?',
			groups: ['Positive', 'Neutral', 'Negative'],
			items: [
				{ text: '8 p, 8 n, 10 e', group: 2 },
				{ text: '12 p, 12 n, 10 e', group: 0 },
				{ text: '6 p, 8 n, 6 e', group: 1 },
				{ text: '9 p, 10 n, 10 e', group: 2 },
				{ text: '3 p, 4 n, 2 e', group: 0 },
				{ text: '15 p, 16 n, 15 e', group: 1 }
			],
			why: 'More protons: positive. More electrons: negative. The same number: neutral. The neutrons are there to trick you, because they never change the charge.'
		},
		{
			id: 'fluorine',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'A charge of 1− means one minus too many. What did the atom do to get it?',
			problem: 'Fluorine ion, charge 1−:\natomic number 9,\nmass number 19.',
			lines: [
				'9 protons',
				'19 − 9 = 10 neutrons',
				'9 − 1 = 8 electrons',
				'19 parts in the nucleus'
			],
			answer: 2,
			fix: '9 + 1 = 10 electrons',
			why: 'The minus in 1− is not “take one away”. It says that there is one more electron than protons. So the atom gained an electron.'
		},
		{
			id: 'count-parts',
			type: 'question',
			title: 'What is its mass number?',
			hint: 'Which parts are heavy enough to count? Where are they?',
			picture: {
				alt: 'A model of an atom. In the center, 4 plus signs and 5 empty circles are close together. Around them, on two rings, are 4 dots.',
				draw: [
					{ circle: [50, 50, 32], soft: true },
					{ circle: [50, 50, 45], soft: true },
					{ circle: [36, 37.9, 7] },
					{ circle: [50, 37.9, 7] },
					{ circle: [64, 37.9, 7] },
					{ circle: [29, 50, 7] },
					{ circle: [43, 50, 7] },
					{ circle: [57, 50, 7] },
					{ circle: [71, 50, 7] },
					{ circle: [43, 62.1, 7] },
					{ circle: [57, 62.1, 7] },
					{ label: '+', at: [36, 37.9] },
					{ label: '+', at: [64, 37.9] },
					{ label: '+', at: [43, 50] },
					{ label: '+', at: [57, 62.1] },
					{ circle: [50, 18, 3.5], filled: true },
					{ circle: [50, 82, 3.5], filled: true },
					{ circle: [5, 50, 3.5], filled: true },
					{ circle: [95, 50, 3.5], filled: true }
				]
			},
			options: ['4', '9', '5', '13'],
			answer: 1,
			why: 'The nucleus has 4 protons and 5 neutrons: 4 + 5 = 9. You get 13 if you add the electrons too. The 4 alone is the atomic number.'
		},
		{
			id: 'same-element',
			type: 'question',
			title: 'Which are one element?',
			hint: 'Only one kind of part names the element.',
			board: [
				'X: 6 protons, 6 neutrons',
				'Y: 6 protons, 8 neutrons',
				'Z: 7 protons, 7 neutrons',
				'Which two atoms are the same element?'
			],
			options: ['Y and Z', 'X and Z', 'None of them', 'X and Y'],
			answer: 3,
			why: 'X and Y both have 6 protons, so both are carbon. Y is only heavier. Y and Z have the same mass number, 14, but one more proton makes Z a different element.'
		},
		{
			id: 'rubbed-balloon',
			type: 'question',
			title: 'What happened here?',
			hint: 'Which part of an atom is on the outside and can move to another thing?',
			board: [
				'You rub a balloon on dry hair. Before, both were neutral. Now the balloon is negative. What happened?'
			],
			options: [
				'The balloon gained electrons',
				'The balloon lost protons',
				'The balloon gained neutrons',
				'The rubbing made new electrons'
			],
			answer: 0,
			why: 'Rubbing moves electrons from the hair to the balloon. None are made: the hair now has too few, so it is positive. Protons are held deep in the nucleus, and rubbing cannot move them.'
		}
	]
} satisfies Lesson;
