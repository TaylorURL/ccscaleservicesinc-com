/** Uses Texas time, so the copyright year turns over when the company's does. */
const ZONE = 'America/Chicago';

export function currentYear() {
  return Number(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric' }).format(new Date())
  );
}
