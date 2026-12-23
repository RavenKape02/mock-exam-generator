import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/main-idea/1-main-idea',
	texts: {
		night: {
			title: 'Lights On in Room 4',
			paragraphs: [
				[
					'At six in the evening, when most classrooms in San Isidro are dark, the lights in Room 4 come on.',
					'The forty adults who take their seats there have spent the day selling fish, driving tricycles or cleaning other people’s homes.',
					'For these workers, a free night program has finally made it possible to finish high school.'
				],
				[
					'Classes run only from Monday to Thursday, so nobody loses a weekend of income.',
					'Lessons are printed, because many students share one phone with the whole family.',
					'A retired teacher watches their younger children in the next room.',
					'When someone misses a week, a classmate brings the work to the house.'
				],
				[
					'Last June, twenty-six of the students received their diplomas, and eleven of them have since enrolled in college.'
				]
			]
		},
		ducks: {
			title: 'Ducks on Duty',
			paragraphs: [
				[
					'The golden apple snail was brought to the Philippines in the 1980s as food, but it soon became one of the worst pests of young rice.',
					'Some farmers now fight it with ducks.',
					'Once the seedlings are strong enough, the birds are let into the field, where they spend the day eating snails, insects and weeds.',
					'As they paddle, they stir the mud, and this makes it harder for new weeds to grow.',
					'Their droppings feed the soil, so the farmer can buy less fertilizer.'
				],
				[
					'The method needs care.',
					'Ducks that enter too early trample the seedlings, and they must be taken out before the grains form, or they will eat the harvest.',
					'At the right time, however, one flock can replace several products that the farmer would otherwise have to buy.'
				]
			]
		},
		notebook: {
			title: 'The Blue Notebook',
			paragraphs: [
				[
					'My aunt keeps a blue notebook beside the cash box of her sari-sari store.',
					'In it she writes who took rice, who took sardines, and how much each one owes.',
					'She adds the numbers twice, because she cannot afford a mistake.'
				],
				[
					'In November, a storm took half the roofs on our street.',
					'The next morning she opened the store early, handed out noodles and candles, and wrote nothing down.',
					'I asked if I should get the notebook.',
					'She told me it was wet, although I could see it on its shelf, perfectly dry.'
				],
				[
					'By February, people began to come with small bills folded in their hands.',
					'“For the noodles,” they said.',
					'My aunt always looked surprised, and she always asked them what noodles they meant.'
				]
			]
		},
		library: {
			title: 'A Table on Sunday',
			paragraphs: [
				[
					'Some people say that a public library is a waste of money now that students have phones.',
					'It is true that a phone can find a fact in seconds.',
					'But it cannot give anyone a quiet table, and many of our homes do not have one.',
					'Our town library should open on Sundays, the one day when most students are free to use it.'
				],
				[
					'On weekdays it closes at five, only an hour after the last class.',
					'On Saturdays many of us help our parents in the market or in the fields.',
					'The cost would be small: one librarian, a few lights and two electric fans.'
				],
				[
					'Last exam week, I counted nineteen students reviewing on the steps of the locked building.',
					'They had already chosen where they wanted to study.'
				]
			]
		},
		bay: {
			paragraphs: [
				[
					'For three months each year, no nets go down in the inner bay of our town.',
					'The closure begins in December, when many of the fish come in to lay their eggs.'
				],
				[
					'The first year, the fishers were angry.',
					'They had boats to pay for, and fish are easiest to catch when they gather to breed.',
					'The town offered them paid work instead, repairing the pier and guarding the bay at night.',
					'By the third year, the catch in the open months had grown so much that a week in April earned more than it had before the closure.',
					'Nobody had put new fish into the water.',
					'The old ones had only been given time to multiply.'
				],
				['Today it is the fishers, not the mayor, who remind one another when December is near.']
			]
		}
	},
	steps: [
		{
			id: 'topic-and-point',
			type: 'card',
			title: 'The topic and the point',
			body: [
				'The **topic** is what a text is about. A few words can name it.',
				'The **main idea** is what the author says about that topic. It needs a full sentence, and all the parts of the text help to show it.'
			],
			board: ['Topic: rain barrels', 'Main idea: rain barrels save families money']
		},
		{
			id: 'watch',
			type: 'card',
			title: 'Watch: test each answer',
			body: [
				'“Our bakery opens at four. By five, drivers are buying bread for the road. By six, parents are in line with their children. The week it closed, the whole street was late.”',
				'**Too narrow:** Drivers buy bread at five. Only one sentence says this.',
				'**Too broad:** Every town needs a bakery. The text speaks of one street.',
				'**Just right:** The bakery starts the day for our street. Every sentence helps to show it.'
			]
		},
		{
			id: 'sort-parts',
			type: 'sort',
			title: 'Topic, main idea or detail?',
			hint: 'Is it a full sentence? If so, would the other sentences help to prove it, or does it help to prove another one?',
			groups: ['Topic', 'Main idea', 'Detail'],
			items: [
				{ text: 'Our new footbridge', group: 0 },
				{ text: 'The footbridge has made our walk to school safer', group: 1 },
				{ text: 'The footbridge has rails on both sides', group: 2 },
				{ text: 'Dinner without phones', group: 0 },
				{ text: 'One mother puts all the phones in a basket', group: 2 },
				{ text: 'Families talk more when dinner has no phones', group: 1 }
			],
			why: 'A topic is only a name. The rails are one reason why the walk is safer, and the basket is one way to keep phones away, so both are details that support a bigger point.'
		},
		{
			id: 'tap-main',
			type: 'sentence',
			title: 'Tap the main idea',
			hint: 'It is not always the first sentence. Which one do the printed lessons and the class days help to prove?',
			text: 'night',
			answer: 2,
			why: 'Everything after this sentence shows how the program makes finishing school possible. The first sentence only sets the scene, and the last one gives a result.'
		},
		{
			id: 'ducks',
			type: 'question',
			title: 'What is the main idea?',
			hint: 'Test each option against both paragraphs. Which one still fits when you reach the second?',
			text: 'ducks',
			options: [
				'Ducks eat the snails that damage young rice plants',
				'With good timing, ducks do several jobs in a rice field',
				'Animals work better than chemicals on any kind of farm',
				'Ducks often trample seedlings and eat the harvest'
			],
			answer: 1,
			why: 'The first paragraph lists the jobs, and the second is about timing. Eating snails is only one of the jobs, and the text says nothing about every kind of farm.'
		},
		{
			id: 'unsaid',
			type: 'card',
			title: 'When no sentence says it',
			body: [
				'A story often leaves its main idea unsaid. Then you build it yourself.',
				'Say each part in a few words. Then ask what the parts show together.'
			],
			board: [
				'Part 1: Lolo forgets our names',
				'Part 2: he still sings every word of his songs',
				'Together: music stays with him'
			]
		},
		{
			id: 'notebook',
			type: 'question',
			title: 'What is the main idea?',
			hint: 'Say each paragraph in a few words. Why does she say that the notebook is wet?',
			text: 'notebook',
			options: [
				'A store owner must keep a careful record of every debt',
				'A strong storm can damage most of the houses on a street',
				'People soon forget what they owe after a disaster',
				'A careful store owner gives quietly when others need help'
			],
			answer: 3,
			why: 'She counts every peso, then gives food away and pretends that she did not. The record of debts is only the first paragraph, and the neighbors do not forget: they come back to pay.'
		},
		{
			id: 'tap-point',
			type: 'sentence',
			title: 'Tap the writer’s main point',
			hint: 'The writer lets the other side speak first. What does the writer want to happen?',
			text: 'library',
			answer: 3,
			why: 'The class hours, the Saturday work and the small cost are all reasons to open on Sundays. The first sentence is the view that the writer argues against.'
		},
		{
			id: 'best-title',
			type: 'question',
			title: 'Which title fits best?',
			hint: 'A good title points to the main idea. What happened in the bay, and what came of it?',
			text: 'bay',
			options: [
				'A Season of Rest That Fills the Nets',
				'New Jobs for the Fishers of the Bay',
				'How to Catch More Fish in Any Season',
				'Angry Fishers Fight the Mayor’s Rule'
			],
			answer: 0,
			why: 'The whole text shows that resting the bay brought a bigger catch. The jobs and the anger are parts of the story, and the text is against fishing in every season.'
		}
	]
} satisfies Lesson;
