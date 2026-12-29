import SunOfMay from '../ui/SunOfMay';
import Link from '../../routing/Link';

const REPO_URL = 'https://github.com/fcireza/simulator-contract-uy';

const ISSUE_BODY = `<!-- Este aviso es público: no pongas datos personales. Podés usar montos de ejemplo. -->

## Qué pasó


## Qué esperabas


## Datos para repetirlo
- Régimen (unipersonal, SAS sin Caja o SAS con Caja):
- Monto y moneda:
- Tipo de cambio:
- Otros detalles (hijos, cónyuge, contador):

## Fuente oficial, si es un error de cálculo


## Navegador y dispositivo

`;

const ISSUE_URL = `${REPO_URL}/issues/new?title=${encodeURIComponent('Error: ')}&body=${encodeURIComponent(ISSUE_BODY)}`;

const external = { target: '_blank', rel: 'noopener noreferrer' };
const newTab = <span className="sr-only"> (se abre en otra pestaña)</span>;

const button = 'flex h-12 items-center rounded-full border-2 px-6 font-round font-semibold';
const textLink = 'inline-flex min-h-11 items-center px-1 underline underline-offset-4';
const iconLink = 'grid size-11 place-items-center rounded-full hover:bg-raised';

export default function Footer() {
  const donationUrl = import.meta.env.VITE_DONATION_URL?.trim();

  return (
    <footer className="mt-10 overflow-hidden text-center text-[17px] text-ink">
      <SunOfMay className="mx-auto -mb-[75px] block size-[150px] sm:-mb-[90px] sm:size-[180px]" />
      <div className="relative -mx-[6%] rounded-t-[50%_40px] bg-hill px-[34px] pt-10 pb-[26px] sm:rounded-t-[50%_64px] sm:px-6 sm:pt-[52px] sm:pb-[34px]">
        <h2 className="font-round text-[25px] font-bold tracking-tight sm:text-3xl">¡Suerte con esa factura!</h2>
        <p className="mx-auto mt-2 max-w-[46ch] text-balance text-muted">
          Tus datos quedan solo en tu navegador: no los vemos ni los guardamos.
        </p>
        <ul className="mt-[22px] mb-3.5 flex flex-wrap justify-center gap-3">
          {donationUrl && (
            <li>
              <a href={donationUrl} {...external} className={`${button} border-accent bg-accent text-primary-900`}>
                Invitame un café{newTab}
              </a>
            </li>
          )}
          <li>
            <a href={ISSUE_URL} {...external} className={`${button} border-edge hover:border-key`}>
              Avisar de un error{newTab}
            </a>
          </li>
        </ul>
        <div className="flex flex-wrap items-center justify-center gap-x-2">
          <span>
            Desarrollado por{' '}
            <a href="https://fcireza.vercel.app" {...external} className={textLink}>
              @fcireza{newTab}
            </a>
          </span>
          <span className="flex">
            <a href={REPO_URL} {...external} title="GitHub" className={iconLink}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[22px] fill-current">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span className="sr-only">Código en GitHub</span>
              {newTab}
            </a>
            <a href="https://linkedin.com/in/federico-cireza/" {...external} title="LinkedIn" className={iconLink}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[22px] fill-current">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              <span className="sr-only">LinkedIn</span>
              {newTab}
            </a>
          </span>
        </div>
        <Link to="/acerca" className={textLink}>
          Acerca
        </Link>
      </div>
    </footer>
  );
}
