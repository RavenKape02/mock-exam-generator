<!--
	Terms of use. Facts about limits and the bank match the API (config.py daily_limit,
	rate_limit.py, the one-exam-in-progress index) and PRODUCT.md. Keep them in step. The list of
	sources is lib/data/sources.ts, shared with Answer review.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import SocialMeta from '#lib/components/common/SocialMeta.svelte';
	import LegalDocument from '#lib/components/legal/LegalDocument.svelte';
	import { CONTACT_EMAIL } from '#lib/data/contact.js';
	import { LEVEL_ORDER, levelName } from '#lib/data/levels.js';
	import { SOURCES } from '#lib/data/sources.js';

	const TITLE = 'Terms of use · Oplan Aral';
	const DESCRIPTION =
		'The rules for using Oplan Aral, a free college and high school entrance mock-exam study tool for Filipino students.';

	const SECTIONS = [
		{ id: 'short-version', title: 'The short version' },
		{ id: 'about', title: 'What Oplan Aral is' },
		{ id: 'practice-only', title: 'Practice, not a promise' },
		{ id: 'your-account', title: 'Your account' },
		{ id: 'fair-use', title: 'Fair use' },
		{ id: 'questions-and-content', title: 'The questions and other content' },
		{ id: 'sources', title: 'Where the questions come from' },
		{ id: 'suspending-and-changes', title: 'Suspending accounts and changing the app' },
		{ id: 'no-warranty', title: 'No warranty' },
		{ id: 'liability', title: 'Limits on our responsibility' },
		{ id: 'privacy', title: 'Your privacy' },
		{ id: 'changes', title: 'Changes to these terms' },
		{ id: 'law', title: 'Philippine law' },
		{ id: 'contact', title: 'Contact us' }
	] as const;
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content={DESCRIPTION} />
</svelte:head>

<SocialMeta title={TITLE} description={DESCRIPTION} path="/terms" />

<LegalDocument
	title="Terms of use"
	summary="The rules for using Oplan Aral, a free mock-exam study tool."
	effective="2026-12-23"
	effectiveLabel="23 December 2026"
	sections={SECTIONS}
