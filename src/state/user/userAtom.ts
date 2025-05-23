import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";

export const userAtom = atom({
  key: AtomKeys.USER,
  default: null
})