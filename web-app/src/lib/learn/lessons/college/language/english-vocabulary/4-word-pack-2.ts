import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/4-word-pack-2',
	steps: [
		{
			id: 'assert',
			type: 'flashcard',
			title: 'What does assert mean?',
			hint: 'Does she sound unsure? Has she given proof yet?',
			front:
				'“This river was clean ten years ago,” the scientist **asserted**. The students asked for proof.',
			back: 'To say something firmly, as a fact',
			note: 'Asserting is only the first step: a claim still needs a reason. Synonym: declare.'
		},
		{
			id: 'premise',
			type: 'flashcard',
			title: 'What does premise mean?',
			hint: 'What must be true before the conclusion can be true?',
			front:
				'“Buses are cheap, so everyone will ride them.” The **premise**, that buses are cheap, is false here.',
			back: 'A statement that an argument is built on',
			note: 'Think of the posts under a house. If the premise falls, the conclusion has nothing to stand on.'
		},
		{
			id: 'refute',
			type: 'flashcard',
			title: 'What does refute mean?',
			hint: 'What do the photos do to his claim?',
			front:
				'He said that he had never been to Cebu. Three photos of him there **refuted** his claim.',
			back: 'To prove that something is wrong',
			note: 'To deny is only to say no. To refute is to show it with evidence.'
		},
		{
			id: 'concede',
			type: 'flashcard',
			title: 'What does concede mean?',
			hint: 'Was she still against him on every point?',
			front: '“You are right about the cost,” she **conceded**, “but the plan is still unsafe.”',
			back: 'To admit that something is true, often unwillingly',
			note: 'A good arguer concedes a small point and holds on to the main one.'
		},
		{
			id: 'plausible',
			type: 'flashcard',
			title: 'What does plausible mean?',
			hint: 'Do we know for sure? Could it have happened that way?',
			front:
				'“The bridge was flooded, so I took the long way.” It had rained all night, so his story was **plausible**.',
			back: 'Believable, and likely to be true',
			note: 'Plausible is not the same as proven. Opposite: far-fetched.'
		},
		{
			id: 'what-are-they-doing',
			type: 'sort',
			title: 'What is the speaker doing?',
			hint: 'Is the speaker making a claim, admitting something, or proving a claim wrong?',
			groups: ['Asserts', 'Concedes', 'Refutes'],
			items: [
				{
					text: '“True, my plan costs more.”',
					group: 1
				},
				{
					text: '“This is the best route.”',
					group: 0
				},
				{
					text: '“You say it is shut. Here is today’s receipt.”',
					group: 2
				},
				{
					text: '“Our town needs a library.”',
					group: 0
				},
				{
					text: '“I admit that I was late.”',
					group: 1
				},
				{
					text: '“All swans are white? This one is black.”',
					group: 2
				}
			],
			why: 'A claim that stands alone is asserted. True and I admit give a point to the other side. A receipt from today and a black swan are evidence against a claim.'
		},
		{
			id: 'substantiate',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'What did the reporter bring to the editor?',
			front:
				'The editor would not print the story until the reporter could **substantiate** it with records.',
			back: 'To support with evidence',
			note: 'Look inside: substance. Evidence gives a claim something solid.'
		},
		{
			id: 'undermine',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'Do we trust his advice more or less after we read the last part?',
			front: 'His talk on saving money was **undermined** by the news that he was deep in debt.',
			back: 'To make weaker, often little by little',
			note: 'Think of someone digging under a wall until it falls. Opposite: strengthen.'
		},
		{
			id: 'fallacy',
			type: 'flashcard',
			title: 'What does fallacy mean?',
			hint: 'Did the rooster make the sun rise?',
			front:
				'“The rooster crows, and then the sun rises. So the rooster makes the sun rise.” That is a **fallacy**.',
			back: 'A mistake in reasoning',
			note: 'The facts may be true, but the step from one to the other is wrong.'
		},
		{
			id: 'ambiguous',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'Who was late: Ana or Bea?',
			front: '“Ana told Bea that she was late.” The sentence is **ambiguous**.',
			back: 'Having more than one possible meaning',
			note: 'Ambi- means both. Opposite: clear.'
		},
		{
			id: 'cogent',
			type: 'flashcard',
			title: 'What does cogent mean?',
			hint: 'Why did the council agree so quickly?',
			front:
				'She gave three **cogent** reasons for a new footbridge, and the council agreed at once.',
			back: 'Clear, logical and convincing',
			note: 'Synonym: convincing. Opposite: weak.'
		},
		{
			id: 'stronger-or-weaker',
			type: 'sort',
			title: 'Is the case stronger?',
			hint: 'You are trying to win an argument. Would you be glad to have this on your side?',
			groups: ['Stronger', 'Weaker'],
			items: [
				{
					text: 'a cogent reason',
					group: 0
				},
				{
					text: 'a false premise',
					group: 1
				},
				{
					text: 'a plausible cause',
					group: 0
				},
				{
					text: 'a fallacy in step two',
					group: 1
				},
				{
					text: 'records that substantiate it',
					group: 0
				},
				{
					text: 'a photo that refutes it',
					group: 1
				},
				{
					text: 'an ambiguous promise',
					group: 1
				},
				{
					text: 'a rival who concedes your point',
					group: 0
				}
			],
			why: 'When a rival concedes, the point is yours. A false premise leaves the conclusion with no support, and an ambiguous promise can be read in a way that you did not mean.'
		}
	]
} satisfies Lesson;
