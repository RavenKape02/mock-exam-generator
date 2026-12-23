import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/reading-comprehension/1-read-and-prove',
	texts: {
		drum: {
			title: 'The Quiet Drum',
			paragraphs: [
				[
					'Dario practiced the big drum every afternoon behind the covered court.',
					'The town fiesta was only two weeks away, and his group would lead the parade.'
				],
				[
					'On Monday, his little sister Mila had a fever, and their parents were at work.',
					'Dario sat beside her bed and tapped two sticks on a folded blanket.',
					'He counted every beat in a whisper, and the room stayed quiet.',
					'He did the same on Tuesday and Wednesday.'
				],
				[
					'On Thursday, Mila was well again, and Dario carried his drum back to the court.',
					'His teacher listened to the whole song with her eyes closed.',
					'“You used to rush the ending,” she said, “but today every beat was on time.”',
					'Dario smiled and held up his two sticks.'
				]
			]
		},
		salt: {
			title: 'Salt from the Sun',
			paragraphs: [
				['Some farms near the sea have no plants at all.', 'Their harvest is salt.'],
				[
					'At high tide, the workers let sea water into wide, shallow ponds, and then they close the gates.',
					'For days, the sun and the wind slowly dry up the water.',
					'The salt cannot go with it, so white grains begin to cover the floor of the pond.',
					'The workers push the grains into small hills with a wooden rake and carry them to a hut with a roof.'
				],
				[
					'This work is done in the dry months.',
					'A strong shower can turn the grains back into salty water in a few minutes.',
					'When the rainy season comes, many salt makers fish or plant rice until the sky is clear again.'
				]
			]
		},
		soup: {
			title: 'One More Bowl',
			paragraphs: [
				[
					'Aling Nena has a small eatery beside the terminal.',
					'Every morning she cooks one big pot of soup, and the drivers come for it at noon.'
				],
				[
					'One rainy day, an old man stood outside and read the menu for a long time.',
					'He counted the coins in his hand, looked at the prices again and put the coins back in his pocket.',
					'Aling Nena filled a bowl to the top and set it on the nearest table.',
					'“Please help me finish this, sir,” she said, “because I cooked too much today.”'
				],
				[
					'The man sat down and ate slowly.',
					'Behind Aling Nena, the big pot was already empty, and two drivers were asking for soup.',
					'When he left, she washed his bowl and hummed a song.'
				]
			]
		}
	},
	steps: [
		{
			id: 'point-to-it',
			type: 'card',
			title: 'Point to your proof',
			body: [
				'After you read, a question may have an answer that sounds nice but is not in the text. So do not choose by feeling.',
				'Go back and find the sentence that shows the answer. That sentence is your **proof**. If you cannot find one, look again.'
			],
			board: ['1. What does it ask?', '2. Find the sentence', '3. Choose what it shows']
		},
		{
			id: 'watch',
			type: 'card',
			title: 'Watch: from proof to answer',
			body: [
				'“Ben ran to the gate with one shoe in his hand. The school bus was already moving.”',
				'**Question:** Was Ben early or late?',
				'**Proof:** The bus was already moving.',
				'**Answer:** Ben was late. The text never uses the word “late”, but the proof shows it.'
			]
		},
		{
			id: 'tap-stayed-home',
			type: 'sentence',
			title: 'Tap why Dario stayed home',
			hint: 'On which day did he stop going to the court? Read what happened on that day.',
			text: 'drum',
			answer: 2,
			why: 'Mila was sick and no parent was at home, so Dario stayed with her. The next sentence tells what he did at home, not why he was there.'
		},
		{
			id: 'how-he-got-better',
			type: 'question',
			title: 'Why did Dario play better?',
			hint: 'What did he do beside Mila’s bed from Monday to Wednesday?',
			text: 'drum',
			options: [
				'His teacher gave him extra lessons',
				'He rested for three days',
				'He practiced the beat with two sticks',
				'He played the song in the parade'
			],
			answer: 2,
			why: 'He tapped and counted every beat at home for three days. The two sticks are his answer to the teacher. He did not rest, and the parade has not happened yet.'
		},
		{
			id: 'main-idea',
			type: 'card',
			title: 'Main idea or one detail?',
			body: [
				'“What is the text mostly about?” asks for the **main idea**. One sentence is not enough to prove it. The whole text must fit.',
				'Ask of each option: do most of the sentences talk about this? If only one sentence does, it is a detail.'
			],
			board: ['Too small: one detail', 'Too big: more than the text', 'Right: fits every part']
		},
		{
			id: 'salt-main-idea',
			type: 'question',
			title: 'What is it mostly about?',
			hint: 'Read the first words of each part again. What do all three parts talk about?',
			text: 'salt',
			options: [
				'How salt is made from sea water',
				'Why wooden rakes are used for salt',
				'How people earn money near the sea',
				'What salt makers plant when it rains'
			],
			answer: 0,
			why: 'Every part helps to tell how sea water becomes salt. The rake and the rice are in one sentence each, so they are details. Earning money near the sea is too big: that could also be boats and hotels.'
		},
		{
			id: 'tap-water-gone',
			type: 'sentence',
			title: 'Tap why the water is gone',
			hint: 'What makes wet clothes on a line dry? Look for the same thing in the text.',
			text: 'salt',
			answer: 3,
			why: '“Dry up” means that the water goes into the air. The sentence about the gates tells how the water comes in. The one after your proof tells what stays behind.'
		},
		{
			id: 'salt-and-rain',
			type: 'question',
			title: 'What would happen next?',
			hint: 'Find the sentence about a strong shower. What does it do to the grains?',
			text: 'salt',
			board: ['The pond is white with grains. Then it rains hard all night.'],
			options: [
				'The grains get bigger and whiter',
				'The workers plant rice in the pond',
				'The wind dries the pond by morning',
				'The workers must wait for salt again'
			],
			answer: 3,
			why: 'The proof is in the last part: a shower turns the grains back into salty water. So the sun and the wind must start again, and that takes days.'
		},
		{
			id: 'tap-no-money',
			type: 'sentence',
			title: 'Tap why he stayed outside',
			hint: 'The text does not say it directly. What stops him from going in? One of his actions shows it.',
			text: 'soup',
			answer: 3,
			why: 'He looked at the prices and put his coins away, so he did not have enough money. The sentence before it says only that he read the menu for a long time.'
		},
		{
			id: 'why-she-said-it',
			type: 'question',
			title: 'Why did she say that?',
			hint: 'How might the old man feel if she said, “You have no money, so this is free”?',
			text: 'soup',
			board: ['“Please help me finish this, sir, because I cooked too much today.”'],
			options: [
				'She wanted to go home early',
				'She did not want him to feel ashamed',
				'She thought the soup was not good',
				'She wanted him to pay for it later'
			],
			answer: 1,
			why: 'She gave him a full bowl, and she asked for help so that he could accept it easily. Nothing in the text says that she wanted to go home or to be paid.'
		},
		{
			id: 'tap-kind-lie',
			type: 'sentence',
			title: 'Tap proof of her kind lie',
			hint: 'She said that she cooked too much. If that were true, what would you see at the end of the story?',
			text: 'soup',
			answer: 7,
			why: 'The pot was empty, and two drivers still wanted soup. So she had not cooked too much. She said it only to be kind, and this sentence is the proof.'
		}
	]
} satisfies Lesson;
