import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/6-word-pack-4',
	steps: [
		{
			id: 'nostalgic',
			type: 'flashcard',
			title: 'What does nostalgic mean?',
			hint: 'How does the writer feel about those days?',
			front:
				'“We had no phones, only the river and one old ball. I would give a lot for one more of those days.” The tone is **nostalgic**.',
			back: 'Missing the past, with love',
			note: 'It can be happy and sad at once. Do not mix it up with regretful, which is about a mistake.'
		},
		{
			id: 'skeptical',
			type: 'flashcard',
			title: 'What does skeptical mean?',
			hint: 'What does the writer want before believing it?',
			front: '“A pill that cures everything? Show me the tests first.” The tone is **skeptical**.',
			back: 'Doubting that something is true',
			note: 'A skeptical writer asks for proof. Opposite: convinced.'
		},
		{
			id: 'sarcastic',
			type: 'flashcard',
			title: 'What does sarcastic mean?',
			hint: 'Is the writer really thankful?',
			front: '“Two hours late again. What wonderful service!” The tone is **sarcastic**.',
			back: 'Saying the opposite of what you mean, in order to mock',
			note: 'Look for praise that does not fit the facts.'
		},
		{
			id: 'objective',
			type: 'flashcard',
			title: 'What does objective mean?',
			hint: 'Can you tell what the writer thinks of the dam?',
			front:
				'“The dam opened in 2019. It supplies water to four towns.” The tone is **objective**.',
			back: 'Giving facts without personal feelings',
			note: 'Synonyms: neutral, impartial. Opposite: biased.'
		},
		{
			id: 'indignant',
			type: 'flashcard',
			title: 'What does indignant mean?',
			hint: 'Is the writer only angry, or angry about something unfair?',
			front:
				'“They work twelve hours and are paid for eight. How dare anyone call that fair!” The tone is **indignant**.',
			back: 'Angry because something is unfair',
			note: 'All indignant people are angry, but only a wrong or an insult makes a person indignant.'
		},
		{
			id: 'sort-tones',
			type: 'sort',
			title: 'Name the tone',
			hint: 'What does the writer want: the past, proof, or fairness?',
			groups: ['Nostalgic', 'Skeptical', 'Indignant'],
			items: [
				{
					text: '“I can still smell Lola’s kitchen.”',
					group: 0
				},
				{
					text: '“Is the free phone really free?”',
					group: 1
				},
				{
					text: '“They took land that was never theirs!”',
					group: 2
				},
				{
					text: '“Has anyone checked these numbers?”',
					group: 1
				},
				{
					text: '“How sweet those summers were.”',
					group: 0
				},
				{
					text: '“He was punished for telling the truth!”',
					group: 2
				}
			],
			why: 'The first group looks back with love. The second asks questions because the writer has doubts. The third protests that someone was treated unfairly.'
		},
		{
			id: 'solemn',
			type: 'flashcard',
			title: 'What does solemn mean?',
			hint: 'Would anyone laugh or shout at this moment?',
			front:
				'“We stood in silence as the names of the lost fishermen were read.” The tone is **solemn**.',
			back: 'Very serious and respectful',
			note: 'Think of a funeral or an oath. Opposite: playful.'
		},
		{
			id: 'cynical',
			type: 'flashcard',
			title: 'What does cynical mean?',
			hint: 'What does the writer think is behind every good act?',
			front: '“He gave rice to the poor? There must be an election soon.” The tone is **cynical**.',
			back: 'Believing that people act only for themselves',
			note: 'A skeptical person doubts a claim. A cynical person doubts people’s good motives.'
		},
		{
			id: 'ambivalent',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'Which side of the feeling is stronger?',
			front:
				'“I love the city’s noise, and I cannot wait to leave it.” The tone is **ambivalent**.',
			back: 'Having two opposite feelings at once',
			note: 'Ambi- means both. It is not indifferent, which means having no strong feeling.'
		},
		{
			id: 'condescending',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'How smart does the writer think the reader is?',
			front:
				'“This may be too hard for you, dear, so let me use very small words.” The tone is **condescending**.',
			back: 'Talking down to people, as if they knew less',
			note: 'To descend is to go down. This writer steps down to speak to you.'
		},
		{
			id: 'whimsical',
			type: 'flashcard',
			title: 'What does whimsical mean?',
			hint: 'Is the writer giving a weather report?',
			front: '“The moon forgot its umbrella and went home with a cold.” The tone is **whimsical**.',
			back: 'Playful and full of odd ideas',
			note: 'A whim is a sudden, odd wish. Synonym: fanciful.'
		},
		{
			id: 'close-or-opposite',
			type: 'sort',
			title: 'Same or opposite?',
			hint: 'Recall the quotation on the card. Could you use the second word for it too?',
			groups: ['Same', 'Opposite'],
			items: [
				{
					text: 'objective, biased',
					group: 1
				},
				{
					text: 'whimsical, fanciful',
					group: 0
				},
				{
					text: 'cynical, trusting',
					group: 1
				},
				{
					text: 'skeptical, doubtful',
					group: 0
				},
				{
					text: 'condescending, respectful',
					group: 1
				},
				{
					text: 'ambivalent, undecided',
					group: 0
				},
				{
					text: 'sarcastic, sincere',
					group: 1
				},
				{
					text: 'solemn, playful',
					group: 1
				}
			],
			why: 'Sarcastic words do not mean what they say, and sincere words do. Solemn is serious but not necessarily sad, and its opposite is a light, playful tone.'
		}
	]
} satisfies Lesson;
