import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import Editor from "@monaco-editor/react";

import { BehaviorSubject, of, merge } from 'rxjs';
import {
  debounceTime, map, distinctUntilChanged,
  filter, switchMap, catchError, tap
} from 'rxjs/operators';

import { useRecoilValue, useRecoilState } from "recoil";
import { sourceCodeAtom } from 'src/state/rule/sourceCodeAtom';
import { themeAtom } from 'src/state/theme/themeAtom';
import { Constants } from 'src/shared/Constants';

const SourceCodeEditor = () => {
  const themePreset = useRecoilValue(themeAtom);
  const [sourceCode, setSourceCode] = useRecoilState(sourceCodeAtom);
  const [sourceCodeSubject, setSourceCodeSubject] = useState(null);
  const handleEditorDidMount = (editor, monaco) => {
  }
  const handleSourceCodeChange = (newSourceCode) => {
    if (sourceCodeSubject) {
      sourceCodeSubject.next(newSourceCode);
    }
  };

  useEffect(() => {
    if (sourceCodeSubject === null) {
      const sub = new BehaviorSubject('');
      setSourceCodeSubject(sub);
    } else {
      const sourceCodeObservable = sourceCodeSubject.pipe(
        distinctUntilChanged(),
        filter(s => s.length >= 1),
        debounceTime(250), // https://stackoverflow.com/questions/42361485/how-long-should-you-debounce-text-input
      ).subscribe(code => {
        setSourceCode(code);
      });
      return () => {
        sourceCodeObservable.unsubscribe();
        sourceCodeSubject.unsubscribe();
      }
    }
  }, [sourceCodeSubject]);
  return (
    <>
      <Editor
        language={Constants.RAIDEN_RULE_LANGUAGE}
        theme={themePreset === 'dark' ? 'vs-dark' : 'vs'}
        height="100%"
        // value="const ludwig = 100"
        onChange={handleSourceCodeChange}
        value={sourceCode}
        onMount={handleEditorDidMount}
        options={{
          minimap: {
            enabled: false,
          }
        }}
      />
    </>
  )
}

export default SourceCodeEditor;