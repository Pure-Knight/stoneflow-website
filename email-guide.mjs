// The public email setup guide. Keep the steps in line with the "Set up incoming and outgoing email" guide in StoneFlow Help.
import {appHelp, arrow, supportContact} from './content.mjs';

const guideLink = `${appHelp}&amp;guide=email-setup`;
const steps = items => `<ol class="guide-steps">${items.map(([title, body]) => `<li><h3>${title}</h3>${body}</li>`).join('')}</ol>`;
const picture = (file, alt, height) => `<figure class="guide-shot"><img src="/assets/${file}.webp" width="1453" height="${height}" alt="${alt}" loading="lazy" decoding="async"></figure>`;

export const emailGuide = `<section class="page-heading wrap centered"><p class="eyebrow">SETUP GUIDE</p><h1>Set up your<br><em>StoneFlow email.</em></h1><p class="lead">Receive enquiries sent to your own address and send quotations from your own domain. Your existing mailboxes stay where they are.</p></section>
<section class="wrap guide-page">
 <nav class="feature-nav" aria-label="On this page"><a href="#how-it-works">How it works</a><a href="#incoming">Incoming email</a><a href="#outgoing">Outgoing email</a><a href="#senders">Who emails come from</a><a href="#go-live">Test and go live</a><a href="#problems">Common problems</a></nav>

 <section class="guide-section" id="how-it-works" aria-labelledby="how-heading"><h2 id="how-heading">How it works</h2>
  <p>Incoming and outgoing email are set up separately. Both are optional, and you can do either one first. You need to be a company administrator in StoneFlow.</p>
  <div class="guide-pair">
   <article><h3>Incoming email</h3><p>Brings enquiries into StoneFlow. Your mailbox forwards a copy of each email to your StoneFlow receiving address, and StoneFlow prepares a draft quotation to check.</p><p><strong>You need:</strong> access to the mailbox’s settings.</p></article>
   <article><h3>Outgoing email</h3><p>Is what your customers see when StoneFlow sends a quotation, invoice or other email. Until you connect your domain, emails go from StoneFlow’s shared address with your name on them.</p><p><strong>You need:</strong> access to your domain’s DNS settings, or the person who manages them.</p></article>
  </div>
 </section>

 <section class="guide-section" id="incoming" aria-labelledby="incoming-heading"><h2 id="incoming-heading">Incoming email</h2>
  ${steps([
    ['Copy your receiving address', '<p>In StoneFlow, open <strong>Settings › Incoming email</strong>. Check it says Connected, then choose <strong>Copy address</strong>. If you see Connect incoming address, choose that first.</p><p>You can start straight away by forwarding a customer’s email, with its attachments, to this address. The next steps make it automatic.</p>'],
    ['Choose the mailbox to forward', '<p>Use a mailbox kept for enquiries, such as enquiries@your-company.co.uk. Everything it receives is forwarded and counts towards your monthly email allowance, so avoid a busy general inbox.</p>'],
    ['Turn on automatic forwarding', `<p>Forward new mail to your StoneFlow receiving address and keep a copy in the mailbox. Choose your email provider:</p>
     <details><summary>Microsoft 365</summary><ol><li>Open the Microsoft 365 admin centre and go to <strong>Users › Active users</strong>. For a shared mailbox, go to <strong>Teams &amp; groups › Shared mailboxes</strong>.</li><li>Select the mailbox, then find <strong>Email forwarding</strong>. For a user it is under <strong>Mail</strong>.</li><li>Turn forwarding on and paste the StoneFlow address.</li><li>Tick the option to keep a copy of forwarded email, then save.</li></ol><p>Microsoft 365 often blocks forwarding outside your company. If your test does not arrive, ask whoever manages it to allow automatic external forwarding for this mailbox in the outbound spam policy in Microsoft Defender. <a href="https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding">Microsoft’s guide to external forwarding</a>.</p></details>
     <details><summary>Gmail or Google Workspace</summary><ol><li>In the mailbox, open <strong>Settings › See all settings › Forwarding and POP/IMAP</strong>.</li><li>Choose <strong>Add a forwarding address</strong> and paste the StoneFlow address.</li><li>Google emails a confirmation link to StoneFlow. In StoneFlow, open <strong>Enquiries</strong>, open that email and follow the link. Then dismiss the enquiry.</li><li>Back in Gmail, refresh the page, choose to forward a copy of incoming mail and keep Gmail’s copy in the inbox.</li><li>Choose <strong>Save Changes</strong>.</li></ol><p>If the option is missing, your Google Workspace administrator may have switched forwarding off. <a href="https://support.google.com/mail/answer/10957?hl=en">Google’s guide to forwarding</a>.</p></details>
     <details><summary>Another provider</summary><p>Look for Forwarding or Redirect in the mailbox settings or your hosting control panel. Enter the StoneFlow address and choose to keep a copy.</p></details>
     <p class="guide-note">Leave your domain’s MX records alone. They keep your normal email working.</p>`],
    ['Send a test', '<p>From an account outside your company, send an enquiry to your own address. In <strong>Settings › Incoming email</strong>, choose <strong>Check for received mail</strong>. It should appear under Recent processing and on Enquiries.</p>'],
    ['Choose who gets new enquiries', '<p>An enquiry a colleague forwards is assigned to them. One that arrives automatically goes to the <strong>Named default assignee</strong> in <strong>Settings › Review &amp; approvals</strong>. Choose someone there so new enquiries are not left unassigned.</p>'],
  ])}
  ${picture('guide-incoming-email', 'Incoming email settings in StoneFlow with the receiving address, Copy address button and recent processing', 730)}
 </section>

 <section class="guide-section" id="outgoing" aria-labelledby="outgoing-heading"><h2 id="outgoing-heading">Outgoing email</h2>
  ${steps([
    ['Enter the address to send from', '<p>Open <strong>Settings › Outgoing email</strong>. In <strong>Send emails from</strong>, enter an address on your domain, such as office@your-company.co.uk, and choose <strong>Connect domain</strong>.</p><p>Leave <strong>Send from each person’s own address</strong> ticked if your staff have addresses on this domain. Everyone else, and automatic emails, use the address you entered.</p><p class="guide-note">This address is for sending only. It does not bring emails into StoneFlow.</p>'],
    ['Prove you own the domain', `<p>StoneFlow shows one TXT record. Sign in where your domain’s DNS is managed, such as GoDaddy, 123 Reg or Cloudflare, and add it as a new record.</p>
     <div class="guide-table"><table><thead><tr><th scope="col">Field</th><th scope="col">What to enter</th></tr></thead><tbody><tr><th scope="row">Type</th><td>TXT</td></tr><tr><th scope="row">Host or name</th><td>Copy it from StoneFlow. Many providers add your domain for you, so enter only the part before it: <code>_stoneflow-sender</code></td></tr><tr><th scope="row">Value</th><td>Copy it from StoneFlow and paste it exactly</td></tr><tr><th scope="row">TTL</th><td>Leave the default</td></tr></tbody></table></div>
     <p>Return to StoneFlow and choose <strong>Check now</strong>. If it is not found yet, wait a few minutes and try again.</p>`],
    ['Allow StoneFlow to send', '<p>StoneFlow now shows the sending records. Add each one in the same place, matching its type, host, value and any priority. Leave your existing records alone.</p><p>If one is an MX record, it is for a sending subdomain such as send.your-company.co.uk. It does not affect your mailboxes.</p>'],
    ['Wait for the check', '<p>Choose <strong>Check now</strong>. It can take a few minutes, or a few hours for new DNS records. The page checks by itself while it is open. When every record is found it shows <strong>Connected</strong> and emails switch to your domain.</p>'],
  ])}
  ${picture('guide-outgoing-email', 'Outgoing email settings in StoneFlow showing who emails come from and the Send emails from box', 805)}
 </section>

 <section class="guide-section" id="senders" aria-labelledby="senders-heading"><h2 id="senders-heading">Who each email comes from</h2>
  <div class="guide-table"><table><thead><tr><th scope="col">Email</th><th scope="col">Sender’s name</th><th scope="col">Replies go to</th></tr></thead><tbody>
   <tr><th scope="row">Quotations and follow-ups</th><td data-label="Sender’s name">The assigned estimator</td><td data-label="Replies go to">The estimator</td></tr>
   <tr><th scope="row">Order acknowledgements, invoices, credit notes and delivery emails</th><td data-label="Sender’s name">The person who sends them</td><td data-label="Replies go to">That person</td></tr>
   <tr><th scope="row">Project emails</th><td data-label="Sender’s name">The person who sends them</td><td data-label="Replies go to">The project’s StoneFlow address, so replies are saved on the project</td></tr>
   <tr><th scope="row">Automatic invoice reminders</th><td data-label="Sender’s name">Your trading name</td><td data-label="Replies go to">Your general contact email in Company &amp; branding</td></tr>
  </tbody></table></div>
 </section>

 <section class="guide-section" id="go-live" aria-labelledby="live-heading"><h2 id="live-heading">Test and go live</h2>
  ${steps([
    ['Send yourself a quotation', '<p>In <strong>Settings › Sending &amp; demo mode</strong>, enter your own address under Demo email addresses and keep Demo mode on. Send a quotation, then check the From name, the reply address and the attachments in the email you receive.</p>'],
    ['Switch on customer emails', '<p>When you are happy, tick <strong>Enable quotation sending</strong>, untick <strong>Demo mode</strong> and save. Trials stay in demo mode until a paid subscription is active.</p>'],
  ])}
 </section>

 <section class="guide-section" id="problems" aria-labelledby="problems-heading"><h2 id="problems-heading">Common problems</h2>
  <details><summary>My test enquiry has not arrived</summary><p>Check the email reached your own mailbox and the forwarding address has no typing errors. Then ask whether external forwarding is blocked. If the email is under Recent processing with a problem, read the reason and choose Retry processing.</p></details>
  <details><summary>StoneFlow cannot find my DNS records</summary><p>Check your domain has not been added twice to the host, the full value was pasted, and the type and priority match. The records must be added where your DNS is managed, which may not be where you bought the domain.</p></details>
  <details><summary>Customers still see StoneFlow’s shared address</summary><p>Outgoing email must say Connected. If it says Ready to use, choose Send from my domain.</p></details>
  <details><summary>I connected the wrong domain</summary><p>Choose Remove domain, then connect the correct one. Emails use the shared address in the meantime.</p></details>
  <details><summary>Will this affect our normal email?</summary><p>No. Your mailboxes, your existing DNS records and the emails your team sends from Outlook or Gmail stay as they are.</p></details>
 </section>
</section>
<section class="closing wrap"><div><h2>Need a hand?</h2><p>The same guide is in StoneFlow Help, with buttons that open each setting. Our support team can help with DNS records too.</p></div><div><a class="button" href="${guideLink}">Open the guide in StoneFlow ${arrow}</a><a class="text-link" href="${supportContact}">Contact support ${arrow}</a></div></section>`;
