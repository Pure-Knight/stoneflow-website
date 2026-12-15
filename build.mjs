// Builds dist/ from content.mjs. The contact page is kept here.
import {app, appHelp, arrow, emailSetup, plans, supportEmail, writeSite} from './content.mjs';
import {emailGuide} from './email-guide.mjs';

const contact = `<section class="contact-entry"><div class="wrap contact-layout">
 <header class="contact-intro">
  <p class="eyebrow">Talk to Pure Knight</p><h1>Contact<br><em>StoneFlow.</em></h1>
  <p class="lead">Ask for a demo, discuss a free trial or get help setting up your team. Tell us what you make and which part of the job you’d like to work through.</p>
  <a class="text-link" href="mailto:support@pureknight.co.uk?subject=StoneFlow%20enquiry">support@pureknight.co.uk ${arrow}</a>
 </header>
 <div class="contact-form">
  <form id="enquiry-form" aria-labelledby="enquiry-title">
   <h2 id="enquiry-title" data-enquiry-title>Send us an enquiry</h2>
   <div class="enquiry-fields">
    <label>Your name<input name="name" autocomplete="name" required maxlength="120"></label>
    <label>Work email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
    <label>Company<input name="company" autocomplete="organization" required maxlength="160"></label>
    <label>I’d like to<select name="intent" id="intent"><option value="question">Ask a question</option><option value="trial">Request a free trial</option><option value="pilot">Ask about the founding-client pilot</option><option value="demo">Ask for a walkthrough</option></select></label>
    <label>Plan interest<select name="plan" id="plan"><option value="undecided">Help me choose</option>${plans.map(plan => `<option value="${plan.id}">${plan.name}</option>`).join('')}</select></label>
    <label data-billing-preference hidden>Billing preference<select name="billing_interval" disabled><option value="month">Monthly</option><option value="year">Annual upfront</option></select></label>
    <label class="enquiry-wide">How can we help? <span>Optional</span><textarea name="message" rows="4" maxlength="4000"></textarea></label>
   </div>
   <div class="enquiry-footer"><button class="button" type="submit">Open email draft ${arrow}</button><p class="form-hint">Your email app opens with a draft ready for you to send.</p></div>
   <p class="form-status" id="form-status" role="status"></p>
   <div id="email-fallback" hidden><p>You can also copy the message and email it to <a href="mailto:support@pureknight.co.uk">support@pureknight.co.uk</a>.</p><textarea id="prepared-message" rows="9" readonly aria-label="Prepared enquiry message"></textarea><button class="button outline small" type="button" id="copy-message">Copy message</button></div>
  </form>
 </div>
</div></section>
<section class="support-band" id="support" aria-labelledby="support-title"><div class="wrap support-layout">
 <header class="support-intro">
  <p class="eyebrow">StoneFlow support</p>
  <h2 id="support-title">We’re here to <em>help.</em></h2>
  <p>Stuck on a job, setting up your workspace or having trouble signing in? Tell us where you got stuck and we’ll help you get moving again.</p>
 </header>
 <div class="support-options">
  <div class="support-option">
   <h3>Help with your workspace</h3>
   <p>Open Help in StoneFlow to find step-by-step guidance or choose <strong>New support request</strong>. You can attach a screenshot and follow our replies there.</p>
   <p>Setting up email? Follow the <a href="${emailSetup}">email setup guide</a>.</p>
   <a class="button" href="${appHelp}">Open StoneFlow Help <span aria-hidden="true">↗</span></a>
  </div>
  <div class="support-option">
   <h3>Can’t sign in?</h3>
   <p>Email us with your company name, sign-in email and what you’re seeing on screen. We’ll help you work out what to do next.</p>
   <a class="button outline" href="${supportEmail}">Email support <span aria-hidden="true">↗</span></a>
  </div>
 </div>
</div></section>
<section class="wrap contact-bottom" id="privacy"><h2>How we handle your enquiry.</h2><p>The form prepares an email on your device. If you send it, Pure Knight Limited uses your details to respond to your enquiry. To ask about access, correction or deletion of enquiry information, email support@pureknight.co.uk. Hosting providers may process technical request data to serve and protect the website.</p><h3 id="analytics">Website analytics</h3><p>If you allow analytics cookies, Pure Knight Limited uses Google Analytics to understand visits to the StoneFlow marketing site and interactions such as free trial and email links. We remember your choice for six months. You can change it at any time using Cookie settings in the footer. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this information</a>.</p></section>`;

await writeSite(contact, emailGuide);
console.log('Built the StoneFlow marketing site.');

