import { atom } from "recoil";
import { AtomKeys } from "../atomKeys";
export const rulesInWorkloadCartAtom = atom({
  key: AtomKeys.RULES_IN_WORKLOAD_CART,
  default: []
})