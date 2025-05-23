import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const sourceCodeAtom = atom({
  key: AtomKeys.SOURCE_CODE,
  default: null
})