# Manual de usuario

El simulador estima cuánto te queda por mes como contractor IT en Uruguay después de aportes e impuestos. Tiene tres páginas: **Simulador** (`/`), **Guía Contractor** (`/guia`) y **Acerca** (`/acerca`).

## Simular

1. Elegí el modo:
   - **Simulación Normal:** ponés lo que facturás y ves lo que te queda.
   - **Simulación Inversa:** ponés lo que querés que te quede y ves lo que tenés que facturar.
2. Elegí si vas a escribir los montos en **USD** o **UYU**.
3. Revisá el **tipo de cambio**. Se completa solo y lo podés editar.
4. Elegí el **tipo de cliente**. A clientes locales se les agrega 22% de IVA en la factura; no cambia lo que te queda.
5. Elegí el **régimen** y completá tu situación.
6. Tocá **Calcular**.

Podés escribir los números como `5000`, `5.000` o `1.234,56`.

Después de una simulación normal, **Comparar** muestra los tres regímenes con el mismo ingreso.

## Datos que cambian el resultado

| Dato | Efecto |
|---|---|
| Categoría de BPS | Define tu aporte jubilatorio. No depende de lo que facturás |
| Categoría de Caja Profesional | Define el aporte en SAS con Caja |
| Cobertura FONASA por otra actividad | En Unipersonal quita el aporte mínimo; en SAS sin Caja quita el FONASA |
| Cónyuge e hijos | Cambian la tasa de FONASA; los hijos suman deducciones de IRPF |
| Año de egreso y duración de la carrera | Definen el Fondo de Solidaridad |
| Contador y facturación | Se restan del neto; en SAS también bajan el IRAE |
| Escribana | Pago único al crear la SAS. Se muestra aparte y no se resta del neto mensual |

## Cómo se calcula

Valores de 2026: BPC $6.864, BFC $1.847,96 y CPE $6.858.

### Unipersonal

- **Jubilación:** 22,5% más 0,1% de FRL sobre la categoría de BPS elegida. La mínima, de 11 BFC, es $4.594 al mes.
- **FONASA:** sobre el 70% de lo facturado sin IVA. Si no tenés otra cobertura, el mínimo es $5.144.

  | Base | Solo | Con hijos | Con cónyuge | Con cónyuge e hijos |
  |---|---:|---:|---:|---:|
  | Hasta 2,5 BPC | 3% | 3% | 5% | 5% |
  | Más de 2,5 BPC | 4,5% | 6% | 6,5% | 8% |

- **IRPF:** la escala se aplica al 70% de lo facturado. Al resultado se le resta el 8% de tus deducciones, o el 14% si facturás hasta 15 BPC ($102.960) al mes.
- **Fondo de Solidaridad:** para egresados que facturan más de 8 BPC, desde el quinto año. Depende de la duración de la carrera y de los años desde el egreso. Las carreras de UdelaR de 5 años o más pagan además un adicional, desde 6 BPC.

### SAS

- **IRAE:** 25% de la ganancia. Los servicios de desarrollo de software pueden estar exonerados si más del 50% de sus costos directos son en Uruguay.
- **Dividendos:** 7% de lo que retirás, si la ganancia pagó IRAE.
- **Sin Caja:** aporte de administrador a BPS, desde 15 BFC, y FONASA.
- **Con Caja:** 20,5% del sueldo ficto de tu categoría en 2026; 21,5% en 2027.

## Ejemplo

Facturás US$ 3.000 al exterior con el dólar a $40, en Unipersonal, categoría mínima, sin cónyuge ni hijos y sin gastos:

| Concepto | Monto |
|---|---:|
| Facturado | $120.000 |
| Jubilación y FRL | -$4.594 |
| FONASA | -$5.144 |
| IRPF | -$3.706 |
| **Neto** | **$106.556** |

## Qué confirmar con un contador

- La categoría de BPS que te corresponde: BPS toma el mayor valor entre la categoría y "la remuneración percibida".
- El FONASA del administrador de una SAS, que acá se estima con la tabla de BPS para Industria y Comercio.
- Los sueldos fictos de Caja, que son de enero de 2025.
- Si cumplís los requisitos para exonerar IRAE.

## Tus datos

Se guardan solo en tu navegador. **Limpiar datos guardados** los borra y conserva tu elección de modo claro u oscuro.
