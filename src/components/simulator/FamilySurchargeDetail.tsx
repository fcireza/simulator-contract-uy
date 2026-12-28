import { formatUyu } from '../../utils/format';
import type { TaxCalculationResult } from '../../utils/taxCalculator';

interface FamilySurchargeDetailProps {
  familyDetail: NonNullable<TaxCalculationResult['familyDetail']>;
  darkMode: boolean;
}

export default function FamilySurchargeDetail({ familyDetail, darkMode }: FamilySurchargeDetailProps) {
  const {
    hasSpouse,
    childrenCount,
    disabledChildrenCount,
    spouseSurcharge,
    childrenSurcharge,
    disabledChildrenSurcharge,
  } = familyDetail;

  if (!hasSpouse && (childrenCount ?? 0) <= 0 && (disabledChildrenCount ?? 0) <= 0) {
    return null;
  }

  return (
    <>
      {hasSpouse && (
        <div className={`flex justify-between text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <span>• Cónyuge</span>
          <span className="text-red-700 dark:text-red-300">+{formatUyu(spouseSurcharge ?? 0)}</span>
        </div>
      )}
      {(childrenCount ?? 0) > 0 && (
        <div className={`flex justify-between text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <span>• Hijos ({childrenCount})</span>
          <span className="text-red-700 dark:text-red-300">+{formatUyu(childrenSurcharge ?? 0)}</span>
        </div>
      )}
      {(disabledChildrenCount ?? 0) > 0 && (
        <div className={`flex justify-between text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <span>• Hijos con discapacidad ({disabledChildrenCount})</span>
          <span className="text-red-700 dark:text-red-300">+{formatUyu(disabledChildrenSurcharge ?? 0)}</span>
        </div>
      )}
    </>
  );
}
