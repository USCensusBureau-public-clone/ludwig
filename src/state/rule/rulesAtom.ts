import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const rulesAtom = atom({
  key: AtomKeys.RULES,
  default: []
})