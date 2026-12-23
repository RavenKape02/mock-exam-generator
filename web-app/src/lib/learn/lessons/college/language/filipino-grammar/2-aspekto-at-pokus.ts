import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/filipino-grammar/2-aspekto-at-pokus',
	steps: [
		{
			id: 'two-signs',
			type: 'card',
			title: 'Aspect: look for two signs',
			body: [
				[
					'A Filipino verb shows how far the action has gone. This is its ',
					{ fil: '**aspekto**' },
					'. Take the root ',
					{ fil: 'laba' },
					'.'
				],
				[
					'Sign 1: ',
					{ fil: 'nag-' },
					' says that the action has started. ',
					{ fil: 'Mag-' },
					' says that it has not.'
				],
				['Sign 2: a repeated syllable, as in ', { fil: 'lala' }, ', says that it is not finished.']
			],
			board: [
				[{ fil: 'naglaba' }, ': finished'],
				[{ fil: 'naglalaba' }, ': going on'],
				[{ fil: 'maglalaba' }, ': not yet started']
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: with -um- and -in-',
			hint: [
				'Sign 1 is now ',
				{ fil: '-um-' },
				' or ',
				{ fil: '-in-' },
				'. Sign 2 is still a repeated syllable of the root.'
			],
			problem: { fil: 'bili + -um-' },
			lines: [
				{
					text: { fil: 'bumili' },
					note: ['Finished (', { fil: 'perpektibo' }, '): first sign only']
				},
				{
					text: { fil: 'bumibili' },
					note: ['Going on (', { fil: 'imperpektibo' }, '): both signs']
				},
				{
					text: { fil: 'bibili' },
					note: ['Not started (', { fil: 'kontemplatibo' }, '): second sign only']
				},
				{
					text: { fil: 'tinawag, tinatawag, tatawagin' },
					note: ['Sign 1 is ', { fil: '-in-' }, ' inside ', { fil: 'tawag' }]
				}
			]
		},
		{
			id: 'sort-aspects',
			type: 'sort',
			title: 'How far is the action?',
			hint: [
				'Look for both signs. An ',
				{ fil: '-in-' },
				' inside the word is also sign 1. Sign 2 is a repeated syllable of the root.'
			],
			groups: [{ fil: 'Perpektibo' }, { fil: 'Imperpektibo' }, { fil: 'Kontemplatibo' }],
			items: [
				{ text: { fil: 'tumatakbo' }, group: 1 },
				{ text: { fil: 'nagluto' }, group: 0 },
				{ text: { fil: 'sasayaw' }, group: 2 },
				{ text: { fil: 'kinain' }, group: 0 },
				{ text: { fil: 'maglalakad' }, group: 2 },
				{ text: { fil: 'binabasa' }, group: 1 }
			],
			why: [
				'In ',
				{ fil: 'kinain' },
				' and ',
				{ fil: 'binabasa' },
				', ',
				{ fil: '-in-' },
				' inside the word is the sign that the action has started. ',
				{ fil: 'Sasayaw' },
				' and ',
				{ fil: 'maglalakad' },
				' repeat a syllable but have no such sign.'
			]
		},
		{
			id: 'inom',
			type: 'flashcard',
			title: 'Say it, then turn the card',
			hint: 'The medicine is for later, so the action has not started. Then the affix stays at the end.',
			front: { fil: 'inom + -in\nMamaya, ___ ko ang gamot.' },
			back: { fil: 'iinumin' },
			note: [
				'Repeat the first ',
				{ fil: 'i' },
				' and leave the affix at the end. Before it, the ',
				{ fil: 'o' },
				' of ',
				{ fil: 'inom' },
				' becomes ',
				{ fil: 'u' },
				'. When the action has started, the affix moves to the front: ',
				{ fil: 'ininom, iniinom' },
				'.'
			]
		},
		{
			id: 'look-at-ang',
			type: 'card',
			title: 'Focus: look at the subject',
			body: [
				[
					'The verb also tells you what part the subject plays. This is its ',
					{ fil: '**pokus**' },
					'. The subject is the part with ',
					{ fil: 'ang' },
					', or with ',
					{ fil: 'si' },
					' for a name.'
				],
				'Find the subject, then ask what it does in the action. When the affix changes, the subject’s part changes too.'
			],
			board: [
				[{ fil: 'Nagluto si Ana.\ntagaganap' }, ': the doer'],
				[{ fil: 'Niluto ni Ana ang isda.\nlayon' }, ': the thing'],
				[{ fil: 'Pinaglutuan niya ang palayok.\nganapan' }, ': the place'],
				[{ fil: 'Ipinagluto niya ang lola.\ntagatanggap' }, ': for whom']
			]
		},
		{
			id: 'visitors',
			type: 'solve',
			title: 'Find the focus',
			problem: { fil: 'Ipinaghanda ng nanay ng meryenda ang mga bisita.' },
			lines: [
				{
					text: { fil: 'ang mga bisita' },
					note: 'The subject',
					ask: {
						options: [{ fil: 'ng nanay' }, { fil: 'ng meryenda' }, { fil: 'ang mga bisita' }],
						answer: 2,
						hint: 'Which small word marks the subject?',
						why: [
							'The subject has ',
							{ fil: 'ang' },
							'. Mother does the action, but here she is marked with ',
							{ fil: 'ng' },
							', so she is not the subject.'
						]
					}
				},
				{
					text: [{ fil: 'tagatanggap' }, ': for whom'],
					note: 'What the subject does in the action',
					ask: {
						options: [
							[{ fil: 'tagatanggap' }, ': for whom'],
							[{ fil: 'tagaganap' }, ': the doer'],
							[{ fil: 'layon' }, ': the thing'],
							[{ fil: 'ganapan' }, ': the place']
						],
						answer: 0,
						hint: 'Did the visitors prepare the snack, or did they get it?',
						why: [
							'The snack was prepared for the visitors. ',
							{ fil: 'Ipinag-' },
							' is the sign, as in ',
							{ fil: 'ipinagluto' },
							'.'
						]
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: 'Match the time word at the start with the aspect of the verb.',
			lines: [
				{ fil: 'Kahapon, naglinis kami ng bakuran.' },
				{ fil: 'Ngayon, nagdidilig si Tatay ng halaman.' },
				{ fil: 'Mamaya, nagluto si Ate ng pansit.' },
				{ fil: 'Bukas, papasok na ako sa klase.' }
			],
			answer: 2,
			fix: { fil: 'Mamaya, magluluto si Ate ng pansit.' },
			why: [
				{ fil: 'Mamaya' },
				' is later today, so the action has not started. ',
				{ fil: 'Nagluto' },
				' says that it is finished.'
			]
		},
		{
			id: 'not-done-yet',
			type: 'question',
			title: 'Which verb fits the blank?',
			hint: ['What does ', { fil: 'hindi pa siya tapos' }, ' tell you about the action?'],
			board: [{ fil: 'Kanina pa ___ ng sapatos si Ben, at hindi pa siya tapos.' }],
			options: [
				{ fil: 'naglinis' },
				{ fil: 'naglilinis' },
				{ fil: 'maglilinis' },
				{ fil: 'maglinis' }
			],
			answer: 1,
			why: [
				'He started a while ago and is not finished. So you need both signs: ',
				{ fil: 'nag-' },
				' and the repeated ',
				{ fil: 'li' },
				'.'
			]
		},
		{
			id: 'about-the-doer',
			type: 'question',
			title: 'Where is the doer the focus?',
			hint: [
				'In each sentence, find the part with ',
				{ fil: 'ang' },
				' or ',
				{ fil: 'si' },
				'. Is that the one doing the action?'
			],
			options: [
				{ fil: 'Kinuha ni Ben ang tubig.' },
				{ fil: 'Ikinuha ni Ben ng tubig ang lolo.' },
				{ fil: 'Pinagkunan ni Ben ng tubig ang balon.' },
				{ fil: 'Kumuha si Ben ng tubig.' }
			],
			answer: 3,
			why: [
				'The subject is the water in A, the grandfather in B and the well in C. Only in D is it Ben, and ',
				{ fil: '-um-' },
				' goes with the doer.'
			]
		},
		{
			id: 'knife',
			type: 'question',
			title: 'What part does it play?',
			hint: ['The subject is ', { fil: 'ang kutsilyo' }, '. What did Lea do with it?'],
			board: [{ fil: 'Ipinanghiwa ni Lea ng tinapay ang kutsilyo.' }],
			options: [
				'The thing that was cut',
				'The person who cut',
				'The tool that was used',
				'The place of the cutting'
			],
			answer: 2,
			why: [
				'She used the knife to cut the bread. This is ',
				{ fil: 'pokus sa gamit' },
				', and its sign is ',
				{ fil: 'ipang-' },
				', which becomes ',
				{ fil: 'ipinang-' },
				' when the action has started. The bread is what was cut, but it has ',
				{ fil: 'ng' },
				', not ',
				{ fil: 'ang' },
				'.'
			]
		},
		{
			id: 'both-at-once',
			type: 'question',
			title: 'Check aspect and focus',
			hint: ['Two checks: has it started, and is the subject Ana or ', { fil: 'ang isda' }, '?'],
			board: [{ fil: 'Bukas, ___ ni Ana ang isda.' }],
			options: [{ fil: 'lulutuin' }, { fil: 'niluluto' }, { fil: 'magluluto' }, { fil: 'niluto' }],
			answer: 0,
			why: [
				{ fil: 'Bukas' },
				' is tomorrow, but ',
				{ fil: 'ni-' },
				' in ',
				{ fil: 'niluto' },
				' and ',
				{ fil: 'niluluto' },
				' is a form of ',
				{ fil: '-in-' },
				', the sign that it has started. The fish is the subject, so the verb takes ',
				{ fil: '-in' },
				', and ',
				{ fil: 'o' },
				' becomes ',
				{ fil: 'u' },
				'. ',
				{ fil: 'Magluluto' },
				' would need ',
				{ fil: 'si Ana' },
				'.'
			]
		}
	]
} satisfies Lesson;
