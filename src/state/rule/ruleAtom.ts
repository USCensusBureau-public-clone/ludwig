import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";

export const ruleAtom = atom({
  key: AtomKeys.RULE,
  default: null
})