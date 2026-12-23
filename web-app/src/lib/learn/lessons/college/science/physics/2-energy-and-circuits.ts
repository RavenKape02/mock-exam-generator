import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/2-energy-and-circuits',
	steps: [
		{
			id: 'energy',
			type: 'card',
			title: 'Energy changes its form',
			body: [
				'Lift a ball and you store energy in it, because it is high up. Let it fall and that energy becomes motion.',
				'The total stays the same, even when friction turns a part into heat. So write the energy **before**, write the energy **after**, and make them equal.',
				'In the formulas, m is the mass, g is 10 m/s² on Earth, h is the height and v is the speed.'
			],
			board: ['height: mgh', 'motion: ½ mv^2']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: before and after',
			hint: 'At the top all the energy is height. At the bottom all of it is motion.',
			problem: 'A 2 kg ball falls 5 m.\nHow fast is it at the end?\ng = 10 m/s²',
			lines: [
				{ text: 'mgh = 2 · 10 · 5 = 100 J', note: 'Before: energy of height, in joules' },
				{ text: '½ · 2 · v^2 = 100', note: 'After: now it is all motion' },
				{ text: 'v^2 = 100', note: 'Half of 2 is 1' },
				{ text: 'v = 10 m/s', note: 'Take the square root' }
			]
		},
		{
			id: 'waves',
			type: 'card',
			title: 'A wave carries energy',
			body: [
				'Shake one end of a rope 3 times each second. The **frequency** is 3 hertz. Say each wave is 2 m long: that is the **wavelength**.',
				'Then 3 waves of 2 m pass each second, so the wave moves at 6 m/s.',
				'The rope itself does not travel with the wave. Only the energy does.'
			],
			board: ['speed =\nfrequency · wavelength']
		},
		{
			id: 'higher-note',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'You sing a note with twice the frequency. What happens to the wavelength?',
			back: 'It becomes half as long',
			note: 'The air sets the speed of sound, so the speed stays the same. If one number doubles, the other must halve.'
		},
		{
			id: 'circuits',
			type: 'card',
			title: 'Voltage pushes current',
			body: [
				'The battery pushes: that is the **voltage** (V), in volts (also V). What flows is the **current** (I), in amperes (A). What holds it back is the **resistance** (R), in ohms (Ω).',
				'In **series** there is one path, so the same current passes each lamp. The resistances add up, and the lamps share the voltage.',
				'In **parallel** each lamp has its own path and gets the full voltage.'
			],
			board: ['V = I · R', 'I = V ÷ R']
		},
		{
			id: 'three-amperes',
			type: 'slider',
			title: 'Let 3 amperes flow',
			hint: 'Move it and multiply the two numbers each time. What stays the same?',
			scene: 'level',
			params: {
				input: 'Resistance',
				inputUnit: 'ohms',
				output: 'Current',
				outputUnit: 'amperes',
				rule: 'inverse',
				k: 12
			},
			label: 'Resistance',
			min: 1,
			max: 12,
			step: 1,
			start: 12,
			accept: { values: [4] },
			why: 'Resistance times current is always 12 here, because the battery has 12 volts. 12 ÷ 4 = 3. Less resistance lets more current flow.'
		},
		{
			id: 'series',
			type: 'solve',
			title: 'Two lamps in one loop',
			hint: 'The current must pass both lamps. Which resistance does it meet?',
			problem: 'Lamps of 2 Ω and 4 Ω\nin series on 12 V',
			lines: [
				{ text: 'R = 2 + 4 = 6 Ω', note: 'One path, so the resistances add up' },
				{
					text: 'I = 2 A',
					note: '12 ÷ 6',
					ask: {
						options: ['I = 6 A', 'I = 3 A', 'I = 72 A', 'I = 2 A'],
						answer: 3,
						why: 'The current passes both lamps, so all 6 Ω hold it back: 12 ÷ 6 = 2. With 12 ÷ 2 = 6 or 12 ÷ 4 = 3 you count only one lamp.'
					}
				},
				{
					text: '4 Ω lamp: 8 V',
					note: '2 A · 4 Ω',
					ask: {
						options: ['4 Ω lamp: 12 V', '4 Ω lamp: 8 V', '4 Ω lamp: 6 V', '4 Ω lamp: 4 V'],
						answer: 1,
						hint: 'You know the current in this lamp and its resistance. Use V = I · R.',
						why: 'V = I · R = 2 · 4 = 8. The other lamp gets 2 · 2 = 4 V, and 8 + 4 = 12. They share the voltage, but not in equal parts.'
					}
				}
			]
		},
		{
			id: 'sort-circuits',
			type: 'sort',
			title: 'One path or many?',
			hint: 'Trace the current in your mind. If one lamp is taken out, can it still reach the others?',
			groups: ['Series', 'Parallel'],
			items: [
				{ text: 'One lamp out, all go dark', group: 0 },
				{ text: 'The outlets in a house', group: 1 },
				{ text: 'Unequal lamps, same current', group: 0 },
				{ text: 'Each lamp gets full voltage', group: 1 },
				{ text: 'A switch for each lamp', group: 1 },
				{ text: 'One more lamp dims the rest', group: 0 }
			],
			why: 'With one path, the same current passes all lamps, they share the voltage, and one break stops everything. At home each appliance has its own path, so you can turn off the TV and keep the light.'
		},
		{
			id: 'slide',
			type: 'question',
			title: 'How fast is the father?',
			hint: 'Write mgh = ½ mv^2 for each of them. Which letter is on both sides?',
			board: [
				'A child of 30 kg slides down a smooth water slide and reaches 8 m/s. Her father, 60 kg, goes next. Friction is very small.'
			],
			options: ['16 m/s', '4 m/s', '8 m/s', '11 m/s'],
			answer: 2,
			why: 'He starts with twice the energy, but he has twice the mass to move. The m cancels on both sides, so only the height matters.'
		},
		{
			id: 'radio',
			type: 'question',
			title: 'How long is one wave?',
			hint: 'Speed = frequency · wavelength. Which one is missing?',
			board: [
				'An FM station sends 100 million waves each second. Radio waves travel 300 million meters each second.'
			],
			options: ['3 m', '30 m', '$\\frac{1}{3}$ m', '200 m'],
			answer: 0,
			why: '100 million waves fill 300 million meters, so each one is 300 ÷ 100 = 3 m long. 1/3 comes from dividing the other way.'
		},
		{
			id: 'parallel-current',
			type: 'question',
			title: 'What leaves the battery?',
			hint: 'Find the current in one lamp first. How many volts does each lamp get?',
			board: ['Two lamps of 6 Ω are in parallel on a 12 V battery. Find the total current.'],
			options: ['1 A', '2 A', '3 A', '4 A'],
			answer: 3,
			why: 'Each lamp gets the full 12 V, so 12 ÷ 6 = 2 A flows in each path. The battery feeds both paths: 4 A. The answer 1 A is for the same lamps in series.'
		},
		{
			id: 'aircon',
			type: 'question',
			title: 'What does it cost?',
			hint: 'How many kWh does it use in one hour? Then in four?',
			board: ['A 1,500 W aircon runs for 4 hours. One kWh costs ₱15.', '1 kWh: 1,000 W for 1 hour'],
			options: ['₱22.50', '₱90', '₱60', '₱90,000'],
			answer: 1,
			why: '1.5 kW for 4 hours is 6 kWh, and 6 · 15 = ₱90. ₱22.50 is the cost of only one hour. ₱90,000 uses 6,000 watt-hours as if they were kWh.'
		}
	]
} satisfies Lesson;
