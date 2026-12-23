import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/earth-space/1-sun-earth-moon',
	steps: [
		{
			id: 'spin',
			type: 'card',
			title: 'Earth spins: day and night',
			picture: {
				alt: 'The Sun is on the right. Earth is on the left. The half of Earth that faces the Sun is marked day, and the other half is marked night.',
				draw: [
					{ circle: [88, 50, 9], filled: true },
					{
						line: [
							[74, 50],
							[62, 50]
						],
						soft: true
					},
					{
						line: [
							[75, 40],
							[62, 34]
						],
						soft: true
					},
					{
						line: [
							[75, 60],
							[62, 66]
						],
						soft: true
					},
					{ circle: [30, 50, 25] },
					{
						line: [
							[30, 25],
							[30, 75]
						],
						dashed: true
					},
					{ label: 'day', at: [42, 50] },
					{ label: 'night', at: [18, 50], soft: true },
					{ label: 'Sun', at: [88, 68] },
					{ label: 'Earth', at: [30, 85] }
				]
			},
			body: [
				'The Sun always lights one half of Earth. That half has day, and the other half has night. Our pictures are not to scale: the Sun is far bigger than Earth, and very far away.',
				'Earth spins around once in about 24 hours. So we turn into the light in the morning and out of it in the evening.',
				'For any question about the sky, first ask: where is the Sun, and which side is lit?'
			]
		},
		{
			id: 'sunrise',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Why does the Sun come up in the east?',
			back: 'Because Earth spins toward the east',
			note: 'The Sun does not go around us. We turn toward it, as when you turn your head and the room seems to move the other way.'
		},
		{
			id: 'moon-light',
			type: 'card',
			title: 'The Moon shows its lit half',
			picture: {
				alt: 'Sunlight comes from the right. The Moon is to the upper right of Earth. Its half that faces the Sun is lit. Below, a large Moon shows how it looks from Earth: a thin bright curve.',
				scene: 'orbit',
				value: 45,
				params: { mode: 'moon' }
			},
			body: [
				'The Moon makes no light. The Sun lights one half of it, and we see that light.',
				'The Moon goes around Earth. So sometimes we see all of its lit half, sometimes a part, and sometimes none. These are the **phases** of the Moon.',
				'From one New Moon to the next takes about 29.5 days, almost a month.'
			]
		},
		{
			id: 'full-moon',
			type: 'slider',
			title: 'Show the whole lit half',
			hint: 'We stand on Earth. The lit half faces the Sun. Where must the Moon be, so that this half also faces us?',
			scene: 'orbit',
			params: { mode: 'moon' },
			label: 'Place of the Moon',
			min: 0,
			max: 360,
			step: 45,
			start: 45,
			accept: { values: [180] },
			why: 'When Earth is between the Sun and the Moon, the lit half faces us. That is a **Full Moon**. On the side of the Sun, the lit half faces away: that is a **New Moon**.'
		},
		{
			id: 'when-new',
			type: 'solve',
			title: 'From Full to New Moon',
			problem: 'There is a Full Moon\non May 3. When is\nthe next New Moon?',
			lines: [
				{ text: 'One round: about 29.5 days', note: 'From Full Moon to Full Moon' },
				{
					text: 'Full to New: 15 days',
					note: 'About half of 29.5 days',
					ask: {
						options: ['Full to New: 7 days', 'Full to New: 15 days', 'Full to New: 30 days'],
						answer: 1,
						hint: 'How much of the circle is between Full Moon and New Moon?',
						why: 'The two are on opposite sides of Earth, half a circle apart. 30 days is the whole round, and 7 days is only a quarter of it.'
					}
				},
				{
					text: 'New Moon: May 18',
					note: '3 + 15 = 18',
					ask: {
						options: ['New Moon: May 18', 'New Moon: May 10', 'New Moon: June 2'],
						answer: 0,
						hint: 'Count on from May 3.',
						why: '15 days after May 3 is May 18. June 2 is about 30 days later: by then the Moon is full again.'
					}
				}
			]
		},
		{
			id: 'tilt',
			type: 'card',
			title: 'The tilt makes the seasons',
			picture: {
				alt: 'Earth on its path around the Sun in June. The line through its poles is tilted. The north end, marked N, leans toward the Sun.',
				scene: 'orbit',
				value: 90,
				params: { mode: 'seasons' }
			},
			body: [
				'Earth goes around the Sun once a year. It does not stand straight on its path. It is tilted, always the same way.',
				'In June the north leans toward the Sun. Japan then has long days and strong sunlight: summer. Half a year later the north leans away.',
				'The Philippines is close to the equator, so it is warm here all year. Our wet and dry seasons come from the winds and the rain.'
			]
		},
		{
			id: 'japan-winter',
			type: 'slider',
			title: 'Give Japan its winter',
			hint: 'Winter comes half a year after summer. Which way does the north lean then?',
			scene: 'orbit',
			params: { mode: 'seasons' },
			label: 'Place of Earth',
			min: 0,
			max: 360,
			step: 30,
			start: 60,
			accept: { values: [270, 300, 330] },
			why: 'From December to February the north leans away from the Sun. The days in Japan are short and the Sun stays low. In November the north already leans away, but the real cold comes later.'
		},
		{
			id: 'how-long',
			type: 'sort',
			title: 'How long does it take?',
			hint: 'Is it Earth that spins, the Moon that goes around us, or Earth that goes around the Sun?',
			groups: ['About a day', 'About a month', 'About a year'],
			items: [
				{ text: 'From noon to noon', group: 0 },
				{ text: 'From Full Moon to Full Moon', group: 1 },
				{ text: 'Earth goes around the Sun', group: 2 },
				{ text: 'Earth spins once', group: 0 },
				{ text: 'From winter to winter', group: 2 },
				{ text: 'All phases of the Moon', group: 1 }
			],
			why: 'The spin of Earth gives the day, the path of the Moon gives the month, and the path of Earth gives the year.'
		},
		{
			id: 'new-york',
			type: 'question',
			title: 'What time is it there?',
			hint: 'It is noon here, so we face the Sun. Which way does the other side face?',
			board: [
				'It is noon in Manila. New York is almost on the other side of Earth. What is it like there?'
			],
			options: ['Also near noon', 'Early evening', 'Near midnight', 'Just after sunrise'],
			answer: 2,
			why: 'At noon Manila faces the Sun. The other side of Earth then faces away from it, so it is the middle of the night. The two places never have noon at the same time.'
		},
		{
			id: 'eclipse',
			type: 'question',
			title: 'Which one is in the middle?',
			hint: 'To cover something, you must stand in front of it.',
			board: [
				'In a solar eclipse, the Moon covers the Sun and the day turns dark. What is the order in the line?'
			],
			options: ['Sun, Earth, Moon', 'Moon, Sun, Earth', 'Earth, Sun, Moon', 'Sun, Moon, Earth'],
			answer: 3,
			why: 'The Moon must be between us and the Sun, and its shadow falls on Earth. With Earth in the middle, our shadow can fall on the Moon: a lunar eclipse. In most months the Moon passes a little above or below the line, so there is no eclipse.'
		},
		{
			id: 'no-tilt',
			type: 'question',
			title: 'What if Earth stood straight?',
			hint: 'What does the tilt do in June and in December? Without it, would those months differ?',
			board: [
				'Think of an Earth with no tilt. It still spins and still goes around the Sun. What would change?'
			],
			options: [
				'There would be no night',
				'Japan would have no seasons',
				'A year would be shorter',
				'Every place would be equally hot'
			],
			answer: 1,
			why: 'No half would ever lean toward the Sun, so June and December would be alike. Night comes from the spin, so it would stay. The equator would still get the strongest sunlight.'
		}
	]
} satisfies Lesson;
