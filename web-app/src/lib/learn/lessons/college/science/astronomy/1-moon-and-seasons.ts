import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/astronomy/1-moon-and-seasons',
	steps: [
		{
			id: 'half-lit',
			type: 'card',
			title: 'First find the sunlight',
			picture: {
				alt: 'Sunlight comes from the right. The Moon is to the upper right of Earth. The half of the Moon that faces the Sun is lit. From Earth only a thin lit part can be seen.',
				scene: 'orbit',
				value: 45,
				params: { mode: 'moon' }
			},
			body: [
				'The Sun always lights one half of the Moon. As the Moon goes around us, we see more or less of that lit half. These are the **phases**.',
				'So for any question about the sky, ask two things: where is the Sun, and which lit side do we see?',
				'One round from New Moon to New Moon takes about 29.5 days.'
			]
		},
		{
			id: 'our-shadow',
			type: 'slider',
			title: 'Move it into our shadow',
			hint: 'Sunlight comes from the right. On which side of Earth is its shadow?',
			scene: 'orbit',
			params: { mode: 'moon' },
			label: 'Place of the Moon',
			min: 0,
			max: 360,
			step: 45,
			start: 45,
			accept: { values: [180] },
			why: 'The shadow of Earth points away from the Sun. There the Moon is a Full Moon, so only then can we see a **lunar eclipse**. But our shadow does not make the phases: they come from how much of the lit half we see.'
		},
		{
			id: 'not-each-month',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'There is a Full Moon each month. Why is there no eclipse each month?',
			back: 'The path of the Moon is tilted',
			note: 'It is tilted by about 5 degrees. Most months the Full Moon passes a little above or below our shadow.'
		},
		{
			id: 'tilt',
			type: 'card',
			title: 'Seasons come from the tilt',
			picture: {
				alt: 'Earth on its path around the Sun in June. Its axis is tilted, and the north end leans toward the Sun.',
				scene: 'orbit',
				value: 90,
				params: { mode: 'seasons' }
			},
			body: [
				'The axis of Earth is tilted by about 23.5 degrees, and it points the same way all year.',
				'In June the north leans toward the Sun. The Sun stands higher there and the days are longer, so it is summer. In December the south has its turn.',
				'We live near the equator, so our days change little. Wind and rain make our seasons.'
			]
		},
		{
			id: 'closest',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'In which month is Earth closest to the Sun?',
			back: 'January',
			note: 'That is winter in Japan and Europe. So distance does not make the seasons: the tilt does.'
		},
		{
			id: 'sort-causes',
			type: 'sort',
			title: 'What causes it?',
			hint: 'Which body has to move for this to happen? Once around takes a day, a month or a year.',
			groups: ['Earth spins', 'Earth circles the Sun', 'Moon circles Earth'],
			items: [
				{ text: 'Day and night', group: 0 },
				{ text: 'Phases of the Moon', group: 2 },
				{ text: 'Winter in Japan', group: 1 },
				{ text: 'Sunrise in the east', group: 0 },
				{ text: 'Longer days in June', group: 1 },
				{ text: 'A lunar eclipse', group: 2 }
			],
			why: 'The spin takes a day, the Moon takes about a month, and the path around the Sun takes a year. The seasons also need the tilt, because it makes the two halves of the year different.'
		},
		{
			id: 'stars',
			type: 'card',
			title: 'A star is a far sun',
			body: [
				'Stars make their own light. Color shows heat: a blue star is hotter than our yellow-white Sun, and a red star is cooler.',
				'A star may look faint because it gives little light, or because it is far away.',
				'We measure with the **light-year**. It is a distance: how far light goes in one year. So we see a star as it was when its light left.'
			]
		},
		{
			id: 'solar-eclipse',
			type: 'question',
			title: 'Which phase must it be?',
			hint: 'Whose shadow falls on whom? Put the three in a line in your mind.',
			board: ['In a solar eclipse, the Moon covers the Sun. In which phase is the Moon then?'],
			options: ['Full Moon', 'First quarter', 'New Moon', 'Last quarter'],
			answer: 2,
			why: 'To cover the Sun, the Moon must stand between the Sun and us. Then its lit half faces away from us: New Moon. At Full Moon we are in the middle, and our shadow falls on the Moon.'
		},
		{
			id: 'australia',
			type: 'question',
			title: 'Why is it hot there?',
			hint: 'In that same month it is winter in Japan. Your reason must explain both.',
			board: ['In December it is summer in the south of Australia.'],
			options: [
				'The south leans toward the Sun then',
				'Earth is much closer to the Sun then',
				'The Sun gives off more heat then',
				'Australia is nearer to the equator then'
			],
			answer: 0,
			why: 'The tilt gives the south a high Sun and long days, while the north gets a low Sun. A closer or hotter Sun would warm Japan at the same time.'
		},
		{
			id: 'exploding-star',
			type: 'question',
			title: 'When did it explode?',
			hint: 'The light had to travel to us first.',
			board: ['Tonight we see a star explode. It is 500 light-years away.'],
			options: ['Tonight', '500 days ago', 'It will in 500 years', '500 years ago'],
			answer: 3,
			why: 'Light needs 500 years to cross 500 light-years. So the news is 500 years old when it gets here. The light-year is a distance, but it also tells you how old the light is.'
		},
		{
			id: 'same-brightness',
			type: 'question',
			title: 'What can you conclude?',
			hint: 'Think of two lights at night: a candle near you and a lighthouse far away.',
			board: ['Two stars look equally bright. Star A is 10 light-years away, star B is 40.'],
			options: [
				'Star A gives off more light',
				'Star B gives off more light',
				'Both give off the same light',
				'Star B must be the hotter one'
			],
			answer: 1,
			why: 'Light gets weaker with distance. To look as bright from farther away, star B must give off more. It may be hotter or just larger, so you cannot tell its heat from this.'
		}
	]
} satisfies Lesson;
