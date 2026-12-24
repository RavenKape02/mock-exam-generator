import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/3-heat',
	steps: [
		{
			id: 'three-things',
			type: 'card',
			title: 'How much heat goes in?',
			body: [
				'Twice the water on the same flame takes twice as long to warm up. So does twice the rise in temperature. The material matters too.',
				'The **specific heat** (c) is the heat that 1 gram needs to get 1 °C warmer. Water needs 4.2 joules. Iron needs only about 0.45.',
				'ΔT means the **change** in temperature: end minus start.'
			],
			board: ['Q = mcΔT', 'heat = mass · c · change']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: water for coffee',
			hint: 'The heat depends on how far the temperature moves, not on where it ends.',
			problem: 'Heat 500 g of water\nfrom 30 °C to 100 °C.\nc = 4.2 J per g per °C',
			lines: [
				{ text: 'ΔT = 100 − 30 = 70 °C', note: 'End minus start' },
				{ text: 'Q = 500 · 4.2 · 70', note: 'Put m, c and ΔT in Q = mcΔT' },
				{ text: 'Q = 147,000 J', note: 'That is 147 kilojoules (kJ)' }
			]
		},
		{
			id: 'share-heat',
			type: 'slider',
			title: 'Warm it by just 5 °C',
			hint: 'The heat is the same each time. What happens to the rise when the water doubles?',
			scene: 'level',
			params: {
				input: 'Water',
				inputUnit: 'kg',
				output: 'Rise in temperature',
				outputUnit: '°C',
				rule: 'inverse',
				k: 20
			},
			label: 'Water that gets 84 kJ',
			min: 1,
			max: 10,
			step: 1,
			start: 1,
			accept: { values: [4] },
			why: '84 kJ warms 1 kg of water by 20 °C. Shared by 4 kg, it gives each kilogram only a quarter of that: 5 °C.'
		},
		{
			id: 'aluminum',
			type: 'solve',
			title: 'Now find the end',
			hint: 'You know Q, m and c. Which part of Q = mcΔT is missing?',
			problem: 'A 100 g aluminum lid\nat 25 °C takes in 900 J.\nc = 0.9 J per g per °C',
			lines: [
				{ text: '900 = 100 · 0.9 · ΔT', note: 'Put what you know in Q = mcΔT' },
				{
					text: 'ΔT = 10 °C',
					note: '900 ÷ 90',
					ask: {
						options: ['ΔT = 9 °C', 'ΔT = 8.1 °C', 'ΔT = 10 °C', 'ΔT = 90 °C'],
						answer: 2,
						why: '100 · 0.9 = 90, and 900 ÷ 90 = 10. With 9 you leave out the specific heat, and 8.1 multiplies by 0.9 when you should divide.'
					}
				},
				{
					text: 'End: 35 °C',
					note: '25 + 10',
					ask: {
						options: ['End: 35 °C', 'End: 10 °C', 'End: 15 °C', 'End: 25 °C'],
						answer: 0,
						hint: 'ΔT is a change. Where did the lid start?',
						why: 'The lid was at 25 °C and got 10 °C warmer. The 10 is only the change, not the temperature at the end.'
					}
				}
			]
		},
		{
			id: 'flat-parts',
			type: 'card',
			title: 'Heat with no rise',
			picture: {
				alt: 'A graph of temperature against heat for ice that becomes steam. The line rises, stays flat at 0 °C, rises again, then stays flat at 100 °C for longer.',
				draw: [
					{
						line: [
							[30, 8],
							[30, 90],
							[97, 90]
						],
						soft: true
					},
					{
						line: [
							[30, 84],
							[35, 70],
							[48, 70],
							[62, 30],
							[90, 30],
							[95, 18]
						]
					},
					{ label: '0 °C', at: [17, 70] },
					{ label: '100 °C', at: [14, 30] },
					{ label: 'melts', at: [52, 79], soft: true },
					{ label: 'boils', at: [75, 21], soft: true },
					{ label: 'heat in', at: [64, 97], soft: true }
				]
			},
			body: [
				'While ice melts, heat goes in but the temperature stays at 0 °C. The heat breaks the particles loose from each other. The **latent heat** (L) is the heat that 1 gram needs for this.',
				'So ask first: does the temperature change, or the state? Use one formula for each part, then add.'
			],
			board: ['sloping part: Q = mcΔT', 'flat part: Q = mL']
		},
		{
			id: 'ice-to-water',
			type: 'solve',
			title: 'Melt it, then warm it',
			problem: '100 g of ice at 0 °C\nbecomes water at 20 °C.\nmelting: L = 334 J per g',
			lines: [
				{
					text: 'Melt: 100 · 334',
					note: 'A flat part, 33,400 J',
					ask: {
						options: [
							'Melt: 100 · 334 · 20',
							'Melt: 100 · 334',
							'Melt: 100 · 4.2 · 0',
							'Melt: 334 ÷ 100'
						],
						answer: 1,
						hint: 'The ice stays at 0 °C while it melts. Which formula has no ΔT?',
						why: 'Only the state changes, so Q = mL = 33,400 J. The 20 °C belongs to the next part, after all the ice is water.'
					}
				},
				{ text: 'Warm: 100 · 4.2 · 20 = 8,400 J', note: 'A sloping part: mcΔT for water' },
				{
					text: 'Total: 41,800 J',
					note: '33,400 + 8,400',
					ask: {
						options: ['Total: 8,400 J', 'Total: 25,000 J', 'Total: 33,400 J', 'Total: 41,800 J'],
						answer: 3,
						hint: 'Both parts need heat to go in.',
						why: 'Heat goes in during both parts, so add them. Notice that melting takes four times as much heat as the warming.'
					}
				}
			]
		},
		{
			id: 'three-ways',
			type: 'card',
			title: 'Three ways to travel',
			body: [
				'**Conduction**: heat passes from particle to particle by touch. Metals do this fast, while wood and air are slow.',
				'**Convection**: the warm liquid or gas itself moves. It rises, and cooler stuff sinks to take its place.',
				'**Radiation**: heat travels as waves. It needs no material at all, so it can cross empty space.'
			]
		},
		{
			id: 'sort-ways',
			type: 'sort',
			title: 'How does the heat travel?',
			hint: 'Does it need touch? Does something warm flow? Or does it cross the gap as waves?',
			groups: ['Conduction', 'Convection', 'Radiation'],
			items: [
				{ text: 'An iron presses a shirt', group: 0 },
				{ text: 'A lamp above warms chicks', group: 2 },
				{ text: 'An aircon cools a room', group: 1 },
				{ text: 'Cold tiles, bare feet', group: 0 },
				{ text: 'A sea breeze blows', group: 1 },
				{ text: 'Glow of coals beside you', group: 2 }
			],
			why: 'The iron and the tiles touch what they heat or cool. In the room and by the sea, air flows. Hot air goes up, so what comes down from a lamp or sideways from coals is mostly radiation.'
		},
		{
			id: 'mixing',
			type: 'solve',
			title: 'Mix hot and cold',
			problem: 'Mix 200 g of water at 80 °C\nwith 300 g at 30 °C.\nNo heat is lost.',
			lines: [
				{
					text: '200(80 − T)\n= 300(T − 30)',
					note: 'Heat lost = heat gained; c cancels',
					ask: {
						options: [
							'200(80 − T)\n= 300(T − 30)',
							'200(T − 30)\n= 300(80 − T)',
							'200(80 − T)\n= 300(30 − T)',
							'200 · 80\n= 300 · 30'
						],
						answer: 0,
						hint: 'T is the end temperature. The hot water falls to T. The cold water rises to T.',
						why: 'The 200 g falls from 80 to T, and the 300 g rises from 30 to T. Both changes are written as positive numbers.'
					}
				},
				{ text: '16,000 − 200T = 300T − 9,000', note: 'Multiply out both sides' },
				{
					text: 'T = 50 °C',
					note: '25,000 ÷ 500',
					ask: {
						options: ['T = 55 °C', 'T = 60 °C', 'T = 50 °C', 'T = 14 °C'],
						answer: 2,
						hint: 'Bring the T terms to one side and the plain numbers to the other.',
						why: '25,000 = 500T, so T = 50. The middle of 80 and 30 is 55, but there is more cold water, so the end is nearer to 30.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Check what each letter means before you check the multiplying.',
			problem: '200 g of water goes from\n25 °C to 100 °C.\nHow much heat goes in?',
			lines: ['m = 200 g, c = 4.2', 'ΔT = 100 °C', 'Q = 200 · 4.2 · 100', 'Q = 84,000 J'],
			answer: 1,
			fix: 'ΔT = 100 − 25 = 75 °C',
			why: 'ΔT is the change, not the end. The right heat is 200 · 4.2 · 75 = 63,000 J.'
		},
		{
			id: 'bigger-flame',
			type: 'question',
			title: 'What does more flame do?',
			hint: 'Which part of the heating graph is the water on?',
			board: ['A pot of water is already boiling at 100 °C. You turn the flame from low to high.'],
			options: [
				'The water gets much hotter',
				'The water stops boiling',
				'Nothing at all changes',
				'The water boils away faster'
			],
			answer: 3,
			why: 'On the flat part, heat changes the state and not the temperature. More heat each second makes more steam each second, but the water stays at 100 °C. Low flame cooks as hot and saves gas.'
		},
		{
			id: 'rail-and-bench',
			type: 'question',
			title: 'Why does it feel colder?',
			hint: 'Both were in the same air all night. What does your hand really feel?',
			board: [
				'At dawn a steel rail feels colder than the wooden bench beside it. Both were outside all night.'
			],
			options: [
				'Steel is always a colder material',
				'Steel takes heat from you faster',
				'Wood makes a little heat of its own',
				'Cold flows out of the steel to you'
			],
			answer: 1,
			why: 'Both have about the same temperature as the air. Steel conducts well, so heat leaves your hand quickly, and that is what you feel. Cold does not flow: only heat does, from warm to cool.'
		}
	]
} satisfies Lesson;
