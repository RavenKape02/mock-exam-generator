import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/6-word-pack-2',
	steps: [
		{
			id: 'elated',
			type: 'flashcard',
			title: 'What does elated mean?',
			hint: 'How do you feel when you win first prize?',
			front: 'Mia was **elated** when she heard her name. First prize!',
			back: 'Very, very happy',
			note: 'Synonym: overjoyed. Opposite: miserable, or very sad.'
		},
		{
			id: 'furious',
			type: 'flashcard',
			title: 'What does furious mean?',
			hint: 'Someone cut down a tree that he loved. How would he feel?',
			front: 'Papa was **furious** when he saw that someone had cut down his mango tree.',
			back: 'Very, very angry',
			note: 'Furious is stronger than angry, just as boiling is stronger than hot.'
		},
		{
			id: 'anxious',
			type: 'flashcard',
			title: 'What does anxious mean?',
			hint: 'Why couldn’t Dan sleep?',
			front: 'Dan was too **anxious** to sleep. The test results would come out in the morning.',
			back: 'Worried about what may happen',
			note: 'Synonym: nervous. Opposite: calm.'
		},
		{
			id: 'astonished',
			type: 'flashcard',
			title: 'What does it mean?',
			hint: 'Did they expect Lola to dance?',
			front: 'We were **astonished** when our quiet Lola ran up to the stage and danced.',
			back: 'Very surprised',
			note: 'Synonym: amazed. It is stronger than surprised.'
		},
		{
			id: 'indifferent',
			type: 'flashcard',
			title: 'What does indifferent mean?',
			hint: 'Did Leo cheer for one of the teams?',
			front:
				'Everyone cheered for a team. Only Leo was **indifferent**. He went on reading his book.',
			back: 'Not caring one way or the other',
			note: 'Be careful: it does not mean “not different”. An indifferent person has no interest.'
		},
		{
			id: 'paint-color',
			type: 'question',
			title: 'Which word fits?',
			hint: 'Did Carlo have a favorite color?',
			board: [
				'The class argued about the new wall color. Carlo was ___. Any color was fine with him.'
			],
			options: ['furious', 'anxious', 'indifferent', 'elated'],
			answer: 2,
			why: 'Any color was fine, so he did not care who won. A furious Carlo would argue too. An anxious Carlo would worry about the result.'
		},
		{
			id: 'envious',
			type: 'flashcard',
			title: 'What does envious mean?',
			hint: 'What does Pia wish for?',
			front:
				'Pia was **envious** when she saw her friend’s new bicycle. She wished that it were hers.',
			back: 'Wanting what someone else has',
			note: 'Synonym: jealous. You can say it with a noun too: she felt envy.'
		},
		{
			id: 'gloomy',
			type: 'flashcard',
			title: 'What does gloomy mean?',
			hint: 'What happened to him, and does he want to play?',
			front: 'Sam was **gloomy** after his best friend moved away. He did not want to play.',
			back: 'Sad and without hope',
			note: 'A dark and cloudy day is called gloomy too. Opposite: cheerful.'
		},
		{
			id: 'relieved',
			type: 'flashcard',
			title: 'What does relieved mean?',
			hint: 'What was Mama worried about before my sister came home?',
			front: 'Mama was **relieved** when my sister came home from the storm, wet but safe.',
			back: 'Glad that a worry is over',
			note: 'First comes the worry, then the relief. Medicine can relieve pain too: it takes the pain away.'
		},
		{
			id: 'remorseful',
			type: 'flashcard',
			title: 'What does it mean?',
			hint: 'What does Jed wish he could do now?',
			front:
				'Jed was **remorseful** after he shouted at his lola. He wished he could take back his words.',
			back: 'Very sorry for something you did',
			note: 'Synonym: regretful. Remorse is that sorry feeling, and -ful means full of it.'
		},
		{
			id: 'content',
			type: 'flashcard',
			title: 'What does content mean?',
			hint: 'Does Lolo ask for more?',
			front: 'Lolo does not need a big house. He is **content** with his garden and his old radio.',
			back: 'Happy with what you have',
			note: 'Say it with a strong end: con-TENT. The CON-tent of a box is what is inside it.'
		},
		{
			id: 'does-it-match',
			type: 'sort',
			title: 'Does the feeling match?',
			hint: 'Say what the feeling means. Would that person really say these words?',
			groups: ['Match', 'No match'],
			items: [
				{
					text: 'elated: “We won! We won!”',
					group: 0
				},
				{
					text: 'anxious: “All will be well.”',
					group: 1
				},
				{
					text: 'astonished: “I knew it.”',
					group: 1
				},
				{
					text: 'gloomy: “Nothing is fun.”',
					group: 0
				},
				{
					text: 'envious: “I want hers.”',
					group: 0
				},
				{
					text: 'content: “I need more.”',
					group: 1
				},
				{
					text: 'relieved: “Safe at last!”',
					group: 0
				},
				{
					text: 'remorseful: “Not my fault.”',
					group: 1
				}
			],
			why: 'An anxious person worries, and an astonished person did not know. A content person has enough. A remorseful person says “I am sorry”, because he knows that it was his fault.'
		}
	]
} satisfies Lesson;
