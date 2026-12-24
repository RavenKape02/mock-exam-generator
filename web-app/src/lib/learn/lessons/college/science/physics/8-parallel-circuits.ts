import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/8-parallel-circuits',
	steps: [
		{
			id: 'what-is-shared',
			type: 'card',
			title: 'What stays the same?',
			picture: {
				alt: 'A battery and two lamps in parallel. Each lamp has its own path between the top wire and the bottom wire.',
				draw: [
					{
						line: [
							[14, 46],
							[14, 20],
							[80, 20],
							[80, 41]
						]
					},
					{
						line: [
							[14, 53],
							[14, 80],
							[80, 80],
							[80, 59]
						]
					},
					{
						line: [
							[6, 46],
							[22, 46]
						]
					},
					{
						line: [
							[10, 53],
							[18, 53]
						]
					},
					{
						line: [
							[48, 20],
							[48, 41]
						]
					},
					{
						line: [
							[48, 59],
							[48, 80]
						]
					},
					{ circle: [48, 50, 9] },
					{ circle: [80, 50, 9] },
					{
						line: [
							[41.6, 43.6],
							[54.4, 56.4]
						]
					},
					{
						line: [
							[54.4, 43.6],
							[41.6, 56.4]
						]
					},
					{
						line: [
							[73.6, 43.6],
							[86.4, 56.4]
						]
					},
					{
						line: [
							[86.4, 43.6],
							[73.6, 56.4]
						]
					}
				]
			},
			body: [
				'Start each circuit with one question: what do the parts have in common?',
				'In **series** there is one path. The **current** is the same, and the voltages add up.',
				'In **parallel**, as here, each part joins the same two wires. The **voltage** is the same, and the currents add up.'
			],
			board: ['series: same I, add V', 'parallel: same V, add I']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: two paths',
			hint: 'Each lamp gets the full 12 V. So use I = V ÷ R for each path alone.',
			problem: 'Lamps of 4 Ω and 6 Ω\nin parallel on 12 V',
			lines: [
				{ text: '4 Ω lamp: 12 ÷ 4 = 3 A', note: 'I = V ÷ R' },
				{ text: '6 Ω lamp: 12 ÷ 6 = 2 A', note: 'The same 12 V again' },
				{ text: 'total I = 3 + 2 = 5 A', note: 'The battery feeds both paths' },
				{ text: 'total R = 12 ÷ 5 = 2.4 Ω', note: 'Less than either lamp alone' }
			]
		},
		{
			id: 'why-smaller',
			type: 'card',
			title: 'More paths, less resistance',
			body: [
				'One more path is like one more door in a crowded hall: more can get through. So the total resistance in parallel is always **smaller than the smallest** one.',
				'To find it, add the upside-down values. Then turn the result over.',
				'For just two parts there is a short way: multiply, then divide by the sum.'
			],
			board: ['1/R = 1/R₁ + 1/R₂', 'two only:\nR = R₁ · R₂ ÷ (R₁ + R₂)']
		},
		{
			id: 'more-lamps',
			type: 'slider',
			title: 'Bring it down to 4 ohms',
			hint: 'What does the second lamp do to the total? And the third?',
			scene: 'level',
			params: {
				input: 'Lamps in parallel',
				inputUnit: '',
				output: 'Total resistance',
				outputUnit: 'ohms',
				rule: 'inverse',
				k: 24
			},
			label: 'Lamps of 24 ohms each',
			min: 1,
			max: 12,
			step: 1,
			start: 1,
			accept: { values: [6] },
			why: 'Six equal paths let through six times the current, so the resistance is 24 ÷ 6 = 4 ohms. In series the same six lamps would have 144 ohms.'
		},
		{
			id: 'two-resistors',
			type: 'solve',
			title: 'Now use the short way',
			problem: '10 Ω and 15 Ω\nin parallel on 18 V',
			lines: [
				{
					text: 'total R = 6 Ω',
					note: '150 ÷ 25',
					ask: {
						options: ['total R = 25 Ω', 'total R = 12.5 Ω', 'total R = 6 Ω', 'total R = 150 Ω'],
						answer: 2,
						hint: 'Multiply the two, then divide by their sum. Is the result smaller than 10?',
						why: '10 · 15 = 150, and 150 ÷ 25 = 6. The answer 25 is for series, and 12.5 is just the middle. Both are more than 10, so they cannot be right.'
					}
				},
				{
					text: 'total I = 3 A',
					note: '18 ÷ 6',
					ask: {
						options: ['total I = 3 A', 'total I = 1.8 A', 'total I = 108 A', 'total I = 0.72 A'],
						answer: 0,
						hint: 'Use I = V ÷ R with the total resistance.',
						why: '18 ÷ 6 = 3. Check it path by path: 18 ÷ 10 = 1.8 and 18 ÷ 15 = 1.2, and 1.8 + 1.2 = 3.'
					}
				}
			]
		},
		{
			id: 'both-kinds',
			type: 'solve',
			title: 'Both kinds in one circuit',
			picture: {
				alt: 'A 24 V battery. The current first goes through 4 Ω. Then it splits into two paths, one with 6 Ω and one with 12 Ω.',
				draw: [
					{
						line: [
							[8, 46],
							[8, 20],
							[22, 20]
						]
					},
					{
						line: [
							[22, 15],
							[40, 15],
							[40, 25],
							[22, 25]
						],
						closed: true
					},
					{
						line: [
							[40, 20],
							[82, 20],
							[82, 41]
						]
					},
					{
						line: [
							[8, 53],
							[8, 80],
							[82, 80],
							[82, 59]
						]
					},
					{
						line: [
							[0, 46],
							[16, 46]
						]
					},
					{
						line: [
							[4, 53],
							[12, 53]
						]
					},
					{
						line: [
							[51, 20],
							[51, 41]
						]
					},
					{
						line: [
							[51, 59],
							[51, 80]
						]
					},
					{
						line: [
							[46, 41],
							[56, 41],
							[56, 59],
							[46, 59]
						],
						closed: true
					},
					{
						line: [
							[77, 41],
							[87, 41],
							[87, 59],
							[77, 59]
						],
						closed: true
					},
					{ label: '24 V', at: [26, 50] },
					{ label: '4 Ω', at: [31, 7] },
					{ label: '6 Ω', at: [64, 50] },
					{ label: '12 Ω', at: [99, 50] }
				]
			},
			problem: 'Find the current\nthat leaves the battery.',
			lines: [
				{
					text: 'the pair: 4 Ω',
					note: '6 · 12 ÷ (6 + 12)',
					ask: {
						options: ['the pair: 18 Ω', 'the pair: 4 Ω', 'the pair: 9 Ω', 'the pair: 0.25 Ω'],
						answer: 1,
						hint: 'Start with the two parallel paths. Multiply, then divide by the sum.',
						why: '72 ÷ 18 = 4. The 0.25 is 1/6 + 1/12, which you must still turn over. The 18 would be for series.'
					}
				},
				{ text: 'total R = 4 + 4 = 8 Ω', note: 'The pair is in series with the 4 Ω' },
				{
					text: 'I = 3 A',
					note: '24 ÷ 8',
					ask: {
						options: ['I = 6 A', 'I = 1.1 A', 'I = 2 A', 'I = 3 A'],
						answer: 3,
						hint: 'The battery sees one resistance for the whole circuit. Which one?',
						why: '24 ÷ 8 = 3. For 6 A you use only one of the 4 Ω, and 1.1 comes from adding all three: 4 + 6 + 12 = 22.'
					}
				}
			]
		},
		{
			id: 'one-more',
			type: 'sort',
			title: 'Add one lamp in parallel',
			hint: 'The battery keeps its voltage. Do the old lamps notice the new path at all?',
			groups: ['Goes up', 'Goes down', 'Stays the same'],
			items: [
				{ text: 'Total current', group: 0 },
				{ text: 'Voltage on each lamp', group: 2 },
				{ text: 'Total resistance', group: 1 },
				{ text: 'Current in an old lamp', group: 2 },
				{ text: 'Total power used', group: 0 },
				{ text: 'Light of an old lamp', group: 2 }
			],
			why: 'Each old lamp still has its own path and the full voltage, so nothing changes for it. The battery must feed one more path, so it gives more current and more power.'
		},
		{
			id: 'power',
			type: 'card',
			title: 'Power and your bill',
			body: [
				'**Power** (P) is the energy used each second, in watts. The voltage at home stays at about 220 to 230 V, so more power means more current.',
				'The meter counts **kilowatt-hours** (kWh): kilowatts times hours. The bill is kWh times the price of one kWh.'
			],
			board: ['P = V · I', 'kWh = watts · hours\n÷ 1,000']
		},
		{
			id: 'fan',
			type: 'solve',
			title: 'A fan for a month',
			problem: 'A 60 W fan runs 10 hours\na night for 30 nights.\n1 kWh costs ₱12.',
			lines: [
				{ text: '10 · 30 = 300 hours', note: 'All the time it runs' },
				{
					text: 'energy = 18 kWh',
					note: '60 · 300 ÷ 1,000',
					ask: {
						options: [
							'energy = 0.6 kWh',
							'energy = 18,000 kWh',
							'energy = 18 kWh',
							'energy = 5 kWh'
						],
						answer: 2,
						hint: 'First turn 60 W into kilowatts.',
						why: '60 W is 0.06 kW, and 0.06 · 300 = 18. The 18,000 is in watt-hours, and 0.6 is only one night.'
					}
				},
				{
					text: 'cost = ₱216',
					note: '18 · 12',
					ask: {
						options: ['cost = ₱216', 'cost = ₱1.50', 'cost = ₱7.20', 'cost = ₱720'],
						answer: 0,
						hint: 'Each of the kilowatt-hours costs ₱12.',
						why: '18 · 12 = 216. ₱7.20 is the cost of one night, and ₱1.50 comes from dividing.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Read the left side of each line closely. What does it stand for?',
			problem: '3 Ω and 6 Ω are in parallel.\nFind the total resistance.',
			lines: ['1/R = 1/3 + 1/6', '1/R = 2/6 + 1/6', '1/R = 3/6 = 1/2', 'R = 1/2 Ω'],
			answer: 3,
			fix: 'R = 2 Ω',
			why: '1/2 is 1/R, not R, so turn it over: R = 2 Ω. The short way agrees: 18 ÷ 9 = 2.'
		},
		{
			id: 'one-goes-out',
			type: 'question',
			title: 'One lamp burns out',
			hint: 'Look at the two lamps that are left. Did their voltage change?',
			board: ['Three equal lamps are in parallel. Each takes 2 A. One burns out. What now?'],
			options: [
				'All dark, 0 A in total',
				'Two lit as before, 4 A in total',
				'Two lit but brighter, 6 A in total',
				'Two lit but dimmer, 4 A in total'
			],
			answer: 1,
			why: 'The other two keep their own paths and the full voltage, so each still takes 2 A: 4 A in all. All would go dark only in series.'
		},
		{
			id: 'extension-cord',
			type: 'question',
			title: 'Is this cord safe?',
			hint: 'Outlets are in parallel. Find the current of each appliance with I = P ÷ V.',
			board: [
				'A cord for at most 10 A on 220 V feeds an iron (1,100 W), a rice cooker (660 W) and a kettle (1,540 W).'
			],
			options: [
				'Yes, it carries 5 A',
				'Yes, it carries 7 A',
				'No, it carries 12 A',
				'No, it carries 15 A'
			],
			answer: 3,
			why: '5 + 3 + 7 = 15 A all pass through the one cord, so it gets hot and may start a fire. In parallel the currents add up. Looking only at the biggest one, 7 A, is the dangerous mistake.'
		}
	]
} satisfies Lesson;
