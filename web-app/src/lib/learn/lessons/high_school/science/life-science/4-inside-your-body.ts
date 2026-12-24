import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/science/life-science/4-inside-your-body',
	steps: [
		{
			id: 'one-long-tube',
			type: 'card',
			title: 'Food in one long tube',
			body: [
				'From your mouth to the other end is one long tube. Food moves down it, and each stop changes the food or takes something out.',
				'From the mouth, food slides down the **esophagus** to the stomach. Then comes the small intestine, and last the large intestine.',
				'So at each stop ask: What is added here? What is taken out?'
			],
			board: ['mouth → esophagus → stomach → small intestine → large intestine']
		},
		{
			id: 'which-stop',
			type: 'sort',
			title: 'Where does it happen?',
			hint: 'First the food is made into soup. Then the useful parts go into the blood. What is left is waste.',
			groups: ['Stomach', 'Small intestine', 'Large intestine'],
			items: [
				{ text: 'Sugar goes into the blood', group: 1 },
				{ text: 'Acid is added', group: 0 },
				{ text: 'Waste gets hard', group: 2 },
				{ text: 'Juice from the liver is added', group: 1 },
				{ text: 'Food is mashed into soup', group: 0 },
				{ text: 'The last water is taken out', group: 2 }
			],
			why: 'The liver makes a juice that breaks up fat, but it sends it to the small intestine. Most of the food goes into the blood there too. What is left loses water in the large intestine and gets hard.'
		},
		{
			id: 'sweet-bread',
			type: 'question',
			title: 'Why does it taste sweet?',
			hint: 'What is added to the food in the first stop?',
			board: [
				'You chew plain bread for a long time. After a minute it starts to taste a little sweet. Why?'
			],
			options: [
				'Acid comes up from the stomach',
				'Sugar comes out of your teeth',
				'The bread gets warm and melts',
				'Spit turns starch into sugar'
			],
			answer: 3,
			why: 'Bread is full of **starch**, which is made of many sugar bits joined in a chain. Spit starts to cut the chain. So the work on your food begins in the mouth, not in the stomach.'
		},
		{
			id: 'path-of-air',
			type: 'card',
			title: 'The path of air',
			picture: {
				alt: 'The windpipe goes down and splits into two branches, one for each lung. Under the lungs is a curved muscle, the diaphragm.',
				draw: [
					{
						line: [
							[47, 4],
							[47, 30],
							[30, 46]
						]
					},
					{
						line: [
							[53, 4],
							[53, 30],
							[70, 46]
						]
					},
					{
						line: [
							[50, 34],
							[36, 47]
						]
					},
					{
						line: [
							[50, 34],
							[64, 47]
						]
					},
					{
						line: [
							[41, 28],
							[32, 24],
							[22, 34],
							[14, 52],
							[11, 72],
							[24, 72],
							[38, 66],
							[43, 54],
							[44, 46]
						]
					},
					{
						line: [
							[59, 28],
							[68, 24],
							[78, 34],
							[86, 52],
							[89, 72],
							[76, 72],
							[62, 66],
							[57, 54],
							[56, 46]
						]
					},
					{ circle: [28, 50, 2.5], soft: true },
					{ circle: [32, 53, 2.5], soft: true },
					{ circle: [25, 55, 2.5], soft: true },
					{ circle: [72, 50, 2.5], soft: true },
					{ circle: [68, 53, 2.5], soft: true },
					{ circle: [75, 55, 2.5], soft: true },
					{ arc: [50, 132, 54, 226, 314] },
					{ label: 'windpipe', at: [76, 10] },
					{ label: 'lung', at: [24, 65] },
					{ label: 'lung', at: [76, 65] },
					{ label: 'diaphragm', at: [50, 91] }
				]
			},
			body: [
				'Air goes down the **windpipe** to the lungs. Inside them are millions of tiny **air sacs**. There, oxygen goes into the blood and carbon dioxide comes out.',
				'Under the lungs is a muscle, the **diaphragm**. It moves down, your chest gets bigger, and air flows in.',
				'When you swallow, a small flap closes the windpipe, so food cannot go in.'
			]
		},
		{
			id: 'blow-a-balloon',
			type: 'question',
			title: 'Fill the balloon',
			hint: 'Air must leave the lungs. Should the space around them get bigger or smaller?',
			board: ['You blow air into a balloon. What does your diaphragm do?'],
			options: [
				'It moves down and pulls air in',
				'It moves up and pushes air out',
				'It closes the windpipe',
				'It takes oxygen out of the air'
			],
			answer: 1,
			why: 'Breathing out is the opposite of breathing in. The diaphragm moves up, the space for the lungs gets smaller, and air goes out. Only the air sacs pass oxygen to the blood.'
		},
		{
			id: 'laugh-and-drink',
			type: 'question',
			title: 'The wrong tube',
			hint: 'Two tubes start in your throat. Which one must stay free of water?',
			board: ['You laugh while you drink, and at once you cough hard. What happened?'],
			options: [
				'Water got into the windpipe',
				'Water went too fast to the stomach',
				'Air got into the esophagus',
				'Water got into the blood'
			],
			answer: 0,
			why: 'To laugh you must breathe out, so the flap was open when the water came. The cough pushes the water out again before it gets to the lungs.'
		},
		{
			id: 'two-pumps',
			type: 'card',
			title: 'The heart is two pumps',
			picture: {
				alt: 'A loop with arrows. From the body to the right side of the heart, up to the lungs, down to the left side of the heart, and back to the body.',
				draw: [
					{
						line: [
							[28, 4],
							[72, 4],
							[72, 19],
							[28, 19]
						],
						closed: true
					},
					{
						line: [
							[22, 38],
							[78, 38],
							[78, 60],
							[22, 60]
						],
						closed: true
					},
					{
						line: [
							[50, 38],
							[50, 60]
						]
					},
					{
						line: [
							[28, 81],
							[72, 81],
							[72, 96],
							[28, 96]
						],
						closed: true
					},
					{
						line: [
							[28, 88],
							[8, 88],
							[8, 49],
							[20, 49]
						],
						soft: true
					},
					{
						line: [
							[16, 46],
							[20, 49],
							[16, 52]
						],
						soft: true
					},
					{
						line: [
							[36, 38],
							[36, 22]
						],
						soft: true
					},
					{
						line: [
							[33, 26],
							[36, 22],
							[39, 26]
						],
						soft: true
					},
					{
						line: [
							[64, 19],
							[64, 35]
						]
					},
					{
						line: [
							[61, 31],
							[64, 35],
							[67, 31]
						]
					},
					{
						line: [
							[78, 49],
							[92, 49],
							[92, 88],
							[75, 88]
						]
					},
					{
						line: [
							[79, 85],
							[75, 88],
							[79, 91]
						]
					},
					{ label: 'lungs', at: [50, 11.5] },
					{ label: 'right', at: [36, 49] },
					{ label: 'left', at: [64, 49] },
					{ label: 'body', at: [50, 88.5] }
				]
			},
			body: [
				'The right side of the heart pumps blood to the lungs, to get oxygen. The left side pumps that blood to the whole body.',
				'So blood goes through the heart two times in one trip. In the picture, the heart is in a person who faces you, so its right side is on your left.'
			]
		},
		{
			id: 'drop-of-blood',
			type: 'solve',
			title: 'Follow one drop of blood',
			problem: 'It just left a muscle\nin your leg.',
			lines: [
				{ text: 'It has little oxygen left', note: 'The muscle used the oxygen' },
				{ text: 'Right side of the heart', note: 'A vein brings the blood back' },
				{
					text: 'Lungs',
					note: 'Oxygen in, carbon dioxide out',
					ask: {
						options: ['The other leg', 'Left side of the heart', 'Lungs'],
						answer: 2,
						hint: 'The drop has little oxygen. Where can it get more?',
						why: 'Blood with little oxygen must go to the lungs before it is sent out again. It cannot pass straight to the left side, because a wall stands between the two sides.'
					}
				},
				{
					text: 'Left side of the heart',
					note: 'The stronger pump',
					ask: {
						options: ['Left side of the heart', 'Muscles in the leg', 'Right side of the heart'],
						answer: 0,
						hint: 'The drop needs a strong push to get to the body. What gives the push?',
						why: 'Blood from the lungs goes back to the heart first. The left side has a thick wall, because it must push the blood to the whole body, down to your toes.'
					}
				}
			]
		},
		{
			id: 'cut-finger',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front:
				'You cut your finger, and soon the bleeding stops. Which part of the blood closed the cut?',
			back: 'Platelets',
			note: 'Each part has its job. Red blood cells carry oxygen, white blood cells fight germs, and platelets close cuts.'
		},
		{
			id: 'pump-more',
			type: 'slider',
			title: 'Pump 7 liters a minute',
			hint: 'You need more blood than when resting. Should the heart beat faster or slower?',
			scene: 'level',
			params: {
				input: 'Heartbeats',
				inputUnit: 'a minute',
				output: 'Blood',
				outputUnit: 'liters',
				rule: 'direct',
				k: 0.07
			},
			label: 'Heartbeats in one minute',
			min: 50,
			max: 150,
			step: 10,
			start: 70,
			accept: { values: [100] },
			why: 'At rest, each beat of a grown-up’s heart pushes out about 70 mL. At that size, 70 beats move about 5 liters, and 100 beats move 7. When you run, the heart beats faster, and each beat can push out even more.'
		},
		{
			id: 'smoke',
			type: 'question',
			title: 'Why so tired?',
			hint: 'What moves through the walls of the air sacs? Who needs it when you run?',
			board: [
				'Years of smoking broke many of a man’s air sacs. Now he is tired after a short run. What is the main reason?'
			],
			options: [
				'Less food leaves his stomach',
				'His windpipe stays closed',
				'Less oxygen gets into his blood',
				'His blood does not go to his legs'
			],
			answer: 2,
			why: 'With fewer air sacs, less oxygen passes to the blood at each breath. The heart still pumps, but the blood brings less oxygen to the muscles.'
		},
		{
			id: 'loose-bowels',
			type: 'question',
			title: 'What does he need most?',
			hint: 'The food rushed past the last stop. What is taken out there?',
			board: [
				'A boy has diarrhea. Food rushes through his large intestine before it can do its job. What does his body lose too much of?'
			],
			options: ['Oxygen', 'Water', 'Blood', 'Stomach acid'],
			answer: 1,
			why: 'The large intestine takes water back into the body. When it has no time, the water goes out with the waste. He must drink to put it back. Best is **oral rehydration solution** (ORS): a pack of salts and sugar, mixed with clean water just as the pack says.'
		}
	]
} satisfies Lesson;
