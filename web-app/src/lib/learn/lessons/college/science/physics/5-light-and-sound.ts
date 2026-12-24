import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/5-light-and-sound',
	steps: [
		{
			id: 'who-decides',
			type: 'card',
			title: 'Who decides what?',
			body: [
				'The **source** sets the frequency (f): how many waves start each second. For sound that is how high the note is. For light it is the color.',
				'The **material** sets the speed (v). Sound does 340 m/s in air and about 1,500 m/s in water.',
				'The wavelength (λ, say “lambda”) must fit both.'
			],
			board: ['v = f · λ', 'λ = v ÷ f']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: sound enters water',
			hint: 'The whistle still makes 500 waves each second. What is new is the material.',
			problem: 'A whistle of 500 Hz.\nSpeed in air: 340 m/s\nSpeed in water: 1,500 m/s',
			lines: [
				{ text: 'air: λ = 340 ÷ 500 = 0.68 m', note: 'λ = v ÷ f' },
				{ text: 'water: f = 500 Hz', note: 'The source did not change' },
				{ text: 'water: λ = 1,500 ÷ 500 = 3 m', note: 'Faster waves are longer' }
			]
		},
		{
			id: 'echo',
			type: 'solve',
			title: 'How far is the cliff?',
			problem:
				'You clap in front of a cliff.\nThe echo comes after 1.5 s.\nSpeed of sound: 340 m/s',
			lines: [
				{
					text: 'path = 510 m',
					note: '340 · 1.5',
					ask: {
						options: ['path = 227 m', 'path = 340 m', 'path = 1,020 m', 'path = 510 m'],
						answer: 3,
						hint: 'The sound goes 340 m in each second.',
						why: 'Distance is speed times time: 340 · 1.5 = 510. Dividing gives 227, but more time must give a longer path.'
					}
				},
				{
					text: 'cliff = 255 m away',
					note: '510 ÷ 2',
					ask: {
						options: ['cliff = 510 m away', 'cliff = 255 m away', 'cliff = 170 m away'],
						answer: 1,
						hint: 'What did the sound do in those 1.5 seconds?',
						why: 'The sound went to the cliff and came back, so the cliff is at half of the path. Ships find the depth of the sea in the same way.'
					}
				}
			]
		},
		{
			id: 'spectrum',
			type: 'card',
			title: 'Light is one small part',
			body: [
				'Radio waves, light and X-rays are one family: **electromagnetic waves**. In empty space all of them travel at 300,000 km/s. Sound cannot cross empty space at all.',
				'What differs is the length. A shorter wave has a higher frequency, and each tiny packet of it (a **photon**) carries more energy. That is why ultraviolet, X-rays and gamma rays can harm living cells.'
			],
			board: [
				'long: radio, microwave,\ninfrared',
				'visible: red to violet',
				'short: ultraviolet,\nX-ray, gamma'
			]
		},
		{
			id: 'sort-spectrum',
			type: 'sort',
			title: 'Longer or shorter waves?',
			hint: 'Name the kind of wave first. Which side of visible light is it on?',
			groups: ['Longer than light', 'Shorter than light'],
			items: [
				{ text: 'An FM radio signal', group: 0 },
				{ text: 'Rays that cause sunburn', group: 1 },
				{ text: 'A TV remote’s infrared', group: 0 },
				{ text: 'X-rays of a broken arm', group: 1 },
				{ text: 'Waves that heat your lunch', group: 0 },
				{ text: 'Gamma rays from atoms', group: 1 }
			],
			why: 'Radio, microwaves and infrared are longer than light. Sunburn comes from ultraviolet, just past violet. It is short enough to damage the skin.'
		},
		{
			id: 'bounce-bend',
			type: 'card',
			title: 'It bounces or it bends',
			picture: {
				alt: 'A ray comes down through air and meets water. A dashed line stands straight up from the surface. In the water the ray goes on, closer to the dashed line.',
				draw: [
					{
						line: [
							[8, 48],
							[92, 48]
						],
						soft: true
					},
					{
						line: [
							[50, 8],
							[50, 92]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[16, 14],
							[50, 48],
							[74, 86]
						]
					},
					{
						line: [
							[26, 31],
							[33, 31],
							[33, 24]
						]
					},
					{
						line: [
							[61.2, 71.8],
							[65.8, 73],
							[68.5, 68.8]
						]
					},
					{ label: 'air', at: [84, 38], soft: true },
					{ label: 'water', at: [83, 59], soft: true },
					{ label: 'normal', at: [66, 14], soft: true }
				]
			},
			body: [
				'The **normal** is a line at 90° to the surface. Measure all angles from it.',
				'**Reflection**: the ray bounces off at the same angle at which it came in.',
				'**Refraction**: a slanted ray bends because its speed changes. In water or glass light is slower, so it bends toward the normal. On the way out it bends away.'
			]
		},
		{
			id: 'mirror',
			type: 'question',
			title: 'At what angle does it leave?',
			hint: 'Which line do you measure the angle of reflection from? Find it in the picture.',
			picture: {
				alt: 'A ray hits a flat mirror. The angle between the ray and the mirror is 35°.',
				draw: [
					{
						line: [
							[8, 72],
							[92, 72]
						]
					},
					{
						line: [
							[50, 72],
							[50, 18]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[7, 42],
							[50, 72]
						]
					},
					{
						line: [
							[25, 59],
							[31, 59],
							[29, 53]
						]
					},
					{ arc: [50, 72, 18, 180, 215] },
					{ label: '35°', at: [20, 65] },
					{ label: 'mirror', at: [50, 82], soft: true },
					{ label: 'normal', at: [66, 22], soft: true }
				]
			},
			board: ['What is the angle of reflection?'],
			options: ['35°', '70°', '55°', '145°'],
			answer: 2,
			why: 'From the normal the ray comes in at 90 − 35 = 55°, so it leaves at 55°. The answer 35° is the angle from the mirror, and that is not how it is measured.'
		},
		{
			id: 'road-mirror',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'At a blind curve a round road mirror shows a very wide view. Does its middle bulge toward you or away from you?',
			back: 'Toward you: it is a convex mirror',
			note: 'It spreads light, and so does a concave (thin in the middle) lens. A concave mirror and a convex (thick in the middle) lens bring light together.'
		},
		{
			id: 'spear',
			type: 'question',
			title: 'Where is the fish really?',
			hint: 'The ray from the fish bends at the surface. Your eye thinks that it came in a straight line.',
			board: ['From a boat, you look down at an angle at a fish. Where should you aim a spear?'],
			options: [
				'Below the place where you see it',
				'Above the place where you see it',
				'Right at the place where you see it'
			],
			answer: 0,
			why: 'Light from the fish bends away from the normal as it leaves the water. Your eye follows it back in a straight line, so the fish looks higher than it is. A pool looks less deep for the same reason.'
		},
		{
			id: 'motion-rhythm',
			type: 'card',
			title: 'Moving, and in rhythm',
			body: [
				'**Doppler effect**: a source that comes closer pushes its waves together. You hear a higher note. When it moves away, the waves are stretched and the note is lower.',
				'**Resonance**: everything that can swing has its own rhythm. Push in that rhythm and each push adds to the last one, so small pushes make a big swing.'
			]
		},
		{
			id: 'swing',
			type: 'slider',
			title: 'Make the swing go highest',
			hint: 'Go one step at a time. When does the second gauge stop rising?',
			scene: 'level',
			params: {
				input: 'Pushes',
				inputUnit: 'per minute',
				output: 'Swing height',
				outputUnit: '%',
				rule: 'peak',
				k: 15,
				peak: 18
			},
			label: 'Pushes per minute',
			min: 12,
			max: 24,
			step: 1,
			start: 12,
			accept: { values: [18] },
			why: 'This swing goes back and forth 18 times a minute by itself. At 18 pushes, each one comes at the right moment. At any other rate, some pushes come at the wrong moment and work against the swing. The gauge is a simple model: a real swing can drop off faster.'
		},
		{
			id: 'siren',
			type: 'question',
			title: 'What is it doing?',
			hint: 'Higher means that the waves reach you closer together.',
			board: [
				'An ambulance siren has a note of 700 Hz. You stand still and hear 740\u00a0Hz. The ambulance is…'
			],
			options: [
				'moving away from you',
				'standing near you',
				'standing far from you',
				'coming toward you'
			],
			answer: 3,
			why: 'Only motion toward you raises the note. Standing near makes the siren louder, but not higher. After it passes, you hear less than 700 Hz.'
		}
	]
} satisfies Lesson;
