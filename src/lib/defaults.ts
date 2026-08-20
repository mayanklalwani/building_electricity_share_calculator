import type { BuildingSettings, Flat } from "@/types";

export const DEFAULT_FLATS: Flat[] = [
  {
    id: "flat-1",
    name: "Ground Floor",
    sharesMotorBoring: true,
    isRoundingAdjustmentFlat: true,
  },
  {
    id: "flat-2",
    name: "First Floor",
    sharesMotorBoring: true,
    isRoundingAdjustmentFlat: false,
  },
  {
    id: "flat-3",
    name: "Second Floor - A",
    sharesMotorBoring: true,
    isRoundingAdjustmentFlat: false,
  },
  {
    id: "flat-4",
    name: "Second Floor - B",
    sharesMotorBoring: true,
    isRoundingAdjustmentFlat: false,
  },
];

export const DEFAULT_SETTINGS: BuildingSettings = {
  buildingName: "Building Electricity",
  flats: DEFAULT_FLATS,
  motorAllocationFlatId: "flat-1",
  roundingAdjustmentFlatId: "flat-1",
};

export function createDefaultOccupancy(
  flats: Flat[] = DEFAULT_FLATS
): Record<string, boolean> {
  return Object.fromEntries(flats.map((f) => [f.id, true]));
}
