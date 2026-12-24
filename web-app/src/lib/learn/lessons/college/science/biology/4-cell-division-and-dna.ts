import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/4-cell-division-and-dna',
	steps: [
		{
			id: 'two-kinds',
			type: 'card',
			title: 'Copy once, then divide',
			picture: {
				alt: 'On the left, mitosis: one cell with 46 chromosomes becomes two cells with 46 each. On the right, meiosis: one cell with 46 becomes two cells and then four cells with 23 each.',
				draw: [
					{ label: 'mitosis', at: [22, 7], soft: true },
					{ label: 'meiosis', at: [74, 7], soft: true },
					{ circle: [22, 26, 10] },
					{ label: '46', at: [22, 26] },
					{
						line: [
							[17, 38],
							[12, 50]
						]
					},
					{
						line: [
							[16.2, 47.3],
							[12, 50],
							[11, 45.1]
						]
					},
					{
						line: [
							[27, 38],
							[32, 50]
						]
					},
					{
						line: [
							[33, 45.1],
							[32, 50],
							[27.8, 47.3]
						]
					},
					{ circle: [11, 62, 10] },
					{ label: '46', at: [11, 62] },
					{ circle: [33, 62, 10] },
					{ label: '46', at: [33, 62] },
					{ circle: [74, 23, 8] },
					{ label: '46', at: [74, 23] },
					{
						line: [
							[70, 33],
							[64, 42]
						]
					},
					{
						line: [
							[68.6, 40.1],
							[64, 42],
							[63.9, 37]
						]
					},
					{
						line: [
							[78, 33],
							[84, 42]
						]
					},
					{
						line: [
							[84.1, 37],
							[84, 42],
							[79.4, 40.1]
						]
					},
					{ circle: [62, 52, 8] },
					{ label: '23', at: [62, 52] },
					{ circle: [86, 52, 8] },
					{ label: '23', at: [86, 52] },
					{
						line: [
							[59, 62],
							[56, 72]
						]
					},
					{
						line: [
							[59.9, 68.9],
							[56, 72],
							[54.5, 67.2]
						]
					},
					{
						line: [
							[65, 62],
							[66, 72]
						]
					},
					{
						line: [
							[68.4, 67.6],
							[66, 72],
							[62.8, 68.2]
						]
					},
					{
						line: [
							[83, 62],
							[82, 72]
						]
					},
					{
						line: [
							[85.2, 68.2],
							[82, 72],
							[79.6, 67.6]
						]
					},
					{
						line: [
							[89, 62],
							[92, 72]
						]
					},
					{
						line: [
							[93.5, 67.2],
							[92, 72],
							[88.1, 68.9]
						]
					},
					{ circle: [53, 81, 5.8] },
					{ circle: [67, 81, 5.8] },
					{ circle: [81, 81, 5.8] },
					{ circle: [94, 81, 5.8] },
					{ label: '23 in each', at: [74, 95] }
				]
			},
			body: [
				'Almost every cell in your body has 46 **chromosomes**: 23 from your mother and 23 from your father. Before a cell divides, it copies all its DNA once.',
				'**Mitosis** divides once. Two cells come out, each with 46, the same as the first one. This is for growth and repair.',
				'**Meiosis** divides twice. Four cells come out, each with only 23. This makes eggs and sperm.'
			]
		},
		{
			id: 'rice-count',
			type: 'solve',
			title: 'Count for a rice plant',
			problem: 'A root cell of rice\nhas 24 chromosomes.',
			lines: [
				{ text: 'New root cell: 24', note: 'Growth is mitosis, so the number stays' },
				{
					text: 'Egg cell: 12',
					note: 'Meiosis leaves one of each pair',
					ask: {
						options: ['Egg cell: 24', 'Egg cell: 12', 'Egg cell: 6', 'Egg cell: 48'],
						answer: 1,
						hint: 'Which kind of division makes an egg cell?',
						why: 'Meiosis makes egg cells with half the number: 24 ÷ 2 = 12. It divides twice, but the DNA was copied first, so the number is halved only once. 6 halves it twice.'
					}
				},
				{
					text: 'Fertilized egg: 24',
					note: '12 from the egg and 12 from the sperm',
					ask: {
						options: [
							'Fertilized egg: 12',
							'Fertilized egg: 48',
							'Fertilized egg: 36',
							'Fertilized egg: 24'
						],
						answer: 3,
						hint: 'What does each parent bring?',
						why: '12 + 12 = 24, the full number again. If eggs and sperm were not halved, the number would double with every new generation.'
					}
				}
			]
		},
		{
			id: 'sort-kinds',
			type: 'sort',
			title: 'Which division is it?',
			hint: 'Ask what the new cells are for: the same body, or a new child?',
			groups: ['Mitosis', 'Meiosis'],
			items: [
				{ text: 'A cut heals', group: 0 },
				{ text: 'Four cells come out', group: 1 },
				{ text: 'Pollen is made', group: 1 },
				{ text: 'Exact copies', group: 0 },
				{ text: 'A root gets longer', group: 0 },
				{ text: 'Half the chromosomes', group: 1 }
			],
			why: 'Healing and growing need more of the same cells, so the copies must be exact. Pollen carries sperm cells, so it starts with meiosis, which halves the number and mixes the genes.'
		},
		{
			id: 'stages',
			type: 'card',
			title: 'Where do they stand?',
			picture: {
				alt: 'Four steps of mitosis in a cell with two chromosomes. Prophase: two X shapes appear. Metaphase: they stand in one line, one above the other. Anaphase: the halves of each X move to opposite sides. Telophase: two new cells form.',
				draw: [
					{ circle: [24, 22, 17] },
					{
						line: [
							[15.6, 16],
							[20.4, 24]
						]
					},
					{
						line: [
							[20.4, 16],
							[15.6, 24]
						]
					},
					{
						line: [
							[28.2, 22],
							[31.8, 28]
						]
					},
					{
						line: [
							[31.8, 22],
							[28.2, 28]
						]
					},
					{ label: 'prophase', at: [24, 46] },
					{ circle: [76, 22, 17] },
					{
						line: [
							[73.6, 10],
							[78.4, 18]
						]
					},
					{
						line: [
							[78.4, 10],
							[73.6, 18]
						]
					},
					{
						line: [
							[74.2, 25],
							[77.8, 31]
						]
					},
					{
						line: [
							[77.8, 25],
							[74.2, 31]
						]
					},
					{ label: 'metaphase', at: [76, 46] },
					{ circle: [24, 72, 17] },
					{
						line: [
							[18, 63],
							[14, 67],
							[18, 71]
						]
					},
					{
						line: [
							[18, 75],
							[15, 78],
							[18, 81]
						]
					},
					{
						line: [
							[30, 63],
							[34, 67],
							[30, 71]
						]
					},
					{
						line: [
							[30, 75],
							[33, 78],
							[30, 81]
						]
					},
					{ label: 'anaphase', at: [24, 96] },
					{ circle: [64, 72, 11.5] },
					{ circle: [87, 72, 11.5] },
					{
						line: [
							[61, 66],
							[61, 74]
						]
					},
					{
						line: [
							[66, 70],
							[66, 75]
						]
					},
					{
						line: [
							[85, 66],
							[85, 74]
						]
					},
					{
						line: [
							[90, 70],
							[90, 75]
						]
					},
					{ label: 'telophase', at: [76, 96] }
				]
			},
			body: [
				'A copied chromosome looks like an X: two equal halves held together. Remember **pack, middle, apart, two**: prophase, metaphase, anaphase, telophase.',
				'In mitosis the chromosomes stand in **one line**, and each X is pulled in half.',
				'The first division of meiosis is different. Chromosomes that match, one from each parent, stand **side by side**, and the pairs are pulled apart.'
			]
		},
		{
			id: 'which-stage',
			type: 'question',
			title: 'What is this cell doing?',
			hint: 'Do the chromosomes stand in one line, or do matching ones stand together?',
			picture: {
				alt: 'A cell with four copied chromosomes in the middle: two large ones next to each other, and two small ones next to each other below them.',
				draw: [
					{ circle: [50, 50, 42] },
					{
						line: [
							[50, 10],
							[50, 90]
						],
						dashed: true,
						soft: true
					},
					{
						line: [
							[35.6, 27],
							[46.4, 45]
						]
					},
					{
						line: [
							[46.4, 27],
							[35.6, 45]
						]
					},
					{
						line: [
							[53.6, 27],
							[64.4, 45]
						]
					},
					{
						line: [
							[64.4, 27],
							[53.6, 45]
						]
					},
					{
						line: [
							[39.4, 60],
							[46.6, 72]
						]
					},
					{
						line: [
							[46.6, 60],
							[39.4, 72]
						]
					},
					{
						line: [
							[53.4, 60],
							[60.6, 72]
						]
					},
					{
						line: [
							[60.6, 60],
							[53.4, 72]
						]
					}
				]
			},
			options: [
				'First division of meiosis',
				'Metaphase of mitosis',
				'Second division of meiosis',
				'Telophase of mitosis'
			],
			answer: 0,
			why: 'Matching chromosomes stand in pairs, and that happens only in the first division of meiosis. In mitosis all four would stand in one line. In the second division each cell has only one of each pair.'
		},
		{
			id: 'dna-code',
			type: 'card',
			title: 'From DNA to protein',
			body: [
				'DNA is two strands held together by pairs of bases: **A with T**, and **G with C**. If you know one strand, you know the other.',
				'To use a gene, the cell copies one strand into **RNA**. This is **transcription**. RNA has U where DNA has T.',
				'Then a ribosome reads the RNA three letters at a time. Each three, a **codon**, stands for one amino acid. This is **translation**.'
			],
			board: [
				'DNA → RNA → protein',
				'DNA A → RNA U',
				'DNA T → RNA A',
				'DNA G → RNA C',
				'DNA C → RNA G'
			]
		},
		{
			id: 'watch-code',
			type: 'solve',
			title: 'Watch: read a short gene',
			hint: 'Go one letter at a time, then cut the RNA into threes.',
			problem: 'DNA strand: TAC GGA\nAUG = Met\nCCU = Pro',
			lines: [
				{ text: 'T → A, A → U, C → G', note: 'Pair each DNA letter with its RNA letter' },
				{ text: 'RNA: AUG CCU', note: 'G → C, G → C, A → U for the second three' },
				{ text: 'Protein: Met, Pro', note: 'Two codons give two amino acids' }
			]
		},
		{
			id: 'your-code',
			type: 'solve',
			title: 'Now you read one',
			problem: 'DNA strand: TAC CTT AAA\nAUG = Met, UUU = Phe\nGAA = Glu, CUU = Leu',
			lines: [
				{
					text: 'RNA: AUG GAA UUU',
					note: 'A in DNA gives U in RNA',
					ask: {
						options: [
							'RNA: ATG GAA TTT',
							'RNA: UAC CUU AAA',
							'RNA: AUG GAA UUU',
							'RNA: AUG CUU AAA'
						],
						answer: 2,
						hint: 'Pair every letter. Then check that there is no T in your RNA.',
						why: 'T gives A, A gives U, C gives G. ATG GAA TTT is the other DNA strand, because RNA has no T. UAC CUU AAA only changes T to U and pairs nothing.'
					}
				},
				{
					text: 'Protein: Met, Glu, Phe',
					note: 'Read the RNA codons in order',
					ask: {
						options: [
							'Protein: Met, Glu, Phe',
							'Protein: Met, Leu, Phe',
							'Protein: Phe, Glu, Met',
							'Protein: Met, Phe, Glu'
						],
						answer: 0,
						hint: 'Use the RNA, not the DNA, to look up each three.',
						why: 'AUG is Met, GAA is Glu and UUU is Phe, in that order. Leu comes from looking up the DNA letters CTT as if they were the RNA codon CUU.'
					}
				}
			]
		},
		{
			id: 'base-share',
			type: 'question',
			title: 'Use the pairs',
			hint: 'If 30% is A, what else must also be 30%?',
			board: ['In the DNA of a fish, 30% of the bases are A. How much is G?'],
			options: ['30%', '70%', '40%', '20%'],
			answer: 3,
			why: 'Every A has a T, so A and T make 60%. The other 40% is shared equally by G and C, so G is 20%. 40% is both of them together.'
		},
		{
			id: 'mutations',
			type: 'card',
			title: 'When a letter changes',
			body: [
				'A **mutation** is a change in the DNA. If one letter is **swapped**, only one codon changes. The protein may stay the same, or get one wrong amino acid.',
				'If one letter is **lost**, the ribosome still counts by threes. So every codon after that place is read wrong.',
				'A single swap can still matter. In sickle cell disease, one wrong amino acid gives red blood cells a curved shape.'
			],
			board: ['THE BIG CAT SAT', 'swap: THE BIG CAR SAT', 'loss: THE IGC ATS AT']
		},
		{
			id: 'worst-change',
			type: 'question',
			title: 'Which one harms most?',
			hint: 'Cut the RNA into threes again after each change. How many codons are different?',
			board: [
				'The RNA of a gene has 200 codons. Which change is likely to spoil the most of the protein?'
			],
			options: [
				'One letter swapped in codon 5',
				'One letter lost in codon 5',
				'One letter lost in codon 198',
				'Three letters lost: all of codon 5'
			],
			answer: 1,
			why: 'A letter lost in codon 5 moves the reading for all the codons after it. At codon 198 almost all of the protein is already made. Losing a whole codon takes out one amino acid, and the rest is read correctly.'
		},
		{
			id: 'extra-chromosome',
			type: 'question',
			title: 'One pair did not part',
			hint: 'How many does the unusual sperm carry? Then add what a normal egg brings.',
			board: [
				'In a man, one pair of chromosomes does not part in meiosis. A sperm gets both and joins a normal egg. How many chromosomes does the child have?'
			],
			options: ['24', '46', '47', '48'],
			answer: 2,
			why: 'That sperm has 24 in place of 23, and the egg has 23: 24 + 23 = 47. An extra chromosome 21 causes Down syndrome in this way. Most often the extra one comes from the egg.'
		}
	]
} satisfies Lesson;
