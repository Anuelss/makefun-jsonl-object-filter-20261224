// JSONL object filter for Node 22.
//
// The grader starts this program with no argument. The single input file
// lives in /input and is named <id>.in; the answer belongs in
// /output/<id>.out with the same id. Standard output is not read.
//
// A line ends at a line feed byte (0x0A) and nowhere else, so a carriage
// return stays part of its line. A final line without a line feed is still
// a line, and a file that ends with a line feed has no extra line after it.
//
// A line passes when the whole line is exactly one RFC 8259 JSON value and
// that value is an object. Passing lines are written byte for byte as they
// were read, in input order, each followed by one line feed byte. The
// output file is always written, even when it ends up empty.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

const LINE_FEED = 0x0a;
const CARRIAGE_RETURN = 0x0d;
const SPACE = 0x20;
const TAB = 0x09;
const OPEN_BRACE = 0x7b;
const CLOSE_BRACE = 0x7d;

function isJsonWhiteSpace(byte: number): boolean {
  return byte === SPACE || byte === TAB || byte === CARRIAGE_RETURN;
}

// JSON white space inside a line can only be space, tab, or carriage
// return, because a line feed byte would have ended the line. Any other
// character before the value, such as a no break space or a form feed,
// means the line cannot be a JSON object, so such lines never reach the
// parser at all. That also lets plain words, arrays, strings, numbers,
// and the literals true, false, and null skip parsing entirely: none of
// them starts with an opening brace. The same check at the other end
// rejects a line whose last non white space byte is not a closing brace,
// which covers trailing garbage and a second value after the object
// without paying for a full parse of a long line that cannot pass.
function couldBeObject(line: Buffer): boolean {
  let first = 0;
  while (first < line.length && isJsonWhiteSpace(line[first])) {
    first++;
  }
  if (first >= line.length || line[first] !== OPEN_BRACE) {
    return false;
  }
  let last = line.length - 1;
  while (last > first && isJsonWhiteSpace(line[last])) {
    last--;
  }
  return line[last] === CLOSE_BRACE;
}

// JSON.parse accepts exactly the grammar RFC 8259 describes: it rejects
// trailing commas, single quotes, unquoted keys, bad escapes, raw control
// characters inside strings, numbers such as 01 or 1., and any garbage
// after the value, while it accepts duplicate keys, an empty key, a
// __proto__ key, and an escaped lone surrogate. The first byte check has
// already ruled out every top level value that is not an object, so a
// successful parse here means the line is one JSON object. The parsed
// value itself is thrown away; the original bytes are what get written.
function isJsonObjectLine(line: Buffer): boolean {
  if (!couldBeObject(line)) {
    return false;
  }
  try {
    const value: unknown = JSON.parse(line.toString("utf8"));
    return typeof value === "object" && value !== null && !Array.isArray(value);
  } catch {
    return false;
  }
}

function main(): void {
  const names = readdirSync(INPUT_DIR);
  const inputName = names.find((name) => name.endsWith(".in")) ?? names[0];
  const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;

  const data = readFileSync(join(INPUT_DIR, inputName));
  const kept: Buffer[] = [];
  const lineFeed = Buffer.from([LINE_FEED]);

  // Split the raw bytes at line feed bytes only. Working on bytes keeps
  // every passing line identical to the input, carriage returns, leading
  // and trailing spaces and tabs, escapes, and key order included.
  let start = 0;
  while (start < data.length) {
    const feedAt = data.indexOf(LINE_FEED, start);
    const end = feedAt === -1 ? data.length : feedAt;
    const line = data.subarray(start, end);
    if (isJsonObjectLine(line)) {
      kept.push(line, lineFeed);
    }
    if (feedAt === -1) {
      break;
    }
    start = feedAt + 1;
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, `${id}.out`), Buffer.concat(kept));
}

main();
