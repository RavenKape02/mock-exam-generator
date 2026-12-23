import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/analogies/1-name-the-link',
	steps: [
		{
			id: 'say-the-link',
			type: 'card',
			title: 'Say the link in a sentence',
			body: [
				'“Puppy is to dog as kitten is to cat.” This is an **analogy**. The two words of each pair are linked in the same way.',
				'To find the link, make a short sentence with the first pair: a puppy is a young dog.',
				'Then put the other pair in the same sentence: a kitten is a young cat. It is still true, so the pairs match.'
			],
			board: ['puppy : dog :: kitten : cat', 'Read : as “is to”', 'Read :: as “as”']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: one sentence, twice',
			hint: 'Keep every word of the sentence. Change only the two words of the pair.',
			problem: 'broom : sweep ::\nknife : ___',
			lines: [
				{ text: 'You use a broom to sweep.', note: 'Make a sentence with the first pair' },
				{ text: 'You use a knife to ___.', note: 'Same sentence, next pair' },
				{
					text: 'knife : cut',
					note: '“Sharp” goes with knife too, but “you use a knife to sharp” does not work'
				}
			]
		},
		{
			id: 'sort-links',
			type: 'sort',
			title: 'What is the link?',
			hint: 'Say each pair in a sentence: “A … is part of a …”, “You use … to …” or “… is not …”.',
			groups: ['Part and whole', 'Thing and its use', 'Opposites'],
			items: [
				{ text: 'wheel : jeepney', group: 0 },
				{ text: 'soap : wash', group: 1 },
				{ text: 'early : late', group: 2 },
				{ text: 'roof : house', group: 0 },
				{ text: 'empty : full', group: 2 },
				{ text: 'pencil : write', group: 1 }
			],
			why: 'A wheel is part of a jeepney, and a roof is part of a house. You use soap to wash and a pencil to write. These three links come up often in tests.'
		},
		{
			id: 'exact-link',
			type: 'card',
			title: 'If two answers seem to fit',
			body: [
				'Take glove and hand. If you say “a glove goes on a hand”, then ring and finger seem to fit, and so do sock and foot.',
				'So make your sentence more exact: a glove covers the whole hand. A sock covers the foot, but a ring does not cover the finger.',
				'Keep the order too. Foot and sock are turned around: a foot does not cover a sock.'
			],
			board: ['glove : hand', '✓ sock : foot', '✗ ring : finger', '✗ foot : sock']
		},
		{
			id: 'warm-hot',
			type: 'solve',
			title: 'Name the link, then use it',
			problem: 'warm : hot ::\nhungry : ___',
			lines: [
				{
					text: 'Hot means very warm.',
					note: 'The link: the second word is stronger',
					ask: {
						options: [
							'Hot is the opposite of warm.',
							'Hot things make you warm.',
							'Hot means very warm.'
						],
						answer: 2,
						hint: 'Think of warm soup and hot soup. How are they different?',
						why: 'Hot is stronger than warm, and its opposite is cold. Hot things can make you warm, but that sentence does not work with hungry.'
					}
				},
				{
					text: 'hungry : starving',
					note: 'Starving means very hungry',
					ask: {
						options: ['hungry : full', 'hungry : starving', 'hungry : food', 'hungry : eat'],
						answer: 1,
						hint: 'Put each word in the same sentence: “___ means very hungry.”',
						why: 'Starving is a stronger word for hungry. Full is the opposite. Food and eat go with hungry, but they do not mean very hungry.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which analogy is wrong?',
			hint: 'Make a sentence for the first pair of each line. Then use it for the second pair, in the same order.',
			lines: [
				'page : book ::\nleaf : tree',
				'oven : bake ::\nneedle : sew',
				'cow : calf ::\nchick : hen',
				'thin : thick ::\nweak : strong'
			],
			answer: 2,
			fix: 'cow : calf ::\nhen : chick',
			why: 'A calf is the young of a cow. In the same order, a chick is the young of a hen. The words in the wrong line do belong together, but the second pair is turned around.'
		},
		{
			id: 'thermometer',
			type: 'question',
			title: 'Which pair has that link?',
			hint: 'What does a thermometer do? Say it in a sentence with both words.',
			board: ['thermometer : temperature'],
			options: ['scale : weight', 'medicine : fever', 'ruler : wood', 'clock : wall'],
			answer: 0,
			why: 'A thermometer measures temperature, and a scale measures weight. Medicine can bring down a fever, but it does not measure it. A ruler measures length, not wood, and a wall is only where a clock hangs.'
		},
		{
			id: 'herd',
			type: 'question',
			title: 'Which pair has that link?',
			hint: 'What is a herd made of? Then check the order of the words.',
			board: ['cow : herd'],
			options: ['fish : pond', 'flock : bird', 'pig : piglet', 'bird : flock'],
			answer: 3,
			why: 'A herd is a group of cows, and a flock is a group of birds. In flock : bird the order is turned around. A pond is where fish live, not a group of fish.'
		},
		{
			id: 'author',
			type: 'question',
			title: 'Which pair has that link?',
			hint: 'An author does not only use a book. What does an author do?',
			board: ['author : book'],
			options: ['painter : brush', 'baker : bread', 'reader : story', 'driver : bus'],
			answer: 1,
			why: 'An author makes a book, and a baker makes bread. A painter uses a brush and a driver drives a bus, but they do not make them. “Works with” is too loose here.'
		},
		{
			id: 'umbrella',
			type: 'question',
			title: 'Which pair has that link?',
			hint: 'Why do you open an umbrella? Use the word “keeps” in your sentence.',
			board: ['umbrella : rain'],
			options: ['cloud : sky', 'bucket : water', 'mosquito net : insects', 'fishing net : fish'],
			answer: 2,
			why: 'An umbrella keeps rain away from you, and a mosquito net keeps insects away from you. A bucket and a fishing net do the opposite: they hold or catch something you want.'
		}
	]
} satisfies Lesson;
