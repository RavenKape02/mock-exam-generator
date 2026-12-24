import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'high_school/english/vocabulary/7-word-pack-3',
	steps: [
		{
			id: 'conceal',
			type: 'flashcard',
			title: 'What does conceal mean?',
			hint: 'Why did she put a basket over the cake?',
			front: 'Ate put a basket over the birthday cake to **conceal** it from us.',
			back: 'To hide something',
			note: 'Synonym: hide. Opposite: show or reveal.'
		},
		{
			id: 'postpone',
			type: 'flashcard',
			title: 'What does postpone mean?',
			hint: 'Will there still be a game?',
			front: 'A typhoon is coming, so we must **postpone** the game to next Saturday.',
			back: 'To move to a later time',
			note: 'Synonym: delay. To cancel is different: a canceled game will not happen at all.'
		},
		{
			id: 'hesitate',
			type: 'flashcard',
			title: 'What does hesitate mean?',
			hint: 'Does this person want you to wait at the door?',
			front: 'Do not **hesitate** at the door. Come right in!',
			back: 'To stop for a moment because you are not sure',
			note: 'Synonym: pause. A person who hesitates thinks “Should I?” before acting.'
		},
		{
			id: 'bicker',
			type: 'flashcard',
			title: 'What does bicker mean?',
			hint: 'Is a window seat a big problem?',
			front: 'My cousins **bicker** all day over small things, such as who sits by the window.',
			back: 'To argue about small things',
			note: 'Synonym: quarrel. Opposite: agree.'
		},
		{
			id: 'soothe',
			type: 'flashcard',
			title: 'What does soothe mean?',
			hint: 'What does a soft song do to a crying baby?',
			front: 'Mama sang softly to **soothe** the crying baby.',
			back: 'To make someone calm, or make pain less',
			note: 'Synonym: comfort. Cool water can soothe a small burn too.'
		},
		{
			id: 'twins',
			type: 'question',
			title: 'Which pair fits?',
			hint: 'Test one blank at a time. What do the twins do that makes Lola tell a story?',
			board: ['The twins ___ loudly over every toy, so Lola tells a story to ___ them.'],
			options: ['bicker … conceal', 'bicker … soothe', 'hesitate … soothe', 'conceal … postpone'],
			answer: 1,
			why: 'They argue loudly over toys, and a story calms them. “Bicker … conceal” starts well, but a story does not hide the twins. Always check the second blank too.'
		},
		{
			id: 'feign',
			type: 'flashcard',
			title: 'What does feign mean?',
			hint: 'Was his stomach really in pain?',
			front: 'Rico tried to **feign** a stomachache so that he could skip the test.',
			back: 'To pretend to feel or have something',
			note: 'Synonym: fake. It rhymes with rain, because the g is silent.'
		},
		{
			id: 'hinder',
			type: 'flashcard',
			title: 'What does hinder mean?',
			hint: 'Can the trucks move fast through the mud?',
			front: 'Deep mud can **hinder** the trucks that bring food to the village.',
			back: 'To make something slow or hard to do',
			note: 'Synonym: block or slow down. Opposite: help.'
		},
		{
			id: 'replenish',
			type: 'flashcard',
			title: 'What does replenish mean?',
			hint: 'The jars are almost empty. What must they do?',
			front: 'The water jars are almost empty. We must **replenish** them before noon.',
			back: 'To fill again',
			note: 'Synonym: refill. Both words start with re-, which means again.'
		},
		{
			id: 'plead',
			type: 'flashcard',
			title: 'What does plead mean?',
			hint: 'How do the children ask?',
			front: 'The children **plead** with Papa every night: “Please, please, one more story!”',
			back: 'To ask with strong feeling',
			note: 'Synonym: beg. You can hear “please” at the start of plead.'
		},
		{
			id: 'abandon',
			type: 'flashcard',
			title: 'What does abandon mean?',
			hint: 'The boat is sinking. What must the crew do?',
			front: 'Water filled the boat, and the crew had to **abandon** it.',
			back: 'To leave someone or something and not come back',
			note: 'Synonym: leave behind. Opposite: keep, or stay with.'
		},
		{
			id: 'right-word',
			type: 'sort',
			title: 'Is the action right?',
			hint: 'Say what the action word means. Do the other words agree with it?',
			groups: ['Makes sense', 'Makes no sense'],
			items: [
				{
					text: 'conceal a secret letter',
					group: 0
				},
				{
					text: 'postpone it to yesterday',
					group: 1
				},
				{
					text: 'hinder him by helping',
					group: 1
				},
				{
					text: 'replenish an empty jar',
					group: 0
				},
				{
					text: 'feign sleep while awake',
					group: 0
				},
				{
					text: 'plead for one more day',
					group: 0
				},
				{
					text: 'hesitate and jump at once',
					group: 1
				},
				{
					text: 'abandon a pet you keep',
					group: 1
				}
			],
			why: 'You postpone to a later day, and a person who hesitates does not jump at once. To hinder is the opposite of to help. If you abandon a pet, you leave it.'
		}
	]
} satisfies Lesson;
