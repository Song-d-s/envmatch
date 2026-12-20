// Compare a parsed .env against a parsed .env.example.
//
// missing: keys in the example that the env does not define
// extra:   keys in the env that the example does not list
// empty:   keys present in both, but empty in the env while the example
//          gives them a value (a hint that the value was meant to be filled in)

export function compareEnv(env, example) {
  const missing = [];
  const extra = [];
  const empty = [];

  for (const [key, exampleValue] of example) {
    if (!env.has(key)) {
      missing.push(key);
    } else if (env.get(key) === '' && exampleValue !== '') {
      empty.push(key);
    }
  }

  for (const key of env.keys()) {
    if (!example.has(key)) extra.push(key);
  }

  return { missing, extra, empty };
}
