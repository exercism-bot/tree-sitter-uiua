(comment) @comment

(number) @number
(character) @character
(string) @string
(format_string) @string
(multiline_string) @string
(label) @label

(primitive) @function.builtin
(system_function) @function.builtin
(subscript) @number
(placeholder) @variable.parameter
(signature) @type

(binding
  name: (identifier) @function)
(data_definition
  name: (identifier) @type)
(module
  name: (identifier) @module)
(module_access
  module: (identifier) @module)
(import
  module: (identifier) @module)

(identifier) @variable

[
  "←"
  "↚"
  "="
  "=~"
  "←~"
  "~"
] @operator

[
  "┌─╴"
  "└─╴"
  "---"
] @keyword

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

"|" @punctuation.delimiter
