// Builds dist/ from content.mjs. The contact page is kept here.
import {app, appHelp, arrow, button, plans, supportEmail, writeSite} from './content.mjs';

const contact = `<section class="contact-entry"><div class="wrap contact-layout">
 <header class="contact-intro">
  <p class="eyebrow">Talk to Pure Knight</p><h1>Let’s talk<br><em>stone.</em></h1>
  <p class="lead">A question about the software, a trial or setting up your team? Tell us what you make and where you need a hand.</p>
  <a class="text-link" href="mailto:info@pureknight.co.uk?subject=StoneFlow%20enquiry">info@pureknight.co.uk ${arrow}</a>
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
   <div id="email-fallback" hidden><p>You can also copy the message and email it to <a href="mailto:info@pureknight.co.uk">info@pureknight.co.uk</a>.</p><textarea id="prepared-message" rows="9" readonly aria-label="Prepared enquiry message"></textarea><button class="button outline small" type="button" id="copy-message">Copy message</button></div>
  </form>
 </div>
</div></section>
<section class="wrap contact-bottom" id="support"><h2>StoneFlow support</h2><p>If you can sign in, open Help in StoneFlow and choose New support request. You can attach screenshots and follow replies there.</p><p>If you’re having trouble signing in, email <a href="${supportEmail}">info@pureknight.co.uk</a> with your company name, sign-in email and a short description of the problem.</p><div class="actions">${button('Open StoneFlow Help', appHelp, 'outline')}<a class="text-link" href="${supportEmail}">Email Pure Knight support</a></div></section>
<section class="wrap contact-bottom" id="privacy"><h2>How we handle your enquiry.</h2><p>The form prepares an email on your device. If you send it, Pure Knight Limited uses your details to respond to your enquiry. To ask about access, correction or deletion of enquiry information, email info@pureknight.co.uk. Hosting providers may process technical request data to serve and protect the website.</p></section>`;

await writeSite(contact);
console.log('Built the StoneFlow marketing site.');

