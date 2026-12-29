# First to Pass: Reverse the Lines of a File

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/estrada6189/reverse-lines-file/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/estrada6189/reverse-lines-file/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty
`u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c`.

`main.ts` (Node 22, plain JavaScript, no dependencies) reads a text file and
writes its lines in reverse order, byte for byte.

## How it works

The file is handled purely as bytes and never decoded to text, so nothing
can be normalized away:

- Only LF (`0x0A`) ends a line. A carriage return — before an LF, alone in
  the middle of a line, or alone on a line — is line content and is copied
  back exactly where it was. So are a UTF-8 BOM and every multi-byte
  character; none of them can be split, because no decoding happens.
- A trailing LF ends the last line; no extra empty line follows it
  (`a\n\n` becomes `\na\n`). A last line with no trailing LF still counts
  and gains one in the output (`a\nb` becomes `b\na\n`). Empty input
  produces empty output.
- Lines are copied from the end of the input into one preallocated output
  `Buffer`. Each backward search for the previous LF covers a range no
  later search revisits, so the pass is linear in the file size — no
  per-line list growth, no recursion, no per-line writes. The answer is
  written synchronously (`writeFileSync` in grader mode), so it is fully
  on disk before the process ends.

Verified byte-exact (`cmp`) against all 16 public examples in the kit,
including the 10,000,000-byte / 1,000,000-line case and the
999,996-empty-lines case, each well under its time cap.

## Run

```sh
node main.ts <input-file>   # reversed lines to stdout
node main.ts                # grader mode: /input/<id>.in -> /output/<id>.out
```

Grader mode respects `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`
(defaults `/input` and `/output`). Licensed under MIT (see `LICENSE`).
