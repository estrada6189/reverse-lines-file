// Reverse the lines of a file, byte for byte.
//
// Only LF (0x0A) ends a line. Every other byte -- CR, a UTF-8 BOM, any
// multi-byte character -- is line content and is copied through untouched,
// so the file is handled purely as bytes and never decoded to text.
//
// A trailing LF ends the last line (no extra empty line follows it); a last
// line without a trailing LF still counts and gains one in the output.
// Empty input produces empty output. The answer is assembled in one
// preallocated Buffer and written synchronously, so nothing is lost to a
// stream still flushing when the process ends.
//
// Usage:
//   node main.ts <input-file>   writes the reversed lines to stdout
//   node main.ts                grader mode: reads the single *.in file in
//                               $MAKEFUN_INPUT_DIR (default /input) and writes
//                               $MAKEFUN_OUTPUT_DIR/<id>.out (default /output)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

function reverseLines(data) {
  const len = data.length;
  if (len === 0) return data;
  const endsWithLf = data[len - 1] === LF;
  const out = Buffer.allocUnsafe(endsWithLf ? len : len + 1);
  let pos = 0;
  // Exclusive end of the line being copied, walking from the last line to
  // the first. Each backward LF search covers a range no later search
  // revisits, so the whole pass is linear even for 1,000,000 lines.
  let lineEnd = endsWithLf ? len - 1 : len;
  for (;;) {
    const start = lineEnd === 0 ? 0 : data.lastIndexOf(LF, lineEnd - 1) + 1;
    if (lineEnd > start) {
      data.copy(out, pos, start, lineEnd);
      pos += lineEnd - start;
    }
    out[pos++] = LF;
    if (start === 0) break;
    lineEnd = start - 1;
  }
  return out;
}

const argPath = process.argv[2];
if (argPath) {
  process.stdout.write(reverseLines(readFileSync(argPath)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputs = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  mkdirSync(outputDir, { recursive: true });
  for (const name of inputs) {
    const id = name.slice(0, -".in".length);
    const result = reverseLines(readFileSync(join(inputDir, name)));
    writeFileSync(join(outputDir, id + ".out"), result);
  }
}
