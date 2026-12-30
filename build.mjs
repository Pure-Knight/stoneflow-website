// Builds dist/ from content.mjs. The contact page is kept here.
import {app, appHelp, arrow, emailSetup, plans, supportEmail, writeSite} from './content.mjs';
import {emailGuide} from './email-guide.mjs';
import {drawings} from './drawings.mjs';

const contact = `<section class="contact-entry"><div class="wrap contact-layout">
 <header class="contact-intro">
  <p class="eyebrow">Talk to Pure Knight</p><h1>Contact<br><em>StoneFlow.</em></h1>
  <p class="lead">Book a 20-minute demo and we’ll work through one of your own drawings. Or ask us a question about StoneFlow.</p>
  <p><a class="text-link" href="tel:+441282901909">01282 901 909</a></p>
  <a class="text-link" href="mailto:support@pureknight.co.uk?subject=StoneFlow%20enquiry">support@pureknight.co.uk ${arrow}</a>
 </header>
 <div class="contact-form">
  <form id="enquiry-form" aria-labelledby="enquiry-title">
   <h2 id="enquiry-title" data-enquiry-title>Send us an enquiry</h2>
   <div class="enquiry-fields">
    <label>Your name<input name="name" autocomplete="name" required maxlength="120"></label>
    <label>Work email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
    <label>Company<input name="company" autocomplete="organization" required maxlength="160"></label>
    <label>I’d like to<select name="intent" id="intent"><option value="demo">Book a 20-minute demo</option><option value="question">Ask a question</option><option value="pilot">Ask about a founding place</option><option value="trial">Request a free trial</option></select></label>
    <label>Plan interest<select name="plan" id="plan"><option value="undecided">Help me choose</option>${plans.map(plan => `<option value="${plan.id}">${plan.name}</option>`).join('')}</select></label>
    <label data-billing-preference hidden>Billing preference<select name="billing_interval" disabled><option value="month">Monthly</option><option value="year">Annual upfront</option></select></label>
    <label class="enquiry-wide"><b data-message-label>What do you make, and when suits you?</b> <span>Optional</span><textarea name="message" rows="4" maxlength="4000"></textarea></label>
    <label class="enquiry-trap" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
   </div>
   <div class="enquiry-footer"><button class="button" type="submit"><span class="button-label">Send enquiry</span> ${arrow}</button><p class="form-hint">We’ll email you a copy and reply to your work email.</p></div>
   <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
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
<section class="wrap contact-bottom" id="privacy"><h2>How we handle your enquiry.</h2><p>When you send the form, our email provider delivers your enquiry to Pure Knight Limited and a copy to you. We use your details only to respond to it. To ask about access, correction or deletion of enquiry information, email support@pureknight.co.uk. Hosting providers may process technical request data to serve and protect the website.</p><h3 id="analytics">Website analytics</h3><p>If you allow analytics cookies, Pure Knight Limited uses Google Analytics to understand visits to the StoneFlow marketing site and interactions such as free trial links, email links and sent enquiries. We remember your choice for six months. You can change it at any time using Cookie settings in the footer. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this information</a>.</p></section>`;

await writeSite(contact, emailGuide, drawings);
console.log('Built the StoneFlow marketing site.');

