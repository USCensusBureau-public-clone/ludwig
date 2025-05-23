import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const framesAtom = atom({
  key: AtomKeys.FRAMES,
  default: null
})