import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/7-word-pack-5',
	steps: [
		{
			id: 'affect',
			type: 'flashcard',
			title: 'What does affect mean?',
			hint: 'Is it an action or a thing in this sentence?',
			front: 'Lack of sleep can **affect** your memory.',
			back: 'To change or influence something',
			note: '**A**ffect is the **a**ction. Its look-alike, effect, is what you get after it.'
		},
		{
			id: 'effect',
			type: 'flashcard',
			title: 'What does effect mean?',
			hint: 'Can you put “the” before it?',
			front: 'One **effect** of the drought was a higher price for rice.',
			back: 'A result',
			note: '**E**ffect is the **e**nd result. You can say the effect or an effect, because it is a noun.'
		},
		{
			id: 'elicit',
			type: 'flashcard',
			title: 'What does elicit mean?',
			hint: 'What did the joke bring out of the class?',
			front: 'The teacher’s joke **elicited** a laugh from even the quietest student.',
			back: 'To draw out an answer or a reaction',
			note: 'It is a verb. Its first letter is like exit: something comes out.'
		},
		{
			id: 'illicit',
			type: 'flashcard',
			title: 'What does illicit mean?',
			hint: 'Why did the coast guard stop the boat?',
			front: 'The coast guard stopped a boat that was carrying **illicit** cigarettes.',
			back: 'Not allowed by law',
			note: 'It is an adjective, and it starts like illegal.'
		},
		{
			id: 'adverse',
			type: 'flashcard',
			title: 'What does adverse mean?',
			hint: 'Did the weather help the climbers?',
			front: '**Adverse** weather forced the climbers to turn back.',
			back: 'Harmful or unfavorable',
			note: 'It describes a thing: adverse weather, adverse effects. Its look-alike comes after the next step.'
		},
		{
			id: 'fill-the-blank',
			type: 'sort',
			title: 'Which word fills the blank?',
			hint: 'Do you need an action, a result, or a word for something against the law?',
			groups: ['affect', 'effect', 'illicit'],
			items: [
				{
					text: 'Noise can ___ your work.',
					group: 0
				},
				{
					text: 'The ___ lasted two days.',
					group: 1
				},
				{
					text: 'the ___ trade in rare birds',
					group: 2
				},
				{
					text: 'The tax will ___ vendors.',
					group: 0
				},
				{
					text: 'a side ___ of the drug',
					group: 1
				},
				{
					text: 'a raid on ___ goods',
					group: 2
				}
			],
			why: 'After can or will, you need the verb affect. After a, the or side, you need the noun effect. Illicit describes something against the law.'
		},
		{
			id: 'averse',
			type: 'flashcard',
			title: 'What does averse mean?',
			hint: 'How does she feel about risk?',
			front: 'She is **averse** to risk, so she keeps all her money in the bank.',
			back: 'Having a strong dislike of something',
			note: 'A person is averse to something. Adverse, with a d, describes the thing that does harm.'
		},
		{
			id: 'eminent',
			type: 'flashcard',
			title: 'What does eminent mean?',
			hint: 'Why did the students line up?',
			front:
				'Students lined up to hear the **eminent** surgeon, who had won prizes in five countries.',
			back: 'Famous and respected in a field',
			note: 'An eminent person stands out. Its look-alike, imminent, is about time.'
		},
		{
			id: 'imminent',
			type: 'flashcard',
			title: 'What does imminent mean?',
			hint: 'How much time do they have?',
			front: 'The sky turned black. A storm was **imminent**, so the boats rushed back to shore.',
			back: 'About to happen',
			note: 'Link it to immediate. Both begin with imm-.'
		},
		{
			id: 'complement',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'Does the dip say something nice, or does it go well with the mango?',
			front: 'Bagoong is the perfect **complement** to green mango.',
			back: 'Something that goes well with another or completes it',
			note: 'Compl**e**ment and compl**e**te share an e.'
		},
		{
			id: 'compliment',
			type: 'flashcard',
			title: 'What does the word mean?',
			hint: 'What did the guest say, and how did the cook feel?',
			front:
				'“This is the best adobo in town,” said the guest. The cook smiled at the **compliment**.',
			back: 'Something nice said about someone',
			note: 'It has an i in the middle: **I** like to get a compl**i**ment.'
		},
		{
			id: 'right-or-wrong',
			type: 'sort',
			title: 'Did they pick the right word?',
			hint: 'Say the meaning of the word. Does the meaning fit the phrase?',
			groups: ['Right word', 'Wrong word'],
			items: [
				{
					text: 'an imminent writer with ten awards',
					group: 1
				},
				{
					text: 'questions that elicit answers',
					group: 0
				},
				{
					text: 'a complement about her voice',
					group: 1
				},
				{
					text: 'averse to loud places',
					group: 0
				},
				{
					text: 'The heat had an adverse effect.',
					group: 0
				},
				{
					text: 'The news will effect us all sadly.',
					group: 1
				},
				{
					text: 'Rain is imminent.',
					group: 0
				},
				{
					text: 'a belt to compliment the dress',
					group: 1
				}
			],
			why: 'It should be an eminent writer, a compliment about her voice, news that will affect us, and a belt to complement the dress. The voice gets nice words, and the belt goes well with the dress.'
		}
	]
} satisfies Lesson;
