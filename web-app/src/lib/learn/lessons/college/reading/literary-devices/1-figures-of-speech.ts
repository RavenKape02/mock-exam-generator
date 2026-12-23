import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/literary-devices/1-figures-of-speech',
	texts: {
		fiesta: {
			title: 'Before the Fiesta',
			paragraphs: [
				[
					'By four in the afternoon, the plaza was ready for the fiesta.',
					'Rows of paper flags crossed the street like the lines on a sheet of music.',
					'The smell of roasting pork was an invitation to every house.',
					'Children raced around the stage as fast as swallows.',
					'Only the old church bell refused to join in.'
				],
				[
					'It had cracked in the last earthquake, and the priest had ordered a new one from the city.',
					'The truck that carried it was three hours late.',
					'My uncle, who had rung that bell for twenty years, waited at the corner with his hands in his pockets.',
					'People greeted him, but his silence was a closed door.'
				],
				[
					'At six, two headlights appeared at the end of the road, and he began to walk, and then to run.'
				]
			]
		},
		late: {
			title: 'A Talk About Time',
			paragraphs: [
				[
					'Our adviser, Sir Dante, had spent two weeks preparing his talk on being on time.',
					'There were slides, a short film, and a clock as big as a bilao that he had borrowed from the gym.',
					'“A minute is a seed,” he liked to tell us.',
					'“Waste it, and nothing grows.”'
				],
				[
					'We were all in our seats at seven, as the memo had asked.',
					'The principal sat in front with her notebook.',
					'At half past seven we were still looking at the clock.',
					'At ten to eight, Sir Dante came through the door with his tie over his shoulder and his laptop under his arm.'
				],
				[
					'He looked at the giant clock, and then, for a long time, at the floor.',
					'“We will begin,” he said, “with a true story.”'
				]
			]
		},
		hole: {
			title: 'To the Editor',
			paragraphs: [
				[
					'The hole in the road outside our health center has been there so long that we should give it a birthday party.',
					'In the rainy season, it is deep enough for a fishing contest.',
					'We joke about it because jokes are free, and cement, we are told, is not.'
				],
				[
					'Last Monday, however, a tricycle carrying a pregnant woman tipped over in that hole.',
					'She and the driver had only bruises.',
					'The next patient may not be so lucky.'
				],
				[
					'We have written to the town office three times since January, and three times we have been thanked for our patience.',
					'Our patience is now in worse condition than the road.',
					'Please send a crew before the rains return.'
				]
			]
		}
	},
	steps: [
		{
			id: 'not-word-for-word',
			type: 'card',
			title: 'Not true word for word',
			body: [
				'“By noon, our classroom was an oven.” Nobody baked bread there. The writer means that it was very hot.',
				'That is a **figure of speech**: words that say one thing to make you see or feel another. To understand one, ask three questions.'
			],
			board: [
				'What is it about?\nThe room',
				'Compared to what?\nAn oven',
				'What do they share?\nHeat'
			]
		},
		{
			id: 'four-names',
			type: 'card',
			title: 'Four figures to know',
			body: [
				'**Simile:** compares with like or as. Her hands were like ice.',
				'**Metaphor:** says that one thing is another. Her hands were ice.',
				'**Personification:** gives human actions or feelings to a thing. The wind sang to us.',
				'**Hyperbole:** exaggerates on purpose. I waited a hundred years for that bus.'
			]
		},
		{
			id: 'fan',
			type: 'flashcard',
			title: 'Which figure of speech is it?',
			front: '“The electric fan argued with the heat all night.”',
			back: 'Personification',
			note: 'Only people argue. The fan was working hard and losing.'
		},
		{
			id: 'million',
			type: 'flashcard',
			title: 'And this one?',
			front: '“My bag weighs more than a carabao.”',
			back: 'Hyperbole',
			note: 'It cannot be true. It only means that the bag is very heavy.'
		},
		{
			id: 'sort-figures',
			type: 'sort',
			title: 'Sort the figures of speech',
			hint: 'Look for like or as first. Then ask: does a thing act like a person, or is it called another thing?',
			groups: ['Simile', 'Metaphor', 'Personification'],
			items: [
				{ text: 'The night market is a river of lights', group: 1 },
				{ text: 'The old bus complained all the way up the hill', group: 2 },
				{ text: 'The sea was as flat as glass', group: 0 },
				{ text: 'The rain knocked and asked to come in', group: 2 },
				{ text: 'He ran like a frightened goat', group: 0 },
				{ text: 'Her advice was a lamp in the dark', group: 1 }
			],
			why: 'Like and as mark the two similes. The market and the advice are called something else, so they are metaphors. A bus cannot complain and rain cannot ask, but people can.'
		},
		{
			id: 'tap-person',
			type: 'sentence',
			title: 'Tap the personification',
			hint: 'Look for a thing that does what only a person can choose to do.',
			text: 'fiesta',
			answer: 4,
			why: 'A bell cannot refuse. It was silent because it had cracked. The smell of pork is called an invitation, so that sentence is a metaphor.'
		},
		{
			id: 'closed-door',
			type: 'question',
			title: 'What does his silence say?',
			hint: 'What does a closed door say to someone who comes near?',
			text: 'fiesta',
			board: ['“his silence was a closed door”'],
			options: [
				'He was locked out of the church',
				'He was angry with the priest',
				'He could not hear the people',
				'He did not want to talk to anyone'
			],
			answer: 3,
			why: 'A closed door keeps people out, and so did his silence. No real door is meant. He was waiting for the bell, and nothing in the text says that he was angry with anyone.'
		},
		{
			id: 'irony',
			type: 'card',
			title: 'Irony: the opposite happens',
			body: [
				'**Irony** is a gap between what you expect and what you get.',
				'It can be in events: the fire station burns down. It can also be in words, when someone says the opposite of what they mean: “Lovely weather,” she said, and poured the rain out of her shoes.',
				'In events, bad luck alone is not irony. The result must go against what you had reason to expect.'
			]
		},
		{
			id: 'late',
			type: 'question',
			title: 'What is ironic in this story?',
			hint: 'What did you expect from this speaker, because of his topic?',
			text: 'late',
			options: [
				'The clock was borrowed from the gym',
				'A talk on being on time starts late',
				'The talk took him two weeks to prepare',
				'The principal came with her notebook'
			],
			answer: 1,
			why: 'Of all people, the man giving that talk should have been there at seven. The other options are true, but none of them goes against what you would expect.'
		},
		{
			id: 'exaggerate',
			type: 'question',
			title: 'Why joke about fishing?',
			hint: 'What does the letter ask for in its last line? How do the jokes help with that?',
			text: 'hole',
			board: ['“deep enough for a fishing contest”'],
			options: [
				'To make an old problem hard to ignore',
				'To show that the hole is only a joke',
				'To give the exact depth of the hole',
				'To invite readers to a fishing contest'
			],
			answer: 0,
			why: 'Nobody could fish there, so the line does not measure the hole. The picture makes readers notice it and remember it. The accident and the request for a crew show that the writer is serious.'
		}
	]
} satisfies Lesson;
