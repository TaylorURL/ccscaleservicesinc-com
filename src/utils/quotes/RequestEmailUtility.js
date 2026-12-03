import { useCallback, useEffect, useState } from 'react';
import { company } from '../../constants/company/CompanyConstants';

/**
 * Requests go out as email, so there is no server. The plain text is built
 * apart from the mailto link so the page can show it when no mail app opens.
 */

function formatQuoteLines(items) {
  return items
    .map((item, index) => {
      const detail = item.details.trim();
      // The list allows a transiently empty quantity while its field is being
      // edited; the email always carries a real number.
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const lines = [`${index + 1}. ${item.name} (qty ${quantity})`];
      if (detail) lines.push(`   ${detail.replace(/\n/g, '\n   ')}`);
      return lines.join('\n');
    })
    .join('\n');
}

function formatContact(contact) {
  return [
    `Name:    ${contact.name}`,
    `Company: ${contact.company}`,
    `Email:   ${contact.email}`,
    `Phone:   ${contact.phone}`,
  ].join('\n');
}

/** @returns {{ subject: string, body: string, mailto: string }} */
export function buildQuoteRequest({ contact, items, notes }) {
  const subject = `Parts quote request: ${contact.company || contact.name}`;
  const body = [
    formatContact(contact),
    '',
    'Parts requested:',
    formatQuoteLines(items),
    '',
    notes.trim() ? `Notes:\n${notes.trim()}` : '',
  ]
    .join('\n')
    .trim();

  return { subject, body, mailto: toMailto(company.email.sales, subject, body) };
}

/** @returns {{ subject: string, body: string, mailto: string }} */
export function buildServiceRequest({ contact, service, message }) {
  const subject = service ? `Service request: ${service}` : 'Service request';
  const body = [formatContact(contact), service ? `Service: ${service}` : '', '', message.trim()]
    .filter(Boolean)
    .join('\n')
    .trim();

  return { subject, body, mailto: toMailto(company.email.sales, subject, body) };
}

function toMailto(recipient, subject, body) {
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Shared by both request pages: holds the sent message and the copy button state. */
export function useSentRequest() {
  const [sent, setSent] = useState(null);
  const [copied, setCopied] = useState(false);

  // The label reverts on its own, so the button offers the copy again; a
  // permanent "Copied" reads as a dead control. The timer lives in an effect
  // rather than in the handler so leaving the page clears it.
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const send = useCallback((request) => {
    setSent(request);
    setCopied(false);
    window.location.href = request.mailto;
  }, []);

  const copyRequest = useCallback(async () => {
    if (!sent) return;
    try {
      await navigator.clipboard.writeText(`${sent.subject}\n\n${sent.body}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }, [sent]);

  return { sent, copied, send, copyRequest };
}
