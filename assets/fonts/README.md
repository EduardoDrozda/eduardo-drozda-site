# Fontes locais

| Arquivo | Fonte | Autor / licença | Uso |
| --- | --- | --- | --- |
| `VCR_OSD_Mono.woff2` | VCR OSD Mono 1.001 | Riciery Leal ("MrManet"), [dafont.com/vcr-osd-mono.font](https://www.dafont.com/vcr-osd-mono.font), marcada como "100% Free" | Títulos e logo no site (`next/font/local`) |
| `VCR_OSD_Mono.ttf` | VCR OSD Mono 1.001 (original) | idem | Imagens de compartilhamento (`next/og` não lê WOFF2) |
| `SpaceGrotesk-*.ttf` | Space Grotesk | Florian Karsten, SIL Open Font License 1.1 | Imagens de compartilhamento |

O WOFF2 foi gerado a partir do TTF original com `fontTools` (sem subset nem alterações de glifos).

A Orbitron (números das métricas) é carregada pelo `next/font/google` no build, sem arquivo local.
