import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/biology/6-naming-living-things',
	steps: [
		{
			id: 'ranks',
			type: 'card',
			title: 'An address for life',
			body: [
				'Biologists sort living things into groups inside groups, like an address: region, province, town, barangay. The smaller the group two animals share, the more closely they are related.',
				'The smallest rank is the **species**: living things that can breed together and have fertile young.',
				'Its **scientific name** has two parts. First the genus, with a capital letter. Then the second word, all in small letters. In print both are in italics.'
			],
			board: ['domain, kingdom, phylum', 'class, order, family', 'genus, species']
		},
		{
			id: 'carabao',
			type: 'solve',
			title: 'Read it from the names',
			problem: 'Carabao: Bubalus bubalis\nTamaraw: Bubalus mindorensis\nCow: Bos taurus',
			lines: [
				{ text: 'Cow: another genus', note: 'Bos is not Bubalus. All three are in one family.' },
				{
					text: 'Tamaraw: same genus',
					note: 'Both names start with Bubalus',
					ask: {
						options: [
							'Tamaraw: same species',
							'Tamaraw: another family',
							'Tamaraw: same genus',
							'Tamaraw: another genus'
						],
						answer: 2,
						hint: 'Which part of a name is the genus?',
						why: 'The first word is the genus, and both have Bubalus. The second words differ, so they are two species. The tamaraw is closer to the carabao than the cow is.'
					}
				},
				{
					text: 'Shared: 7 ranks of 8',
					note: 'Domain, kingdom, phylum, class, order, family, genus',
					ask: {
						options: [
							'Shared: 7 ranks of 8',
							'Shared: 1 rank of 8',
							'Shared: 2 ranks of 8',
							'Shared: 8 ranks of 8'
						],
						answer: 0,
						hint: 'If two people live in one barangay, do they share a town?',
						why: 'If they share the genus, they share every bigger group too. Only the species is different. 1 counts the genus and forgets the groups around it.'
					}
				}
			]
		},
		{
			id: 'write-name',
			type: 'question',
			title: 'Which one is written right?',
			hint: 'Genus first. Then look at every capital letter.',
			board: [
				'The Philippine eagle belongs to the genus Pithecophaga. The second part of its name honors a man named Jeffery.'
			],
			options: [
				'Jefferyi pithecophaga',
				'Pithecophaga jefferyi',
				'Pithecophaga Jefferyi',
				'pithecophaga jefferyi'
			],
			answer: 1,
			why: 'The genus comes first with a capital letter. The second word is always small, even when it comes from the name of a person.'
		},
		{
			id: 'domains',
			type: 'card',
			title: 'Three domains',
			body: [
				'The biggest groups are the domains. **Bacteria** and **Archaea** are single cells with no nucleus. They look alike, but their genes and cell walls differ. Many archaea live in hot springs or very salty water.',
				'**Eukarya** have a nucleus. They include plants, animals and fungi. **Fungi** cannot make food. They let enzymes out, then take in the digested food, and their cell walls have chitin.',
				'The rest are called **protists**, such as amoebas and the parasite that causes malaria. That is a handy name for many different lines, not one true group.'
			],
			board: ['Bacteria', 'Archaea', 'Eukarya: plants, animals, fungi, protists']
		},
		{
			id: 'sort-life',
			type: 'sort',
			title: 'Where does it belong?',
			hint: 'First ask: is there a nucleus? Then ask how it gets its food.',
			groups: ['Bacteria', 'Fungi', 'Protists'],
			items: [
				{ text: 'Mold on old bread', group: 1 },
				{ text: 'Amoeba in a pond', group: 2 },
				{ text: 'Yogurt makers', group: 0 },
				{ text: 'Yeast in pandesal', group: 1 },
				{ text: 'Cause of malaria', group: 2 },
				{ text: 'Cause of tuberculosis', group: 0 }
			],
			why: 'Yogurt and tuberculosis both involve bacteria, which have no nucleus. Yeast is one cell, but it has a nucleus and a chitin wall, so it is a fungus. An amoeba and the malaria parasite are single cells with a nucleus but no chitin wall.'
		},
		{
			id: 'read-tree',
			type: 'card',
			title: 'Read a family tree',
			picture: {
				alt: 'A tree that grows from left to right with three ends: frog, gecko and dog. At point 1 the line to the frog splits off. At point 2, later, the lines to the gecko and the dog split.',
				draw: [
					{
						line: [
							[6, 50],
							[22, 50]
						]
					},
					{
						line: [
							[60, 20],
							[22, 20],
							[22, 65],
							[42, 65]
						]
					},
					{
						line: [
							[60, 50],
							[42, 50],
							[42, 80],
							[60, 80]
						]
					},
					{ circle: [22, 50, 2], filled: true },
					{ circle: [42, 65, 2], filled: true },
					{ label: '1', at: [15, 42] },
					{ label: '2', at: [35, 73] },
					{ label: 'frog', at: [75, 20] },
					{ label: 'gecko', at: [77, 50] },
					{ label: 'dog', at: [74, 80] }
				]
			},
			body: [
				'This is a **cladogram**. Time runs from left to right. Each point where a line splits is the last ancestor that the groups after it share.',
				'To compare two animals, follow both lines back until they meet. The gecko and the dog meet at 2. The frog joins them only at 1, which is earlier. So the gecko is closer to the dog than to the frog.',
				'The order of the names means nothing. You could turn the branches at any point and it is still the same tree.'
			]
		},
		{
			id: 'croc',
			type: 'question',
			title: 'Who is closest?',
			hint: 'Follow the line of the crocodile back. Which line does it meet first?',
			picture: {
				alt: 'A tree that grows from left to right with four ends, from top to bottom: maya, crocodile, cat and frog. The lines to the maya and the crocodile split last. The line to the cat splits off before that, and the line to the frog splits off first.',
				draw: [
					{
						line: [
							[4, 63],
							[14, 63]
						]
					},
					{
						line: [
							[58, 86],
							[14, 86],
							[14, 45],
							[28, 45]
						]
					},
					{
						line: [
							[58, 62],
							[28, 62],
							[28, 28],
							[44, 28]
						]
					},
					{
						line: [
							[58, 16],
							[44, 16],
							[44, 39],
							[58, 39]
						]
					},
					{ circle: [14, 63, 1.8], filled: true },
					{ circle: [28, 45, 1.8], filled: true },
					{ circle: [44, 28, 1.8], filled: true },
					{ label: 'maya', at: [71, 16] },
					{ label: 'crocodile', at: [79, 39] },
					{ label: 'cat', at: [68, 62] },
					{ label: 'frog', at: [70, 86] }
				]
			},
			board: ['Which of these is the closest relative of the crocodile?'],
			options: ['The maya', 'The cat', 'The frog', 'The cat and the maya equally'],
			answer: 0,
			why: 'The lines of the crocodile and the maya meet first, so they share the latest ancestor. The cat is only written next to the crocodile. Birds really are closer to crocodiles than lizards are.'
		},
		{
			id: 'bangus',
			type: 'question',
			title: 'Frog or dog?',
			hint: 'Find the point where the bangus meets the frog. Then find where it meets the dog.',
			picture: {
				alt: 'A tree that grows from left to right with four ends, from top to bottom: shark, bangus, frog and dog. The line to the shark splits off first, then the line to the bangus. The lines to the frog and the dog split last.',
				draw: [
					{
						line: [
							[4, 38],
							[14, 38]
						]
					},
					{
						line: [
							[58, 16],
							[14, 16],
							[14, 56],
							[28, 56]
						]
					},
					{
						line: [
							[58, 39],
							[28, 39],
							[28, 74],
							[44, 74]
						]
					},
					{
						line: [
							[58, 62],
							[44, 62],
							[44, 86],
							[58, 86]
						]
					},
					{ circle: [14, 38, 1.8], filled: true },
					{ circle: [28, 56, 1.8], filled: true },
					{ circle: [44, 74, 1.8], filled: true },
					{ label: 'shark', at: [73, 16] },
					{ label: 'bangus', at: [76, 39] },
					{ label: 'frog', at: [70, 62] },
					{ label: 'dog', at: [69, 86] }
				]
			},
			board: ['How is the bangus related to the other three?'],
			options: [
				'Closest to the shark',
				'Closest to the frog',
				'Closest to the dog',
				'As close to the frog as to the dog'
			],
			answer: 3,
			why: 'The bangus meets the frog and the dog at the same point, so it is equally close to both. The frog is only written nearer. The shark splits off earlier, so it is the farthest, even though it swims and has fins like the bangus.'
		},
		{
			id: 'animal-groups',
			type: 'card',
			title: 'Know a group by one mark',
			body: [
				'Most animals have no backbone. Look for the one mark that puts them in a **phylum**.',
				'Animals with a backbone are in the phylum **Chordata**: fishes, amphibians, reptiles, birds and mammals. Fishes have gills all their lives. Mammals have hair and feed milk to their young.'
			],
			board: [
				'arthropods: jointed legs',
				'mollusks: soft body, often a shell',
				'annelids: body in rings',
				'cnidarians: stinging cells',
				'echinoderms: spiny skin, five parts'
			]
		},
		{
			id: 'sort-sea',
			type: 'sort',
			title: 'Sort the sea animals',
			hint: 'Look for the mark: jointed legs, a soft body, or stinging cells.',
			groups: ['Arthropod', 'Mollusk', 'Cnidarian'],
			items: [
				{ text: 'Alamang', group: 0 },
				{ text: 'Octopus', group: 1 },
				{ text: 'Jellyfish', group: 2 },
				{ text: 'Tahong', group: 1 },
				{ text: 'Coral', group: 2 },
				{ text: 'Hermit crab', group: 0 }
			],
			why: 'Alamang are tiny shrimps with jointed legs. An octopus has arms, but they have no joints. Its body is soft, so it is a mollusk like the tahong. Coral looks like rock, but it is made by tiny animals with stinging cells, like small jellyfish.'
		},
		{
			id: 'butanding',
			type: 'question',
			title: 'What is a butanding?',
			hint: 'Do not go by the size. Which mark tells how it breathes?',
			board: [
				'The butanding that visits Donsol can grow longer than 10 meters. It breathes with gills, and its skeleton is cartilage. It has no hair and gives no milk.'
			],
			options: [
				'A mammal, like the whales',
				'A reptile, like the sea turtles',
				'A fish, like the sharks',
				'An amphibian, like the frogs'
			],
			answer: 2,
			why: 'Gills all its life and a skeleton of cartilage make it a shark, so it is a fish. Its English name is whale shark, but only its size is like a whale. Whales breathe air and give milk.'
		},
		{
			id: 'eagle-dna',
			type: 'question',
			title: 'Looks or genes?',
			hint: 'What can DNA tell you that the shape of a body cannot?',
			board: [
				'The Philippine eagle looks like the harpy eagle of South America. Both are huge and hunt in forests. But its DNA is much more like the DNA of the smaller snake eagles. What do we learn?'
			],
			options: [
				'The DNA test must be wrong',
				'A similar life can shape similar bodies',
				'The harpy eagle came from the Philippines',
				'Size shows who is related'
			],
			answer: 1,
			why: 'DNA is passed on from ancestors, so it shows who is related. Two lines that hunt in the same way can end up with the same shape. That is why scientists now sort by shared ancestors, not by looks.'
		}
	]
} satisfies Lesson;
