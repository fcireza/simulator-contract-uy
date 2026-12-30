import Link from '../../routing/Link';
import { useLocale } from '../../routing/router';
import { pathFor } from '../../seo/routes';

export default function Logo() {
  const locale = useLocale();

  return (
    <Link
      to={pathFor('home', locale)}
      className="flex min-h-11 min-w-11 items-center justify-center gap-[7px] font-round text-base font-bold sm:gap-2.5 sm:text-[19px]"
    >
      <img src="/logo.svg" alt="" className="h-[30px] w-auto sm:h-9" />
      <span className="max-[440px]:sr-only">Contract Simulator</span>
    </Link>
  );
}
