export interface SureField {
  sure: string
  defaultCol: string
  note?: string
}

export interface CategoryRow {
  name: string
  color: string
  parent: string
  classification: string
  included: boolean
}

export interface AccountRow {
  name: string
  balance: number
  type: string
  currency: string
  included: boolean
}

export type RawRow = Record<string, string>
export type ConvertedRow = Record<string, string>
export type SignConvention = 'inflow_positive' | 'inflow_negative'
export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
