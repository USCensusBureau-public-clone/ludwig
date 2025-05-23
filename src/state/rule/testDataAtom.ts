import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const testDataAtom = atom({
  key: AtomKeys.TEST_DATA,
  default: null
})