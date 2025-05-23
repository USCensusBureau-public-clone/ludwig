var suggestionKeywords = {};

// This config defines the editor's view.
export const options = {
  lineNumbers: true,
  scrollBeyondLastLine: false,
  readOnly: false,
  fontSize: 12,
}

// This config defines how the language is displayed in the editor.
export const languageDef = {


  // Set defaultToken to invalid to see what you do not tokenize yet
  // defaultToken: 'invalid',

  keywords: [
    'NOT', 'IN', 'NOT IN', 'return', 'then', 'finish'
  ],

  suggested_keywords: [
    'if', 'elif', 'else', 'for', 'while', 'send_case', 'stop_case', 'use_case', 'print', 'var', 'set',
    'mad97', 'length', 'get_doc_id', 'roster_check', 'rpad', 'lpad', 'filter', 'as_number', 'as_string', 'add_solicitation_event', 'default',
    'now', 'timedelta', 'get_cases', 'send_event'
  ],

  typeKeywords: [
    'true', 'false'
  ],

  operators: [
    '==', '>', '<', '>=', '<=', '!=', '-', '--', '-=', '+', '++', '+=', '*', '/', '**', '%'
  ],

  exprlink: [
    'AND', 'OR', 'and', 'or'
  ],

  // we include these common regular expressions
  symbols: /[=><!~?:&|+\-*\/\^%]+/,

  // C# style strings
  escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

  // The main tokenizer for our languages
  tokenizer: {
    root: [

      // Setting the colors for various token
      [/[A-Za-z][\w$]*/, {
        cases: {
          '@keywords': 'keyword', //this is the blue color
          '@suggested_keywords': 'keyword', //keywords that have auto fill in, (separated from keywords so it doesn't show up twice)
          '@exprlink': 'exprlink', //defined in the RaidenEditor defineTheme
          '@typeKeywords': 'type.identifier', //this is the green color
          '@default': 'default' //doesn't match any of the above token
        }
      }
      ],

      // to show class names nicely
      // [/[A-Z][\w\$]*/, { cases: {'@keywords': 'keyword'}}],  

      //Color input variables
      [/\$[A-Z]*(_[A-Z]+)*/, 'inputvariable'],

      // whitespace
      { include: '@whitespace' },

      // delimiters and operators
      [/[{}()\[\]]/, '@brackets'],
      [/[<>](?!@symbols)/, '@brackets'],

      [/@symbols/, {
        cases: {
          '@operators': 'operator',
          '@default': ''
        }
      }],

      // numbers
      [/'\d*\.\d+([eE][\-+]?\d+)?'/, 'number.float'],
      [/'0[xX][0-9a-fA-F]+'/, 'number.hex'],
      [/'\d+'/, 'number'],

      // delimiter: after number because of .\d floats
      [/[;,.]/, 'delimiter'],

      // strings
      [/"([^"\\]|\\.)*$/, 'string.invalid'],  // non-teminated string
      [/'([^'\\]|\\.)*$/, 'string.invalid'],  // non-teminated string
      [/"/, 'string', '@string_double'],
      [/'/, 'string', '@string_single'],
    ],

    string_double: [
      [/[^\\"]+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\./, 'string.escape.invalid'],
      [/"/, 'string', '@pop']
    ],

    string_single: [
      [/[^\\']+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\./, 'string.escape.invalid'],
      [/'/, 'string', '@pop']
    ],

    comment: [
      [/[^\/*]+/, 'comment'],
      [/\/\*/, 'comment', '@push'],    // nested comment
      ["\\*/", 'comment', '@pop'],
      [/[\/*]/, 'comment']
    ],


    whitespace: [
      [/[ \t\r\n]+/, 'white'],
      [/\/\*/, 'comment', '@comment'],
      [/\/\/.*$/, 'comment'],
    ],
  },

};

export const autosuggestKeyWords = (monaco, range_word) => {

  // Raiden Language keyword
  let autoSuggestList = [];
  for (const keyword of languageDef.keywords) {
    autoSuggestList.push(
      {
        label: keyword,
        kind: monaco.languages.CompletionItemKind.Text,
        insertText: keyword,
        // range: range_word,
        sortText: 'keyword'
      }
    );
  }
  //Suggestion for boolean value and other value to be added 
  for (const typekeyword of languageDef.typeKeywords) {
    autoSuggestList.push(
      {
        label: typekeyword,
        kind: monaco.languages.CompletionItemKind.Value,
        insertText: typekeyword,
        // range: range_word,
        sortText: 'typekeyword'
      }
    );
  }
  // Suggeston for AND OR
  for (const expr_link of languageDef.exprlink) {
    autoSuggestList.push(
      {
        label: expr_link,
        kind: monaco.languages.CompletionItemKind.Operator,
        insertText: expr_link,
        // range: range_word,
        sortText: 'exprlink'
      }
    );
  }
  return autoSuggestList;
}

export const configuration = {
  brackets: [
    ["{", "}"], ["[", "]"], ["(", ")"],
  ],
  // Exclude . and #,$ since they are part of included special char in the second half since we want it to be part of word. 
  wordPattern: /(-?\d*\.\d\w*)|([^\[\]\`\~\!\%\^\&\*\(\)\-\=\+\{\}\\\|\;\:\'\"\,\<\>\/\?\s]+)/g
}

export const initialize_editor = (
  myMonaco = null,
  language = "",
  customTheme = "",
  dynaconsts = [],
  custom_functions = [],
  inputVariables = []
) => {

  // console.log("2. Setting up the editor");
  let inputVariable_dict = {};
  let dynaconst_dict = {};
  let custom_function_dict = {};


  let langauge_registered = false;
  let languages = myMonaco.languages.getLanguages();
  for (const lang in languages) {
    if (languages[lang].id == language) {
      langauge_registered = true;
    }
  };
  if (langauge_registered) {
    // console.log("Language already registered");
    return;
  }

  for (var dynaconst of dynaconsts) {
    dynaconst_dict["$DYNACONST." + dynaconst.name] = dynaconst
  }
  for (var custom_function of custom_functions) {
    custom_function_dict[custom_function.function_name] = custom_function;
  }

  // Register a new language
  myMonaco.languages.register({ id: language });
  // Register a tokens provider for the language
  myMonaco.languages.setMonarchTokensProvider(language, languageDef);
  // Set the editing configuration for the language
  myMonaco.languages.setLanguageConfiguration(language, configuration);
  // Register a completion item provider for the new language
  myMonaco.languages.registerCompletionItemProvider(language, {
    provideCompletionItems: (model, position) => {

      var word = model.getWordUntilPosition(position);
      var range_word = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        // startColumn: start_column,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      //pull all the auto-suggest keywords for the language base (operators,functions,etc...)
      var suggestions = autosuggestKeyWords(myMonaco, range_word);
      // Add suggestion for input variables
      for (const inputVariable of inputVariables) {

        var label = null;
        var insert_text = null;
        var parent = null;

        if (inputVariable.parent != null) {
          label = inputVariable.parent + '.' + inputVariable.name;
          insert_text = inputVariable.parent + '.' + inputVariable.name;
          parent = inputVariable.parent;
        }
        else {
          label = inputVariable.name;
          insert_text = inputVariable.name;
        }

        // Override the generated insert Text 
        if (inputVariable.insertText != null) {
          insert_text = inputVariable.insertText;
        }

        suggestions.push(
          {
            // label: inputVariable.name.substring(1),
            label: label,
            kind: myMonaco.languages.CompletionItemKind.Variable,
            insertText: insert_text,
            documentation: 'Data Type: ' + inputVariable.dataType
              + '\n\nParent: None'
              + '\n\nDescription: ' + inputVariable.description,
            range: range_word,
            detail: 'Documentation...',
            sortText: 'variable.input',
            parent: parent
          });
      }

      // Add suggestion for dynaconsts
      for (const dynaconst of dynaconsts) {
        suggestions.push(
          {
            // label: inputVariable.name.substring(1),
            label: "$DYNACONST." + dynaconst.name,
            kind: myMonaco.languages.CompletionItemKind.Variable,
            insertText: "$DYNACONST." + dynaconst.name,
            documentation: 'Value: ' + dynaconst.value
              + '\n\nDescription: ' + dynaconst.description,
            detail: 'Documentation...',
            range: range_word,
            sortText: 'variable.dynaconst'
          });
      }

      // Add funtions suggestion and auto filled
      for (const custom_function of custom_functions) {

        var param_insert = [];
        custom_function.docstring.params.forEach(function (value, i) {
          param_insert.push("${" + (i + 1) + ":" + value.name + "}");
        });


        suggestions.push(
          {
            // label: custom_function.function_name,
            label: custom_function.function_name,
            kind: myMonaco.languages.CompletionItemKind.Function,
            insertText: ((custom_function.insert_text) ? custom_function.insert_text : custom_function.function_name) + "(" + param_insert.join(", ") + ")",
            insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: custom_function.docstring.description,
            range: range_word,
            detail: 'Documentation...',
            sortText: 'standardFucntion'
          });
      }
      //Add the GOTO rule
      suggestions.push(
        {
          // label: custom_function.function_name,
          label: "#GOTO",
          kind: myMonaco.languages.CompletionItemKind.Function,
          insertText: "#GOTO " + "${0:RuleID}",
          insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: "Execute ruleID for this input",
          range: range_word,
          detail: 'Documentation...',
          sortText: 'customFucntion'
        });

      //Add autofill for block codes (eg. if, for, while etc..)
      //if block autofill
      suggestions.push({
        label: "if",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "if " + "(${1:condition}) then\n\t\nfinish",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "if statement check",
        range: range_word,
        detail: '"if" something is true THEN do this FINISH',
        sortText: 'ConditionalBlock'
      });
      //if block autofill
      suggestions.push({
        label: "elif",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "elif " + "(${1:condition}) then\n\t\nfinish",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "else if statement check",
        range: range_word,
        detail: 'else if something is true THEN do this FINISH',
        sortText: 'ConditionalBlock'
      });
      suggestions.push({
        label: "else",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "else " + "then\n\t\nfinish",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "after all else fail, do this",
        range: range_word,
        detail: 'after all else fail, do this FINISH',
        sortText: 'ConditionalBlock'
      });

      //Looping block 
      //for loop block
      suggestions.push({
        label: "for",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "for " + "(${1:initialize count}; ${2:conditional}; ${3:increment}) then\n\t\nfinish",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "Looping block code",
        range: range_word,
        detail: 'Loop and run this block of rule X numbers of time',
        sortText: 'Loopblock'
      });

      //while loop block
      suggestions.push({
        label: "while",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "while " + "(${1:condition}) then\n\t\nfinish",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "Looping block code",
        range: range_word,
        detail: 'Wile loop, run this block of rule while condition is true',
        sortText: 'Loopblock'
      });

      //Execution Statement
      //Print statement
      suggestions.push({
        label: "print",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "print" + "(${1:})",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "Return a log statement",
        range: range_word,
        detail: 'Comma seperated print statement eg print("Foo", "Bar") returns "Foo Bar"',
        sortText: 'ExecutionStatement'
      });
      //Var statement
      suggestions.push({
        label: "var",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "var" + "(${1:VarName} = ${2:VarValue})",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "Initialize a new variable or set an existing one",
        range: range_word,
        detail: 'Setting a new variable or assign a new value to existing variable eg. var($foo="bar") variable foo is now set to "bar"',
        sortText: 'ExecutionStatement'
      });
      //load_csv_mapper
      suggestions.push({
        label: "load_csv_mapper",
        kind: myMonaco.languages.CompletionItemKind.Function,
        insertText: "load_csv_mapper" + "(filepath = ${1:VarValue})",
        insertTextRules: myMonaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: "Convert mapper.csv into json rule",
        range: range_word,
        detail: 'Read in a mapper.csv files and convert that into a json template. Use that as a rule. This function must be declare in the INPUT section',
        sortText: 'ExecutionStatement'
      });


      suggestionKeywords[language] = suggestions;
      return { suggestions: suggestions };

    },
    // triggerCharacters: ["$", "#"]        
  });

  // Registering the HoverProvider
  myMonaco.languages.registerHoverProvider(language, {
    provideHover: function (model, position) {

      var hover_word = model.getWordAtPosition(position)?.word;
      var doctype = 'html';
      var hover_description = '';
      var value_type = '';
      var value_parent = ''

      if (hover_word in inputVariable_dict) {
        hover_description = inputVariable_dict[hover_word].description;
        value_type = 'Type: ' + inputVariable_dict[hover_word].dataType;
        value_parent = 'Parent: ' + inputVariable_dict[hover_word].parent;
      }
      if (hover_word in custom_function_dict) {
        doctype = 'python';
        hover_description = custom_function_dict[hover_word].docstring.description,
          value_type = 'Type: function';
      }
      if (hover_word in dynaconst_dict) {
        hover_description = dynaconst_dict[hover_word].description;
        value_type = 'Value: ' + dynaconst_dict[hover_word].value;
      }

      if (hover_description.length == 0) {
        return null;
      }

      return {
        //https://microsoft.github.io/monaco-editor/api/interfaces/monaco.languages.Hover.html
        contents: [
          { value: model.getWordAtPosition(position)?.word }, //Name
          { value: value_parent }, //Parent of variable
          { value: value_type }, //Type of variable
          {
            value: '```' + doctype + '\n' + //Doctype 
              hover_description +
              '\n```'
          }
        ]
      };
    }
  });

  // Setting the theme
  myMonaco.editor.defineTheme(customTheme, {
    base: customTheme,
    inherit: true, // can also be false to completely replace the builtin rules
    rules: [
      { token: 'exprlink', foreground: 'ffa500' },
      { token: 'inputvariable', foreground: '6ddec9' },
      { token: 'default ' }
    ],
    colors: {
      // "editorLineNumber.activeForeground": "#D2360F",
      // "editorLineNumber.width": "22px",
      // "editor.lineDecorationsWidth": "0"
    },
    lineNumbersWidth: 22,
  });

}

export const validateSyntax = (editor, monaco, language, ruleType, res, csomsOfAllVersionsPerSurveyFlat) => {
  let textModel = editor.getModel();
  let markers = [];

  if (!res.data.valid) {
    let line = -1;
    let column = -1;
    /**
     * we need 2 sets of regexes because RAIDEN returns 2 variants of error messages
     * 1) UNEXPECTED TOKEN: Unexpected token Token('IF', 'if') at line 2, column 1. Expected one of:
     * 2) UNEXPECTED CHARACTER: No terminal matches '`' in the current parser context, at line 1 col 1  `//rule source code
     **/
    const errorRegexLongVersion = /at line (\d+), column (\d+)\./;
    const errorRegexShortVersion = /at line (\d+) col (\d+)/;
    let matchResult = res.data.error.match(errorRegexLongVersion);
    //we didn't match on the long version, let's try to match on the short version
    if (!matchResult) {
      matchResult = res.data.error.match(errorRegexShortVersion);
    }
    //if we have a match result and we captured all the requisite groups.
    if (matchResult && matchResult.length >= 3) {
      line = parseInt(matchResult[1]);
      column = parseInt(matchResult[2]);
      //cautionary note - there isn't always a word to return at a given position
      let errorToken = textModel.getWordAtPosition({ column: column, lineNumber: line });
      markers.push({
        message: res.data.error,
        severity: monaco.MarkerSeverity.Error,
        startLineNumber: line,
        startColumn: column,
        endLineNumber: line,
        //sometimes we get an errorToken, sometimes we don't.
        //if we did not get back an error token, default the length to 3.
        endColumn: errorToken ? errorToken.word.length + 2 : column + 3
      });
    } else {
      //for good measure - throw up an alert if we fail to parse the error string (which includes capturing the necessary groups)
      //at least it alerts us of a bug and it doesn't go unnoticed.
      markers.push({
        // message: 'Failed to capture and parse out syntax error string from RAIDEN',
        message: res.data.error ?? 'Failed to capture and parse out syntax error string from RAIDEN',
        severity: monaco.MarkerSeverity.Error,
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: 1,
        endColumn: 1
      });
    }
  }

  //validate csom/cfom variables
  if (ruleType == 'xform-template') {
    // csomsOfAllVersionsPerSurveyFlat is null implies no linked csoms for the selected survey
    if (!csomsOfAllVersionsPerSurveyFlat) {
      markers.push({
        message: 'There are no CSOMs linked to the currently selected survey.',
        severity: monaco.MarkerSeverity.Warning,
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: 1,
        endColumn: 1
      });
    } else {
      /**
       * regexFindCsomId will NOT match "csomId": "" or "csomId": 441512 or csomId: "441512"
       * regexFindCsomId will match "csomId": "441512"
       */
      const regexFindCsomId = /(?<=(\"|\')csomId(\"|\')(\s)*:(\s)*(\"|\'))(.+?)(?=(\"|\'))/g;
      const regexFindCsomIdResult = textModel.getValue().match(regexFindCsomId);
      // No CSOM ID or more than one CSOM ID are defined
      if (!regexFindCsomIdResult) {
        markers.push({
          message: 'CSOM ID is not defined in the source code.',
          severity: monaco.MarkerSeverity.Error,
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: 1,
          endColumn: 1
        });
      } else if (regexFindCsomIdResult.length > 1) {
        markers.push({
          message: 'More than one CSOM ID in the source code.',
          severity: monaco.MarkerSeverity.Error,
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: 1,
          endColumn: 1
        });
      } else {
        const regexFindCsomVersion = /(?<=(\"|\')metadata(\"|\')(\s)*:(\s)*{[^]*(\"|\')csomId(\"|\')(\s)*:(\s)*(\"|\')(.+?)(\"|\')[^]*(\"|\')version(\"|\')(\s)*:(\s)*(\"|\'))(.+?)(?=(\"|\'))/gm;
        const regexFindCsomVersionResult = textModel.getValue().match(regexFindCsomVersion);
        const csomIdMatches = textModel.findMatches(regexFindCsomIdResult[0]);
        if (!regexFindCsomVersionResult) {
          csomIdMatches.forEach(match => {
            markers.push({
              message: `Version is not defined for CSOM ID ${regexFindCsomIdResult[0]}`,
              severity: monaco.MarkerSeverity.Error,
              startLineNumber: match.range.startLineNumber,
              startColumn: match.range.startColumn,
              endLineNumber: match.range.endLineNumber,
              endColumn: match.range.endColumn
            });
          })
        } else if (regexFindCsomVersionResult.length > 1) {
          csomIdMatches.forEach(match => {
            markers.push({
              message: `More than one version are defined for CSOM ID ${regexFindCsomIdResult[0]}`,
              severity: monaco.MarkerSeverity.Error,
              startLineNumber: match.range.startLineNumber,
              startColumn: match.range.startColumn,
              endLineNumber: match.range.endLineNumber,
              endColumn: match.range.endColumn
            });
          })
        } else {
          if (!csomsOfAllVersionsPerSurveyFlat[`${regexFindCsomIdResult[0]}-${regexFindCsomVersionResult[0]}`]) {
            csomIdMatches.forEach(match => {
              markers.push({
                message: `Either CSOM ${regexFindCsomIdResult[0]} or its version is invalid.`,
                severity: monaco.MarkerSeverity.Error,
                startLineNumber: match.range.startLineNumber,
                startColumn: match.range.startColumn,
                endLineNumber: match.range.endLineNumber,
                endColumn: match.range.endColumn
              });
            })
          } else {
            const count = textModel.getValue().match(/(?<!(model(\"|\')(\\s)*:(\\s)*)){/g)?.length ?? 0;
            const regex = RegExp("(?<=model(\"|\')(\\s)*:(\\s)*{)[^{}]*" + "({[^{}]*".repeat(count) + "}[^{}]*)*".repeat(count) + "(?=})", "g");
            let modelsList = textModel.getValue().match(regex);

            const regex2 = /(\"|\')(csomId|cfomId)(\"|\')(\s)*:(\s)*(\"|\')(.+?)(\"|\')/g;
            let ids = textModel.getValue().match(regex2);

            if (!modelsList || !ids || modelsList.length != ids.length) {
              csomIdMatches.forEach(match => {
                markers.push({
                  message: `Models are not defined for the CSOM or CFOM.`,
                  severity: monaco.MarkerSeverity.Error,
                  startLineNumber: match.range.startLineNumber,
                  startColumn: match.range.startColumn,
                  endLineNumber: match.range.endLineNumber,
                  endColumn: match.range.endColumn
                });
              })
            } else {
              /**
               * models_map is an object that contains the csom/cfom mapped to their models in the rule source.
               * ex. {
               *   441512 : '...model text...'
               *   465525_instrument : '...model text...'
               * }
               */
              let models_map = {}
              for (var i = 0; i < ids.length; i++) {
                let id = ids[i].split(':')[1].trim().replaceAll('"', '').replaceAll("'", "");
                let model = modelsList[i];
                models_map[id] = model;
              }

              //make sure included variables are valid
              for (var workload in models_map) {
                if (!csomsOfAllVersionsPerSurveyFlat[`${regexFindCsomIdResult[0]}-${regexFindCsomVersionResult[0]}`][workload]) {
                  let matches = textModel.findMatches(workload);
                  for (var match of matches) {
                    markers.push({
                      message: workload + ' Is Not A Valid CSOM/CFOM',
                      severity: monaco.MarkerSeverity.Error,
                      startLineNumber: match.range.startLineNumber,
                      startColumn: match.range.startColumn,
                      endLineNumber: match.range.endLineNumber,
                      endColumn: match.range.endColumn
                    });
                  }
                } else {
                  // Depends on how many CSOMs and CFOMs in the rule source, "var workload in models_map" for loop will run that many times.
                  // At each iteration, "vars" will contain the workload variables from current CSOM or CFOM.
                  // For instance, 
                  // When "csomId": "441512", vars is ['ADDR_LINE1":', 'ADDR_LINE2":', 'ADDR_LINE3":'].
                  // When "cfomId": "465525_instrument", vars is ['ADDR_LINE1":', 'ADDR_LINE2":', 'ADDR_LINE3":', 'SCDATE":']
                  // https://stackoverflow.com/questions/37051797/remove-comments-from-string-with-javascript-using-javascript
                  let model_string = models_map[workload];
                  let vars = getJSONKeys(model_string.replace(/\/\*[\s\S]*?\*\/|(?<=[^:])\/\/.*|^\/\/.*/g, ''));
                  let vars_formatted = [];
                  for (var wVar of vars) {
                    vars_formatted.push(`workload.model.${wVar}`);
                    if (!csomsOfAllVersionsPerSurveyFlat[`${regexFindCsomIdResult[0]}-${regexFindCsomVersionResult[0]}`][workload].workloadVariables.includes(`workload.model.${wVar}`)) {
                      let matches = textModel.findMatches(wVar);
                      for (var match of matches) {
                        markers.push({
                          message: 'Invalid Workload Variable',
                          severity: monaco.MarkerSeverity.Error,
                          startLineNumber: match.range.startLineNumber,
                          startColumn: match.range.startColumn,
                          endLineNumber: match.range.endLineNumber,
                          endColumn: match.range.endColumn
                        });
                      }
                    }
                  }

                  //make sure all necessary variables are included
                  for (var wVar of csomsOfAllVersionsPerSurveyFlat[`${regexFindCsomIdResult[0]}-${regexFindCsomVersionResult[0]}`][workload].workloadVariables) {
                    if (!vars_formatted.includes(wVar)) {
                      let matches = textModel.findMatches(workload);
                      for (var match of matches) {
                        markers.push({
                          message: 'Missing Workload Variable: ' + wVar,
                          severity: monaco.MarkerSeverity.Error,
                          startLineNumber: match.range.startLineNumber,
                          startColumn: match.range.startColumn,
                          endLineNumber: match.range.endLineNumber,
                          endColumn: match.range.endColumn
                        });
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  // Push the markers to model, if no error dectected, we just push empty markers list to clear it.
  monaco.editor.setModelMarkers(textModel, 'owner', markers);
}

function getJSONKeys(obj) {
  let exp = /([^"]+?)(?=("\s*:))/g;
  const matches = obj.match(exp);
  if (matches) {
    return [...matches];
  } else {
    return [];
  }

}

function getModels(template) {
  const count = template.match(/(?<!(model(\"|\')(\\s)*:(\\s)*)){/g)?.length ?? 0;
  const regex = RegExp("(?<=model(\"|\')(\\s)*:(\\s)*{)[^{}]*" + "({[^{}]*".repeat(count) + "}[^{}]*)*".repeat(count) + "(?=})", "g");
  let modelsList = [...template.match(regex)];

  const regex2 = /(\"|\')(csomId|cfomId)(\"|\')(\s)*:(\s)*(\"|\')(.+?)(\"|\')/g;
  let ids = [...template.match(regex2)];

  let models_map = {}
  for (var i = 0; i < ids.length; i++) {
    let id = ids[i].split(':')[1].trim().replaceAll('"', '').replaceAll("'", "");
    let model = modelsList[i];
    models_map[id] = model;
  }
  return models_map;
}

export const addVariables = (monaco, language, newVariables) => {
  monaco.languages.registerCompletionItemProvider(language, {
    provideCompletionItems: (model, position) => {

      var word = model.getWordUntilPosition(position);
      var range_word = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        // startColumn: start_column,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      //pull all the auto-suggest keywords for the language base (operators,functions,etc...)
      var suggestions = [];//autosuggestKeyWords(monaco, range_word);
      // Add suggestion for input variables
      for (const inputVariable of newVariables) {
        var include = true;
        for (const preSuggest of suggestionKeywords[language]) {
          if (preSuggest.label === inputVariable.name) {
            include = false;
            break;
          }
        }

        // Not to double up on adding suggestion
        if (include) {

          var label = null;
          var insert_text = null;
          var parent = null;

          if (inputVariable.parent != null) {
            label = inputVariable.parent + '.' + inputVariable.name;
            insert_text = inputVariable.parent + '.' + inputVariable.name;
            parent = inputVariable.parent;
          }
          else {
            label = inputVariable.name;
            insert_text = inputVariable.name;
          }

          // Override the generated insert Text 
          if (inputVariable.insertText != null) {
            insert_text = inputVariable.insertText;
          }

          suggestions.push(
            {
              // label: inputVariable.name.substring(1),
              label: label,
              kind: monaco.languages.CompletionItemKind.Variable,
              insertText: insert_text,
              documentation: 'Data Type: ' + inputVariable.dataType
                + '\n\nParent: None'
                + '\n\nDescription: ' + inputVariable.description,
              range: range_word,
              detail: 'Documentation...',
              sortText: 'variable.input',
              parent: parent
            });
        }
      }

      suggestionKeywords[language] = suggestionKeywords[language].concat(suggestions)
      return { suggestions: suggestions };

    }
  })
}

export const addShortcuts = (editorRef, monaco, saveFunction = null) => {

  // console.log("3. Adding shortcuts");

  // Setting comment and uncomment shortcut
  editorRef.current.addAction({
    // An unique identifier of the contributed action.
    id: 'commentCode',
    // A label of the action that will be presented to the user.
    label: 'Comment',
    // An optional array of keybindings for the action.
    keybindings: [
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Slash
    ],
    // A precondition for this action.
    precondition: null,
    // A rule to evaluate on top of the precondition in order to dispatch the keybindings.
    keybindingContext: null,
    contextMenuGroupId: 'editorChange',
    contextMenuOrder: 2,
    // Method that will be executed when the action is triggered.
    // @param editor The editor instance is passed in as a convenience
    // ed is of type IEditor
    run: function (ed) {
      // alert("i'm running => " + ed.getPosition());
      let textModel = ed.getModel();
      // Select range for startLineNumber, endLineNumber, startColumn, endColumn
      let selection = ed.getSelection();

      let updateQueue = [];

      // Loop through each line that was selected (if no line is selected, it would just process the line the cursor is currently on)
      for (let lineNumber = selection.startLineNumber; lineNumber < selection.endLineNumber + 1; lineNumber++) {

        let stringAtLine = textModel.getLineContent(lineNumber);
        let whiteSpacePos = stringAtLine.search(/\S/);
        let newStringLine = '';

        // Uncommenting the line
        if (stringAtLine.trim().startsWith('//')) {
          newStringLine = stringAtLine.slice(0, whiteSpacePos) + stringAtLine.slice(whiteSpacePos + 2,);
          if (newStringLine.startsWith(' ')) {
            newStringLine = newStringLine.slice(1,);
          }
        }
        else {
          // Inject the comment into the string
          newStringLine = stringAtLine.slice(0, whiteSpacePos) + '// ' + stringAtLine.slice(whiteSpacePos,);
        }
        updateQueue.push({
          range: {
            startLineNumber: lineNumber,
            endLineNumber: lineNumber,
            startColumn: 0,
            // Completely overridge the current line
            endColumn: Math.max(newStringLine.length, stringAtLine.length) + 1
          },
          text: newStringLine,
          forceMoveMarkers: true
        });
      }
      // Inject a change stack so we can ctrl + z to undo the change
      textModel.pushEditOperations('update-value', updateQueue);
    }
  });


  // Add shortcut to auto-indent rule
  // Setting comment and uncomment shortcut
  editorRef.current.addAction({
    // An unique identifier of the contributed action.
    id: 'indentformatRule',
    // A label of the action that will be presented to the user.
    label: 'Auto Indent',
    // An optional array of keybindings for the action.
    keybindings: [
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyI
    ],
    // A precondition for this action.
    precondition: null,
    // A rule to evaluate on top of the precondition in order to dispatch the keybindings.
    keybindingContext: null,
    contextMenuGroupId: 'editorChange',
    contextMenuOrder: 2.5,
    // Method that will be executed when the action is triggered.
    // @param editor The editor instance is passed in as a convenience
    // ed is of type IEditor
    run: function (ed) {
      let textModel = ed.getModel();
      // Select range for startLineNumber, endLineNumber, startColumn, endColumn
      let lineCount = textModel.getLineCount();
      let tabCount = 0;
      let newStringtext = '';

      let completeText = textModel.getValue()
      if (isJSONString(completeText)) {
        newStringtext = JSON.stringify(JSON.parse(completeText), null, 4)
      } else {

        // Loop through each line and append the tab as needed
        for (let lineNumber = 1; lineNumber < lineCount + 1; lineNumber++) {

          let stringAtLine = textModel.getLineContent(lineNumber).trim();
          let stringArray = stringAtLine.split(' ');

          // Only add trailing newline up until the last line (exclude trailing new line on last line)
          if (lineNumber != 1) {
            newStringtext += "\n"
          }

          let isCommented = stringAtLine.startsWith('//');

          // for then we prepend tabs and then increment tabCount
          if (stringArray.includes('then') && !isCommented) {
            newStringtext += "\t".repeat(tabCount) + stringAtLine;
            tabCount += 1;
          }
          // for finish, we decrease tabCount and then prepend it
          else if (stringArray.includes('finish') && tabCount > 0 && !isCommented) {
            tabCount -= 1;
            newStringtext += "\t".repeat(tabCount) + stringAtLine;
          }
          // All other line with out the closeing keywords just prepend the current tab count
          else {
            newStringtext += "\t".repeat(tabCount) + stringAtLine;
          }
        }
      }
      // Inject a change stack so we can ctrl + z to undo the change
      textModel.pushEditOperations('update-value', [{
        range: {
          startLineNumber: 0,
          endLineNumber: lineCount + 1,
          startColumn: 0,
        },
        text: newStringtext,
        forceMoveMarkers: true
      }]);
    }
  });

  // If no reference to a saveFunction is pass, do not add the shortcut. (Since different editor will have their own custom save function)
  // we will have them pass in a reference to it
  if (!saveFunction) {
    return;
  }

  // Setting Save short cut key Ctrl + S
  editorRef.current.addAction({
    // An unique identifier of the contributed action.
    id: 'SaveRule',
    // A label of the action that will be presented to the user.
    label: 'Save',
    // An optional array of keybindings for the action.
    keybindings: [
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS
    ],
    // A precondition for this action.
    precondition: null,
    // A rule to evaluate on top of the precondition in order to dispatch the keybindings.
    keybindingContext: null,
    contextMenuGroupId: 'editorChange',
    contextMenuOrder: 1.5,
    // Method that will be executed when the action is triggered.
    // @param editor The editor instance is passed in as a convenience
    run: saveFunction
  });

}

function isJSONString(str) {
  if (typeof str !== 'string') return false;
  try {
    const result = JSON.parse(str);
    const type = Object.prototype.toString.call(result);
    return type === '[object Object]'
      || type === '[object Array]';
  } catch (err) {
    return false;
  }
}