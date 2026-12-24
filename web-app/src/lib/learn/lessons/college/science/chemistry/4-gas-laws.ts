import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/chemistry/4-gas-laws',
	steps: [
		{
			id: 'hits',
			type: 'card',
			title: 'Pressure is many tiny hits',
			picture: {
				alt: 'Two cylinders closed by pistons, with 6 gas particles in each. In the right one the piston is pushed halfway down, so the same particles have half the space.',
				draw: [
					{
						line: [
							[8, 8],
							[8, 82],
							[44, 82],
							[44, 8]
						]
					},
					{
						line: [
							[56, 8],
							[56, 82],
							[92, 82],
							[92, 8]
						]
					},
					{
						line: [
							[8, 18],
							[44, 18]
						]
					},
					{
						line: [
							[26, 18],
							[26, 4]
						]
					},
					{
						line: [
							[56, 50],
							[92, 50]
						]
					},
					{
						line: [
							[74, 50],
							[74, 4]
						]
					},
					{ circle: [16, 30, 2.5], filled: true },
					{ circle: [35, 28, 2.5], filled: true },
					{ circle: [26, 44, 2.5], filled: true },
					{ circle: [14, 58, 2.5], filled: true },
					{ circle: [37, 62, 2.5], filled: true },
					{ circle: [24, 73, 2.5], filled: true },
					{ circle: [64, 58, 2.5], filled: true },
					{ circle: [77, 57, 2.5], filled: true },
					{ circle: [86, 65, 2.5], filled: true },
					{ circle: [72, 68, 2.5], filled: true },
					{ circle: [62, 74, 2.5], filled: true },
					{ circle: [82, 75, 2.5], filled: true },
					{ label: '4 L', at: [26, 93] },
					{ label: '2 L', at: [74, 93] }
				]
			},
			body: [
				'Gas particles fly around and hit the walls. All those hits together are the **pressure**.',
				'Press the same gas into half the space, and the walls are hit twice as often. The pressure doubles.',
				'This is **Boyle’s law**. It works when the temperature and the amount of gas stay the same.'
			],
			board: ['P_1V_1 = P_2V_2']
		},
		{
			id: 'syringe',
			type: 'slider',
			title: 'Squeeze it to 300 kPa',
			hint: 'At 12 mL the pressure is 100 kPa. How many times higher must it get?',
			scene: 'level',
			params: {
				input: 'Volume',
				inputUnit: 'mL',
				output: 'Pressure',
				outputUnit: 'kPa',
				rule: 'inverse',
				k: 1200
			},
			label: 'Air in a closed syringe',
			min: 3,
			max: 12,
			step: 1,
			start: 12,
			accept: { values: [4] },
			why: 'Three times the pressure needs a third of the volume: 12 ÷ 3 = 4 mL. Check with P × V: 100 × 12 = 300 × 4.'
		},
		{
			id: 'kelvin',
			type: 'card',
			title: 'Heat makes them faster',
			body: [
				'Hotter particles move faster and hit harder. If a piston can move, the gas pushes it out and **V** grows: **Charles’s law**. If the walls cannot move, **P** grows: **Gay-Lussac’s law**.',
				'Both need **kelvin** (K), which starts at absolute zero, the coldest there is. Celsius starts at the freezing point of water, so 20 °C is not twice as hot as 10 °C.'
			],
			board: [
				'K = °C + 273',
				'$\\frac{V_1}{T_1}$ = $\\frac{V_2}{T_2}$',
				'$\\frac{P_1}{T_1}$ = $\\frac{P_2}{T_2}$'
			]
		},
		{
			id: 'watch-piston',
			type: 'solve',
			title: 'Watch: heat a free piston',
			hint: 'Change to kelvin before anything else.',
			problem: '6 L of gas at 27 °C\nis heated to 77 °C.\nP stays the same.',
			lines: [
				{ text: 'T_1 = 300 K, T_2 = 350 K', note: 'Add 273 to both' },
				{ text: '$\\frac{6}{300}$ = $\\frac{V_2}{350}$', note: 'P is fixed, so use V over T' },
				{ text: 'V_2 = 6 × 350 ÷ 300 = 7 L', note: 'Hotter gas, more space: it makes sense' }
			]
		},
		{
			id: 'steel-tank',
			type: 'solve',
			title: 'A tank left in the sun',
			problem: 'A steel tank holds air at\n500 kPa and 27 °C.\nThe sun heats it to 57 °C.',
			lines: [
				{
					text: '$\\frac{500}{300}$ = $\\frac{P_2}{330}$',
					note: 'The volume is fixed: P over T, in kelvin',
					ask: {
						options: [
							'$\\frac{500}{27}$ = $\\frac{P_2}{57}$',
							'500 × 300 = P_2 × 330',
							'$\\frac{500}{300}$ = $\\frac{P_2}{330}$'
						],
						answer: 2,
						hint: 'Do P and T grow together, or does one fall when the other grows? And which unit does T need?',
						why: 'P and T grow together, so P over T stays the same. 27 and 57 are still in Celsius. Multiplying fits P and V, not P and T.'
					}
				},
				{
					text: 'P_2 = 550 kPa',
					note: '500 × 330 ÷ 300',
					ask: {
						options: ['P_2 = 550 kPa', 'P_2 = 455 kPa', 'P_2 = 1,056 kPa', 'P_2 = 530 kPa'],
						answer: 0,
						hint: 'Multiply both sides by 330.',
						why: 'The kelvin temperature grows by a tenth, so the pressure does too. 1,056 comes from Celsius. 455 would mean that heating lowers the pressure.'
					}
				}
			]
		},
		{
			id: 'what-is-fixed',
			type: 'sort',
			title: 'What stays the same?',
			hint: 'Can the gas change its size? Does its temperature change?',
			groups: ['Temperature', 'Pressure', 'Volume'],
			items: [
				{ text: 'A closed pump, pressed slowly', group: 0 },
				{ text: 'A spray can thrown in a fire', group: 2 },
				{ text: 'A balloon shrinks in the freezer', group: 1 },
				{ text: 'A sealed glass jar cools overnight', group: 2 },
				{ text: 'Warm gas lifts a free piston', group: 1 }
			],
			why: 'Metal and glass keep their size, so V is fixed. A balloon or a free piston moves until the pressure matches the air outside. Slow pressing leaves time for the heat to escape.'
		},
		{
			id: 'all-in-one',
			type: 'card',
			title: 'One formula for all of them',
			body: [
				'When P, V and T all change, use the **combined** gas law. Cross out whatever stays the same, and you get the three laws back.',
				'To find the amount of gas, use the **ideal gas law**. n is the number of moles, and R is 0.0821 when P is in atm, V in liters and T in kelvin.',
				'1 atm is the normal pressure of the air at sea level.'
			],
			board: ['$\\frac{P_1V_1}{T_1}$ = $\\frac{P_2V_2}{T_2}$', 'PV = nRT']
		},
		{
			id: 'weather-balloon',
			type: 'solve',
			title: 'A weather balloon rises',
			problem: '100 L at 100 kPa and 27 °C\nrises to 40 kPa and −33 °C.',
			lines: [
				{
					text: 'T_1 = 300 K, T_2 = 240 K',
					note: 'Kelvin first',
					ask: {
						options: [
							'T_1 = 300 K, T_2 = 306 K',
							'T_1 = 300 K, T_2 = 240 K',
							'T_1 = 246 K, T_2 = 306 K',
							'T_1 = 27 K, T_2 = −33 K'
						],
						answer: 1,
						hint: 'Add 273 to each one, and keep the minus sign.',
						why: '27 + 273 = 300 and −33 + 273 = 240. The air up there is colder, so T_2 must be the smaller one. Kelvin is never negative.'
					}
				},
				{
					text: '$\\frac{100 × 100}{300}$ = $\\frac{40 × V_2}{240}$',
					note: 'P times V, over T'
				},
				{
					text: 'V_2 = 200 L',
					note: '100 × 100 × 240 ÷ (300 × 40)',
					ask: {
						options: ['V_2 = 250 L', 'V_2 = 312.5 L', 'V_2 = 32 L', 'V_2 = 200 L'],
						answer: 3,
						hint: 'Multiply both sides by 240, then divide by 40.',
						why: 'Lower pressure alone would give 250 L. The cold takes a fifth of that away: 200 L. 312.5 has the two temperatures the wrong way around.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check the unit of every number that goes into the formula.',
			problem: 'How many moles are in\n24.6 L at 2 atm and 27 °C?',
			lines: [
				'n = PV ÷ RT',
				'PV = 2 × 24.6 = 49.2',
				'RT = 0.0821 × 27 = 2.2',
				'n = 49.2 ÷ 2.2 = 22'
			],
			answer: 2,
			fix: 'RT = 0.0821 × 300 = 24.6',
			why: 'T must be in kelvin. Then n = 49.2 ÷ 24.6 = 2 mol. Near room temperature and 1 atm, one mole fills about 24 L, so 22 mol is far too many.'
		},
		{
			id: 'not-double',
			type: 'question',
			title: 'What does the volume do?',
			hint: 'Write both temperatures in kelvin and compare them.',
			board: ['A gas under a free piston is heated from 20 °C to 40 °C.'],
			options: [
				'It doubles',
				'It grows by about 7%',
				'It grows by about 20%',
				'It shrinks by half'
			],
			answer: 1,
			why: '293 K to 313 K is only 20 more on 293, about 7%. The volume follows kelvin. 40 °C looks like twice 20 °C only because of where Celsius puts its zero.'
		},
		{
			id: 'diver-bubble',
			type: 'question',
			title: 'How big is the bubble?',
			hint: 'The temperature stays the same. How many times lower does the pressure get?',
			board: [
				'A diver 30 m down lets out a 5 mL bubble. The pressure there is 4 atm. At the surface it is 1 atm, and the water is equally warm.'
			],
			options: ['1.25 mL', '5 mL', '8 mL', '20 mL'],
			answer: 3,
			why: '4 × 5 = 1 × V_2, so V_2 is 20 mL. With less pressure around it, the gas spreads out. For the same reason, divers never hold their breath while going up.'
		},
		{
			id: 'why-pressure',
			type: 'question',
			title: 'Why does the pressure rise?',
			hint: 'Think of the particles. What does heat change about them?',
			board: ['A sealed steel tank of nitrogen is heated.'],
			options: [
				'Faster particles hit the walls harder',
				'Hot particles swell and need more room',
				'The heat makes new gas particles',
				'The tank squeezes the gas more tightly'
			],
			answer: 0,
			why: 'Heat makes the particles faster, so they hit harder and more often. Their number and their own size do not change. Only the space between them can grow, and here it cannot.'
		}
	]
} satisfies Lesson;
