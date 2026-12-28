import type { TaxRegime } from '../../utils/taxCalculator';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import { ESTIMATE_NOTICES } from '../../data/guideData';

/** What has to be confirmed with an accountant for the regimes on screen */
export default function EstimateNotices({ regimes }: { regimes: TaxRegime[] }) {
  const { darkMode } = useDarkModeContext();
  const notices = ESTIMATE_NOTICES.filter((notice) => notice.regimes.some((regime) => regimes.includes(regime)));

  return (
    <ul className={`text-xs space-y-1 ${darkMode ? 'text-yellow-300' : 'text-yellow-700'}`}>
      {notices.map(({ text }) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  );
}
