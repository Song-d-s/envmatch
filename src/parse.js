// Parse the contents of a .env file into an ordered Map of key -> value.
//
// Supports the common dotenv syntax:
//   KEY=value
//   export KEY=value
//   KEY="quoted value"       KEY='single quoted'
//   KEY=value # inline comment (unquoted values only)
//   KEY="multi
//   line"                    (double or single quotes spanning lines)
//   # full-line comments and blank lines are ignored
//
// Lines that are not valid assignments are collected in `invalid` with their
// line number, so the CLI can warn about them instead of silently skipping.

const KEY_RE = /^[A-Za-z_][A-Za-z0-9_.-]*$/;

export function parseEnv(text) {
  const vars = new Map();
  const invalid = [];
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    let line = lines[i].trim();
    if (line === '' || line.startsWith('#')) continue;

    if (line.startsWith('export ')) line = line.slice(7).trimStart();

    const eq = line.indexOf('=');
    if (eq === -1) {
      invalid.push({ line: lineNo, text: lines[i] });
      continue;
    }

    const key = line.slice(0, eq).trim();
    if (!KEY_RE.test(key)) {
      invalid.push({ line: lineNo, text: lines[i] });
      continue;
    }

    let rest = line.slice(eq + 1).trim();
    let value;
    const quote = rest[0];

    if (quote === '"' || quote === "'") {
      let body = rest.slice(1);
      let close = findClosingQuote(body, quote);
      // Multi-line value: keep consuming lines until the closing quote.
      while (close === -1 && i + 1 < lines.length) {
        i++;
        body += '\n' + lines[i];
        close = findClosingQuote(body, quote);
      }
      if (close === -1) {
        // Unterminated quote: report it and resume on the next line so the
        // rest of the file is still checked.
        invalid.push({ line: lineNo, text: lines[lineNo - 1] });
        i = lineNo - 1;
        continue;
      }
      value = body.slice(0, close);
      if (quote === '"') {
        value = value.replace(/\\([n"\\])/g, (_, c) => (c === 'n' ? '\n' : c));
      }
    } else {
      const hash = rest.search(/\s#/);
      value = (hash === -1 ? rest : rest.slice(0, hash)).trim();
    }

    vars.set(key, value);
  }

  return { vars, invalid };
}

function findClosingQuote(s, quote) {
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && quote === '"') {
      i++;
      continue;
    }
    if (s[i] === quote) return i;
  }
  return -1;
}
