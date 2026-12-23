import type { Lesson } from '#lib/learn/types.js';

export default {
	id: 'college/science/physics/1-motion-and-forces',
	steps: [
		{
			id: 'net-force',
			type: 'card',
			title: 'A force changes motion',
			body: [
				'When a jeepney brakes, you keep moving forward. Things keep their speed and direction until a force changes that.',
				'So first add up all the forces. What is left is the **net force**. If it is zero, the speed and direction stay the same.',
				'If it is not zero, the motion changes. On a straight road, the change in speed each second is the **acceleration**. More mass makes it smaller.'
			],
			board: ['F = ma', 'net force = mass · acceleration']
		},
		{
			id: 'push-box',
			type: 'slider',
			title: 'Reach 4 m/s²',
			hint: 'Try 2 N and 4 N. What does each extra newton do to a box of 2 kg?',
			scene: 'force',
			params: { mass: 2 },
			label: 'Force',
			min: 0,
			max: 20,
			step: 1,
			start: 2,
			accept: { values: [8] },
			why: 'F = 2 · 4 = 8 N. On this box each newton gives only half a m/s², because the force has 2 kg to move.'
		},
		{
			id: 'acceleration',
			type: 'card',
			title: 'From speed to distance',
			body: [
				'A bus goes from 0 to 12 m/s in 6 seconds. Its speed grows by 2 m/s each second, so a = 2 m/s².',
				'How far did it go? It was not at 12 m/s the whole time. Use the **average** speed: halfway between 0 and 12 is 6 m/s.',
				'6 m/s for 6 seconds is 36 m. This works when the speed changes evenly.'
			],
			board: ['a = change in speed ÷ time', 'distance = average speed · time']
		},
		{
			id: 'watch',
			type: 'solve',
			title: 'Watch: find the force',
			hint: 'Motion first, then force. The acceleration links the two.',
			problem: 'A 1,200 kg car goes from\n0 to 20 m/s in 8 s.',
			lines: [
				{ text: 'a = 20 ÷ 8 = 2.5 m/s²', note: 'Change in speed, divided by time' },
				{ text: 'F = 1,200 · 2.5', note: 'Put m and a in F = ma' },
				{ text: 'F = 3,000 N', note: 'This is the net force on the car' }
			]
		},
		{
			id: 'friction',
			type: 'solve',
			title: 'Now with friction',
			hint: 'Which force makes the crate speed up: the pull, or what is left of it?',
			problem: 'You pull a 10 kg crate with 50 N.\nFriction is 20 N.',
			lines: [
				{ text: 'net force = 50 − 20 = 30 N', note: 'Friction acts against the motion' },
				{
					text: 'a = 3 m/s²',
					note: '30 ÷ 10',
					ask: {
						options: ['a = 5 m/s²', 'a = 7 m/s²', 'a = 3 m/s²', 'a = 300 m/s²'],
						answer: 2,
						why: 'Only the net force counts: 30 ÷ 10 = 3. With 5 you forget the friction, with 7 you add it, and 300 multiplies when you should divide.'
					}
				}
			]
		},
		{
			id: 'brakes',
			type: 'solve',
			title: 'A jeepney brakes',
			hint: 'The jeepney ends at 0 m/s. How much speed does it lose each second?',
			problem: 'A 2,000 kg jeepney at 15 m/s\nstops evenly in 5 s.',
			lines: [
				{
					text: 'a = −3 m/s²',
					note: '(0 − 15) ÷ 5',
					ask: {
						options: ['a = −3 m/s²', 'a = −0.33 m/s²', 'a = −75 m/s²', 'a = −10 m/s²'],
						answer: 0,
						why: 'The speed falls by 15 in 5 seconds, so by 3 each second. The minus sign says that it slows down. −0.33 comes from 5 ÷ 15.'
					}
				},
				{ text: 'F = 2,000 · (−3) = −6,000 N', note: 'The brakes push against the motion' },
				{
					text: 'distance = 37.5 m',
					note: 'Average speed 7.5 m/s, for 5 s',
					ask: {
						options: ['distance = 75 m', 'distance = 37.5 m', 'distance = 15 m', 'distance = 3 m'],
						answer: 1,
						hint: 'It is not at 15 m/s for the whole 5 seconds. What is its average speed?',
						why: 'From 15 down to 0 the average is 7.5 m/s, and 7.5 · 5 = 37.5. The answer 75 m would be right for a jeepney that never slows down.'
					}
				}
			]
		},
		{
			id: 'find-mistake',
			type: 'mistake',
			title: 'Which line is wrong first?',
			hint: 'Was the coconut that fast during the whole fall?',
			problem: 'A coconut falls for 2 s.\nFrom how high?\ng = 10 m/s²',
			lines: ['Start: 0 m/s', 'End: 10 · 2 = 20 m/s', 'Height: 20 · 2 = 40 m'],
			answer: 2,
			fix: '10 · 2 = 20 m',
			why: 'It has 20 m/s only at the very end. The average of 0 and 20 is 10 m/s, and that is the speed to use for the distance.'
		},
		{
			id: 'elevator',
			type: 'question',
			title: 'How hard does it push?',
			hint: 'Does the speed of the elevator change? What does that say about the net force?',
			board: [
				'An elevator goes up at a steady 2 m/s. The Earth pulls a rider down with 600 N. How hard does the floor push up?'
			],
			options: ['More than 600 N', 'Less than 600 N', 'Exactly 600 N'],
			answer: 2,
			why: 'The speed is steady, so the net force is zero and the two forces are equal. A push of more than 600 N is needed only while the elevator speeds up.'
		},
		{
			id: 'two-balls',
			type: 'question',
			title: 'Which lands first?',
			hint: 'The Earth pulls harder on the heavy ball. What else is bigger for that ball?',
			board: ['A 5 kg ball and a 1 kg ball are dropped together in a room with no air.'],
			options: [
				'The 5 kg ball, 5 times sooner',
				'Both land at the same time',
				'The 5 kg ball, a little sooner',
				'The 1 kg ball, as it is lighter'
			],
			answer: 1,
			why: 'The pull on the 5 kg ball is 5 times as big, but it has 5 times the mass to move. In a = F ÷ m the two cancel, so both fall with the same acceleration.'
		},
		{
			id: 'double-speed',
			type: 'question',
			title: 'How far to stop now?',
			hint: 'Two things change: the time it takes to stop, and the average speed.',
			board: [
				'At 30 km/h a motorcycle needs 5 m to stop. How far does it go at 60 km/h with the same braking force?'
			],
			options: ['20 m', '10 m', '15 m', '7.5 m'],
			answer: 0,
			why: 'From twice the speed it takes twice the time to stop, and the average speed is also twice as high. 2 · 2 = 4 times the distance. That is why speeding is so dangerous.'
		}
	]
} satisfies Lesson;
