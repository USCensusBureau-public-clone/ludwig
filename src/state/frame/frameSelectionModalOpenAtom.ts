import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const frameSelectionModalOpenAtom = atom({
  key: AtomKeys.FRAME_SELECTION_MODAL_OPEN,
  default: false
})