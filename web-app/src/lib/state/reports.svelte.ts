// How many question reports are open, for the admin navigation's Reports badge. Loaded once
// per visit by the admin shell; the overview and the report screens keep it up to date.

import { listReports } from '#lib/api/reports.js';

class OpenReportsState {
	/** null until loaded (the badge stays hidden). */
	count = $state<number | null>(null);
}

export const openReports = new OpenReportsState();

let loading: Promise<void> | undefined;

/** Load the count once; later calls do nothing. A failure leaves the badge hidden. */
export function loadOpenReports(): Promise<void> {
	loading ??= refreshOpenReports();
	return loading;
}

/** Ask the API again, after a report is resolved or dismissed. */
export async function refreshOpenReports(): Promise<void> {
	try {
		openReports.count = (await listReports({ status: 'open', limit: 1 })).total;
	} catch {
		// The badge is a hint; the Reports page shows its own error.
	}
}

/** Use a count another call already returned (the overview, the open queue's total). */
export function setOpenReports(count: number): void {
	openReports.count = count;
}
