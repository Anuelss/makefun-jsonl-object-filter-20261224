# JSONL Object Filter

![Competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)
![Rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Anuelss/makefun-jsonl-object-filter-20261224/rank.svg)
![Reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Anuelss/makefun-jsonl-object-filter-20261224/reward.svg)

An entry for the [make.fun bounty](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
"First to pass: JSONL object filter in Node 22".

## What it does

`main.ts` runs under Node 22 with no argument. It reads the single
`/input/<id>.in` file and writes `/output/<id>.out`, keeping only the
lines that are exactly one RFC 8259 JSON value whose top level is an
object. Arrays, strings, numbers, `true`, `false`, `null`, malformed
JSON, and blank lines are dropped.

## Approach

- The input is read as raw bytes and split at line feed bytes (0x0A)
  only, so a carriage return stays part of its line and a final line
  without a line feed still counts.
- A cheap byte check first requires the first non white space byte to be
  `{` and the last one to be `}`, where white space means space, tab, or
  carriage return. Everything else skips parsing entirely.
- Candidate lines go to `JSON.parse`, which accepts exactly the RFC 8259
  grammar: duplicate keys, empty keys, `__proto__` keys, and escaped lone
  surrogates pass, while trailing commas, bad escapes, raw control
  characters in strings, and garbage after the value fail.
- Passing lines are written from the original bytes, unchanged and in
  order, each followed by one line feed byte. The output file is always
  written, even when empty.

Standard library only, no dependencies. Tested locally against the kit
examples, corner cases around line ends and white space, 1,000 deep
nesting, and a generated 100,000 line file of about 18 MB.
