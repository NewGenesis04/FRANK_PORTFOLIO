import rawProfile from './profile.json';

export type Profile = typeof rawProfile;
export const profile: Profile = rawProfile;

export function buildLlmsMarkdown(p: Profile = profile): string {
  const lines: string[] = [
    `# ${p.identity.fullName} (${p.identity.handle})`,
    '',
    `> ${p.identity.role} — "${p.identity.tagline}"`,
    '',
    `- **Website:** ${p.identity.url}`,
    `- **Location:** ${p.identity.location} (${p.identity.timezone})`,
    `- **Email:** ${p.identity.email}`,
    `- **Education:** ${p.identity.education.degree}, ${p.identity.education.institution}`,
    `- **Links:** LinkedIn (${p.identity.links.linkedin}) | GitHub (${p.identity.links.github}) | Medium (${p.identity.links.medium}) | Sessionize (${p.identity.links.sessionize})`,
    '',
    '## Summary',
    `${p.identity.fullName} (known as ${p.identity.casualName}) is a ${p.identity.role} based in ${p.identity.location}. He architects production multi-agent systems, low-latency RAG pipelines on AWS Bedrock, and cloud-native ML infrastructure. He holds 10 cloud certifications (5x AWS including Solutions Architect Professional & Advanced Networking Specialty, 4x Microsoft Azure, and Google Cloud Generative AI Leader), serves as an AWS Community Builder (ML), teaches as Lead Faculty at Univaciti, and creates Afrobeats off the clock.`,
    '',
    '## Experience',
    ...p.experience.flatMap((exp) => [
      `### ${exp.role} — ${exp.company} (${exp.period})`,
      exp.summary,
      ...exp.highlights.map((h) => `- ${h}`),
      '',
    ]),
    '## Certifications & Recognition (10x Cloud Certified)',
    '### AWS (5)',
    ...p.certifications.aws.map((c) => `- ${c.name} (${c.tier})`),
    '',
    '### Microsoft Azure (4)',
    ...p.certifications.azure.map((c) => `- Microsoft Certified: ${c.name}`),
    '',
    '### Google Cloud (1)',
    ...p.certifications.gcp.map((c) => `- ${c.name}`),
    '',
    '### Honors & Community',
    ...p.certifications.honors.map((h) => `- ${h}`),
    '',
    '## Selected Projects',
    ...p.projects.map((proj) => `- **${proj.title}** (${proj.year}): ${proj.oneLiner} [${proj.url}]`),
    '',
    '## Speaking, Writing & Media',
    ...p.speakingAndWriting.talks.map((t) => `- **Talk:** "${t.title}" — ${t.event} (${t.date}). ${t.detail} [${t.url}]`),
    ...p.speakingAndWriting.writing.map((w) => `- **${w.publication}:** "${w.title}" (${w.date}) — ${w.detail} [${w.url}]`),
    '',
    '## Machine-Readable Endpoints',
    `- Concise index: ${p.identity.url}/llms.txt`,
    `- Full profile: ${p.identity.url}/llms-full.txt`,
  ];
  return lines.join('\n');
}
