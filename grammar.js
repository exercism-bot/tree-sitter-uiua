/**
 * @file Tree-sitter grammar for Uiua, used by Exercism's representer
 * @author Exercism
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// Uiua code is mostly a flat run of words, so the grammar keeps it flat.
// Modifiers and their operands sit side by side in a `line` or a `function`,
// in the same order as the source, and the grammar doesn't work out arity.

// Glyphs from Uiua 0.18, plus the glyphs that older versions used, so that
// solutions written for an earlier release still parse.
const GLYPHS =
  '¤¬°±×÷˙˜⁅ⁿₑₙℂ↘↙↥↧↯↻⇌⇡∂∊∘√∠∧∨∩∪∫∵∿≍≠≡≤≥⊂⊃⊏⊓⊕⊗⊙⊚⊛⊜⊞⊟⊡⊢⊣⊥⊸⋅⋕⋯⌅⌈⌊⌕⌝⌵⍆⍉⍏⍖⍚⍜⍢⍣⍤⍥⍩□△▽◇◌◠◡◫◰◴◿☇♭⚂⟜⤙⤚⤸⦷⧅⧆⧈⧋⧻⨂⨪⨬⩜⬚' +
  // Glyphs removed or renamed before 0.18.
  '∈⊝⊐∺⋔↬↫⍘⊠⍛∷⌂↰❥→·⸮⋊λ⍬⊔';


const IDENT_START = 'A-Z\\u00C0-\\u00D6\\u00D8-\\u00DE\\u0391-\\u03A9';
const IDENT_REST =
  'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F\\u0391-\\u03A9' +
  '\\u03B1-\\u03B6\\u03B8-\\u03BF\\u03C1-\\u03C3\\u03C5-\\u03C9₀-₉';
const IDENT = `[${IDENT_START}][${IDENT_REST}]*[!‼]*`;

// Statements end at a newline. The last one in a file can end at the end of
// the file instead.
const statements = (statement, $) => seq(
  repeat(choice($._newline, seq(statement, $._newline))),
  optional(statement),
);
const blockStatements = (statement, $) =>
  repeat(choice($._newline, seq(statement, $._newline)));

// The branches of a function or function pack, separated by |.
const branches = $ => [optional($._body), repeat(seq('|', optional($._body)))];

module.exports = grammar({
  name: 'uiua',

  extras: $ => [/[ \t\r]+/, $.comment],

  rules: {
    source_file: $ => statements($._statement, $),

    _statement: $ => choice($._block_statement, $.test_scope),

    _block_statement: $ => choice(
      $.binding,
      $.line,
      $.data_definition,
      $.import,
      $.module,
    ),

    _newline: _ => /\n/,

    comment: _ => token(prec(-1, /#[^\n]*/)),

    // Name ← body, Name ↚ body (private) and the ASCII form Name = body.
    // A macro can be named with ! alone.
    binding: $ => prec.dynamic(1, seq(
      field('name', choice($.identifier, alias('!', $.identifier))),
      field('operator', choice('←', '↚', '=', '=~', '←~')),
      optional(field('signature', $.signature)),
      field('body', $.line),
    )),

    // Inside a function, = always means equals, so only ← and ↚ bind.
    _local_binding: $ => seq(
      field('name', choice($.identifier, alias('!', $.identifier))),
      field('operator', choice('←', '↚', '←~')),
      optional(field('signature', $.signature)),
      field('body', $.line),
    ),

    signature: _ => seq('|', token.immediate(/[0-9]+(\.[0-9]+)?/)),

    line: $ => prec.right(repeat1($._term)),

    // ┌─╴Name ... └─╴ declares a named module.
    module: $ => seq(
      '┌─╴',
      optional(field('name', alias($._immediate_identifier, $.identifier))),
      $._newline,
      blockStatements($._block_statement, $),
      '└─╴',
    ),

    // --- ... --- holds tests.
    test_scope: $ => seq(
      '---',
      $._newline,
      blockStatements($._block_statement, $),
      '---',
    ),

    // ~ Name [Field Field] or ~ {Field Field} declares a data type.
    data_definition: $ => seq(
      '~',
      optional(field('name', $.identifier)),
      field('fields', choice($.array, $.box_array)),
      optional(field('body', $.line)),
    ),

    // ~ "path" ~ Name Name imports names from a file.
    import: $ => seq(
      optional(field('module', $.identifier)),
      '~',
      field('path', $.string),
      optional(seq('~', repeat1(field('item', $.identifier)))),
    ),

    _term: $ => choice(
      $._strand_item,
      $.strand,
      $.multiline_string,
      $.module_access,
    ),

    _strand_item: $ => choice(
      $.number,
      $.character,
      $.string,
      $.format_string,
      $.primitive,
      $.system_function,
      $.identifier,
      $.placeholder,
      $.label,
      $.function,
      $.array,
      $.box_array,
    ),

    // 1_2_3 is a list written without brackets.
    strand: $ => prec.left(seq(
      $._strand_item,
      repeat1(seq(token.immediate('_'), $._strand_item)),
    )),

    // Module~Name refers to a name inside a module.
    module_access: $ => seq(
      field('module', $.identifier),
      repeat1(seq(token.immediate('~'), field('name', alias($._immediate_identifier, $.identifier)))),
    ),

    _immediate_identifier: _ => token.immediate(new RegExp(IDENT)),

    // (...) is an inline function. Branches separated by | form the
    // functions of a switch, as in ⨬(a|b).
    function: $ => seq(
      '(',
      optional(field('signature', $.signature)),
      ...branches($),
      ')',
    ),

    // [a|b] and {a|b} are also function packs, as in ⊃[a|b].
    array: $ => seq('[', ...branches($), ']'),

    box_array: $ => seq('{', ...branches($), '}'),

    // A function or array can hold bindings, one per line.
    _body: $ => repeat1(choice($._term, $._newline, alias($._local_binding, $.binding))),

    primitive: $ => seq(
      choice(
        new RegExp(`[${GLYPHS}]`),
        /[+\-*%.:=<>?\/\\`,;'¯]/,
        '!', '!=', '<=', '>=',
        /[a-z]+/,
      ),
      optional($.subscript),
    ),

    subscript: _ => token.immediate(/([⌞⌟]|[₋₀-₉]+|__[`¯]?[0-9]*)+/),

    system_function: $ => seq(/&[a-z]+/, optional($.subscript)),

    identifier: _ => token(new RegExp(IDENT)),

    number: _ => token(seq(
      optional(choice('¯', '`')),
      choice(
        /[0-9]+(\.[0-9]+)?([eE][¯`-]?[0-9]+)?(\/[0-9]+)?/,
        /[πητ∞ε]/,
      ),
    )),

    character: _ => token(seq(
      '@',
      choice(
        /\\x[0-9a-fA-F]{2}/,
        /\\u\{[0-9a-fA-F]+\}/,
        /\\u[0-9a-fA-F]{4}/,
        /\\./,
        /[^\\\n]/,
      ),
    )),

    string: _ => token(seq('"', repeat(choice(/[^"\\\n]+/, /\\./)), '"')),

    format_string: _ => token(seq('$"', repeat(choice(/[^"\\\n]+/, /\\./)), '"')),

    // $ text and $$ text lines. Consecutive lines form one string.
    multiline_string: _ => token(seq(
      /\$\$?( [^\n]*)?/,
      repeat(seq(/\n[ \t]*/, /\$\$?( [^\n]*)?/)),
    )),

    placeholder: _ => token(seq('^', optional(/[0-9]+|!/))),

    label: _ => token(prec(1, /\$[A-Za-z]+/)),
  },
});
