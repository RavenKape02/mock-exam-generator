import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/5-body-systems',
	steps: [
		{
			id: 'four-rooms',
			type: 'card',
			title: 'Four rooms, two loops',
			picture: {
				alt: 'The heart as four rooms, seen from the front, so its right side is on the left of the picture. Blood goes from the body to the right atrium, RA, down to the right ventricle, RV, and up to the lungs. From the lungs it goes to the left atrium, LA, down to the left ventricle, LV, and out to the body.',
				draw: [
					{
						line: [
							[32, 3],
							[68, 3],
							[68, 16],
							[32, 16]
						],
						closed: true
					},
					{ label: 'lungs', at: [50, 9.5] },
					{
						line: [
							[32, 84],
							[68, 84],
							[68, 97],
							[32, 97]
						],
						closed: true
					},
					{ label: 'body', at: [50, 90.5] },
					{
						line: [
							[19, 28],
							[44, 28],
							[44, 70],
							[19, 70]
						],
						closed: true
					},
					{
						line: [
							[19, 49],
							[44, 49]
						]
					},
					{
						line: [
							[56, 28],
							[81, 28],
							[81, 70],
							[56, 70]
						],
						closed: true
					},
					{
						line: [
							[56, 49],
							[81, 49]
						]
					},
					{ label: 'RA', at: [31.5, 35] },
					{ label: 'RV', at: [31.5, 63] },
					{ label: 'LA', at: [68.5, 35] },
					{ label: 'LV', at: [68.5, 63] },
					{
						line: [
							[31.5, 42],
							[31.5, 55]
						]
					},
					{
						line: [
							[33.5, 52.1],
							[31.5, 55],
							[29.5, 52.1]
						]
					},
					{
						line: [
							[68.5, 42],
							[68.5, 55]
						]
					},
					{
						line: [
							[70.5, 52.1],
							[68.5, 55],
							[66.5, 52.1]
						]
					},
					{
						line: [
							[32, 90],
							[8, 90],
							[8, 38]
						],
						soft: true
					},
					{
						line: [
							[8, 38],
							[19, 38]
						],
						soft: true
					},
					{
						line: [
							[14.9, 35.2],
							[19, 38],
							[14.9, 40.8]
						],
						soft: true
					},
					{
						line: [
							[44, 62],
							[50, 62]
						],
						soft: true
					},
					{
						line: [
							[50, 62],
							[50, 17]
						],
						soft: true
					},
					{
						line: [
							[47.2, 21.1],
							[50, 17],
							[52.8, 21.1]
						],
						soft: true
					},
					{
						line: [
							[68, 9],
							[92, 9],
							[92, 38]
						]
					},
					{
						line: [
							[92, 38],
							[81, 38]
						]
					},
					{
						line: [
							[85.1, 40.8],
							[81, 38],
							[85.1, 35.2]
						]
					},
					{
						line: [
							[62, 70],
							[62, 83]
						]
					},
					{
						line: [
							[64.8, 78.9],
							[62, 83],
							[59.2, 78.9]
						]
					}
				]
			},
			body: [
				'Two rules give you the whole path. **Atria receive** blood and **ventricles send** it out. The **right side sends to the lungs**, the **left side to the body**.',
				'Blood from the body has little oxygen. It must visit the lungs before the left side can send it out again.',
				'**Arteries** lead away from the heart, **veins** lead back to it.'
			]
		},
		{
			id: 'trace',
			type: 'solve',
			title: 'Follow one red blood cell',
			problem: 'A red blood cell leaves\nyour foot. Where does it go?',
			lines: [
				{ text: 'Right atrium, right ventricle', note: 'Veins bring it back to the right side' },
				{
					text: 'Pulmonary artery, lungs',
					note: 'The right side sends to the lungs',
					ask: {
						options: [
							'Aorta, lungs',
							'Left atrium, lungs',
							'Pulmonary artery, lungs',
							'Pulmonary vein, lungs'
						],
						answer: 2,
						hint: 'It leaves the heart now. Is that an artery or a vein?',
						why: 'The right ventricle sends blood out, so the vessel is an artery. Pulmonary means “of the lungs”. The pulmonary vein is the way back.'
					}
				},
				{
					text: 'Left atrium, left ventricle',
					note: 'Back from the lungs, now full of oxygen',
					ask: {
						options: [
							'Left atrium, left ventricle',
							'Left ventricle, left atrium',
							'Right atrium, left ventricle',
							'Aorta, left ventricle'
						],
						answer: 0,
						hint: 'Which kind of room receives, and on which side?',
						why: 'An atrium receives, then the ventricle below it sends. From the left ventricle the blood goes through the aorta to the body, and perhaps back to your foot.'
					}
				}
			]
		},
		{
			id: 'always-oxygen',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			front: 'Do all arteries carry blood that is rich in oxygen?',
			back: 'No. The pulmonary artery carries blood that is poor in oxygen.',
			note: 'An artery is named for its direction, away from the heart. The pulmonary vein is the other exception: it is rich in oxygen.'
		},
		{
			id: 'heart-hole',
			type: 'question',
			title: 'A hole in the wall',
			hint: 'What is different about the blood on the two sides of that wall?',
			board: [
				'A baby is born with a hole in the wall between the left and right ventricles. What does the hole let happen?'
			],
			options: [
				'Blood no longer reaches the lungs',
				'The two kinds of blood mix',
				'Blood skips the left atrium',
				'The heart gets a fifth room'
			],
			answer: 1,
			why: 'The right side holds blood that is poor in oxygen and the left side holds rich blood. Through the hole they mix, so the heart works harder for the same oxygen. Doctors can often close such a hole.'
		},
		{
			id: 'digestion',
			type: 'card',
			title: 'Each food has its place',
			body: [
				'**Enzymes** cut food into pieces small enough to enter the blood. Each one works on one kind of food, in its own place.',
				'Starch is cut first in the **mouth**, by saliva. Protein is cut first in the **stomach**, which is full of acid. The stomach cuts a little fat too, but the main work on fat starts in the **small intestine**.',
				'There, **bile** from the liver breaks fat into tiny drops, and enzymes from the pancreas finish all three. The small pieces pass into the blood, and the large intestine takes back water.'
			],
			board: ['starch → sugars', 'protein → amino acids', 'fat → fatty acids']
		},
		{
			id: 'first-cut',
			type: 'sort',
			title: 'Where does it mainly start?',
			hint: 'First ask what the food mostly is: starch, protein or fat?',
			groups: ['Mouth', 'Stomach', 'Small intestine'],
			items: [
				{ text: 'Egg white', group: 1 },
				{ text: 'Cooking oil', group: 2 },
				{ text: 'Rice', group: 0 },
				{ text: 'Butter', group: 2 },
				{ text: 'Lean fish', group: 1 },
				{ text: 'Boiled kamote', group: 0 }
			],
			why: 'Rice and kamote are mostly starch. Egg white and lean fish are mostly protein. Oil and butter are fat. The stomach cuts only a little of it, so the main work starts in the small intestine, with bile.'
		},
		{
			id: 'no-gallbladder',
			type: 'question',
			title: 'Which meal is hardest?',
			hint: 'What does bile do, and for which kind of food?',
			board: [
				'The gallbladder stores bile and lets out a lot of it at mealtime. A woman has had hers removed. Which food may be hard for her to digest in a large amount?'
			],
			options: [
				'Plain lugaw with salt',
				'Grilled chicken breast',
				'Boiled saba bananas',
				'Crispy lechon skin'
			],
			answer: 3,
			why: 'Lechon skin is mostly fat, and fat needs bile. Her liver still makes bile, but it drips in slowly and there is no store for a big meal. Lugaw and saba are starch, and chicken breast is protein.'
		},
		{
			id: 'feedback',
			type: 'card',
			title: 'Signals that switch off',
			body: [
				'**Hormones** are signals that travel in the blood. The pancreas makes two that work against each other.',
				'After a meal, blood sugar goes up. **Insulin** lets cells take the sugar in, and the liver stores some. When you have not eaten, **glucagon** tells the liver to let sugar out.',
				'When the level is right again, the signal stops. This is **negative feedback**: the result turns off its own cause, as in a rice cooker that stops when the rice is done.'
			],
			board: ['high sugar → insulin → falls', 'low sugar → glucagon → rises']
		},
		{
			id: 'sugar-graph',
			type: 'question',
			title: 'When is glucagon needed?',
			hint: 'Which way does glucagon push the blood sugar?',
			picture: {
				alt: 'A graph of blood sugar over time with a dashed line at the normal level. Point P is on the line before breakfast. Point Q is far above it after breakfast. Point R is below it after a long run.',
				draw: [
					{
						line: [
							[10, 8],
							[10, 88],
							[96, 88]
						]
					},
					{
						line: [
							[10, 54],
							[96, 54]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[10, 54],
							[20, 54],
							[26, 48],
							[32, 34],
							[38, 25],
							[44, 23],
							[50, 28],
							[56, 40],
							[62, 50],
							[68, 55],
							[74, 62],
							[80, 69],
							[86, 71],
							[92, 66]
						]
					},
					{ circle: [16, 54, 2.2], filled: true },
					{ circle: [44, 23, 2.2], filled: true },
					{ circle: [86, 71, 2.2], filled: true },
					{ label: 'P', at: [16, 44] },
					{ label: 'Q', at: [53, 20] },
					{ label: 'R', at: [86, 80] },
					{ label: 'time', at: [52, 96], soft: true },
					{ label: 'normal', at: [85, 46], soft: true },
					{ label: 'blood sugar', at: [32, 5], soft: true }
				]
			},
			options: [
				'Most of all at P',
				'Most of all at Q',
				'Most of all at R',
				'The same at all three'
			],
			answer: 2,
			why: 'At R the sugar is below normal, so glucagon tells the liver to let sugar out. At Q it is high, and that calls for insulin. The names sound alike, so go by the job.'
		},
		{
			id: 'no-insulin',
			type: 'question',
			title: 'No insulin after lunch',
			hint: 'What does insulin let the cells do? Where is the sugar if that does not happen?',
			board: [
				'In type 1 diabetes the pancreas makes almost no insulin. A patient eats lunch without the medicine. What happens?'
			],
			options: [
				'The sugar stays in the blood',
				'The sugar stays in the stomach',
				'The blood sugar falls too low',
				'The liver stores all the sugar'
			],
			answer: 0,
			why: 'Food is still digested and the sugar still enters the blood. But without insulin the muscle and fat cells take in very little, so the level stays high while the cells lack energy.'
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Check each line with the two rules: who sends, and to where?',
			problem: 'Blood comes from the lungs\nand goes to the brain.',
			lines: [
				'Pulmonary vein → left atrium',
				'Left atrium → left ventricle',
				'Left ventricle → pulmonary artery',
				'Artery in the neck → brain'
			],
			answer: 2,
			fix: 'Left ventricle → aorta',
			why: 'The left side sends blood to the body, through the aorta. The pulmonary artery starts at the right ventricle and leads to the lungs.'
		},
		{
			id: 'weak-thyroid',
			type: 'question',
			title: 'A new feedback loop',
			hint: 'What normally tells the pituitary to stop? Is there enough of it here?',
			board: [
				'The pituitary gland sends TSH, which makes the thyroid work. Much thyroid hormone turns TSH off. A patient’s thyroid is damaged and makes too little. What happens to TSH?'
			],
			options: [
				'TSH falls, as the thyroid is weak',
				'TSH rises, as nothing turns it off',
				'TSH stays the same all the time',
				'TSH turns into thyroid hormone'
			],
			answer: 1,
			why: 'With little thyroid hormone there is no “stop” signal, so the pituitary sends more and more TSH. That is why a blood test with high TSH can show a weak thyroid.'
		}
	]
} satisfies Lesson;
