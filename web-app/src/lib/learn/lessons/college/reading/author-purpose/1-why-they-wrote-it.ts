import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/author-purpose/1-why-they-wrote-it',
	texts: {
		dogs: {
			title: 'The Open Gates of Rizal Street',
			paragraphs: [
				[
					'Eleven people in our barangay were bitten by dogs last year, according to the health center.',
					'Nine of those dogs had owners.',
					'Most of the owners had believed that a dog that is kind to the family is kind to everyone.'
				],
				[
					'A leash costs less than two hundred pesos, while a bite means several trips to the clinic and weeks of worry.',
					'Vaccination for dogs is free every March, yet the line at the covered court was short again this year.'
				],
				[
					'My son still walks to school on the far side of the road, with his eyes on every open gate.',
					'Owners who love their dogs should close those gates, use a leash and join the line next March.',
					'It would take one morning and the price of a few snacks.'
				]
			]
		},
		bill: {
			title: 'Reading Your Electric Bill',
			paragraphs: [
				[
					'The largest number on an electric bill is not always the most useful one.',
					'Look first for the kilowatt-hours, often written as kWh.',
					'This is the amount of electricity that your home used, and unlike the price, it does not change when rates go up.'
				],
				[
					'Next, divide it by the number of days in the billing period.',
					'The answer is your daily use, which you can compare with last month’s even if one period was longer.'
				],
				[
					'Then think about what heats or cools, because these machines usually use the most.',
					'Ironing all the clothes at one time, for example, uses less electricity than heating the iron again every morning.',
					'Finally, keep your bills in one envelope.',
					'Three months of numbers will tell you more than one surprising total.'
				]
			]
		},
		walk: {
			title: 'Covered Walk Opens',
			paragraphs: [
				[
					'A covered walk now links the bus terminal to the public market.',
					'It is 180 meters long and has a ramp at each end.',
					'Work began in January and ended in August, two months later than planned.'
				],
				[
					'The town spent 4.2 million pesos on the project, most of it on the steel roof.',
					'About three thousand people use the walk each day, according to a count made by students in September.',
					'After years of mud and umbrellas, shoppers finally have the walk they deserve.',
					'Vendors may not set up stalls along it.'
				],
				[
					'The town plans to extend the walk to the high school next year.',
					'A meeting with parents and students will be held in November.'
				]
			]
		},
		rooster: {
			title: 'The Rooster Next Door',
			paragraphs: [
				[
					'Our neighbor’s rooster believes that the sun works for him.',
					'At three in the morning, to be safe, he gives it a first warning.',
					'At half past three he repeats himself, in case the sun was not listening.'
				],
				[
					'My father has tried earplugs, a second pillow and polite talks with the owner.',
					'My mother has tried chopping onions while looking at the rooster in a certain way.',
					'Nothing helps.'
				],
				[
					'Last week, the power went out during the night, my phone died, and I had an exam at seven.',
					'At five, a terrible, beautiful noise came through the window.',
					'I reached my seat with ten minutes to spare.',
					'My father has stopped buying earplugs, although he says that this is only because of the price.'
				]
			]
		}
	},
	steps: [
		{
			id: 'after-reading',
			type: 'card',
			title: 'What are you left with?',
			body: [
				'Writers want something from you. To find the **purpose**, ask what you are meant to do when you finish reading.',
				'You may now know something, want to do something, or simply have enjoyed a story.'
			],
			board: ['Inform: know or understand it', 'Persuade: agree or act', 'Entertain: enjoy it']
		},
		{
			id: 'same-topic',
			type: 'card',
			title: 'Watch: one topic, three aims',
			body: [
				'**Inform:** The first jeepney leaves at five and seats eighteen. You get facts.',
				'**Persuade:** Night workers wait an hour for a ride. The city should add a trip at four. You get a reason and a request.',
				'**Entertain:** The old jeepney coughed twice, and Lolo coughed back. You get a scene to enjoy.',
				'The topic is the same each time. What changes is what the words try to do to you.'
			]
		},
		{
			id: 'sort-lines',
			type: 'sort',
			title: 'What does each line want?',
			hint: 'Does it give you a fact, ask for something, or make you smile?',
			groups: ['Inform', 'Persuade', 'Entertain'],
			items: [
				{ text: 'We must fix the footbridge before June', group: 1 },
				{ text: 'The market opens at 4 a.m. every day', group: 0 },
				{ text: 'The goat ate my homework, then asked for more', group: 2 },
				{ text: 'Give your old books a second life: donate', group: 1 },
				{ text: 'Mangoes are a source of vitamin C', group: 0 },
				{ text: 'Our cat runs the house, and we pay the bills', group: 2 }
			],
			why: '“Must” and “donate” ask you to act. The opening hour and the vitamin are facts you can check. The goat and the cat are there for the fun of the picture.'
		},
		{
			id: 'tap-want',
			type: 'sentence',
			title: 'Tap what the writer wants',
			hint: 'The text is full of facts. Which sentence tells certain people what to do?',
			text: 'dogs',
			answer: 6,
			why: '“Should” turns the facts into a request, so the purpose is to persuade. The number of bites and the free vaccine are there to make you agree with it.'
		},
		{
			id: 'leash',
			type: 'question',
			title: 'Why give the leash price?',
			hint: 'What does the same sentence compare the price with? How does that help the writer’s request?',
			text: 'dogs',
			board: ['“A leash costs less than two hundred pesos”'],
			options: [
				'To complain that leashes cost too much',
				'To blame the clinic for its high prices',
				'To show that the safe choice is the easy one',
				'To tell readers where they can buy a leash'
			],
			answer: 2,
			why: 'Next to clinic trips and weeks of worry, a leash is cheap and simple, so an owner has no excuse. Each detail in a persuasive text supports what the writer wants.'
		},
		{
			id: 'bill',
			type: 'question',
			title: 'What is the main purpose?',
			hint: 'Look at the small words: first, next, then, finally. What can you do after reading?',
			text: 'bill',
			options: [
				'To help readers understand their bill',
				'To convince readers that rates are too high',
				'To warn readers about the use of irons',
				'To amuse readers with a surprising bill'
			],
			answer: 0,
			why: 'Each step teaches you how to read the numbers. The writer says that rates can go up but never complains about them, and the iron is only one example. “Look” and “keep” are steps here, not a plea.'
		},
		{
			id: 'fact-or-opinion',
			type: 'card',
			title: 'Facts and opinions',
			body: [
				'A **fact** can be checked: a date, a price, a count. An **opinion** is a judgment, and others may disagree.',
				'Words such as best, unfair, should and too long often show what a writer feels, even in a text that looks like plain news.'
			],
			board: ['Fact: the bridge took two years', 'Opinion: that was far too long']
		},
		{
			id: 'tap-opinion',
			type: 'sentence',
			title: 'Tap the one opinion',
			hint: 'For each sentence, ask how you could check it. Which one can you only agree with or not?',
			text: 'walk',
			answer: 5,
			why: 'Nobody can measure what shoppers “deserve”, so this is the writer’s own feeling. “Two months later than planned” sounds like blame, but you can check it with two dates.'
		},
		{
			id: 'rooster',
			type: 'question',
			title: 'Why was this written?',
			hint: 'What does the writer do with the rooster: explain him, complain about him, or have fun with him?',
			text: 'rooster',
			options: [
				'To explain why roosters crow so early',
				'To entertain with a small family story',
				'To ask owners to keep roosters quiet',
				'To give advice on how to sleep through noise'
			],
			answer: 1,
			why: 'A rooster who warns the sun and a father who will not admit he was wrong are there to make you smile. There is no request, no advice that works, and no real reason for the crowing.'
		}
	]
} satisfies Lesson;
