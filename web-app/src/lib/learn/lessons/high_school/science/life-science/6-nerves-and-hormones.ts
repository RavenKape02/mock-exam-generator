import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/6-nerves-and-hormones',
	steps: [
		{
			id: 'signal-path',
			type: 'card',
			title: 'A message in your nerves',
			body: [
				'**Nerves** are like thin wires that go to every part of your body. They carry fast messages.',
				'Most messages go the same way. An eye, an ear or the skin feels something. A nerve takes it to the brain. The brain decides, and another nerve takes the order to a muscle.',
				'So for any action ask: Who felt it? Who decided? Who moved?'
			],
			board: ['feel → nerve → brain → nerve → muscle']
		},
		{
			id: 'catch-the-ball',
			type: 'solve',
			title: 'Catch the ball',
			problem: 'A friend passes you\na basketball.',
			lines: [
				{ text: 'Your eyes see the ball', note: 'Who felt it?' },
				{
					text: 'A nerve tells the brain',
					note: 'The message goes in',
					ask: {
						options: [
							'A nerve tells the hands',
							'A nerve tells the brain',
							'The blood tells the brain'
						],
						answer: 1,
						hint: 'Nobody has decided yet. Where must the message go first?',
						why: 'The eyes only see. The brain must first find out how fast the ball comes and where it goes. Blood is too slow for this message.'
					}
				},
				{ text: 'The brain decides: catch it', note: 'Who decided?' },
				{
					text: 'A nerve tells the muscles',
					note: 'The order goes out, and they move',
					ask: {
						options: [
							'A nerve tells the eyes',
							'The brain moves the bones',
							'A nerve tells the muscles'
						],
						answer: 2,
						hint: 'Who does the moving in your arms and hands?',
						why: 'The brain cannot pull anything. It sends an order, and the muscles pull on the bones of your arms and hands.'
					}
				}
			]
		},
		{
			id: 'late-brake',
			type: 'slider',
			title: 'Find the delay for 15 m',
			hint: 'How far does it go in one second? How much more do you need?',
			scene: 'level',
			params: {
				input: 'Delay',
				inputUnit: 's',
				output: 'Road used',
				outputUnit: 'm',
				rule: 'direct',
				k: 10
			},
			label: 'Seconds before the jeepney brakes',
			min: 0.5,
			max: 2.5,
			step: 0.5,
			start: 0.5,
			accept: { values: [1.5] },
			why: 'This jeepney goes 10 meters each second, so 1.5 seconds use up 15 meters. The driver must see, decide and move his foot, and all that takes time. If he is sleepy or looks at his phone, it takes longer.'
		},
		{
			id: 'three-parts',
			type: 'card',
			title: 'Three parts of the brain',
			picture: {
				alt: 'The brain from the side. The cerebrum is the big part on top. The cerebellum is small, low and at the back. The brain stem goes down from the middle.',
				draw: [
					{
						line: [
							[10, 48],
							[11, 32],
							[20, 17],
							[36, 8],
							[56, 7],
							[74, 13],
							[87, 27],
							[90, 42],
							[83, 52],
							[62, 55],
							[42, 57],
							[22, 57]
						],
						closed: true
					},
					{ circle: [70, 67, 11] },
					{
						line: [
							[61, 63],
							[79, 63]
						],
						soft: true
					},
					{
						line: [
							[60, 68],
							[80, 68]
						],
						soft: true
					},
					{
						line: [
							[62, 73],
							[78, 73]
						],
						soft: true
					},
					{
						line: [
							[43, 57],
							[46, 72],
							[46, 96]
						]
					},
					{
						line: [
							[56, 56],
							[56, 72],
							[55, 96]
						]
					},
					{ label: 'cerebrum', at: [50, 32] },
					{ label: 'cerebellum', at: [80, 86] },
					{ label: 'brain stem', at: [20, 80] }
				]
			},
			body: [
				'The **cerebrum** is the big part. You use it to think, remember, see, speak and decide to move.',
				'The **cerebellum** is the small part at the back. It keeps your balance and makes your moves smooth.',
				'The **brain stem** joins the brain to the cord in your back. It runs things that go on without thinking, such as breathing. It also sets how fast your heart beats.'
			]
		},
		{
			id: 'which-brain-part',
			type: 'sort',
			title: 'Which part does it?',
			hint: 'Is it thinking, balance, or something that goes on while you sleep?',
			groups: ['Cerebrum', 'Cerebellum', 'Brain stem'],
			items: [
				{ text: 'Stand on one foot', group: 1 },
				{ text: 'Solve a math problem', group: 0 },
				{ text: 'Breathe while asleep', group: 2 },
				{ text: 'Remember a name', group: 0 },
				{ text: 'Set the heart’s speed', group: 2 },
				{ text: 'Keep steady on a bike', group: 1 }
			],
			why: 'You choose to think and to remember. You do not choose each breath when you sleep: the brain stem does it for you. That is why damage there is so dangerous.'
		},
		{
			id: 'dizzy-walk',
			type: 'question',
			title: 'Which part was hurt?',
			hint: 'Thinking still works. Which job does not?',
			board: [
				'A man hits his head. He speaks and remembers well. But he cannot walk straight, and his hand misses the cup. Which part is most likely hurt?'
			],
			options: ['Cerebrum', 'Brain stem', 'Leg muscles', 'Cerebellum'],
			answer: 3,
			why: 'Balance and smooth moves are the job of the cerebellum. His cerebrum still thinks and speaks. His muscles are strong, but they get poor orders.'
		},
		{
			id: 'short-cut',
			type: 'card',
			title: 'A reflex takes a shortcut',
			picture: {
				alt: 'An arrow goes from the skin to the spinal cord, and another arrow comes back from the cord to a muscle. The brain is above, at the top of the cord.',
				draw: [
					{ circle: [80, 15, 13] },
					{
						line: [
							[76, 28],
							[76, 90]
						]
					},
					{
						line: [
							[84, 28],
							[84, 90]
						]
					},
					{
						line: [
							[4, 38],
							[34, 38],
							[34, 52],
							[4, 52]
						],
						closed: true
					},
					{
						line: [
							[4, 68],
							[34, 68],
							[34, 82],
							[4, 82]
						],
						closed: true
					},
					{
						line: [
							[34, 45],
							[72, 45]
						]
					},
					{
						line: [
							[68, 42],
							[72, 45],
							[68, 48]
						]
					},
					{
						line: [
							[76, 75],
							[38, 75]
						]
					},
					{
						line: [
							[42, 72],
							[38, 75],
							[42, 78]
						]
					},
					{
						line: [
							[80, 72],
							[80, 34]
						],
						soft: true,
						dashed: true
					},
					{ label: 'brain', at: [80, 15] },
					{ label: 'skin', at: [19, 45] },
					{ label: 'muscle', at: [19, 75] },
					{ label: 'spinal cord', at: [76, 96] }
				]
			},
			body: [
				'You touch a hot pan, and your hand jumps back before you can think. This is a **reflex**.',
				'The message goes to the **spinal cord**, the thick bundle of nerves inside your backbone. The cord does not wait for the brain. It sends the order to the muscle at once.',
				'The way to the brain and back is longer. A reflex saves time when you may get hurt.'
			]
		},
		{
			id: 'pain-comes-late',
			type: 'question',
			title: 'First move, then “ouch”',
			hint: 'You feel pain only when a message gets to one place. Which place?',
			board: [
				'You step on a thorn. Your foot is already up when you feel the pain. Why does the pain come after?'
			],
			options: [
				'The brain gets the message later',
				'Pain travels in the blood',
				'The foot has no nerves for pain',
				'The brain moved the foot first'
			],
			answer: 0,
			why: 'The spinal cord sent the order to lift the foot. The message to the brain was still on its way, and you feel pain only when it gets there. In this reflex, the brain did not give the order.'
		},
		{
			id: 'slow-messengers',
			type: 'card',
			title: 'Hormones: slow mail',
			body: [
				'Your body also sends messages in the blood. They are called **hormones**, and small parts called **glands** make them.',
				'They are slower than nerves, but they work longer and in many places at the same time.',
				'To find the gland, ask what changes: growth, energy, danger or sugar?'
			],
			board: [
				'Pituitary, under the brain: growth, and orders to other glands',
				'Thyroid, in the neck: how fast you use energy',
				'Adrenals, on the kidneys: danger',
				'Pancreas, near the stomach: sugar in the blood'
			]
		},
		{
			id: 'angry-dog',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'A dog runs at you. Your heart beats hard, and you are ready to run. Which glands sent the hormone?',
			back: 'The adrenal glands',
			note: 'The hormone is **adrenaline**. Your heart still beats fast for some minutes after the dog is gone, because it stays in the blood for a while.'
		},
		{
			id: 'nerve-or-hormone',
			type: 'sort',
			title: 'Nerve or hormone?',
			hint: 'Is it over in a second, or does it take hours or years?',
			groups: ['Nerve', 'Hormone'],
			items: [
				{ text: 'Blink when dust comes', group: 0 },
				{ text: 'Grow 6 cm in a year', group: 1 },
				{ text: 'Kick a ball', group: 0 },
				{ text: 'A boy’s voice gets low', group: 1 },
				{ text: 'Pull back from a flame', group: 0 },
				{ text: 'Use energy faster all day', group: 1 }
			],
			why: 'Nerves are for quick moves of one part. Hormones are for slow changes in the whole body, such as growing up. The pituitary starts many of these changes.'
		},
		{
			id: 'sugar-stays-high',
			type: 'question',
			title: 'Which gland is it?',
			hint: 'What did not change the way it should? Match it with the job of a gland.',
			board: [
				'After a meal, sugar in the blood goes up, then down again. In one woman it stays high for many hours. Which gland most likely does not work well?'
			],
			options: ['Thyroid', 'Pancreas', 'Pituitary', 'Adrenal'],
			answer: 1,
			why: 'The pancreas makes **insulin**, the hormone that lets sugar go from the blood into the cells. With too little of it, or when the cells do not answer to it well, sugar stays in the blood. This illness is **diabetes**.'
		}
	]
} satisfies Lesson;
