#!/usr/bin/env node
/**
 * Generates public/llms.txt and public/llms-full.txt from src/data/profile.json
 * so UI, GEO metadata, and agent-readable endpoints never drift out of sync.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const profile = JSON.parse(fs.readFileSync(path.join(root, 'src/data/profile.json'), 'utf8'));

const id = profile.identity;

const llmsShort = `# ${id.fullName}

> ${id.role} based in ${id.location}. "${id.tagline}" — ${id.pillars.join(' · ')}.

Also known as ${id.casualName} / ${id.shortName} (${id.handle}).

## Core Profile
- **Current Role:** ${profile.experience[0].role} at ${profile.experience[0].company} (${profile.experience[0].period})
- **Credentials:** 10x Cloud Certified (5x AWS incl. Solutions Architect Professional & Advanced Networking Specialty, 4x Microsoft Azure, 1x Google Cloud Generative AI Leader), AWS Community Builder (ML), 4x Hackathon Winner
- **Education:** ${id.education.degree}, ${id.education.institution}
- **Contact:** ${id.email}

## Key Links
- [Full Machine-Readable CV](${id.url}/llms-full.txt): Complete experience, architecture highlights, certifications, talks, writing, and projects.
- [X / Twitter](${id.links.x}): Field notes, community updates, and AI engineering takes (${id.handle}).
- [LinkedIn](${id.links.linkedin}): Professional profile and articles.
- [GitHub](${id.links.github}): Open-source ML and data engineering repositories.
- [Medium](${id.links.medium}): Serverless Gen AI on AWS technical series.
- [Sessionize](${id.links.sessionize}): Conference speaking profile & workshops.
- [Hashnode](${id.links.hashnode}): "Beyond ML Yet Within" blog.
`;

const llmsFullLines = [
  `# ${id.fullName} (${id.handle})`,
  '',
  `> ${id.role} — "${id.tagline}"`,
  '',
  `- **Canonical URL:** ${id.url}`,
  `- **Alternate Names:** ${id.casualName}, ${id.shortName}, Felix Frank-Felix`,
  `- **Location:** ${id.location} (${id.timezone})`,
  `- **Email:** ${id.email}`,
  `- **Education:** ${id.education.degree}, ${id.education.institution}`,
  `- **X (Twitter):** ${id.links.x}`,
  `- **LinkedIn:** ${id.links.linkedin}`,
  `- **GitHub:** ${id.links.github}`,
  `- **Medium:** ${id.links.medium}`,
  `- **Sessionize:** ${id.links.sessionize}`,
  `- **Hashnode:** ${id.links.hashnode}`,
  `- **Support:** ${id.links.malt}`,
  '',
  '## Work Experience',
  ...profile.experience.flatMap((exp) => [
    `### ${exp.role} — ${exp.company} (${exp.period} | ${exp.location})`,
    exp.summary,
    ...exp.highlights.map((h) => `- ${h}`),
    '',
  ]),
  '## Certifications (10x Cloud Certified)',
  '### Amazon Web Services (5)',
  ...profile.certifications.aws.map((c) => `- ${c.name} [${c.tier}]${c.note ? ` (${c.note})` : ''}${c.url ? ` — ${c.url}` : ''}`),
  '',
  '### Microsoft Azure (4)',
  ...profile.certifications.azure.map((c) => `- Microsoft Certified: ${c.name}${c.url ? ` — ${c.url}` : ''}`),
  '',
  '### Google Cloud (1)',
  ...profile.certifications.gcp.map((c) => `- ${c.name}${c.url ? ` — ${c.url}` : ''}`),
  '',
  '### Honors, Awards & Community',
  ...profile.certifications.honors.map((h) => `- ${h}`),
  '',
  '## Selected Projects',
  ...profile.projects.map((p) => `- **${p.title}** (${p.year}, ${p.metric}): ${p.oneLiner} — ${p.url}`),
  '',
  '## Speaking, Workshops, Writing & Media',
  ...profile.speakingAndWriting.talks.map((t) => `- **${t.event} (${t.date}):** "${t.title}" — ${t.detail} (${t.url})`),
  ...profile.speakingAndWriting.writing.map((w) => `- **${w.publication} (${w.date}):** "${w.title}" — ${w.detail} (${w.url})`),
];

const publicDir = path.join(root, 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsShort, 'utf8');
fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), llmsFullLines.join('\n') + '\n', 'utf8');
console.log('Generated public/llms.txt and public/llms-full.txt');