>
	<section id="short-version" tabindex="-1" aria-labelledby="short-version-h">
		<h2 id="short-version-h">The short version</h2>
		<ul>
			<li>Oplan Aral is free. Use it to study.</li>
			<li>
				The questions are practice items. A good mock score does not promise a good exam result.
			</li>
			<li>It is not affiliated with UP, PSHS or DOST.</li>
			<li>Do not copy or republish the questions, and do not scrape or overload the app.</li>
			<li>We may remove accounts that abuse it.</li>
		</ul>
		<p>
			By making an account or using Oplan Aral, you agree to these terms. If you do not agree,
			please do not use the app.
		</p>
	</section>

	<section id="about" tabindex="-1" aria-labelledby="about-h">
		<h2 id="about-h">What Oplan Aral is</h2>
		<p>
			Oplan Aral (oplanaral.tech) gives Filipino students free college and high school entrance mock
			exams. A student made it as a research project (a special problem) at the University of the
			Philippines, and that student runs it. In these terms, “we” means that student researcher.
		</p>
		<p>
			It is not an official UP service, and it is not affiliated with, endorsed by or run by UP, the
			Philippine Science High School (PSHS) or the Department of Science and Technology (DOST). It
			does not offer, run or grade any real entrance exam. There is nothing to pay.
		</p>
	</section>

	<section id="practice-only" tabindex="-1" aria-labelledby="practice-only-h">
		<h2 id="practice-only-h">Practice, not a promise</h2>
		<p>
			The questions are for practice. Some come from a checked question bank; others may be written
			by an AI model and checked by a second AI model. No exam's organisers have checked or approved
			them, and they may contain mistakes, including wrong answer keys or explanations.
		</p>
		<p>
			Your mock scores show how you did on these practice questions only. They do not predict or
			guarantee your result on any real entrance exam, and we do not promise that using Oplan Aral
			will get you into any school.
		</p>
		<p>
			If you spot a wrong question or answer, report it on that question, during the exam or in your
			answer review, or email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.
		</p>
	</section>

	<section id="your-account" tabindex="-1" aria-labelledby="your-account-h">
		<h2 id="your-account-h">Your account</h2>
		<ul>
			<li>You need an account to take exams. Make one for yourself only.</li>
			<li>Keep your password to yourself. You are responsible for what happens in your account.</li>
			<li>
				You can delete your account at any time in <a href={resolve('app/settings')}>Settings</a>.
				To delete a study account, email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.
			</li>
		</ul>
	</section>

	<section id="fair-use" tabindex="-1" aria-labelledby="fair-use-h">
		<h2 id="fair-use-h">Fair use</h2>
		<p>
			To keep the app fast and fair for everyone, it has limits: a daily cap on how many questions
			you can start (currently 1,200, counted by Philippine day), one exam or practice session in
			progress at a time, limits on how fast requests can come in, and a bot check before each exam
			or practice session. Quick 5 questions count toward the daily cap. Retrying questions you got
			wrong, Daily review and lessons do not.
		</p>
		<p>Please do not:</p>
		<ul>
			<li>
				scrape, crawl or download questions, answers or explanations with scripts or other tools
			</li>
			<li>use bots, or try to get around the limits or the bot check</li>
			<li>make extra accounts to get more questions</li>
			<li>
				overload, attack or probe the app, or try to reach other people's data or the admin pages
			</li>
			<li>use Oplan Aral to break the law or to harm anyone</li>
		</ul>
	</section>

	<section id="questions-and-content" tabindex="-1" aria-labelledby="questions-and-content-h">
		<h2 id="questions-and-content-h">The questions and other content</h2>
		<p>
			The questions, passages, pictures and explanations come from several sources, and some remain
			the work of their original authors. We do not have the right to let anyone else copy or
			republish them. <a
				href="#sources"
				onclick={() => document.getElementById('sources')?.focus({ preventScroll: true })}
				>See where the questions come from</a
			>.
		</p>
		<p>
			You may use them to study inside Oplan Aral. You may not copy, collect, republish, share, sell
			or upload the question bank or any large part of it, whether by hand or with tools, or use it
			to train AI models.
		</p>
		<p>
			Your answers and results are yours. How we handle them is set out in the
			<a href={resolve('privacy')}>privacy policy</a>.
		</p>
	</section>

	<!-- Some explanations in the bank are the reviewers' own, so this must not say that all of them
	     were written for Oplan Aral. -->
	<section id="sources" tabindex="-1" aria-labelledby="sources-h">
		<h2 id="sources-h">Where the questions come from</h2>
		<p>
			The questions, passages and pictures in our question bank come from the reviewers below, and
			so do some of the explanations. The other explanations were written for Oplan Aral. Your
			answer review shows the source under each question that came from a reviewer.
		</p>
		{#each LEVEL_ORDER as level (level)}
			<h3>{levelName(level)}</h3>
			<ul>
				{#each SOURCES.filter((s) => s.level === level) as source (source.credit)}
					<li>{source.credit}</li>
				{/each}
			</ul>
		{/each}
		<p>
			If you own the rights to any of this content and want it credited differently or taken out,
			email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> with the book or page it comes from.
			We take those questions out of new exams while we check, and reply within 14 days.
		</p>
	</section>

	<section id="suspending-and-changes" tabindex="-1" aria-labelledby="suspending-and-changes-h">
		<h2 id="suspending-and-changes-h">Suspending accounts and changing the app</h2>
		<p>We may limit, suspend or delete an account that breaks these terms or abuses the app.</p>
		<p>
			Oplan Aral is part of a research project. We may change its features, limits or questions,
			pause it, or shut it down, for example when the study ends.
		</p>
	</section>

	<section id="no-warranty" tabindex="-1" aria-labelledby="no-warranty-h">
		<h2 id="no-warranty-h">No warranty</h2>
		<p>
			We work to keep the questions right and the app running, but we provide Oplan Aral as it is,
			without promises of any kind. Questions may have mistakes, the app may be slow or unavailable,
			and saved exams or results could be lost.
		</p>
	</section>

	<section id="liability" tabindex="-1" aria-labelledby="liability-h">
		<h2 id="liability-h">Limits on our responsibility</h2>
		<p>
			As far as Philippine law allows, we are not responsible for any loss that comes from using
			Oplan Aral or not being able to use it. That includes your result on any real entrance exam
			and any decision you make based on your mock scores.
		</p>
		<p>Nothing in these terms takes away rights that Philippine law says cannot be taken away.</p>
	</section>

	<section id="privacy" tabindex="-1" aria-labelledby="privacy-h">
		<h2 id="privacy-h">Your privacy</h2>
		<p>
			The <a href={resolve('privacy')}>privacy policy</a> explains what we collect, why, how the research
			study uses it, and how to delete it.
		</p>
	</section>

	<section id="changes" tabindex="-1" aria-labelledby="changes-h">
		<h2 id="changes-h">Changes to these terms</h2>
		<p>
			If we change these terms, we will post the new version on this page and update the date at the
			top. If you keep using Oplan Aral after a change, the new terms apply.
		</p>
	</section>

	<section id="law" tabindex="-1" aria-labelledby="law-h">
		<h2 id="law-h">Philippine law</h2>
		<p>The laws of the Philippines govern these terms.</p>
	</section>

	<section id="contact" tabindex="-1" aria-labelledby="contact-h">
		<h2 id="contact-h">Contact us</h2>
		<p>
			Email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> with questions about these terms.
		</p>
	</section>
</LegalDocument>
