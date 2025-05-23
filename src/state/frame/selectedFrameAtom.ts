import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const selectedFrameAtom = atom({
  key: AtomKeys.SELECTED_FRAME,
  default: null
})