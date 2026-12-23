<!--
	Privacy policy. Every statement here is checked against the code (api/src/oplan_api models,
	routers/me.py, services/my_data.py, services/reports.py, services/seen.py, services/admin/,
	services/turnstile.py, services/learn/, security_headers.py; web-app lib/state for browser
	storage). Change the copy when the code changes what is collected, kept or deleted;
	api/tests/test_legal_pages.py fails when a new table or browser storage key is missing here. The research section, the study's
	parent-consent wording and the 7 days for study accounts are commitments the researcher makes,
	not code facts: keep them in step with the study's ethics approval.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import SocialMeta from '#lib/components/common/SocialMeta.svelte';
	import LegalDocument from '#lib/components/legal/LegalDocument.svelte';
	import { CONTACT_EMAIL } from '#lib/data/contact.js';

	const TITLE = 'Privacy policy · Oplan Aral';
	const DESCRIPTION =
		'What Oplan Aral collects when you take free mock exams, why, who handles it, how long it is kept and how to delete your account.';

	const SECTIONS = [
		{ id: 'short-version', title: 'The short version' },
		{ id: 'who-we-are', title: 'Who runs Oplan Aral' },
		{ id: 'your-account', title: 'Your account, kept by Clerk' },
		{ id: 'what-we-store', title: 'What our server stores' },
		{ id: 'your-browser', title: 'What stays in your browser' },
		{ id: 'checks-and-logs', title: 'Bot checks, pictures, logs and emails' },
		{ id: 'how-we-use-it', title: 'How we use your data' },
		{ id: 'research', title: 'Use in the research study' },
		{ id: 'who-sees-it', title: 'Who can see it' },
		{ id: 'keeping-and-deleting', title: 'How long we keep it, and deleting it' },
		{ id: 'children', title: 'Children and teens' },
		{ id: 'security', title: 'Keeping it safe' },
		{ id: 'your-rights', title: 'Your rights' },
		{ id: 'changes', title: 'Changes to this policy' },
		{ id: 'contact', title: 'Contact us' }
	] as const;
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content={DESCRIPTION} />
</svelte:head>

<SocialMeta title={TITLE} description={DESCRIPTION} path="/privacy" />

<LegalDocument
	title="Privacy policy"
	summary="What Oplan Aral collects when you use it, why, who handles it, and how to delete it."
	effective="2026-12-23"
	effectiveLabel="23 December 2026"
	sections={SECTIONS}
