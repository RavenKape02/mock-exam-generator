// The one bank item the landing page lets visitors try, copied from
// lib/data/sample-questions.json (upcat-math-0048) so the page does not bundle the whole bank.
// Keep it in sync by hand if that item is ever edited.

export type TryLetter = 'A' | 'B' | 'C' | 'D';

export interface TryOption {
	label: TryLetter;
	text: string;
}

export interface TryItem {
	id: string;
	/** Subject display name, as the app shows it. */
	subject: string;
	/** Topic slug in lib/data/topics.ts. */
	topic: string;
	/** topicName('math', topic), hardcoded so topics.ts stays out of the bundle. */
	topicName: string;
	stem: string;
	options: readonly TryOption[];
	key: TryLetter;
	/** Raw bank text: paragraphs split by blank lines, a few symbols in LaTeX. */
	explanation: string;
}

export const TRY_ITEM: TryItem = {
	id: 'upcat-math-0048',
	subject: 'Math',
	topic: 'geometry',
	topicName: 'Geometry',
	stem: 'A farmer has a rectangular field that measures 125 feet by 200 feet. He wants to enclose the field with a fence. What is the total length, in feet, he will need for the job?',
	options: [
		{ label: 'A', text: '450' },
		{ label: 'B', text: '550' },
		{ label: 'C', text: '650' },
		{ label: 'D', text: '750' }
	],
	key: 'C',
	explanation:
		'This question is really asking for the perimeter of the field. Add up all of the sides to find the perimeter:\n\n(125 \\times 2) + (200 \\times 2) = 650'
};

/** The bank writes a few symbols in LaTeX; show them as plain characters. */
export function toPlain(text: string): string {
	return text.replaceAll('\\times', '×').replaceAll('\\rightarrow', '→');
}

/** The worked explanation, cleaned up and split into paragraphs. */
export const TRY_EXPLANATION: readonly string[] = toPlain(TRY_ITEM.explanation)
	.split(/\n{2,}/)
	.filter(Boolean);
