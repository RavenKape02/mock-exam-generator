import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/english-vocabulary/2-idioms',
	steps: [
		{
			id: 'blind-eye',
			type: 'card',
			title: 'The words are not enough',
			body: [
				'“Trucks dumped trash by the river, and the inspector **turned a blind eye**.” His eyes are fine. He saw the trucks and acted as if he had not.',
				'That is an **idiom**: a phrase whose meaning you cannot get word by word. In a test, one wrong option is often the word-by-word meaning.',
				'So build the meaning from the story, then put it back in the sentence.'
			],
			board: ['1. Good or bad?', '2. What happened, and why?', '3. Swap in your meaning']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: use the three steps',
			hint: 'What did Carla want to avoid, and what did she do in the end?',
			problem:
				'Carla feared debt, but her stall had no roof. She **bit the bullet** and took a loan.',
			lines: [
				{ text: 'It feels bad to her.', note: 'Good or bad? She feared debt' },
				{ text: 'no roof, so she did it', note: 'What happened, and why?' },
				{
					text: 'did a hard thing she could not avoid',
					note: 'A meaning built from the story'
				},
				{
					text: 'She did the hard thing and took a loan.',
					note: 'Swap it in. The sentence still makes sense'
				}
			]
		},
		{
			id: 'cut-corners',
			type: 'flashcard',
			title: 'What did the builder do?',
			hint: 'Why would a new wall crack so soon?',
			front: 'The builder **cut corners** by mixing less cement. The new wall cracked in a month.',
			back: 'Did the job badly to save time or money',
			note: 'Someone who cuts across a corner takes the shorter way. The idiom blames: the work suffers.'
		},
		{
			id: 'on-the-fence',
			type: 'flashcard',
			title: 'What is the captain doing?',
			hint: 'Two groups want two different things. Which one has he chosen?',
			front:
				'Vendors want the street closed, and drivers want it open. The barangay captain is still **sitting on the fence**.',
			back: 'Not choosing a side',
			note: 'A fence stands between two yards. Whoever sits on it is in neither one.'
		},
		{
			id: 'iceberg',
			type: 'flashcard',
			title: 'How big is the problem?',
			hint: 'They found one thing first. What did they find after that?',
			front:
				'The missing ₱5,000 was only **the tip of the iceberg**. The audit found ten years of false receipts.',
			back: 'A small part of a much larger problem',
			note: 'Most of an iceberg is under the water, so what you can see is the smallest part.'
		},
		{
			id: 'last-straw',
			type: 'solve',
			title: 'Your turn: the late boat',
			problem:
				'The boat was late on Monday and on Tuesday. On Friday it never came. That was **the last straw**, and Leo bought his own.',
			lines: [
				{
					text: 'One problem came after another.',
					note: 'What happened before the idiom',
					ask: {
						options: [
							'One bad trip surprised Leo.',
							'One problem came after another.',
							'The boat ran out of supplies.'
						],
						answer: 1,
						hint: 'Count the days. Was Friday the first time?',
						why: 'Monday, Tuesday and Friday all went wrong, so it was not one bad day. Nothing is said about supplies: that idea comes only from the word straw.'
					}
				},
				{
					text: 'the final problem, after which he had enough',
					note: 'It fits: after Friday, he stopped waiting for the boat',
					ask: {
						options: [
							'the final problem, after which he had enough',
							'the biggest problem, worse than all the others',
							'the final chance, which he gave to the boat'
						],
						answer: 0,
						hint: 'What did Leo do after Friday that he did not do after Tuesday?',
						why: 'The last straw may be small. It matters because it comes on top of everything else, like one more straw on an overloaded animal. He gave the boat no other chance.'
					}
				}
			]
		},
		{
			id: 'jump-the-gun',
			type: 'flashcard',
			title: 'What did the class do?',
			hint: 'Did the news come before or after the printing?',
			front:
				'We **jumped the gun** and printed the shirts. The next day, the date of the fair changed.',
			back: 'Acted too early',
			note: 'Some races start with the shot of a gun. A runner who jumps the gun leaves before the shot.'
		},
		{
			id: 'sort-idioms',
			type: 'sort',
			title: 'Which idiom fits?',
			hint: 'Name what went wrong: too early, badly done, or no side chosen?',
			groups: ['Jumped the gun', 'Cut corners', 'Sat on the fence'],
			items: [
				{ text: 'She skipped the safety test to finish by noon.', group: 1 },
				{ text: 'He said both teams had a point and did not vote.', group: 2 },
				{ text: 'They cheered before the votes were counted.', group: 0 },
				{ text: 'He gave a speech but never said yes or no.', group: 2 },
				{ text: 'He quit his job before the new one was sure.', group: 0 },
				{ text: 'The cook used stale oil because it was cheaper.', group: 1 }
			],
			why: 'To jump the gun is about time: the act comes too soon. To cut corners is about quality: a step is skipped or something cheaper is used. To sit on the fence is about choice: no side is taken.'
		},
		{
			id: 'around-the-bush',
			type: 'question',
			title: 'What does the idiom mean?',
			hint: 'He talks about three other things. What is he not saying?',
			board: [
				'Nico spoke of the weather, the traffic and my shoes. “Stop **beating around the bush**,” I said. “Do you need money?”'
			],
			options: [
				'telling lies about others',
				'asking for too much money',
				'searching for something lost',
				'avoiding the main point'
			],
			answer: 3,
			why: 'The weather, the traffic and the shoes all put off the real subject. Nothing says that they were lies. Money is the main point he avoids, not the meaning of the idiom.'
		},
		{
			id: 'burn-bridges',
			type: 'question',
			title: 'What is the advice?',
			hint: 'You leave a place and burn the bridge behind you. What can you no longer do?',
			board: [
				'“You are leaving this office, but don’t **burn your bridges**. Thank your boss, and finish your last report.”'
			],
			options: [
				'Do not leave a job without a new one',
				'Do not work too hard in your last week',
				'Do not ruin ties you may need later',
				'Do not forget the way to the office'
			],
			answer: 2,
			why: 'To thank the boss and finish the report keeps the relationship good, so that you can come back or ask for help. The advice accepts that the person is leaving. It is about how to leave.'
		},
		{
			id: 'double-edged',
			type: 'question',
			title: 'Which one shows the idiom?',
			hint: 'A sword with two sharp edges can cut the enemy, and also the person who holds it.',
			board: ['“Fame is **a double-edged sword**.”'],
			options: [
				'It brings her work, but it takes away her privacy.',
				'It brings her work, and it brings her friends.',
				'It takes away her time, and it makes her tired.',
				'It came to her slowly, but it left in one day.'
			],
			answer: 0,
			why: 'A double-edged sword helps and harms at once: here, work on one side and lost privacy on the other. Two good results or two bad ones have only one edge.'
		},
		{
			id: 'use-it-right',
			type: 'question',
			title: 'Who uses it right?',
			hint: 'Put “saw it and acted as if he had not” into each sentence.',
			board: ['**turned a blind eye**'],
			options: [
				'The room was so dark that he turned a blind eye to the chair.',
				'He turned a blind eye to the cheating because the boy was his nephew.',
				'He turned a blind eye to every page and found all the errors.',
				'He was asleep, so he turned a blind eye to the thief.'
			],
			answer: 1,
			why: 'He knew about the cheating and chose to ignore it. In the dark or asleep, a person does not see at all, so there is no choice. The one who finds all the errors is looking closely.'
		}
	]
} satisfies Lesson;
