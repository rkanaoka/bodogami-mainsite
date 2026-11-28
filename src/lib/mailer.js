const nodemailer = require('nodemailer');
const config = require('../config');

let transport = null;
function getTransport() {
  if (!config.smtp) return null;
  if (!transport) transport = nodemailer.createTransport(config.smtp);
  return transport;
}

const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Envia aviso de nova mensagem do formulário. Sem SMTP configurado, apenas grava no banco.
async function notifyContact(site, form) {
  const t = getTransport();
  const to = site.contact_notify_email || site.email;
  if (!t || !to) return;
  await t.sendMail({
    from: config.mailFrom,
    to,
    replyTo: form.email,
    subject: `[Site] ${form.subject || 'Nova mensagem'} — ${form.name}`,
    text: `Nome: ${form.name}\nE-mail: ${form.email}\nTelefone: ${form.phone}\nAssunto: ${form.subject}\n\n${form.message}`,
    html: `<p><b>Nome:</b> ${esc(form.name)}<br><b>E-mail:</b> ${esc(form.email)}<br><b>Telefone:</b> ${esc(form.phone)}<br><b>Assunto:</b> ${esc(form.subject)}</p><p>${esc(form.message).replace(/\n/g, '<br>')}</p>`,
  });
}

module.exports = { notifyContact };
