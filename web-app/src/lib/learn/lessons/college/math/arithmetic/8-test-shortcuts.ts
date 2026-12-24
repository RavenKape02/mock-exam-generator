import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/math/arithmetic/8-test-shortcuts',
	steps: [
		{
			id: 'use-the-choices',
			type: 'card',
			title: 'The answer is on the page',
			body: [
				'In a multiple-choice test, one of the choices is right. So sometimes it is faster to **try the choices** than to solve.',
				'Choices often go from small to big. Start with one in the middle. If it is too big, the bigger ones are out too.',
				'This works best when the question asks for one number, like “What is x?” or “How many coins?”'
			],
			board: ['8, 9, 10, 11, 12', 'Try 10 first']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: start in the middle',
			hint: 'After each try, ask: too small or too big?',
			problem: 'x^2 + x = 132\nChoices: 8, 9, 10, 11, 12',
			lines: [
				{ text: '10: 100 + 10 = 110', note: 'Put in the middle choice' },
				{ text: '8, 9 and 10 are out', note: '110 is too small, so x must be bigger' },
				{ text: '11: 121 + 11 = 132', note: 'Try the next one. It fits' },
				{ text: 'x = 11', note: 'Two tries, and no factoring' }
			]
		},
		{
			id: 'coins',
			type: 'question',
			title: 'How many are ₱10 coins?',
			hint: 'Try 13. Then the other 16 coins are ₱5 coins. Is the total too big or too small?',
			board: ['A jar has 29 coins, only ₱5 and ₱10. Together they are worth ₱200.'],
			options: ['9', '11', '13', '15'],
			answer: 1,
			why: '13 gives 130 + 80 = ₱210, a bit too much, so go lower. 11 gives 110 and 18 × 5 = 90, which is ₱200. Each ₱10 coin less takes ₱5 off the total.'
		},
		{
			id: 'pick-numbers',
			type: 'card',
			title: 'Letters? Pick easy numbers',
			body: [
				'n pens cost p pesos. What do k pens cost? Pick n = 2, p = 10 and k = 3. One pen is ₱5, so 3 pens are ₱15.',
				'Now put the same numbers in every choice. The right one must give 15.',
				'Take small, different numbers, but not 0 or 1. For percent questions, start with 100.'
			],
			board: ['n = 2, p = 10, k = 3', '$\\frac{pk}{n}$ = 15, it fits', '$\\frac{pn}{k}$ ≈ 6.7, out']
		},
		{
			id: 'up-and-down',
			type: 'solve',
			title: 'No price? Use ₱100',
			hint: '20% of what? The price has just changed.',
			problem: 'A price goes up 25%,\nthen down 20%.\nHow did it change in all?',
			lines: [
				{ text: 'Start: ₱100', note: 'No price is given, so take an easy one' },
				{ text: 'Up 25%: ₱125', note: '25% of 100 is 25' },
				{
					text: 'Down 20%: ₱100',
					note: '20% of 125 is 25, so nothing changed',
					ask: {
						options: ['Down 20%: ₱100', 'Down 20%: ₱105', 'Down 20%: ₱75'],
						answer: 0,
						why: '20% of ₱125 is ₱25, so the price is back where it started. ₱105 takes 20% of the old ₱100. “25 − 20 = 5% up” is the trap.'
					}
				}
			]
		},
		{
			id: 'jeepney',
			type: 'question',
			title: 'How far does it go?',
			hint: 'Pick d = 60, h = 2 and m = 10. How far does it get in 10 minutes?',
			board: [
				'A jeepney goes d km in h hours. At this speed, how many km does it go in m minutes?'
			],
			options: ['60dm/h', 'dh/(60m)', 'dm/h', 'dm/(60h)'],
			answer: 3,
			why: 'With 60 km in 2 hours it goes 30 km/h, so 5 km in 10 minutes. Only the last choice gives 600/120 = 5. dm/h gives 300, because it treats minutes as hours.'
		},
		{
			id: 'three-checks',
			type: 'card',
			title: 'Three quick checks',
			body: [
				'**Estimate** when the choices are far apart. 398 × 52 is about 400 × 50 = 20,000.',
				'**Last digit** when they are close and exact. In 347 × 26, only 7 × 6 = 42 makes the last digit, so it ends in 2.',
				'**Units** when you do not know whether to multiply or divide. Kilometers ÷ (kilometers per hour) gives hours.'
			],
			board: ['398 × 52 ≈ 20,000', '347 × 26 = …2', 'km ÷ (km/h) = h']
		},
		{
			id: 'which-tool',
			type: 'sort',
			title: 'Which tool fits best?',
			hint: 'Does it want one exact number, only a close one, or does it have just letters or percents?',
			groups: ['Try choices', 'Pick numbers', 'Estimate'],
			items: [
				{ text: 'If x^3 + x = 68, find x', group: 0 },
				{ text: 'About 19.8% of 4,985 is…', group: 2 },
				{ text: 'Up 10%, then down 10%', group: 1 },
				{ text: 'How many of 30 coins are ₱1?', group: 0 },
				{ text: 'If n is odd, which is even?', group: 1 },
				{ text: '8 × √50 is closest to…', group: 2 }
			],
			why: 'One unknown number: try the choices. Only letters or percents: pick your own numbers. “About” or “closest to”: round and estimate, because nobody asks for the exact value.'
		},
		{
			id: 'big-power',
			type: 'solve',
			title: 'Last digit of a big power',
			hint: 'After 5 full rounds, 3 steps are left. Count along 7, 9, 3, 1.',
			problem: 'What is the last digit\nof 7^{23}?',
			lines: [
				{
					text: '7, 9, 3, 1, 7, 9, …',
					note: 'Last digits of 7^1, 7^2, 7^3. Multiply only the last digit by 7'
				},
				{ text: 'It repeats every 4', note: 'After the 1 comes 7 again' },
				{ text: '23 = 5 × 4 + 3', note: 'Five full rounds, and 3 more' },
				{
					text: 'Last digit: 3',
					note: 'The 3rd one in the round',
					ask: {
						options: ['Last digit: 7', 'Last digit: 1', 'Last digit: 3'],
						answer: 2,
						why: 'The third one in 7, 9, 3, 1 is 3. It is 1 only when the power divides evenly by 4, as in 7^{24}.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Where does it go wrong?',
			hint: 'A number shows that a choice is wrong. Can one number prove that a choice is always right?',
			problem: 'Which is equal to (x + 2)^2:\nx^2 + 4 or x^2 + 4x + 4?',
			lines: ['Try x = 0: (0 + 2)^2 = 4', 'x^2 + 4 gives 4 too', 'So x^2 + 4 is right'],
			answer: 2,
			fix: 'Try x = 3 too: 25, but x^2 + 4 is 13',
			why: 'With x = 0 both choices give 4, so 0 tells you nothing. If two choices fit, try another number. x^2 + 4x + 4 gives 9 + 12 + 4 = 25.'
		},
		{
			id: 'gas-money',
			type: 'question',
			title: 'Which one gives the pesos?',
			hint: 'Write the units: km, km per liter, pesos per liter. Which way do km and liters cancel?',
			board: ['A trip is 90 km. The van goes 12 km on a liter. A liter costs ₱60.'],
			options: ['(90 ÷ 12) × 60', '(90 × 12) ÷ 60', '(12 ÷ 90) × 60', '(90 ÷ 60) × 12'],
			answer: 0,
			why: 'km ÷ (km per liter) gives liters: 7.5. Then liters × (pesos per liter) gives ₱450. In the other choices, the units do not turn into pesos.'
		},
		{
			id: 'two-checks',
			type: 'question',
			title: 'What is 396 × 48?',
			hint: 'You do not need the full product. Estimate it, then look at 6 × 8.',
			options: ['19,004', '15,008', '19,008', '23,018'],
			answer: 2,
			why: 'It is a bit less than 400 × 50 = 20,000, so 15,008 and 23,018 are too far away. 6 × 8 = 48, so it ends in 8. Only one choice passes both checks.'
		}
	]
} satisfies Lesson;
