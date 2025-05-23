
import Editor from "@monaco-editor/react";
import { useRecoilValue, useRecoilState } from "recoil";
import { themeAtom } from 'src/state/theme/themeAtom';
import { testRuleResultAtom } from 'src/state/rule/testRuleResultAtom';

const OutputTab = () => {
  const themePreset = useRecoilValue(themeAtom);
  const testRuleResult = useRecoilValue(testRuleResultAtom);
  const handleEditorDidMount = (editor, monaco) => {
  }
  return (
    <>
      <Editor
        language="json"
        theme={themePreset === 'dark' ? 'vs-dark' : 'vs'}
        height="100%"
        // value="const ludwig = 100"
        value={testRuleResult}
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

export default OutputTab;