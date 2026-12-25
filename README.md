# DipDesk en español (no oficial)

> **English:** unofficial Spanish version of [DipDesk](https://github.com/myqrplife/DipDesk) by myqrplife. For the original program in English, go there.

Traducción al español de [DipDesk](https://github.com/myqrplife/DipDesk), de myqrplife: el analizador de antenas para PC con NanoVNA. Hecha por EA7BW a partir del código de la versión 0.6.0, modificada el 25-12-2026. Licencia GNU GPL v3 o posterior, sin garantía, igual que el original.

![Comprobar antena, con datos de la demo](docs/captura-es.png)

Todavía sin probar en Windows ni con un NanoVNA real: si una lectura te importa, compárala con la pantalla del NanoVNA.

## Qué cambia respecto al original

- Toda la interfaz, las ayudas, los avisos, los informes, los CSV y el instalador de Windows, en español.
- En una instalación nueva arranca en Región 1 y en metros. Si ya tenías DipDesk, respeta tus ajustes.
- El factor de velocidad admite coma decimal (0,66). El menú lateral es algo más ancho.
- Las medidas y los cálculos no se han tocado.

La [guía en PDF](docs/DipDesk-User-Guide.pdf) y el [README original](README-original.md) siguen en inglés.

## Pasar la traducción a una versión nueva

    git clone https://github.com/myqrplife/DipDesk
    python3 es/traducir.py DipDesk
    cd DipDesk && go test .

El script avisa de los textos nuevos o cambiados. Se añaden a `es/interfaz.json` (pantallas) o `es/programa.py` (mensajes, instalador y casos sueltos).
