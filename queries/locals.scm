; A file, a module and a test scope each hold their own bindings. A function
; can hold bindings too.
(source_file) @local.scope
(module) @local.scope
(test_scope) @local.scope
(function) @local.scope

(binding
  name: (identifier) @local.definition)
(data_definition
  name: (identifier) @local.definition)
(data_definition
  fields: (_ (identifier) @local.definition))
(import
  module: (identifier) @local.definition)
(import
  item: (identifier) @local.definition)

(identifier) @local.reference
(module
  name: (identifier) @local.definition)
