import Editor from "@monaco-editor/react";

import { useRecoilValue, useRecoilState } from "recoil";
import { testDataAtom } from 'src/state/rule/testDataAtom';
import { themeAtom } from 'src/state/theme/themeAtom';

const TestDataEditor = () => {
  const themePreset = useRecoilValue(themeAtom);
  const [testData, setTestData] = useRecoilState(testDataAtom);
  const handleEditorDidMount = (editor, monaco) => {
  }
  return (
    <>
      <Editor
        language="json"
        theme={themePreset === 'dark' ? 'vs-dark' : 'vs'}
        height="100%"
        // value="const ludwig = 100"
        value={testData}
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

export default TestDataEditor;