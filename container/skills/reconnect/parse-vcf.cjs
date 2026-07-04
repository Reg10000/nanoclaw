#!/usr/bin/env node
// Parses a vCard (.vcf) file into a JSON array of { name, phones, emails }.
// Usage: node parse-vcf.js <path-to-file.vcf>
// Handles vCard 3.0/4.0 line folding (continuation lines start with a space
// or tab) and skips base64-encoded fields (e.g. PHOTO) which can otherwise
// span many lines and corrupt parsing.

const fs = require('fs');

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node parse-vcf.js <path-to-file.vcf>');
  process.exit(1);
}

const raw = fs.readFileSync(filePath, 'utf8');

// Unfold lines: a line starting with a space or tab is a continuation of
// the previous line (RFC 6350 section 3.2).
const lines = raw.split(/\r\n|\r|\n/);
const unfolded = [];
for (const line of lines) {
  if ((line.startsWith(' ') || line.startsWith('\t')) && unfolded.length > 0) {
    unfolded[unfolded.length - 1] += line.slice(1);
  } else {
    unfolded.push(line);
  }
}

function parseFieldLine(line) {
  const colonIdx = line.indexOf(':');
  if (colonIdx === -1) return null;
  const rawKey = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1);
  const [name, ...params] = rawKey.split(';');
  return { name: name.toUpperCase(), params, value };
}

const contacts = [];
let current = null;

for (const line of unfolded) {
  const trimmed = line.trim();
  if (!trimmed) continue;

  if (/^BEGIN:VCARD$/i.test(trimmed)) {
    current = { name: '', phones: [], emails: [] };
    continue;
  }
  if (/^END:VCARD$/i.test(trimmed)) {
    if (current && (current.name || current.phones.length || current.emails.length)) {
      contacts.push(current);
    }
    current = null;
    continue;
  }
  if (!current) continue;

  const field = parseFieldLine(trimmed);
  if (!field) continue;

  // Skip encoded binary blobs (photos, logos) entirely.
  if (field.params.some((p) => /^ENCODING=BASE64/i.test(p) || /^ENCODING=B$/i.test(p))) {
    continue;
  }

  switch (field.name) {
    case 'FN':
      current.name = field.value.trim();
      break;
    case 'N':
      if (!current.name) {
        // N is structured as Family;Given;Middle;Prefix;Suffix
        const parts = field.value.split(';').filter(Boolean);
        current.name = parts.reverse().join(' ').trim();
      }
      break;
    case 'TEL': {
      const phone = field.value.trim();
      if (phone) current.phones.push(phone);
      break;
    }
    case 'EMAIL': {
      const email = field.value.trim();
      if (email) current.emails.push(email);
      break;
    }
    default:
      break;
  }
}

console.log(JSON.stringify(contacts, null, 2));
