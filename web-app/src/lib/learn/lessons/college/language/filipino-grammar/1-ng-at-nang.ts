import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/language/filipino-grammar/1-ng-at-nang',
	steps: [
		{
			id: 'short-ng',
			type: 'card',
			title: 'The short one goes to a noun',
			body: [
				[
					{ fil: 'Ng' },
					' and ',
					{ fil: 'nang' },
					' sound the same, but they have different jobs. ',
					{ fil: 'Ng' },
					' comes before a noun, with or without an adjective. It answers one of three questions.'
				],
				[
					{ fil: '**Ano?**' },
					' what is eaten, bought or read. ',
					{ fil: '**Nino?**' },
					' who does it. ',
					{ fil: '**Kanino?**' },
					' whose it is.'
				]
			],
			board: [
				{ fil: 'Bumili siya ng mainit na tinapay.' },
				{ fil: 'Kinain ng bata ang mangga.' },
				{ fil: 'Bago ang bag ng kapatid ko.' }
			]
		},
		{
			id: 'long-nang',
			type: 'card',
			title: 'The long one has other jobs',
			body: [
				['How it is done: ', { fil: 'Tumakbo siya nang mabilis.' }],
				['In place of ', { fil: 'noong' }, ': ', { fil: 'Tulog na kami nang dumating siya.' }],
				[
					'In place of ',
					{ fil: 'upang' },
					' or ',
					{ fil: 'para' },
					': ',
					{ fil: 'Mag-aral ka nang makapasa ka.' }
				],
				['Between a repeated word: ', { fil: 'Tawa siya nang tawa.' }],
				[
					'It also joins ',
					{ fil: 'na' },
					' and ',
					{ fil: 'ng' },
					', as in ',
					{ fil: 'Marami nang tao' },
					': there are many people already.'
				]
			]
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: ask a question',
			hint: 'For each blank, ask what the word after it tells you.',
			problem: { fil: 'Uminom si Leo ___ tubig ___ mabilis.' },
			lines: [
				{ text: { fil: 'Ano ang ininom niya? Tubig.' }, note: 'First blank: what did he drink?' },
				{ text: { fil: 'ng tubig' }, note: 'It answers what, and water is a noun' },
				{ text: { fil: 'Paano siya uminom? Mabilis.' }, note: 'Second blank: how did he drink?' },
				{ text: { fil: 'nang mabilis' }, note: 'It answers how' }
			]
		},
		{
			id: 'dishes',
			type: 'solve',
			title: 'Now you fill the blanks',
			problem: { fil: 'Naghuhugas ako ___ pinggan ___ mawalan ng tubig.' },
			lines: [
				{
					text: { fil: 'ng pinggan' },
					note: 'What was being washed',
					ask: {
						options: [{ fil: 'nang pinggan' }, { fil: 'ng pinggan' }],
						answer: 1,
						hint: 'What does the word after the blank tell you: what, how or when?',
						why: [
							{ fil: 'Pinggan' },
							' is a noun, and it answers ',
							{ fil: 'ano' },
							': what was I washing?'
						]
					}
				},
				{
					text: { fil: 'nang mawalan ng tubig' },
					note: ['You can say ', { fil: 'noong' }, ' here'],
					ask: {
						options: [{ fil: 'nang mawalan ng tubig' }, { fil: 'ng mawalan ng tubig' }],
						answer: 0,
						hint: 'Which one word could you put in the blank instead?',
						why: [
							'It tells when: the water stopped while I was washing. ',
							{ fil: 'Noong' },
							' fits in the blank, so it is ',
							{ fil: 'nang' },
							'.'
						]
					}
				}
			]
		},
		{
			id: 'sort-blanks',
			type: 'sort',
			title: 'Which one fills the blank?',
			hint: [
				'Read the whole group after the blank. Does it name something that answers ',
				{ fil: 'ano, nino' },
				' or ',
				{ fil: 'kanino' },
				'?'
			],
			groups: [{ fil: 'ng' }, { fil: 'nang' }],
			items: [
				{ text: { fil: 'kumanta ___ malakas' }, group: 1 },
				{ text: { fil: 'aklat ___ guro' }, group: 0 },
				{ text: { fil: 'lakad ___ lakad' }, group: 1 },
				{ text: { fil: 'nagluto ___ masarap na sinigang' }, group: 0 },
				{ text: { fil: '___ bata pa ako' }, group: 1 },
				{ text: { fil: 'kinagat ___ aso' }, group: 0 }
			],
			why: [
				'The teacher owns the book, ',
				{ fil: 'masarap na sinigang' },
				' is what was cooked, and the dog did the biting. An adjective may stand before the noun, so ask what the whole group answers. The others tell how, repeat a word, or stand for ',
				{ fil: 'noong' },
				'.'
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong?',
			hint: ['For each one, ask: ', { fil: 'ano, nino, kanino' }, ', or how?'],
			lines: [
				{ fil: 'Umulan nang malakas kagabi.' },
				{ fil: 'Nagsara ng bintana si Nanay.' },
				{ fil: 'Nag-aral nang leksiyon si Carlo.' },
				{ fil: 'Binasa ng tatay ko ang balita.' }
			],
			answer: 2,
			fix: { fil: 'Nag-aral ng leksiyon si Carlo.' },
			why: [
				{ fil: 'Leksiyon' },
				' is what he studied, so it takes ',
				{ fil: 'ng' },
				'. It would be ',
				{ fil: 'nang' },
				' in ',
				{ fil: 'nag-aral nang mabuti' },
				', which tells how.'
			]
		},
		{
			id: 'pick-the-right-one',
			type: 'question',
			title: 'Which sentence is right?',
			hint: 'Test each one: is it what, how, or a repeated word?',
			options: [
				{ fil: 'Natulog siya ng mahimbing.' },
				{ fil: 'Uminom siya nang gatas.' },
				{ fil: 'Iyak ng iyak ang sanggol.' },
				{ fil: 'Umalis siya nang maaga.' }
			],
			answer: 3,
			why: [
				{ fil: 'Maaga' },
				' tells how early she left, not what. The others should be ',
				{ fil: 'nang mahimbing' },
				' (how), ',
				{ fil: 'ng gatas' },
				' (what) and ',
				{ fil: 'iyak nang iyak' },
				' (repeated).'
			]
		},
		{
			id: 'umbrella',
			type: 'question',
			title: 'What can take its place?',
			hint: 'Why should you bring the umbrella?',
			board: [{ fil: 'Magdala ka ng payong **nang** hindi ka mabasa.' }],
			options: [{ fil: 'noong' }, { fil: 'upang' }, { fil: 'dahil' }, { fil: 'habang' }],
			answer: 1,
			why: [
				'Staying dry is the purpose, so ',
				{ fil: 'nang' },
				' means ',
				{ fil: 'upang' },
				' here. ',
				{ fil: 'Noong' },
				' would be for something that already happened.'
			]
		},
		{
			id: 'two-blanks',
			type: 'question',
			title: 'Fill the two blanks',
			hint: [
				'In one blank, think of ',
				{ fil: 'na' },
				', which means already. What does the other blank tell you?'
			],
			board: [{ fil: 'Marami ___ pasahero ___ dumating ang bus.' }],
			options: [
				{ fil: 'nang … ng' },
				{ fil: 'ng … ng' },
				{ fil: 'nang … nang' },
				{ fil: 'ng … nang' }
			],
			answer: 2,
			why: [
				'The first joins ',
				{ fil: 'na' },
				' and ',
				{ fil: 'ng' },
				': there were many passengers already. The second tells when, so ',
				{ fil: 'noong' },
				' fits there too.'
			]
		}
	]
} satisfies Lesson;
