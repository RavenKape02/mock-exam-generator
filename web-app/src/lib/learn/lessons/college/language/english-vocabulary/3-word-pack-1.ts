import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/3-word-pack-1',
	steps: [
		{
			id: 'eloquent',
			type: 'flashcard',
			title: 'What does eloquent mean?',
			hint: 'Even people who disagreed clapped. What must her words have been like?',
			front: 'Her speech was so **eloquent** that even those who disagreed stood up and clapped.',
			back: 'Speaking or writing with clear and moving words',
			note: 'From a Latin word for speak out. Synonym: expressive. Opposite: tongue-tied.'
		},
		{
			id: 'fickle',
			type: 'flashcard',
			title: 'What does fickle mean?',
			hint: 'Count how many times he changed. Can you plan with him?',
			front:
				'Marco is **fickle**. He joined the choir on Monday, chess on Tuesday and drama on Friday.',
			back: 'Changing his mind often',
			note: 'People also call luck and the weather fickle. Opposite: constant.'
		},
		{
			id: 'altruistic',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'What did she get for her work, and for whom did she do it?',
			front:
				'The **altruistic** nurse spent her days off treating the poor, and she never asked for thanks.',
			back: 'Caring about others more than about oneself',
			note: 'Alter is Latin for other. Synonym: selfless. Opposite: selfish.'
		},
		{
			id: 'astute',
			type: 'flashcard',
			title: 'What does astute mean?',
			hint: 'She saw what others missed. Was it luck?',
			front:
				'An **astute** buyer, Lola saw that the scale was wrong before the vendor said the price.',
			back: 'Quick to notice and judge things well',
			note: 'Synonym: shrewd. Opposite: naive, or too ready to trust.'
		},
		{
			id: 'aloof',
			type: 'flashcard',
			title: 'What does aloof mean?',
			hint: 'How close does he let his neighbors come?',
			front: 'Our **aloof** neighbor nods from his gate, but he has never joined a single fiesta.',
			back: 'Distant and not friendly',
			note: 'Sailors once used the word for keeping a ship away from the shore. Opposite: friendly.'
		},
		{
			id: 'who-is-she',
			type: 'question',
			title: 'Which word fits her?',
			hint: 'Look at what she noticed and what she did with it, not at how she spoke.',
			board: [
				'Tess read the contract twice. In the small print she found a fee that no one had mentioned, and she asked for a lower price.'
			],
			options: ['altruistic', 'eloquent', 'fickle', 'astute'],
			answer: 3,
			why: 'She saw a detail that others would miss and used it well. She did it for a better price, so the act is not altruistic, and we are not told that her words were moving.'
		},
		{
			id: 'pragmatic',
			type: 'flashcard',
			title: 'What does pragmatic mean?',
			hint: 'He gave up the perfect plan. What did he choose, and why?',
			front:
				'We wanted a new roof. **Pragmatic** as ever, Papa patched the old one with what we could afford.',
			back: 'Choosing what works over what is perfect',
			note: 'Synonym: practical. Opposite: idealistic.'
		},
		{
			id: 'docile',
			type: 'flashcard',
			title: 'What does docile mean?',
			hint: 'What does the animal do when a small child leads it?',
			front: 'The carabao is so **docile** that a six-year-old can lead it to the river.',
			back: 'Calm and easy to lead',
			note: 'From a Latin word for teach. Synonym: obedient. Opposite: unruly.'
		},
		{
			id: 'affable',
			type: 'flashcard',
			title: 'What does affable mean?',
			hint: 'How does a new passenger feel after five minutes with her?',
			front:
				'The **affable** conductor jokes with every passenger, and strangers soon tell her their life stories.',
			back: 'Friendly and easy to talk to',
			note: 'Synonym: good-natured. It is close to the opposite of aloof.'
		},
		{
			id: 'audacious',
			type: 'flashcard',
			title: 'What does audacious mean?',
			hint: 'Why did the crowd gasp?',
			front:
				'It was an **audacious** shot: from half court, with one second left and three players on him.',
			back: 'Bold, and ready to take big risks',
			note: 'Synonym: daring. It can also blame, as in an audacious lie.'
		},
		{
			id: 'resilient',
			type: 'flashcard',
			title: 'What does resilient mean?',
			hint: 'The storm took everything. What did she do next?',
			front:
				'Twice a typhoon tore down her stall. The **resilient** vendor was selling again within a week.',
			back: 'Able to recover quickly from trouble',
			note: 'Think of rubber: press it, and it springs back.'
		},
		{
			id: 'same-or-opposite',
			type: 'sort',
			title: 'Same or opposite?',
			hint: 'Think of the person on the card. Would the second word also describe that person?',
			groups: ['Same', 'Opposite'],
			items: [
				{
					text: 'altruistic, selfish',
					group: 1
				},
				{
					text: 'docile, obedient',
					group: 0
				},
				{
					text: 'audacious, daring',
					group: 0
				},
				{
					text: 'aloof, affable',
					group: 1
				},
				{
					text: 'fickle, constant',
					group: 1
				},
				{
					text: 'pragmatic, practical',
					group: 0
				},
				{
					text: 'eloquent, tongue-tied',
					group: 1
				},
				{
					text: 'astute, shrewd',
					group: 0
				}
			],
			why: 'Aloof keeps people away, and affable draws them in, so two words from this pack are opposites. Docile may sound like a weak or slow person, but it only says that someone is easy to lead.'
		}
	]
} satisfies Lesson;
