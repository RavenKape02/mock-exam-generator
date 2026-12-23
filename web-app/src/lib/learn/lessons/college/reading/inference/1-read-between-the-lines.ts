import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/inference/1-read-between-the-lines',
	texts: {
		lunch: {
			title: 'The Lunch Box',
			paragraphs: [
				[
					'Tatay left the house at six every morning, as he had for fifteen years, with his lunch box under his arm.',
					'On Tuesday I was sent home early with a fever.',
					'The jeepney passed the plaza, and there he was on a bench under the acacia, in his work shirt, reading the job pages of a newspaper.',
					'It was ten in the morning, and his lunch box was already open beside him.',
					'I did not call out to him.'
				],
				[
					'At six that evening he came through the door, put down the empty box and asked about my day.',
					'I said that it was fine, and that we had a quiz in math.',
					'“And work, Tay?” I asked.',
					'He looked at the rice for a while.',
					'“The same,” he said, and he gave me the bigger piece of fish.'
				]
			]
		},
		ferry: {
			title: 'The Slow Way Across',
			paragraphs: [
				[
					'When the new bridge opened in May, the ferry company expected to close within a month.',
					'Crossing by bridge takes eight minutes and costs nothing, while the ferry takes thirty and charges twenty-five pesos.'
				],
				[
					'Yet the company still runs six trips a day.',
					'On weekdays the deck is almost empty.',
					'On Saturdays and Sundays passengers wait in line, many of them with cameras and children.',
					'The company has added benches to the upper deck, and a vendor now sells halo-halo near the rail.',
					'Next month it will test a trip that leaves at five in the afternoon, circles the bay and returns to the same pier.'
				],
				[
					'The captain used to apologize when the crossing was slow.',
					'Since June, he says, nobody has complained about the time.'
				]
			]
		},
		lola: {
			title: 'A Letter from Lola',
			paragraphs: [
				['Dear Migs,'],
				[
					'The mangoes came early this year, and there are far too many for one person.',
					'I gave a basket to the neighbors and another to the priest, and still the kitchen smells of them.'
				],
				[
					'Do not worry about my knee.',
					'The doctor says it is only age, and I still walk to the market on Saturdays.',
					'I have moved my bed down to the sala, but only because it is cooler there.',
					'Your room is just as you left it, and I change the sheets every Friday.'
				],
				[
					'I know that the call center is busy and that fares go up in December, so I will not ask when you are coming.',
					'The bus from the city still stops at our corner at four, in case you have forgotten.',
					'Eat your vegetables, and sleep.'
				],
				['Lola Ising']
			]
		}
	},
	steps: [
		{
			id: 'clue-plus',
			type: 'card',
			title: 'A clue plus what you know',
			body: [
				'“The tricycle driver looked at the sky, took out a plastic sheet and tied it over the seats.”',
				'Nobody says the word rain, but you know what he expects. That is an **inference**: something the text does not say, but gives you good reason to believe.'
			],
			board: [
				'Clue: a sheet over the seats',
				'You know: a sheet keeps rain off',
				'So: he expects rain'
			]
		},
		{
			id: 'small-step',
			type: 'card',
			title: 'Take the smallest step',
			body: [
				'“Ben said the adobo was delicious. When the others were washing their plates, his was still full.”',
				'**Already said:** Ben praised the adobo. This is in the text, so it is not an inference.',
				'**Too far:** Ben is angry with the cook. Nothing in the text shows that.',
				'**Just right:** Ben did not really want the food. The full plate is your proof.'
			]
		},
		{
			id: 'notebook',
			type: 'solve',
			title: 'Now you finish it',
			hint: 'Which option needs nothing more than the clue and what you know?',
			problem: 'When the teacher came near, Lia slid her notebook under a book.',
			lines: [
				{ text: 'Clue: she covers the notebook', note: 'What the text shows' },
				{
					text: 'You know: people hide what others should not see',
					note: 'What life has taught you'
				},
				{
					text: 'So: the teacher should not see it',
					note: 'Put the two together',
					ask: {
						options: [
							'So: she did not do her homework',
							'So: she does not like her teacher',
							'So: the teacher should not see it',
							'So: the notebook is not her own'
						],
						answer: 2,
						why: 'That is all the clue can prove. There may be no homework in it, or a drawing, or a surprise for the teacher. The other options choose one story without proof.'
					}
				}
			]
		},
		{
			id: 'actions',
			type: 'sort',
			title: 'What do the actions show?',
			hint: 'Picture the person. When do you do the same thing?',
			groups: ['Nervous', 'Rushed', 'Proud'],
			items: [
				{ text: 'He eats standing up, with his bag on', group: 1 },
				{ text: 'She wipes her palms before the interview', group: 0 },
				{ text: 'She shows the medal to every visitor', group: 2 },
				{ text: 'He reads his speech again, and his hands shake', group: 0 },
				{ text: 'He ties his shoes inside the jeepney', group: 1 },
				{ text: 'She frames her son’s diploma for the sala', group: 2 }
			],
			why: 'Writers often show a feeling through an action instead of naming it. Wet palms and shaking hands go with fear, and people put what they are proud of where others can see it.'
		},
		{
			id: 'tap-job',
			type: 'sentence',
			title: 'Tap the clue: he has no job',
			hint: 'In which sentence does he do something that a man with steady work would have no reason to do?',
			text: 'lunch',
			answer: 2,
			why: 'He is on a bench in his work shirt, looking for a job in the newspaper. The hour and the open lunch box fit this too, but alone they could be an early break.'
		},
		{
			id: 'the-same',
			type: 'question',
			title: 'Why say “The same”?',
			hint: 'Compare his answer with what you saw at the plaza. What does he do just before and just after he says it?',
			text: 'lunch',
			options: [
				'He does not want his child to worry',
				'He spent the whole day at his work',
				'He is angry that his child saw him',
				'He did not quite hear the question'
			],
			answer: 0,
			why: 'He stops to think, hides the truth and then gives away the bigger piece of fish, so he is protecting his child. He does not know that anyone saw him, because the child never called out or told him.'
		},
		{
			id: 'ferry',
			type: 'question',
			title: 'Why do most riders take it?',
			hint: 'When is the boat full, and what do the riders bring with them?',
			text: 'ferry',
			options: [
				'They cannot pay to use the bridge',
				'They live too far from the bridge',
				'They need to get to work on time',
				'They want to enjoy the ride itself'
			],
			answer: 3,
			why: 'It is full on weekends, with cameras and children, and one new trip goes nowhere but around the bay. The bridge is free, and the deck is nearly empty on workdays. The text says nothing about where riders live.'
		},
		{
			id: 'tap-stairs',
			type: 'sentence',
			title: 'Tap the clue: stairs hurt her',
			hint: 'Lola gives another reason for it. Which change in the house would help a bad knee?',
			text: 'lola',
			answer: 5,
			why: 'She now sleeps downstairs, and “but only because” sounds like an excuse. The sentence about her knee tells you there is a problem, but nothing about stairs.'
		},
		{
			id: 'lola',
			type: 'question',
			title: 'What is Lola hinting at?',
			hint: 'A hint is something she does not say openly. Look at the room, the sheets and the bus.',
			text: 'lola',
			options: [
				'Migs should stop worrying',
				'Migs should come and visit',
				'Migs should leave his job',
				'Migs should send her money'
			],
			answer: 1,
			why: 'The mangoes are too many for one, his bed is ready, and she tells him when the bus stops. Not to worry is something she says openly, so it is no hint. Leaving his job goes too far.'
		}
	]
} satisfies Lesson;
