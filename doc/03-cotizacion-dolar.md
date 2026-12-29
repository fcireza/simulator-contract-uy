# Cotización del dólar

El simulador pide el valor del dólar al abrir la página y lo usa en el campo **Tipo de Cambio**.

| | |
|---|---|
| Fuente | `https://api.exchangerate-api.com/v4/latest/USD`, campo `rates.UYU`. Gratuita y sin clave |
| Redondeo | Dos decimales |
| Valor por defecto | 39,5, solo si la consulta falla o todavía no terminó. La pantalla lo avisa |
| Código | `src/hooks/useExchangeRate.ts` |
| Tests | `src/hooks/__tests__/useExchangeRate.test.ts` |

## Reglas

- La consulta se corta si demora demasiado o si la persona cambia de página.
- Si la cotización llega después de calcular, el resultado se actualiza solo.
- Solo se acepta un número positivo. Cualquier otra respuesta cuenta como falla.
- Si la persona edita el campo, su valor le gana a la cotización aunque esta llegue después.
- En este campo la coma y el punto son siempre decimales: `39,125` es 39,125.
- Cada resultado usa la cotización con la que se calculó.
