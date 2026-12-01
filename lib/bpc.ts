export const BLUEPAY_BPC_CODE = "BPC2026_TDAI5_374SEU_QI5GA"
export const BLUEPAY_BPC_PURCHASE_AMOUNT = 10850

export function isValidBpcCode(value: string) {
  return value.trim().toUpperCase() === BLUEPAY_BPC_CODE.toUpperCase()
}
