import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const testRuleResultAtom = atom({
  key: AtomKeys.TEST_RULE_RESULT,
  default: ''
})