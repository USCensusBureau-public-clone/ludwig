import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const selectedFrameObjectAtom = atom({
  key: AtomKeys.SELECTED_FRAME_OBJECT,
  default: null
})