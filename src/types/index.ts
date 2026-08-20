export interface Flat {
  id: string;
  name: string;
  sharesMotorBoring: boolean;
  isRoundingAdjustmentFlat: boolean;
}

export interface BuildingSettings {
  buildingName: string;
  flats: Flat[];
  /** Flat id that is the motor/boring allocation flat (excluded from common share) */
  motorAllocationFlatId: string;
  /** Flat id that receives rounding adjustment */
  roundingAdjustmentFlatId: string;
}

export interface MonthlyBillInput {
  billMonth: string;
  billAmount: number;
  totalBillUnits: number;
  previousSubMeterReading: number;
  currentSubMeterReading: number;
  /** Map of flatId -> occupied */
  occupancy: Record<string, boolean>;
}

export interface FlatShare {
  flatId: string;
  flatName: string;
  occupied: boolean;
  isMotorAllocationFlat: boolean;
  isRoundingAdjustmentFlat: boolean;
  exactShare: number;
  finalShare: number;
}

export interface CalculationBreakdown {
  billAmount: number;
  totalBillUnits: number;
  ratePerUnit: number;
  previousSubMeterReading: number;
  currentSubMeterReading: number;
  motorUnits: number;
  motorCost: number;
  occupiedFlatCount: number;
  motorSharePerOccupiedFlat: number;
  remainingCommonCost: number;
  commonSharingFlatCount: number;
  commonSharePerFlat: number;
  roundingAdjustment: number;
}

export interface CalculationResult {
  success: true;
  billMonth: string;
  ratePerUnit: number;
  motorUnits: number;
  motorCost: number;
  shares: FlatShare[];
  totalFinalShares: number;
  balanced: boolean;
  breakdown: CalculationBreakdown;
}

export interface CalculationError {
  success: false;
  error: string;
}

export type CalculationOutcome = CalculationResult | CalculationError;

export interface MonthlyHistoryRecord {
  id: string;
  savedAt: string;
  billMonth: string;
  billAmount: number;
  totalBillUnits: number;
  previousSubMeterReading: number;
  currentSubMeterReading: number;
  motorUnits: number;
  ratePerUnit: number;
  motorCost: number;
  occupancy: Record<string, boolean>;
  shares: FlatShare[];
  total: number;
  breakdown: CalculationBreakdown;
}
