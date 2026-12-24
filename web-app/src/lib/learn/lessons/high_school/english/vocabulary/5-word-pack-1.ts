import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/5-word-pack-1',
	steps: [
		{
			id: 'diligent',
			type: 'flashcard',
			title: 'What does diligent mean?',
			hint: 'No one checks her work. Does she still do it well?',
			front: 'Rosa is **diligent**. She finishes her work every day, even when no one checks it.',
			back: 'Hardworking and careful',
			note: 'Synonym: hardworking. Opposite: lazy.'
		},
		{
			id: 'timid',
			type: 'flashcard',
			title: 'What does timid mean?',
			hint: 'Why does a child hide from visitors?',
			front: 'The **timid** boy hid behind his mother when the visitors came in.',
			back: 'Shy and easily scared',
			note: 'Synonym: shy. Opposite: bold.'
		},
		{
			id: 'gullible',
			type: 'flashcard',
			title: 'What does gullible mean?',
			hint: 'Is there really a pencil that knows the answers?',
			front: 'Paolo is **gullible**. He paid ₱500 for a “magic” pencil that knows every answer.',
			back: 'Easy to fool',
			note: 'A gullible person believes almost anything. To gull someone is an old way to say to trick someone.'
		},
		{
			id: 'arrogant',
			type: 'flashcard',
			title: 'What does arrogant mean?',
			hint: 'How does this player see the others?',
			front: '“I am better than all of you,” said the **arrogant** player.',
			back: 'Too proud, and sure of being better than others',
			note: 'Opposite: humble. A proud person can still be kind, but an arrogant person looks down on others.'
		},
		{
			id: 'stubborn',
			type: 'flashcard',
			title: 'What does stubborn mean?',
			hint: 'Three people told him the same thing. Did he listen?',
			front:
				'Kuya is **stubborn**. Three people told him that the road was closed, but he still went that way.',
			back: 'Not willing to change your mind',
			note: 'Think of a carabao that will not move, no matter how hard you pull. Opposite: flexible, or ready to change.'
		},
		{
			id: 'who-says-it',
			type: 'sort',
			title: 'Who would say this?',
			hint: 'Is the speaker scared, easy to fool, or too proud?',
			groups: ['Timid', 'Gullible', 'Arrogant'],
			items: [
				{
					text: '“No one here can beat me.”',
					group: 2
				},
				{
					text: '“My text says I won a car!”',
					group: 1
				},
				{
					text: '“Please ask him for me.”',
					group: 0
				},
				{
					text: '“I’ll just stay at the back.”',
					group: 0
				},
				{
					text: '“They should all thank me.”',
					group: 2
				},
				{
					text: '“He says he is a prince. Wow!”',
					group: 1
				}
			],
			why: 'A timid person lets others go first. A gullible person believes a message or a stranger with no proof. An arrogant person puts himself above everyone.'
		},
		{
			id: 'sociable',
			type: 'flashcard',
			title: 'What does sociable mean?',
			hint: 'What does she love to do with the vendors?',
			front:
				'Tita Mel is **sociable**. She knows every vendor in the market and loves to chat with them.',
			back: 'Friendly, and glad to be with people',
			note: 'Look at the start: social. Synonym: friendly. Opposite: shy.'
		},
		{
			id: 'clumsy',
			type: 'flashcard',
			title: 'What does clumsy mean?',
			hint: 'A chair, then two plates. How does he move?',
			front: 'The **clumsy** waiter bumped into a chair and dropped two plates.',
			back: 'Often bumping into things or dropping them',
			note: 'Opposite: graceful, or moving in a smooth and easy way.'
		},
		{
			id: 'stingy',
			type: 'flashcard',
			title: 'What does stingy mean?',
			hint: 'She has plenty of mangoes. What does she do with them?',
			front:
				'Our **stingy** neighbor has a tree full of mangoes, but she won’t give away even one.',
			back: 'Not willing to share or spend',
			note: 'Opposite: generous. A frugal person is only careful with money, but a stingy person hates to give.'
		},
		{
			id: 'impartial',
			type: 'flashcard',
			title: 'What does impartial mean?',
			hint: 'Should a referee help his cousin’s team?',
			front: 'A referee must be **impartial**, even when his own cousin is playing.',
			back: 'Fair to both sides',
			note: 'Synonym: fair. To be partial is to like one side more, and im- means not.'
		},
		{
			id: 'vigilant',
			type: 'flashcard',
			title: 'What does vigilant mean?',
			hint: 'Why would he keep his eyes on the gate?',
			front: 'The **vigilant** guard kept his eyes on the gate all night.',
			back: 'Always watching for danger',
			note: 'Synonym: watchful. Opposite: careless.'
		},
		{
			id: 'same-or-opposite',
			type: 'sort',
			title: 'Same or opposite?',
			hint: 'Use the first word in a sentence. Then put the second word in its place. Is it still true?',
			groups: ['Same', 'Opposite'],
			items: [
				{
					text: 'timid, shy',
					group: 0
				},
				{
					text: 'diligent, lazy',
					group: 1
				},
				{
					text: 'impartial, fair',
					group: 0
				},
				{
					text: 'stingy, generous',
					group: 1
				},
				{
					text: 'clumsy, graceful',
					group: 1
				},
				{
					text: 'vigilant, watchful',
					group: 0
				},
				{
					text: 'stubborn, flexible',
					group: 1
				},
				{
					text: 'sociable, friendly',
					group: 0
				}
			],
			why: 'A diligent person works hard, a stingy person does not give, and a stubborn person does not change his mind. If you placed impartial with the opposites, remember that im- means not: not on one side.'
		}
	]
} satisfies Lesson;
