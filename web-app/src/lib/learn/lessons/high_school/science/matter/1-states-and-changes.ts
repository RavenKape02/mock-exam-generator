import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/matter/1-states-and-changes',
	steps: [
		{
			id: 'two-tests',
			type: 'card',
			title: 'Two tests for any material',
			body: [
				'Move it to another cup. Does it keep its **shape**? Then it is a solid. An ice cube stays a cube.',
				'If not, does it still take up the same **space**? Then it is a liquid. Water takes the shape of the cup, but one liter stays one liter.',
				'A gas does neither. It spreads out until it fills all of the room.'
			],
			board: ['Solid: keeps its shape', 'Liquid: keeps its space', 'Gas: fills everything']
		},
		{
			id: 'fly-apart',
			type: 'slider',
			title: 'Turn all the water to gas',
			hint: 'Watch the dots as you pass 0 °C and 100 °C.',
			scene: 'particles',
			params: { melt: 0, boil: 100 },
			label: 'Temperature',
			min: -20,
			max: 120,
			step: 10,
			start: 20,
			accept: { min: 110 },
			why: 'The dots are tiny bits of water called **particles**. They are the same in ice, water and gas. Heat makes them move faster, until above 100 °C they fly apart.'
		},
		{
			id: 'pour-test',
			type: 'sort',
			title: 'Solid, liquid or gas?',
			hint: 'Use the two tests. For something made of grains, test one grain.',
			groups: ['Solid', 'Liquid', 'Gas'],
			items: [
				{ text: 'Honey', group: 1 },
				{ text: 'Sand', group: 0 },
				{ text: 'Air in a ball', group: 2 },
				{ text: 'Cotton', group: 0 },
				{ text: 'Cooking oil', group: 1 },
				{ text: 'Oxygen', group: 2 }
			],
			why: 'You can pour sand, but each grain keeps its shape. Cotton is soft, and still a solid. Honey is slow, but it does take the shape of the jar.'
		},
		{
			id: 'heat-in-out',
			type: 'card',
			title: 'Heat goes in or comes out',
			body: [
				'To change the state of a material, heat must go in or come out.',
				'Heat goes in when ice **melts**, and when water becomes a gas: it **evaporates**.',
				'Heat comes out when water **freezes**, and when the gas becomes water again: it **condenses**.'
			],
			board: ['Heat in:\nsolid → liquid → gas', 'Heat out:\ngas → liquid → solid']
		},
		{
			id: 'wet-glass',
			type: 'solve',
			title: 'Why is the glass wet?',
			problem: 'A glass of iced juice\ngets wet on the outside.',
			lines: [
				{ text: 'The water is not juice', note: 'It is clear, and the glass has no hole' },
				{ text: 'It was in the air as a gas', note: 'That gas is called water vapor' },
				{
					text: 'The glass cools it',
					note: 'Heat goes from warm to cold',
					ask: {
						options: ['The glass cools it', 'The glass warms it', 'The glass soaks it up'],
						answer: 0,
						hint: 'The air is warm and the glass is cold. Which way does heat go?',
						why: 'Heat always goes from the warmer thing to the colder one. So heat leaves the gas and goes into the glass, and the gas gets colder.'
					}
				},
				{
					text: 'So the gas condenses',
					note: 'It becomes drops of water',
					ask: {
						options: ['So the gas melts', 'So the gas evaporates', 'So the gas condenses'],
						answer: 2,
						hint: 'Heat came out. Which change goes from gas to liquid?',
						why: 'When heat comes out of a gas, it becomes a liquid. Evaporating is the other way, from liquid to gas.'
					}
				}
			]
		},
		{
			id: 'something-new',
			type: 'card',
			title: 'Is something new made?',
			body: [
				'Melted ice is still water. Only the state changed, so this is a **physical change**. Cutting, breaking and dissolving are physical changes too.',
				'Burned paper is now ash and smoke. You cannot turn it back into paper by cooling it. New materials were made, so this is a **chemical change**.',
				'So do not ask how different it looks. Ask if it is still the same material.'
			]
		},
		{
			id: 'same-or-new',
			type: 'sort',
			title: 'Same material or a new one?',
			hint: 'After the change, is the old material still there?',
			groups: ['Still the same', 'Something new'],
			items: [
				{ text: 'Butter melts', group: 0 },
				{ text: 'A nail rusts', group: 1 },
				{ text: 'Sugar dissolves', group: 0 },
				{ text: 'Wood burns', group: 1 },
				{ text: 'A plate breaks', group: 0 },
				{ text: 'Milk turns sour', group: 1 }
			],
			why: 'Dissolved sugar seems to be gone, but you can still taste it. If the water dries up, the sugar is left. Rust is not iron anymore: it is a new material.'
		},
		{
			id: 'coconut-oil',
			type: 'question',
			title: 'What do you see?',
			hint: 'For each place, ask: is it colder or warmer than 24 °C?',
			board: [
				'Coconut oil melts at about 24 °C. You keep one jar in a refrigerator at 5 °C and one on a table at 32 °C.'
			],
			options: [
				'Both jars are liquid',
				'Cold jar liquid, warm jar gas',
				'Both jars are solid',
				'Cold jar solid, warm jar liquid'
			],
			answer: 3,
			why: '5 °C is below 24 °C, so that oil stays solid. 32 °C is above it, so that oil melts. Each material has its own melting point. It is 0 °C only for ice.'
		},
		{
			id: 'closed-jar',
			type: 'question',
			title: 'How heavy is the water?',
			hint: 'Did any particles get in or out of the jar?',
			board: ['100 g of ice melts in a closed jar. How much does the water in the jar weigh?'],
			options: ['Less than 100 g', 'Exactly 100 g', 'More than 100 g', 'It depends on the jar'],
			answer: 1,
			why: 'The particles only moved around. None came in and none left, so the mass is the same. Water may look like less than ice, because ice takes up more space.'
		},
		{
			id: 'wet-shirt',
			type: 'question',
			title: 'How can it get dry?',
			hint: 'Do all particles in the water move at the same speed?',
			board: ['Water boils at 100 °C. But a wet shirt gets dry on a day of 30 °C. Why?'],
			options: [
				'The sun heats the shirt to 100 °C',
				'The cloth uses up the water',
				'Fast particles leave the surface',
				'The water breaks into two gases'
			],
			answer: 2,
			why: 'Even in cool water some particles are fast enough to fly off from the surface. Little by little they all go. That is evaporation, and it needs no boiling.'
		}
	]
} satisfies Lesson;
