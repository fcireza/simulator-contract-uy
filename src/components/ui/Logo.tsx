import Link from '../../routing/Link';

export default function Logo() {
  return (
    <Link
      to="/"
      className="flex min-h-11 min-w-11 items-center justify-center gap-[7px] font-round text-base font-bold sm:gap-2.5 sm:text-[19px]"
    >
      <img src="/logo.svg" alt="" className="h-[30px] w-auto sm:h-9" />
      <span className="max-[440px]:sr-only">Contract Simulator</span>
    </Link>
  );
}
