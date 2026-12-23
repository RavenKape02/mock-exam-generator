import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/reading/word-meaning/1-context-clues',
	texts: {
		radio: {
			title: 'The Radio Doctor',
			paragraphs: [
				[
					'Everyone on Mabini Street calls Mang Doro the radio doctor.',
					'His shop is so small that one customer has to step out before another can come in.'
				],
				[
					'Most of the radios on his shelves are obsolete.',
					'The factories stopped making them thirty years ago, and no store sells the parts.',
					'Mang Doro makes the parts himself, out of wire, old clocks and patience.'
				],
				[
					'He is also meticulous.',
					'Before he closes a radio, he cleans each screw, tests each wire twice and writes what he did on a card.',
					'The work brings in little, and he could earn more by selling phone cases.',
					'When I told him so, he only turned a knob, and a singer’s voice came out of the box, as clear as if she were in the room.'
				]
			]
		},
		houses: {
			title: 'Cool Without a Fan',
			paragraphs: [
				[
					'Long before electric fans, builders in this country knew how to temper the heat.',
					'They could not make the day any cooler, but they could make a room much easier to sit in.',
					'They raised the floor on posts, so that air could pass under the house as well as through it.',
					'They put wide windows on opposite walls, because a breeze that comes in also needs a way out.',
					'Under a high roof of nipa, warm air could rise far above people’s heads.'
				],
				[
					'Many new houses do the reverse.',
					'With a low metal roof and one small window, a bedroom becomes an oven by two in the afternoon, and no breeze gets in.',
					'The family then buys a stronger fan, which only pushes the stifling air around.'
				]
			]
		},
		letter: {
			title: 'A Letter from Ate Liza',
			paragraphs: [
				['Dear Paolo,'],
				[
					'You asked me to be honest about college, so I will be.',
					'The first month was hard.',
					'I knew nobody, my room was hot, and I failed two quizzes in one week.',
					'I nearly packed my bag.'
				],
				[
					'Then a classmate from Samar asked if I wanted to review with her, and things began to change.',
					'We are not brilliant, but we are tenacious.',
					'When a problem beats us at night, we sit down with it again in the morning.',
					'Last week it took us four tries to finish one page of chemistry.'
				],
				[
					'I still miss Nanay’s sinigang, and I still count my coins at the end of the month.',
					'But I have not dropped a single class.',
					'Visit me in June, and I will show you where the cheap rice meals are.'
				]
			]
		}
	},
	steps: [
		{
			id: 'cover-it',
			type: 'card',
			title: 'Let the sentence tell you',
			body: [
				'“The bridge was so **precarious** that we crossed one at a time and held the rope with both hands.”',
				'You may not know the word, but you know why people hold on like that: they could fall. So precarious must mean not safe.'
			],
			board: [
				'1. Cover the word',
				'2. Put in a word of your own',
				'3. Pick the closest option',
				'4. Read the sentence with it'
			]
		},
		{
			id: 'clue-kinds',
			type: 'card',
			title: 'Four clues to look for',
			body: [
				'**Same meaning:** The soil is arid, or very dry.',
				'**Opposite:** Ana talks to everyone, but her twin is reticent.',
				'**Result:** He was so famished that he ate four plates of rice.',
				'**Example:** Bring utensils, such as ladles and knives.'
			],
			board: [
				'arid: very dry',
				'reticent: quiet',
				'famished: very hungry',
				'utensils: kitchen tools'
			]
		},
		{
			id: 'frugal',
			type: 'solve',
			title: 'What does “frugal” mean?',
			hint: 'If Mila is one thing, what is the opposite of her?',
			problem: 'Unlike her frugal sister, Mila spends every peso she gets.',
			lines: [
				{ text: 'unlike = the opposite of', note: 'Find the clue word' },
				{ text: 'Mila spends it all', note: 'See what it says about Mila' },
				{
					text: 'careful with money',
					note: 'Turn that around for her sister',
					ask: {
						options: [
							'fond of shopping',
							'careful with money',
							'poorer than Mila',
							'older than Mila'
						],
						answer: 1,
						why: '“Unlike” makes the sisters opposites, and one of them spends everything. The other may earn as much as Mila or more. The sentence is about spending, not about being poor.'
					}
				}
			]
		},
		{
			id: 'sort-clues',
			type: 'sort',
			title: 'What kind of clue is it?',
			hint: 'Look for the small words: “or”, “that is”, “but”, “while” and “so”.',
			groups: ['Same meaning', 'Opposite', 'Result'],
			items: [
				{ text: 'The rope was **taut**, or pulled tight.', group: 0 },
				{ text: 'The day was so **humid** that our shirts were wet.', group: 2 },
				{ text: 'Quiz 1 was easy, but quiz 2 was **arduous**.', group: 1 },
				{ text: 'He was **drowsy**, so he lay down.', group: 2 },
				{ text: 'Bats are **nocturnal**, that is, active at night.', group: 0 },
				{ text: 'Lea is shy, while her boss is **gregarious**.', group: 1 }
			],
			why: '“Or” and “that is” give the meaning. “But” and “while” point to the opposite: arduous is very hard, and gregarious is outgoing. “So” shows what the word led to.'
		},
		{
			id: 'tap-obsolete',
			type: 'sentence',
			title: 'Tap the clue to “obsolete”',
			hint: 'The clue is not always in the same sentence. Read one before it and one after it.',
			text: 'radio',
			answer: 3,
			why: 'Obsolete means no longer made or used. This sentence explains it: the factories stopped long ago, and no store sells the parts.'
		},
		{
			id: 'meticulous',
			type: 'question',
			title: 'Here, “meticulous” means',
			hint: 'Read what he does before he closes a radio. What kind of worker does that?',
			text: 'radio',
			options: [
				'proud of his old skill',
				'poorly paid for his work',
				'careful with small things',
				'friendly to customers'
			],
			answer: 2,
			why: 'He cleans each screw and tests each wire twice, so he cares about every detail. Low pay is in the paragraph too, but it is a separate fact.'
		},
		{
			id: 'known-word',
			type: 'flashcard',
			title: 'A word you already know',
			front: 'You know a word, but its usual meaning sounds odd in the text. What now?',
			back: 'Treat it as a new word and use the clues',
			note: '“Observe the rules” means follow them, not look at them.'
		},
		{
			id: 'temper',
			type: 'question',
			title: 'Here, “temper” means',
			hint: 'The next sentence says what the builders could not do and what they could do.',
			text: 'houses',
			options: ['make less strong', 'get angry about', 'stop completely', 'measure exactly'],
			answer: 0,
			why: 'The day stayed as hot as before, but the room became easier to sit in. So the heat was made milder, not stopped. Anger is the meaning you know, and it does not fit a builder’s work.'
		},
		{
			id: 'tap-stifling',
			type: 'sentence',
			title: 'Tap the clue to “stifling”',
			hint: 'The fan pushes the air of that bedroom around. Which sentence tells you what the air there is like?',
			text: 'houses',
			answer: 6,
			why: 'The room is an oven and no breeze gets in, so stifling means so hot and still that it is hard to breathe. The sentence with the word only says that a fan does not help.'
		},
		{
			id: 'tenacious',
			type: 'question',
			title: 'Here, “tenacious” means',
			hint: '“But” tells you it is not the same as brilliant. What do the next two sentences show?',
			text: 'letter',
			options: [
				'very intelligent',
				'often very tired',
				'lonely and homesick',
				'not quick to give up'
			],
			answer: 3,
			why: 'They go back to a problem in the morning and try a page four times. “Not brilliant, but” rules out intelligent. She does miss home, but that is not what the word is about.'
		}
	]
} satisfies Lesson;
