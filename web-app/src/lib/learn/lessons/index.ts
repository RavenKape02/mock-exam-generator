// Every lesson, in the order a topic teaches them. Plain data, so today's plan and the check
// scripts can read it; `load.ts` fetches a lesson's file.

import type { ExamLevel, SubjectSlug } from '#lib/types.js';
import type { LessonInfo } from '../types.js';

export const LESSONS: readonly LessonInfo[] = [
	// College math
	{ id: 'college/math/arithmetic/1-order-of-operations', title: 'Order of operations' },
	{ id: 'college/math/arithmetic/2-fractions-and-percent', title: 'Fractions and percent' },
	{ id: 'college/math/arithmetic/3-exponents-and-roots', title: 'Exponents and roots' },
	{ id: 'college/math/arithmetic/4-signs-and-big-numbers', title: 'Signs, decimals, big numbers' },
	{ id: 'college/math/arithmetic/5-proportion', title: 'Direct and inverse proportion' },
	{ id: 'college/math/arithmetic/6-sequences', title: 'Sequences and fast sums' },
	{ id: 'college/math/arithmetic/7-interest', title: 'Simple and compound interest' },
	{ id: 'college/math/arithmetic/8-test-shortcuts', title: 'Test shortcuts' },
	{ id: 'college/math/algebra/1-like-terms', title: 'Exponents and like terms' },
	{ id: 'college/math/algebra/2-linear-equations', title: 'Equations and inequalities' },
	{ id: 'college/math/algebra/3-slope', title: 'Slope and lines' },
	{ id: 'college/math/algebra/4-quadratics', title: 'Factoring and quadratics' },
	{ id: 'college/math/algebra/5-word-problems', title: 'Systems and word problems' },
	{ id: 'college/math/algebra/6-special-products', title: 'Special products and formula' },
	{ id: 'college/math/algebra/7-functions', title: 'Functions' },
	{ id: 'college/math/algebra/8-logarithms', title: 'Logarithms' },
	{ id: 'college/math/geometry/1-angles-and-triangles', title: 'Angles and triangles' },
	{ id: 'college/math/geometry/2-area-and-volume', title: 'Area, volume and circles' },
	{ id: 'college/math/geometry/3-similar-and-right-triangles', title: 'Triangles that match' },
	{ id: 'college/math/geometry/4-circle-angles', title: 'Circle angles' },
	{ id: 'college/math/geometry/5-conic-sections', title: 'Conic sections' },
	{ id: 'college/math/statistics/1-mean-median-mode', title: 'Mean, median and mode' },
	{ id: 'college/math/statistics/2-probability', title: 'Counting and probability' },
	{ id: 'college/math/statistics/3-spread-and-position', title: 'Spread and position' },
	{ id: 'college/math/trigonometry/1-right-triangles', title: 'Sine, cosine and tangent' },
	{ id: 'college/math/trigonometry/2-unit-circle', title: 'Special angles' },
	{ id: 'college/math/trigonometry/3-signs-and-identities', title: 'Trig signs and identities' },
	// College science
	{ id: 'college/science/earth-science/1-rocks-and-plates', title: 'Rocks, plates and weather' },
	{ id: 'college/science/earth-science/2-plates-and-earthquakes', title: 'Plates and earthquakes' },
	{ id: 'college/science/earth-science/3-air-and-storms', title: 'Air and storms' },
	{ id: 'college/science/biology/1-cells', title: 'Cells and energy' },
	{ id: 'college/science/biology/2-genetics', title: 'Genetics and evolution' },
	{ id: 'college/science/biology/3-plants', title: 'Plants' },
	{ id: 'college/science/biology/4-cell-division-and-dna', title: 'Cell division and DNA' },
	{ id: 'college/science/biology/5-body-systems', title: 'Body systems and hormones' },
	{ id: 'college/science/biology/6-naming-living-things', title: 'Naming living things' },
	{ id: 'college/science/biology/7-cell-membrane', title: 'Through the cell membrane' },
	{ id: 'college/science/chemistry/1-atoms-and-bonds', title: 'Atoms and bonds' },
	{ id: 'college/science/chemistry/2-equations-and-moles', title: 'Equations, moles and acids' },
	{ id: 'college/science/chemistry/3-solutions', title: 'Solutions' },
	{ id: 'college/science/chemistry/4-gas-laws', title: 'Gas laws' },
	{ id: 'college/science/chemistry/5-periodic-table', title: 'Periodic table patterns' },
	{ id: 'college/science/chemistry/6-molecule-shapes', title: 'Shapes and pulls of molecules' },
	{ id: 'college/science/chemistry/7-limiting-reactants', title: 'Reactions and what runs out' },
	{ id: 'college/science/physics/1-motion-and-forces', title: 'Motion and forces' },
	{ id: 'college/science/physics/2-energy-and-circuits', title: 'Energy, waves and circuits' },
	{ id: 'college/science/physics/3-heat', title: 'Heat' },
	{ id: 'college/science/physics/4-newton-and-gravity', title: 'Newton’s laws and gravity' },
	{ id: 'college/science/physics/5-light-and-sound', title: 'Light and sound' },
	{ id: 'college/science/physics/6-work-and-momentum', title: 'Work, power and momentum' },
	{ id: 'college/science/physics/7-throwing-and-falling', title: 'Throwing and falling' },
	{ id: 'college/science/physics/8-parallel-circuits', title: 'Parallel circuits' },
	{ id: 'college/science/astronomy/1-moon-and-seasons', title: 'Moon, seasons and stars' },
	// College reading
	{ id: 'college/reading/main-idea/1-main-idea', title: 'Find the main idea' },
	{ id: 'college/reading/details/1-find-the-proof', title: 'Find the proof' },
	{ id: 'college/reading/word-meaning/1-context-clues', title: 'Use context clues' },
	{ id: 'college/reading/inference/1-read-between-the-lines', title: 'Read between the lines' },
	{ id: 'college/reading/author-purpose/1-why-they-wrote-it', title: 'Why the author wrote it' },
	{ id: 'college/reading/literary-devices/1-figures-of-speech', title: 'Figures of speech' },
	// College language
	{ id: 'college/language/english-vocabulary/1-word-parts', title: 'Word parts' },
	{ id: 'college/language/english-vocabulary/2-idioms', title: 'Idioms' },
	{ id: 'college/language/english-vocabulary/3-word-pack-1', title: 'Word pack 1: People' },
	{ id: 'college/language/english-vocabulary/4-word-pack-2', title: 'Word pack 2: Arguments' },
	{ id: 'college/language/english-vocabulary/5-word-pack-3', title: 'Word pack 3: Change' },
	{ id: 'college/language/english-vocabulary/6-word-pack-4', title: 'Word pack 4: Tone' },
	{ id: 'college/language/english-vocabulary/7-word-pack-5', title: 'Word pack 5: Look-alikes' },
	{ id: 'college/language/english-grammar/1-agreement-and-tense', title: 'Agreement and tense' },
	{
		id: 'college/language/english-grammar/2-pronouns-and-modifiers',
		title: 'Pronouns and modifiers'
	},
	{ id: 'college/language/english-grammar/3-fix-the-sentence', title: 'Fix the sentence' },
	{ id: 'college/language/english-grammar/4-sentence-order', title: 'Put sentences in order' },
	{ id: 'college/language/english-grammar/5-perfect-tenses', title: 'Perfect tenses and verbs' },
	{ id: 'college/language/english-grammar/6-prepositions', title: 'Prepositions' },
	{
		id: 'college/language/english-grammar/7-commas-and-semicolons',
		title: 'Commas and semicolons'
	},
	{ id: 'college/language/english-grammar/8-linking-words', title: 'Linking words and blanks' },
	{ id: 'college/language/english-grammar/9-good-or-well', title: 'Good or well' },
	{ id: 'college/language/filipino-vocabulary/1-kahulugan', title: 'Word meanings in Filipino' },
	{ id: 'college/language/filipino-grammar/1-ng-at-nang', title: 'When to use ng and nang' },
	{ id: 'college/language/filipino-grammar/2-aspekto-at-pokus', title: 'Filipino verbs' },
	{ id: 'college/language/filipino-grammar/3-baybay', title: 'Filipino spelling' },
	{ id: 'college/language/filipino-grammar/4-ayos-ng-salita', title: 'Filipino word order' },
	// High school science
	{ id: 'high_school/science/scientific-investigation/1-fair-test', title: 'A fair test' },
	{ id: 'high_school/science/life-science/1-living-things', title: 'Bodies, plants and animals' },
	{ id: 'high_school/science/life-science/2-plants', title: 'Plants' },
	{ id: 'high_school/science/life-science/3-animal-groups', title: 'Animal groups' },
	{ id: 'high_school/science/life-science/4-inside-your-body', title: 'Inside your body' },
	{ id: 'high_school/science/life-science/5-cells-and-traits', title: 'Cells and family traits' },
	{ id: 'high_school/science/life-science/6-nerves-and-hormones', title: 'Nerves and hormones' },
	{ id: 'high_school/science/ecology-environment/1-food-chains', title: 'Food chains' },
	{
		id: 'high_school/science/ecology-environment/2-climate-and-biomes',
		title: 'Climate and biomes'
	},
	{ id: 'high_school/science/matter/1-states-and-changes', title: 'Solid, liquid and gas' },
	{ id: 'high_school/science/matter/2-mixtures-and-compounds', title: 'Mixtures and compounds' },
	{ id: 'high_school/science/matter/3-sink-or-float', title: 'Sink or float' },
	{ id: 'high_school/science/matter/4-atoms', title: 'Atoms' },
	{ id: 'high_school/science/force-motion-energy/1-forces-and-speed', title: 'Forces and speed' },
	{
		id: 'high_school/science/force-motion-energy/2-energy-and-circuits',
		title: 'Energy and circuits'
	},
	{ id: 'high_school/science/force-motion-energy/3-heat', title: 'Heat' },
	{ id: 'high_school/science/force-motion-energy/4-light-and-sound', title: 'Light and sound' },
	{ id: 'high_school/science/force-motion-energy/5-simple-machines', title: 'Simple machines' },
	{ id: 'high_school/science/earth-space/1-sun-earth-moon', title: 'Sun, Earth and Moon' },
	{ id: 'high_school/science/earth-space/2-weather-and-storms', title: 'Weather and storms' },
	{
		id: 'high_school/science/earth-space/3-rocks-and-inside-earth',
		title: 'Rocks and inside the Earth'
	},
	{ id: 'high_school/science/earth-space/4-space', title: 'Planets, stars and comets' },
	// High school math
	{
		id: 'high_school/math/numbers-operations/1-place-value-and-order',
		title: 'Place value and order'
	},
	{
		id: 'high_school/math/numbers-operations/2-factors-and-multiples',
		title: 'Factors and multiples'
	},
	{
		id: 'high_school/math/numbers-operations/3-primes-and-divisibility',
		title: 'Primes and divisibility'
	},
	{ id: 'high_school/math/numbers-operations/4-negative-numbers', title: 'Negative numbers' },
	{
		id: 'high_school/math/numbers-operations/5-powers-and-roots',
		title: 'Powers and square roots'
	},
	{ id: 'high_school/math/fractions-decimals-percent/1-equal-fractions', title: 'Equal fractions' },
	{
		id: 'high_school/math/fractions-decimals-percent/2-percent-and-discounts',
		title: 'Percent and discounts'
	},
	{
		id: 'high_school/math/fractions-decimals-percent/3-work-with-fractions',
		title: 'Work with fractions'
	},
	{ id: 'high_school/math/fractions-decimals-percent/4-decimals', title: 'Decimals' },
	{ id: 'high_school/math/fractions-decimals-percent/5-simple-interest', title: 'Simple interest' },
	{ id: 'high_school/math/ratio-rates/1-ratio-and-speed', title: 'Ratio and speed' },
	{ id: 'high_school/math/ratio-rates/2-proportion', title: 'Proportion' },
	{ id: 'high_school/math/algebra/1-letters-for-numbers', title: 'Letters for numbers' },
	{ id: 'high_school/math/algebra/2-like-terms', title: 'Like terms' },
	{ id: 'high_school/math/geometry-measurement/1-angles-and-shapes', title: 'Angles and shapes' },
	{
		id: 'high_school/math/geometry-measurement/2-area-and-volume',
		title: 'Perimeter, area and volume'
	},
	{ id: 'high_school/math/geometry-measurement/3-metric-units', title: 'Metric units' },
	{ id: 'high_school/math/geometry-measurement/4-circles', title: 'Circles' },
	{ id: 'high_school/math/geometry-measurement/5-solid-shapes', title: 'Solid shapes' },
	{ id: 'high_school/math/data-probability/1-average-and-chance', title: 'Average and chance' },
	// High school english
	{ id: 'high_school/english/vocabulary/1-clues-and-word-parts', title: 'Clues and word parts' },
	{
		id: 'high_school/english/vocabulary/2-synonyms-and-opposites',
		title: 'Synonyms and opposites'
	},
	{ id: 'high_school/english/vocabulary/3-finish-the-sentence', title: 'Finish the sentence' },
	{ id: 'high_school/english/vocabulary/4-idioms', title: 'Idioms' },
	{ id: 'high_school/english/vocabulary/5-word-pack-1', title: 'Word pack 1: People' },
	{ id: 'high_school/english/vocabulary/6-word-pack-2', title: 'Word pack 2: Feelings' },
	{ id: 'high_school/english/vocabulary/7-word-pack-3', title: 'Word pack 3: Actions' },
	{ id: 'high_school/english/vocabulary/8-word-pack-4', title: 'Word pack 4: How much' },
	{ id: 'high_school/english/vocabulary/9-word-pack-5', title: 'Word pack 5: Good or bad' },
	{ id: 'high_school/english/analogies/1-name-the-link', title: 'Name the link' },
	{ id: 'high_school/english/grammar-usage/1-agreement-and-tense', title: 'Agreement and tense' },
	{
		id: 'high_school/english/grammar-usage/2-pronouns-and-prepositions',
		title: 'Pronouns and prepositions'
	},
	{ id: 'high_school/english/grammar-usage/3-perfect-tenses', title: 'Perfect tenses' },
	{ id: 'high_school/english/grammar-usage/4-irregular-verbs', title: 'Irregular verbs' },
	{ id: 'high_school/english/grammar-usage/5-tricky-agreement', title: 'Tricky agreement' },
	{ id: 'high_school/english/grammar-usage/6-linking-words', title: 'Linking words' },
	{ id: 'high_school/english/grammar-usage/7-describing-words', title: 'Describing words' },
	{
		id: 'high_school/english/grammar-usage/8-plurals-and-apostrophes',
		title: 'One, many and who owns it'
	},
	{ id: 'high_school/english/grammar-usage/9-find-the-error', title: 'Find the error' },
	{
		id: 'high_school/english/reading-comprehension/1-read-and-prove',
		title: 'Read, answer, prove it'
	},
	{ id: 'high_school/english/reading-comprehension/2-feeling-and-tone', title: 'Feeling and tone' },
	// High school abstract
	{ id: 'high_school/abstract/figure-series/1-one-change', title: 'One change at a time' },
	{ id: 'high_school/abstract/odd-one-out/1-shared-rule', title: 'Find the shared rule' },
	{ id: 'high_school/abstract/matrices/1-across-and-down', title: 'Across and down' },
	{ id: 'high_school/abstract/spatial-reasoning/1-turn-or-flip', title: 'Turn or flip' },
	{
		id: 'high_school/abstract/number-letter-symbol/1-number-and-letter-patterns',
		title: 'Number and letter patterns'
	},
	{ id: 'high_school/abstract/number-letter-symbol/2-letter-series', title: 'Letter series' },
	{
		id: 'high_school/abstract/number-letter-symbol/3-hard-number-series',
		title: 'Hard number series'
	}
];

/** A topic's lessons, in order. */
export function lessonsFor(
	lessons: readonly LessonInfo[],
	level: ExamLevel,
	subject: SubjectSlug,
	topic: string
): LessonInfo[] {
	const prefix = `${level}/${subject}/${topic}/`;
	return lessons.filter((lesson) => lesson.id.startsWith(prefix));
}
