# tree-sitter-uiua

This is a [tree-sitter](https://tree-sitter.github.io/) grammar for [Uiua](https://www.uiua.org/).
Exercism's [representer](https://github.com/exercism/representer) uses it to parse solutions on the Uiua track.

## What it covers

The grammar targets Uiua 0.18, the version taught by the Exercism track.
It also accepts the glyphs of earlier releases, so that older solutions still parse.

Uiua code is mostly a flat run of words, so the tree keeps it flat.
A `line` or `function` holds its primitives, modifiers and operands in source order.
The grammar doesn't work out which operands a modifier takes.

The tree has nodes for:

- bindings (`Name ← ...`, `Name ↚ ...` and `Name = ...`), with a `name` field for the defined identifier and an optional `signature`
- inline functions `(...)`, with their `|` branches, and function packs `[a|b]` and `{a|b}`
- arrays, box arrays and strands (`1_2_3`)
- numbers, characters, strings, format strings and multi-line strings
- primitives (glyphs and their names), with any subscript
- system functions (`&fras`), placeholders (`^0`), labels (`$Name`) and module access (`Module~Name`)
- modules (`┌─╴Name ... └─╴`), test scopes (`--- ... ---`), data definitions (`~ Name [A B]`) and imports (`~ "path" ~ A B`)
- comments

## What it doesn't parse yet

- A signature at the start of a branch other than the first (`(a|2.1 b)`) parses as `|` followed by a number.
- Lowercase or mixed-case identifiers. Uiua reads a lowercase word as primitive names, and the grammar treats any lowercase word as one primitive.
- Built-in constants such as `NaN` and `Days` parse as identifiers.

## Building and testing

```
npx tree-sitter-cli@0.25.10 generate
npx tree-sitter-cli@0.25.10 test
```

The generated `src/parser.c` is committed, and CI checks that it matches `grammar.js`.
