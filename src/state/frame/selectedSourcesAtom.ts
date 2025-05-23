import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const selectedSourcesAtom = atom({
  key: AtomKeys.SELECTED_SOURCES,
  default: []
})