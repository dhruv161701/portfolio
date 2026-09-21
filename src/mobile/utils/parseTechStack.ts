/**
 * Parses raw tech_stack data (arrays, comma-separated strings, space-separated strings, or concatenated strings)
 * into a clean array of individual technology strings.
 */
export function parseTechStack(raw: any): string[] {
  if (!raw) return [];
  
  if (Array.isArray(raw)) {
    return raw.map(s => String(s).trim()).filter(Boolean);
  }

  if (typeof raw !== 'string') return [];

  const str = raw.trim();
  if (!str) return [];

  // If comma separated
  if (str.includes(',')) {
    return str
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  }

  // Known technology dictionary for unspaced or concatenated string splitting
  const knownTechs = [
    'React', 'Node.js', 'Node', 'Express', 'MongoDB', 'Socket.io', 'TypeScript', 'JavaScript',
    'Docker', 'Git', 'Firebase', 'Render', 'Cloudinary', 'Supabase', 'PostgreSQL', 'Postgres',
    'Prisma', 'Redis', 'Nginx', 'Linux', 'Android', 'Kotlin', 'Gemini API', 'Gemini', 'Tailwind',
    'CSS', 'HTML', 'Python', 'Java', 'C++', 'GraphQL', 'Rest API', 'AWS'
  ];

  // Try matching known technologies in concatenated string
  let remaining = str;
  const found: string[] = [];

  for (const tech of knownTechs) {
    const lowerStr = remaining.toLowerCase();
    const lowerTech = tech.toLowerCase();
    if (lowerStr.includes(lowerTech)) {
      found.push(tech);
    }
  }

  if (found.length > 0) {
    return Array.from(new Set(found));
  }

  // Fallback: split by camelCase or word boundaries
  if (str.includes(' ')) {
    return str.split(/\s+/).map(s => s.trim()).filter(Boolean);
  }

  const matches = str.match(/([A-Z][a-z0-9.]*|[a-z0-9.]+)/g);
  if (matches && matches.length > 0) {
    return matches.map(s => s.trim()).filter(Boolean);
  }

  return [str];
}
