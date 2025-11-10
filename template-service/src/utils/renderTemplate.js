export function renderTemplate(content, variables = {}) {
  if (typeof content !== 'string') return '';
  let rendered = content;
  for (const [key, value] of Object.entries(variables || {})) {
    const safe = String(value ?? '');
    const regex = new RegExp(`{{\\s*${escapeRegExp(key)}\\s*}}`, 'g');
    rendered = rendered.replace(regex, safe);
  }
  return rendered;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}