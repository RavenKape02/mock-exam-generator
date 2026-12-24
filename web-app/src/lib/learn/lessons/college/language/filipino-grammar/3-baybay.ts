import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/filipino-grammar/3-baybay',
	steps: [
		{
			id: 'din-rin',
			type: 'card',
			title: 'Listen to the last sound',
			body: [
				[
					{ fil: 'Din' },
					' means also, and ',
					{ fil: 'daw' },
					' means that you heard it from someone. After a vowel, the d softens to r: ',
					{ fil: 'masaya rin, umuwi raw' },
					'. The same happens after w and y: ',
					{ fil: 'ikaw rin' },
					'.'
				],
				['After any other consonant, the d stays: ', { fil: 'masarap din, umalis daw' }, '.'],
				[
					'One exception: if the word before ends in ',
					{ fil: '-ri, -ra, -raw' },
					' or ',
					{ fil: '-ray' },
					', keep the d. This is the rule of the ',
					{ fil: 'Komisyon sa Wikang Filipino' },
					' (KWF), and tests ask for it. In daily writing, the KWF does not count ',
					{ fil: 'din' },
					' or ',
					{ fil: 'daw' },
					' after a vowel as a mistake.'
				]
			],
			board: [
				['vowel, w, y: ', { fil: 'rin, raw' }],
				['other consonants: ', { fil: 'din, daw' }],
				{ fil: '-ri, -ra, -raw, -ray: din, daw' }
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: raw or daw?',
			hint: 'Look only at the end of the word just before each blank.',
			problem: { fil: 'Umuwi ___ si Lea, at nagsara ___ ang palengke.' },
			lines: [
				{
					text: { fil: 'umuwi' },
					note: 'First blank: the word before it ends in a vowel'
				},
				{
					text: { fil: 'Umuwi raw si Lea' },
					note: 'The d softens to r'
				},
				{
					text: { fil: 'nagsara' },
					note: ['Second blank: a vowel again, but the word ends in ', { fil: '-ra' }]
				},
				{
					text: { fil: 'nagsara daw ang palengke' },
					note: 'The exception: the d stays'
				}
			]
		},
		{
			id: 'sort-din-rin',
			type: 'sort',
			title: 'What does the rule give?',
			hint: 'First check for the four special endings. Then look at the last letter.',
			groups: [{ fil: 'din' }, { fil: 'rin' }],
			items: [
				{
					text: { fil: 'Pumunta ___ siya.' },
					group: 1
				},
				{
					text: { fil: 'Gutom ___ ako.' },
					group: 0
				},
				{
					text: { fil: 'Mura ___ dito.' },
					group: 0
				},
				{
					text: { fil: 'Ikaw ___ pala.' },
					group: 1
				},
				{
					text: { fil: 'Araw ___ ng Linggo noon.' },
					group: 0
				},
				{
					text: { fil: 'May tulay ___ doon.' },
					group: 1
				}
			],
			why: [
				{ fil: 'Ikaw' },
				' and ',
				{ fil: 'araw' },
				' both end in w, but ',
				{ fil: 'araw' },
				' ends in ',
				{ fil: '-raw' },
				', so it keeps ',
				{ fil: 'din' },
				'. ',
				{ fil: 'Mura' },
				' ends in ',
				{ fil: '-ra' },
				', another exception. ',
				{ fil: 'Tulay' },
				' ends in ',
				{ fil: '-lay' },
				', so it follows the usual rule.'
			]
		},
		{
			id: 'pang',
			type: 'card',
			title: 'Your mouth changes pang-',
			body: [
				[
					{ fil: 'Pang-' },
					' tells what a thing is for. Say ',
					{ fil: 'pang + bata' },
					' slowly. Your lips close for the b, and ng turns into m: ',
					{ fil: 'pambata' },
					', for children.'
				],
				[
					'Before d, l, r, s and t, the tongue goes up behind the teeth, and ng turns into n: ',
					{ fil: 'pandikit' },
					', for sticking. Before other letters, nothing changes: ',
					{ fil: 'pangkulay' },
					'.'
				]
			],
			board: [
				['b, p: ', { fil: 'pambata' }],
				['d, l, r, s, t: ', { fil: 'pandikit' }],
				['the rest: ', { fil: 'pangkulay' }]
			]
		},
		{
			id: 'laundry',
			type: 'solve',
			title: 'Now add pang- by the rule',
			problem: { fil: 'pang + laba\npang + kuskos' },
			lines: [
				{
					text: { fil: 'panlaba' },
					note: 'For washing clothes',
					ask: {
						options: [{ fil: 'panglaba' }, { fil: 'panlaba' }, { fil: 'pamlaba' }],
						answer: 1,
						hint: 'What does the first letter of the root do: close the lips, lift the tongue, or neither?',
						why: [
							'L is made with the tongue behind the teeth, just like n. Many people write ',
							{ fil: 'panglaba' },
							' because they see the prefix and forget the sound.'
						]
					}
				},
				{
					text: { fil: 'pangkuskos' },
					note: 'For scrubbing',
					ask: {
						options: [{ fil: 'pangkuskos' }, { fil: 'pankuskos' }, { fil: 'pamkuskos' }],
						answer: 0,
						hint: 'Say the root. Is its first letter one of the seven that change the prefix?',
						why: 'K is made at the back of the mouth, where ng is made too. So the prefix has no reason to change.'
					}
				}
			]
		},
		{
			id: 'hyphen',
			type: 'card',
			title: 'When a hyphen helps',
			body: [
				[
					'Read ',
					{ fil: 'mag-aral' },
					'. Without the hyphen it would be ',
					{ fil: 'ma-ga-ral' },
					'. So put a hyphen where a prefix ends in a consonant and the root starts with a vowel.'
				],
				[
					'Use one also before a name or a number in digits: ',
					{ fil: 'taga-Bohol, ika-5' },
					'. And use one when a whole word is repeated: ',
					{ fil: 'araw-araw' },
					'.'
				],
				[
					'If there is nothing to keep apart, write one word: ',
					{ fil: 'maglaro, tagabukid, ikalima' },
					'.'
				]
			],
			board: [
				['consonant + vowel: ', { fil: 'mag-aral' }],
				['name or digits: ', { fil: 'taga-Bohol, ika-5' }],
				['repeated: ', { fil: 'araw-araw' }]
			]
		},
		{
			id: 'sort-hyphen',
			type: 'sort',
			title: 'Hyphen or no hyphen?',
			hint: 'Look at the place where the two parts meet. What is the last letter of the first part, and what comes after it?',
			groups: ['With a hyphen', 'Without'],
			items: [
				{
					text: { fil: 'mag + isa' },
					group: 0
				},
				{
					text: { fil: 'mag + luto' },
					group: 1
				},
				{
					text: { fil: 'taga + bundok' },
					group: 1
				},
				{
					text: { fil: 'taga + Iloilo' },
					group: 0
				},
				{
					text: { fil: 'ika + sampu' },
					group: 1
				},
				{
					text: { fil: 'pang + ahit' },
					group: 0
				},
				{
					text: { fil: 'ika + 10' },
					group: 0
				},
				{
					text: { fil: 'nag + linis' },
					group: 1
				}
			],
			why: [
				{ fil: 'Mag-isa' },
				' and ',
				{ fil: 'pang-ahit' },
				' have a consonant before a vowel. ',
				{ fil: 'Taga-Iloilo' },
				' has a name, and ',
				{ fil: 'ika-10' },
				' has digits. When the number is written as a word, it is ',
				{ fil: 'ikasampu' },
				'. The prefix alone does not decide.'
			]
		},
		{
			id: 'o-to-u',
			type: 'solve',
			title: 'Does the o become u?',
			problem: { fil: 'laro + an, linggo + linggo\nkuwento + han, sino + sino' },
			lines: [
				{
					text: { fil: 'laruan' },
					note: 'Before an ending, the last o usually becomes u'
				},
				{
					text: { fil: 'linggo-linggo' },
					note: 'The KWF rule: a word that is only repeated keeps its o'
				},
				{
					text: { fil: 'kuwentuhan' },
					note: ['Its ending is ', { fil: '-han' }],
					ask: {
						options: [{ fil: 'kuwentohan' }, { fil: 'kuwento-han' }, { fil: 'kuwentuhan' }],
						answer: 2,
						hint: ['Is this like ', { fil: 'laruan' }, ' or like ', { fil: 'linggo-linggo' }, '?'],
						why: [
							'An ending was added, so the o becomes u, as in ',
							{ fil: 'laruan' },
							'. An ending is joined with no hyphen.'
						]
					}
				},
				{
					text: { fil: 'sino-sino' },
					note: 'Repeated, with no ending',
					ask: {
						options: [{ fil: 'sinu-sino' }, { fil: 'sino-sino' }, { fil: 'sinosino' }],
						answer: 1,
						hint: 'Was an ending added, or was the word only repeated?',
						why: [
							'Nothing is added at the end, so both halves keep the o. ',
							{ fil: 'Sinu-sino' },
							' is an older spelling that you may still see, but the KWF rule no longer uses it. The hyphen shows that the word is repeated.'
						]
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line breaks a rule?',
			hint: 'Check each line for the four things: the last sound, the prefix, the hyphen, and o or u.',
			lines: [
				{ fil: 'May pambura ka ba?' },
				{ fil: 'Taga-Davao ang lolo ko.' },
				{ fil: 'Anu-ano ang dala mo?' },
				{ fil: 'Nag-iwan din siya ng pera.' }
			],
			answer: 2,
			fix: { fil: 'Ano-ano ang dala mo?' },
			why: [
				'The word ',
				{ fil: 'ano' },
				' is only repeated, so the o stays. In the other lines, ',
				{ fil: 'pam-' },
				' comes before b, a name follows ',
				{ fil: 'taga-' },
				', and ',
				{ fil: 'nag-iwan' },
				' ends in n, so it takes ',
				{ fil: 'din' },
				'.'
			]
		},
		{
			id: 'no-error',
			type: 'question',
			title: 'Which one follows the rules?',
			hint: [
				'In each one, test the word with a prefix. Then look at the word before ',
				{ fil: 'rin' },
				' or ',
				{ fil: 'raw' },
				'.'
			],
			options: [
				{ fil: 'Gutom rin ang mga bata.' },
				{ fil: 'Araw-araw siyang nagaaral.' },
				{ fil: 'Bumili siya ng pangluto.' },
				{ fil: 'Bibili raw siya ng pambalot.' }
			],
			answer: 3,
			why: [
				{ fil: 'Bibili' },
				' ends in a vowel but not in ',
				{ fil: '-ri' },
				', so ',
				{ fil: 'raw' },
				' is right, and ',
				{ fil: 'pam-' },
				' comes before b. The others should be ',
				{ fil: 'gutom din, nag-aaral' },
				' and ',
				{ fil: 'panluto' },
				'.'
			]
		},
		{
			id: 'two-blanks',
			type: 'question',
			title: 'Fill the blanks by the rule',
			hint: 'The word before the first blank ends in a vowel. Look also at the letter before that vowel.',
			board: [{ fil: 'Maaari ___ kayong magbayad sa ___ ng Hunyo.' }],
			options: [
				{ fil: 'raw … ika-5' },
				{ fil: 'raw … ika5' },
				{ fil: 'daw … ika-5' },
				{ fil: 'daw … ika5' }
			],
			answer: 2,
			why: [
				{ fil: 'Maaari' },
				' ends in ',
				{ fil: '-ri' },
				', so the d stays. A hyphen goes between ',
				{ fil: 'ika-' },
				' and digits. With the number as a word, there is none: ',
				{ fil: 'ikalima' },
				'.'
			]
		},
		{
			id: 'garden',
			type: 'question',
			title: 'Which one follows the rule?',
			hint: 'Say the root and notice your tongue on its first letter.',
			board: [{ fil: 'Kailangan ko ng ___ ng halaman.' }, { fil: 'pang + dilig' }],
			options: [
				{ fil: 'pandilig' },
				{ fil: 'pangdilig' },
				{ fil: 'pamdilig' },
				{ fil: 'pang-dilig' }
			],
			answer: 0,
			why: [
				'D belongs to the letters d, l, r, s and t, so the prefix is ',
				{ fil: 'pan-' },
				'. There is no hyphen, because the root starts with a consonant.'
			]
		}
	]
} satisfies Lesson;