>
	<section id="short-version" tabindex="-1" aria-labelledby="short-version-h">
		<h2 id="short-version-h">The short version</h2>
		<ul>
			<li>
				We ask for as little as we can: an email and a password, or Google sign-in. Clerk, our
				sign-in service, keeps those.
			</li>
			<li>
				Our own database knows you only by a random account code. It stores your exams, answers,
				scores and settings so the app can grade you and pick your next questions. It also stores
				what you do in Learn, the questions you save, and the ones you report so we can fix them.
			</li>
			<li>
				Oplan Aral is part of a research study. Using the app does not sign you up for it. The study
				uses site-wide totals, and the exams of a small group of people invited to test the app.
			</li>
			<li>No ads, no selling your data, and no analytics or tracking tools.</li>
			<li>
				In Settings you can download your data, and delete your account and your exam history at any
				time. Study accounts are <a
					href="#study-accounts"
					onclick={() => document.getElementById('study-accounts')?.focus({ preventScroll: true })}
					>deleted by email</a
				> instead.
			</li>
			<li>Questions? Email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</li>
		</ul>
	</section>

	<section id="who-we-are" tabindex="-1" aria-labelledby="who-we-are-h">
		<h2 id="who-we-are-h">Who runs Oplan Aral</h2>
		<p>
			Oplan Aral (oplanaral.tech) is a free study tool for Filipino students reviewing for college
			and high school entrance exams. A student made it as a research project (a special problem) at
			the University of the Philippines, and that student runs it. It is not an official UP service,
			and it is not affiliated with UP, the Philippine Science High School (PSHS) or the Department
			of Science and Technology (DOST).
		</p>
		<p>
			In this policy, “we” means that student researcher, who decides how the app's data is used and
			is responsible for it (the personal information controller). You can reach the researcher at <a
				href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a
			>. The Data Privacy Act of 2012 (Republic Act No. 10173) applies.
		</p>
	</section>

	<section id="your-account" tabindex="-1" aria-labelledby="your-account-h">
		<h2 id="your-account-h">Your account, kept by Clerk</h2>
		<p>Clerk runs sign-up and log-in for us. When you make an account, Clerk keeps:</p>
		<ul>
			<li>your email address</li>
			<li>your password, if you set one (we never see it)</li>
			<li>
				if you sign in with Google: the name, email address and profile picture Google shares with
				Clerk
			</li>
			<li>what Clerk needs to keep you signed in, such as your sign-in sessions</li>
			<li>
				for each sign-in: the IP address, the browser and device, and a rough location worked out
				from the IP address
			</li>
		</ul>
		<p>
			Clerk also sends the emails that come with signing in, such as verification codes. To change
			your email or password, or see the devices you are logged in on, go to Settings and choose
			<strong>Email and password</strong>. That screen comes from Clerk.
		</p>
		<p>
			Our server does not copy your email, name or picture into its database. The app shows your
			email by reading it from Clerk in your browser.
		</p>
	</section>

	<section id="what-we-store" tabindex="-1" aria-labelledby="what-we-store-h">
		<h2 id="what-we-store-h">What our server stores</h2>
		<p>
			Our server keeps the following in its database, filed under your Clerk account code (a random
			code that starts with <code>user_</code>):
		</p>
		<ul>
			<li>
				<strong>Your account:</strong> when you first used the app, and when you were last active (updated
				at most every five minutes).
			</li>
			<li>
				<strong>Your settings:</strong> how many questions per subject new exams start with, whether the
				timer is on by default, your exam date if you add one, and whether your phone may buzz when you
				answer in Learn.
			</li>
			<li>
				<strong>Your exams:</strong> for each mock exam or practice session you start, the level, whether
				it covers every subject, one subject or one topic, how many questions it has, whether the timer
				is on, which questions it holds and in what order, and when it started and ended. If it retries
				questions you got wrong in an earlier exam, it keeps which exam. While you take it, the app saves
				your answers, the questions you flagged, the question you are on, the time left, the subjects
				you have opened, when it last saved, and a random code for the browser tab that saved it. It also
				keeps whether you finished, ran out of time or discarded the exam, and whether the time limit
				was kept. Discarded exams are kept too.
			</li>
			<li>
				<strong>Your results:</strong> each graded answer (what you picked, the right answer, whether
				you got it right, whether you flagged the question and, in practice, when you checked it), and
				your score for each subject and topic. If we correct a wrong answer key later, we mark your answer
				again and keep the old key and the date.
			</li>
			<li>
				<strong>Questions you have seen:</strong> which questions you have seen, when, and how many times,
				so your next exam gives you new ones first. These are the questions in exams you submitted, the
				ones you checked in practice, the ones given to you in a Quick 5, and, in an exam you discarded,
				the ones you answered, flagged or had open.
			</li>
			<li>
				<strong>Questions you save:</strong> which questions you saved from an answer review, which exam
				each came from and when you saved it. You can remove one at any time, and then its record is deleted.
			</li>
			<li>
				<strong>Questions to review again:</strong> which questions you got wrong in an exam, practice
				session or Quick 5, how far along each one is in your Daily review, the day it comes back, and
				when you last answered it.
			</li>
			<li>
				<strong>Quick 5 sets:</strong> the topic of each Quick 5 you start, which questions it holds and
				in what order, and when you started it.
			</li>
			<li>
				<strong>Your Learn answers:</strong> each answer you give in a Daily review, a Quick 5 or a lesson:
				the question or lesson step, its topic, what you picked (for lesson steps, only whether you got
				it right), whether it was right, and when. If we correct a wrong answer key later, we mark your
				answer again.
			</li>
			<li>
				<strong>Lessons and tasks you finish:</strong> which lesson, Quick 5 or Daily review you finished,
				its level and topic, and when.
			</li>
			<li>
				<strong>Your daily count:</strong> how many questions you started each day (Philippine time),
				for the daily limit. Quick 5 questions count. Retrying questions you got wrong, Daily review and
				lessons do not.
			</li>
			<li>
				<strong>Questions you report:</strong> when you report a problem with a question, during an exam
				or in an answer review, which question it was and which of your exams it came from, the reason
				you picked, the note you wrote (if any) and when you sent it. Once the researcher has checked
				it, we also keep what was decided, when, and the researcher's note (if any). If you report the
				same question again while your earlier report is still open, we change that report instead of
				adding a new one. Please don't put your name or other personal details in the note.
			</li>
			<li>
				<strong>A study-account mark:</strong> whether the researcher has marked the account as one made
				for the study or for testing the app.
			</li>
		</ul>
		<p>
			Our database does not hold your name, email address, age, school, address or phone number, and
			the app never asks for your age, school, address or phone number.
		</p>
	</section>

	<section id="your-browser" tabindex="-1" aria-labelledby="your-browser-h">
		<h2 id="your-browser-h">What stays in your browser</h2>
		<p>The app saves these in your browser's local storage:</p>
		<ul>
			<li><code>oplan-theme</code>: light or dark, if you choose one.</li>
			<li>
				<code>oplan-level</code>: the level you are studying for (college or high school entrance).
				The app sends it when it asks our server for that level's pages, and the server does not
				store the choice.
			</li>
			<li>
				<code>oplan:exam:</code> and the exam's code: a copy of your answers, flags, time left and place
				in an exam you are taking, so they are not lost if your connection drops. It is removed when you
				submit or discard the exam in that browser, log out from the account menu, or delete your account
				there. A copy left for more than seven days is removed the next time someone opens an exam in
				that browser.
			</li>
			<li>
				<code>oplan:learn:</code> and your account code: your Learn answers that are still waiting to
				be sent to our server, and your place in a lesson you have not finished. Answers are removed once
				they are sent. Anything left is removed when you log out from the account menu, which asks first
				if some answers are not sent yet, or when you delete your account there. What is more than seven
				days old is sent or removed the next time someone opens the app there after logging in.
			</li>
			<li>
				<code>oplan-admin</code>: only in the researcher's own browser, a mark that an admin account
				was used there.
			</li>
		</ul>
		<p>Clearing your browser's data for this site removes all of them.</p>
		<h3>Cookies</h3>
		<p>
			Oplan Aral sets no cookies of its own. Clerk's sign-in code sets the cookies, and saves the
			other data in your browser, that it needs to keep you signed in. There are no advertising or
			tracking cookies.
		</p>
	</section>

	<section id="checks-and-logs" tabindex="-1" aria-labelledby="checks-and-logs-h">
		<h2 id="checks-and-logs-h">Bot checks, pictures, logs and emails</h2>
		<h3>The checks at sign-up and before an exam</h3>
		<p>
			When you sign up, Clerk runs a bot check that uses Cloudflare Turnstile. Before an exam
			starts, Cloudflare Turnstile checks again that a person, not a bot, is starting it. Each check
			runs in your browser, and Cloudflare may look at details of your browser and device to do it.
			For the check before an exam, our server sends the check's one-time code and your IP address
			to Cloudflare to confirm the result. We do not store or log that code.
		</p>
		<h3>Pictures in questions</h3>
		<p>
			Pictures in questions load from figures.oplanaral.tech, which Cloudflare stores and serves.
			Like any website, it receives your IP address and browser details when your browser asks for a
			picture. Clerk's sign-in code loads from Clerk's servers in the same way.
		</p>
		<h3>Server logs</h3>
		<p>
			Our server, and Heroku, the service that runs it, write a line for each request: the time, the
			address asked for, the result and the IP address it came from. We use these logs to fix
			problems and stop abuse. They stay with Heroku; we do not copy them to any other service.
		</p>
		<h3>Emails you send us</h3>
		<p>
			If you email us, we get your email address and whatever you write. <strong
				>Send feedback</strong
			>
			in the app starts an email that already names the page you were on, which can include the code of
			one of your exams. You can take that line out before you send it. Emails stay in our mailbox, apart
			from the app's database.
		</p>
	</section>

	<section id="how-we-use-it" tabindex="-1" aria-labelledby="how-we-use-it-h">
		<h2 id="how-we-use-it-h">How we use your data</h2>
		<p>We use it to run the app:</p>
		<ul>
			<li>to make your account and let you log in</li>
			<li>
				to build each mock exam with questions you have not seen first, and more questions on your
				weak topics
			</li>
			<li>to let you practice one subject or topic, and retry questions you got wrong</li>
			<li>to save your place during an exam, grade it, and show your results and progress</li>
			<li>to pick your reviews, topic levels, streak and study plan</li>
			<li>to apply the daily question limit and the one-exam-at-a-time rule</li>
			<li>
				to check and fix questions that students report as wrong or unclear, and tell you what
				happened to your report
			</li>
			<li>to mark your answers again when we correct a wrong answer key</li>
			<li>to answer you when you email us</li>
			<li>
				to keep out bots and abuse, with the bot check and limits on how fast requests come in
			</li>
			<li>to find and fix problems</li>
		</ul>
		<p>
			We also use it for the research study described in the
			<a href="#research">next section</a>.
		</p>
		<p>
			We may do this because you agree to it when you make an account, and because we need this data
			to give you the service you signed up for. You can take back your agreement at any time by
			deleting your account.
		</p>
		<p>We do not:</p>
		<ul>
			<li>show ads</li>
			<li>sell, rent or trade your data</li>
			<li>use analytics or tracking tools</li>
			<li>send your account or answers to any AI service</li>
			<li>share your data with UP, PSHS, DOST or any school</li>
		</ul>
	</section>

	<section id="research" tabindex="-1" aria-labelledby="research-h">
		<h2 id="research-h">Use in the research study</h2>
		<p>
			Oplan Aral is part of a student research study at the University of the Philippines. The study
			uses:
		</p>
		<ul>
			<li>
				site-wide totals, such as how many accounts signed up, how many were active and how many
				exams were taken each week
			</li>
			<li>
				for a small group of people the researcher invites to test the app and answer a survey:
				their exams, answers and scores in the accounts made for the study, and the questions they
				report as wrong or unclear
			</li>
		</ul>
		<p>
			Everyone else simply uses Oplan Aral as a study tool. You are not asked to do anything for the
			study, and only the site-wide totals include you. If you are not in the invited group and you
			report a question, the report is used only to fix that question, not as study data about you.
			People in the invited group are asked outside the app, and told what the study involves before
			they agree. If someone in that group is under 18, a parent or guardian must also agree. The
			study reports only totals and examples of questions. It never names you or shows your email
			address or account code.
		</p>
		<p>
			If you delete your account, its data is deleted and is not used in any later analysis. Totals
			worked out before you deleted it stay as they are.
		</p>
	</section>

	<section id="who-sees-it" tabindex="-1" aria-labelledby="who-sees-it-h">
		<h2 id="who-sees-it-h">Who can see it</h2>
		<h3>The researcher</h3>
		<p>
			Only the student researcher can open the app's admin pages. They show each account's Clerk
			code, when it was made, when it was last active, its exams with their scores, and whether it
			is a study or test account. The researcher can open any exam to see its questions, the account
			code it belongs to and its scores. Where the pages list reported questions, they show the
			reason and note, but not which account sent the report.
		</p>
		<p>
			The admin pages also show totals: how many people signed up, started exams and came back for
			another one, how scores changed on average from a student's first full mock exam to the latest
			one, and how many times each answer to a question was picked.
		</p>
		<p>
			As the person running the server, the researcher can also see everything in the database. In
			Clerk's dashboard, the researcher can see each account's email address, how it signs in and
			its recent sign-ins.
		</p>
		<h3>Services that run parts of the app</h3>
		<ul>
			<li>
				<strong>Clerk</strong> runs accounts, log-in and sign-in emails (<a
					href="https://clerk.com/legal/privacy">Clerk's privacy policy</a
				>).
			</li>
			<li>
				<strong>Heroku</strong>, part of Salesforce, runs our server and database in the United
				States (<a href="https://www.salesforce.com/company/privacy/">Salesforce's privacy policy</a
				>).
			</li>
			<li>
				<strong>Cloudflare</strong> runs the bot check, stores the question pictures and runs the
				site's domain records (<a href="https://www.cloudflare.com/privacypolicy/"
					>Cloudflare's privacy policy</a
				>).
			</li>
		</ul>
		<p>
			Each handles data to run its part of the app, under its own privacy policy. This means your
			data is stored and handled outside the Philippines, mostly in the United States.
		</p>
	</section>

	<section id="keeping-and-deleting" tabindex="-1" aria-labelledby="keeping-and-deleting-h">
		<h2 id="keeping-and-deleting-h">How long we keep it, and deleting it</h2>
		<p>
			We keep your data for as long as your account exists. We do not delete accounts for being
			inactive.
		</p>
		<p>
			A question report stays open until the researcher checks it. After that we keep it, with your
			note, what was decided and any note the researcher wrote, until you delete your account. You
			can see what happened to a report under <strong>Your reports</strong> in Settings and in your answer
			review. If the researcher wrote you a note, it shows once you have submitted the exam the report
			came from.
		</p>
		<h3>Deleting your account</h3>
		<p>
			Go to <a href={resolve('app/settings')}>Settings</a>, choose <strong>Delete account</strong>
			and type DELETE to confirm. This:
		</p>
		<ul>
			<li>
				deletes your account from our database, and with it your settings and every exam, answer,
				flag, score, topic result, seen-question record, saved question, review, Quick 5 set, Learn
				answer, finished lesson or task, question report and daily count
			</li>
			<li>
				asks Clerk to delete your Clerk account, with your email, password and any Google sign-in
				link
			</li>
		</ul>
		<p>
			If Clerk does not confirm the deletion, nothing is deleted, and you can try again. Logging out
			does not delete anything from our server.
		</p>
		<h3 id="study-accounts" tabindex="-1" class="scroll-mt-4 outline-none">Study accounts</h3>
		<p>
			An account marked as a study account can't be deleted in Settings, so that study data is not
			deleted by mistake. To leave the study and delete the account, email
			<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>, and we will delete it within 7 days.
		</p>
		<h3>What stays after you delete it</h3>
		<ul>
			<li>
				Your Clerk account code goes on a short list of deleted accounts, so a sign-in still open in
				another tab cannot bring the account back. Codes on the list for more than a day are removed
				the next time any account is deleted.
			</li>
			<li>
				If the researcher ever marked your account as a study or test account, or took the mark off,
				the admin log keeps that entry: your Clerk account code, the change and when it was made.
				The log holds no email or name.
			</li>
			<li>
				For each report the researcher has checked, the admin log keeps the question, the report's
				number, what was decided and the researcher's note. It does not hold your account code or
				what you wrote.
			</li>
			<li>Emails you sent us stay in our mailbox until we delete them. You can ask us to.</li>
			<li>Server logs stay with Heroku until they age out.</li>
			<li>
				Heroku may keep backup copies of the database for a limited time under its own policies.
			</li>
			<li>Your theme and level stay in your browser until you clear its data for this site.</li>
		</ul>
		<p>
			If you cannot log in, email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> from your account's
			email address and we will delete the account for you.
		</p>
	</section>

	<section id="children" tabindex="-1" aria-labelledby="children-h">
		<h2 id="children-h">Children and teens</h2>
		<p>
			Many people who use Oplan Aral are under 18, including Grade 6 pupils reviewing for high
			school entrance. The app collects the same small set of data from everyone and never asks for
			age, school or contact details beyond an email address.
		</p>
		<p>
			A parent or guardian can email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> to ask what
			we hold about their child's account, or to have it deleted.
		</p>
	</section>

	<section id="security" tabindex="-1" aria-labelledby="security-h">
		<h2 id="security-h">Keeping it safe</h2>
		<ul>
			<li>The site uses HTTPS, and tells browsers to always use it.</li>
			<li>
				Every request for your data must carry a valid, short-lived sign-in token from Clerk, and
				you can only open your own exams.
			</li>
			<li>The connection between our server and the database is encrypted.</li>
			<li>Rate limits and the bot check slow down abuse.</li>
		</ul>
		<p>
			No system is perfectly safe. If a breach puts your data at risk, we will tell you and the
			National Privacy Commission as the law requires.
		</p>
	</section>

	<section id="your-rights" tabindex="-1" aria-labelledby="your-rights-h">
		<h2 id="your-rights-h">Your rights</h2>
		<p>Under the Data Privacy Act of 2012, you have the right to:</p>
		<ul>
			<li>be told how your data is used (this page)</li>
			<li>
				see the data we hold about you, and get a copy (<a href={resolve('app/settings')}
					>Settings</a
				>, Download my data)
			</li>
			<li>have wrong data corrected</li>
			<li>object to how we use it, and have it deleted or blocked</li>
			<li>be paid damages if wrong use of your data harms you</li>
			<li>
				complain to the <a href="https://privacy.gov.ph/">National Privacy Commission</a>
			</li>
		</ul>
		<p>
			You can see most of your data in the app: your exams, results, progress, saved questions and
			reports. <strong>Download my data</strong> gives you a file with your settings, exams, scores, submitted
			answers and flags, daily counts, seen and saved questions, questions to review again, Quick 5 sets,
			Learn answers, finished lessons and tasks, and reports. The file leaves out:
		</p>
		<ul>
			<li>
				the text of the questions and the right answers (it lists each question by its code; your
				answer reviews show the rest)
			</li>
			<li>
				the questions, saved answers and flags of an exam you have not submitted, or one you
				discarded
			</li>
			<li>
				small technical details, such as when an answer was checked in practice or marked again
			</li>
			<li>
				notes about your reports that the app does not show you, such as ones on an exam you have
				not submitted
			</li>
			<li>admin log entries about your account, and your Clerk account code</li>
			<li>what Clerk keeps, such as your email and sign-ins</li>
		</ul>
		<p>
			To ask about any of these, or to use your other rights, email
			<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> from your account's email address. We may ask
			you to confirm that the account is yours.
		</p>
	</section>

	<section id="changes" tabindex="-1" aria-labelledby="changes-h">
		<h2 id="changes-h">Changes to this policy</h2>
		<p>
			If we change this policy, we will post the new version on this page and update the date at the
			top.
		</p>
	</section>

	<section id="contact" tabindex="-1" aria-labelledby="contact-h">
		<h2 id="contact-h">Contact us</h2>
		<p>
			Email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> for privacy questions and requests.
			See also our
			<a href={resolve('terms')}>terms of use</a>.
		</p>
	</section>
</LegalDocument>
