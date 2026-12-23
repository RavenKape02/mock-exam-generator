import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/filipino-vocabulary/1-kahulugan',
	steps: [
		{
			id: 'find-the-root',
			type: 'card',
			title: 'Find the root word first',
			body: [
				[
					'You read ',
					{ fil: '“Pumipila sila sa poso dahil sa kasalatan sa tubig.”' },
					' What is ',
					{ fil: 'kasalatan' },
					'?'
				],
				[
					'Take off ',
					{ fil: 'ka-' },
					' and ',
					{ fil: '-an' },
					'. The root, or ',
					{ fil: '**salitang-ugat**' },
					', is ',
					{ fil: 'salat' },
					': lacking, not enough. ',
					{ fil: 'Ka-…-an' },
					' makes it the name of a condition.'
				],
				[
					'So ',
					{ fil: 'kasalatan' },
					' is ',
					{ fil: 'kakulangan' },
					', a shortage. The sentence agrees: people line up at the pump for water.'
				]
			],
			board: [{ fil: 'ka + salat + an' }, { fil: 'kakulangan' }]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: root, affix, sentence',
			hint: 'The root gives the meaning. The affix tells how it is used.',
			problem: { fil: 'Huwag kang magtiwala sa taong mapagkunwari.' },
			lines: [
				{ text: { fil: 'mapag + kunwari' }, note: 'Take the word apart' },
				{ text: [{ fil: 'kunwari' }, ' = pretending'], note: 'The root: it is not real' },
				{
					text: [{ fil: 'mapag-' }, ' = often does it'],
					note: ['The affix, as in ', { fil: 'mapagbigay' }]
				},
				{
					text: 'someone who often pretends',
					note: 'It fits: do not trust that person'
				}
			]
		},
		{
			id: 'idioms',
			type: 'card',
			title: 'Idioms work another way',
			body: [
				[
					{ fil: '“Nagbibilang ng poste si Kuya mula nang magsara ang pabrika.”' },
					' Is he really counting posts?'
				],
				[
					'No. The factory closed, so he lost his job. In an idiom, or ',
					{ fil: '**sawikain**' },
					', the words together have a new meaning.'
				],
				'If the exact words sound strange in the sentence, look for clues in the rest of it: what happened, and why?'
			],
			board: [{ fil: 'nagbibilang ng poste' }, { fil: '= walang trabaho' }]
		},
		{
			id: 'balat-sibuyas',
			type: 'flashcard',
			title: 'What does the idiom mean?',
			hint: 'An onion has very thin skin. What does the joke do to Tina?',
			front: { fil: 'Balat-sibuyas si Tina. Kaunting biro lang, umiiyak na siya.' },
			back: { fil: 'Maramdamin' },
			note: [
				'She is easily hurt. The clue is ',
				{ fil: 'umiiyak na siya' },
				': a small joke is enough to make her cry.'
			]
		},
		{
			id: 'ningas-kugon',
			type: 'flashcard',
			title: 'What does the idiom mean?',
			hint: 'Dry cogon grass burns brightly, but how long does the fire last?',
			front: { fil: 'Ningas-kugon siya. Tatlong araw lang siyang nag-ehersisyo.' },
			back: { fil: 'Masigasig sa simula lang' },
			note: [
				'Eager only at the start. The clue is ',
				{ fil: 'tatlong araw lang' },
				': he stopped after three days.'
			]
		},
		{
			id: 'dilang-anghel',
			type: 'flashcard',
			title: 'What does the idiom mean?',
			hint: 'A friend has just said that you will pass. What do you wish for?',
			front: { fil: '“Papasa ka.”\n“Magdilang-anghel ka sana!”' },
			back: { fil: 'Sana magkatotoo ang sinabi mo' },
			note: 'May what you said come true. People say it after someone tells them something good about the future.'
		},
		{
			id: 'sort-feelings',
			type: 'sort',
			title: 'Which feeling is it?',
			hint: [
				'Take off ',
				{ fil: 'na-' },
				' or ',
				{ fil: 'nag-' },
				', the repeated syllable, and ',
				{ fil: '-han' },
				' if there is one. What root is left?'
			],
			groups: [{ fil: 'Masaya' }, { fil: 'Malungkot' }, { fil: 'Galit' }],
			items: [
				{ text: { fil: 'nalulumbay' }, group: 1 },
				{ text: { fil: 'nagagalak' }, group: 0 },
				{ text: { fil: 'napopoot' }, group: 2 },
				{ text: { fil: 'nagdadalamhati' }, group: 1 },
				{ text: { fil: 'nagngingitngit' }, group: 2 },
				{ text: { fil: 'naliligayahan' }, group: 0 }
			],
			why: [
				'The roots are ',
				{ fil: 'galak' },
				' and ',
				{ fil: 'ligaya' },
				' (joy), ',
				{ fil: 'lumbay' },
				' and ',
				{ fil: 'dalamhati' },
				' (sorrow), ',
				{ fil: 'poot' },
				' and ',
				{ fil: 'ngitngit' },
				' (strong anger).'
			]
		},
		{
			id: 'giliw',
			type: 'question',
			title: 'Which is nearly the same?',
			hint: ['The root is ', { fil: 'giliw' }, '. And why would children run to meet someone?'],
			board: [
				{ fil: '**Kinagigiliwan** ng mga bata si Aling Rosa. Lagi nila siyang sinasalubong.' }
			],
			options: [
				{ fil: 'Kinaiinisan' },
				{ fil: 'Kinatutuwaan' },
				{ fil: 'Kinatatakutan' },
				{ fil: 'Kinaaawaan' }
			],
			answer: 1,
			why: [
				{ fil: 'Giliw' },
				' is fondness, and ',
				{ fil: 'tuwa' },
				' is delight. All four words have the same affixes, so only the root can decide.'
			]
		},
		{
			id: 'opposite',
			type: 'question',
			title: 'Which is the opposite?',
			hint: [
				'First decide what ',
				{ fil: 'masigasig' },
				' means. He studies even when there is no test.'
			],
			board: [
				{ fil: 'Masigasig mag-aral si Paolo kahit walang pagsusulit.' },
				['Opposite of ', { fil: 'masigasig' }, '?']
			],
			options: [{ fil: 'Masipag' }, { fil: 'Matalino' }, { fil: 'Pagod' }, { fil: 'Tamad' }],
			answer: 3,
			why: [
				{ fil: 'Masigasig' },
				' is hardworking and eager, so the opposite is ',
				{ fil: 'tamad' },
				'. ',
				{ fil: 'Masipag' },
				' has nearly the same meaning. In a test, read again whether it asks for the same or the opposite.'
			]
		},
		{
			id: 'maralita',
			type: 'question',
			title: 'Use the rest of the sentence',
			hint: ['Which words tell you more about them? Look after ', { fil: 'kahit' }, '.'],
			board: [
				{
					fil: 'Libre ang matrikula ng mga **maralita**, kaya nakapag-aaral sila kahit kapos sa pera.'
				},
				['Meaning of ', { fil: 'maralita' }, '?']
			],
			options: [{ fil: 'Mahirap' }, { fil: 'Matalino' }, { fil: 'Masipag' }, { fil: 'Bata' }],
			answer: 0,
			why: [
				{ fil: 'Kapos sa pera' },
				' means short of money, so ',
				{ fil: 'maralita' },
				' is ',
				{ fil: 'mahirap' },
				'. Clever or hardworking students can get free tuition too, but the sentence says nothing about that.'
			]
		},
		{
			id: 'mahaba-ang-pisi',
			type: 'question',
			title: 'What does the idiom mean?',
			hint: [
				'A ',
				{ fil: 'pisi' },
				' is a string, but this is not about string. How does the teacher react?'
			],
			board: [
				{
					fil: '**Mahaba ang pisi** ng guro namin. Sampung beses na kaming nagtanong, nakangiti pa rin siya.'
				}
			],
			options: [
				{ fil: 'Mahusay magturo' },
				{ fil: 'Mahilig magbiro' },
				{ fil: 'Mapagpasensiya' },
				{ fil: 'Mahaba magsalita' }
			],
			answer: 2,
			why: [
				'After ten questions the teacher is still smiling. That is patience. The opposite, ',
				{ fil: 'maikli ang pisi' },
				', is said of someone who gets angry quickly.'
			]
		}
	]
} satisfies Lesson;
