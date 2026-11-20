# Creatina+ XS™: promo vertical 9:16 (Reels / TikTok / Shorts)

Video de motion graphics de 28.3 s, 1080×1920, 30 fps, H.264 + AAC. La música es original, sincronizada a 140 BPM.
Todo se genera con código. No usa imágenes, música ni personas de terceros.

## Entregables (`entregables/`)

| Archivo | Uso |
|---|---|
| `creatina-xs-final.mp4` | Video final con música original + diseño sonoro (−14 LUFS, estándar de redes). |
| `creatina-xs-sin-musica.mp4` | Mismo video, solo con efectos de sonido. Sirve para ponerle una pista de **Amway Signature Tracks** en el editor de la app. |
| `portada.jpg` | Portada / miniatura (frame del hook). |
| `caption.txt` | Texto de la publicación con divulgación, CTA, nota FDA y aviso de IA. |

## Estructura y hooks

| Tiempo | Escena | Función |
|---|---|---|
| 0.0–1.7 s | **ESTO NO ES / SOLO / CREATINA.** (golpes en cada beat + glitch) | Hook: rompe el patrón y abre un hueco de curiosidad desde el frame 0 |
| 1.7–3.4 s | Wipe "+" → **FÓRMULA DE TRIPLE ACCIÓN** + 3 chips | Respuesta rápida al hook |
| 3.4–6.0 s | **DROP** → producto / emblema + CREATINA+ XS™ | Presenta la marca en los primeros 3 s |
| 6.0–6.9 s | **MIRA LO QUE TRAE 👇** (tape-stop, la música se corta) | Re-hook para retener |
| 6.9–14.6 s | 5 g → +2 g → +772 mg (contadores, anillo HUD, cambio de color por ingrediente) | Prueba concreta, ritmo de 2.6 s por idea |
| 14.6–18.9 s | **DISEÑADO PARA IMPULSAR TUS ENTRENAMIENTOS…** | Afirmación aprobada (clímax emocional) |
| 18.9–22.3 s | SIN SABOR / SIN ENDULZAR / SIN AZÚCAR / SIN CAFEÍNA / APTO PARA VEGANOS → build + silencio | Ráfaga de beneficios + tensión |
| 22.3–24.9 s | **DROP 2**: producto + insignias 5 g / 2 g / 772 mg + 30 PORCIONES | Resumen visual |
| 24.9–28.3 s | **VISITA MI TIENDA / LINK EN MI BIO** (botón que late con el beat) + #IBOdeAmway | CTA. Cierra a negro para un loop limpio |

## Agregar la foto oficial del producto (muy recomendado)

Las reglas DCS (sección VIII, ejemplo "No permitido" a) **prohíben guardar o capturar imágenes de la página de producto**.
La foto debe salir del repositorio de descargas para IBO de Amway y usarse **sin editar**.

1. Descarga el packshot oficial de Creatina+ XS™ desde los recursos para IBO.
2. Guárdalo como `assets/packshot.png`. Si es PNG con fondo transparente, se muestra libre con sombra. Si tiene fondo blanco, se muestra en una tarjeta blanca. El motor lo detecta solo.
3. Vuelve a renderizar:

```bash
cd videos/creatina-xs
npm install            # fuentes (Anton, Archivo)
pip install scipy numpy
npm run audio          # genera out/mix.wav y out/mix_sfx_only.wav
npm run render         # ~4 min → out/creatina-xs-final.mp4 y out/creatina-xs-sin-musica.mp4
```

Sin `assets/packshot.png`, el video usa un emblema "+" 3D propio. No imita la marca de Amway y el video se puede publicar tal cual.

Para editar textos, cambia `src/copy.json` y vuelve a renderizar. Los tiempos y golpes están en `src/timeline.json`, compartido por el video y el audio.
Para ver una vista previa en el navegador, sirve la carpeta con `npx serve .` y abre `/src/index.html`.

## Checklist de cumplimiento (Estándares de comunicaciones digitales de Amway, EE. UU.)

- [x] **Afirmaciones textuales** de la página es_US del producto (artículo 128463), leídas el 20-nov-2026, sin modificar. La fuente de cada línea está en `src/copy.json`. (II)(B)(3)(b)
- [x] **Sin precios ni descuentos**. (II)(B)(1)(b)
- [x] **Divulgación IBO** `#IBOdeAmway` visible todo el video, grande en el cierre y en la primera línea del caption. (II)(B)(3)(d)(i), (II)(B)(3)(e)
- [x] **CTA permitido**: "Visita mi tienda / link en mi bio" (MyShop). (II)(B)(2)(a)
- [x] Nota **FDA (†)** junto a las afirmaciones de estructura/función y en el cierre.
- [x] **Sin personas generadas con IA**, sin imágenes de producto creadas o alteradas con IA, sin imitar la identidad visual de Amway. (VII)(B)(1)(f), ejemplos VII.C.2
- [x] **Aviso de IA** visible: "Video creado con ayuda de IA". (VII)(B)(3)(d)
- [x] **Música original** (sintetizada desde cero), sin canciones con licencia de terceros. Alternativa: Signature Tracks. (VIII)(B)(1)(c), (VIII)(B)(2)(e)
- [x] Sin antes/después, sin demostraciones de uso, sin productos ni marcas de terceros, sin testimonios. (II)(B)(1)(k)(l)
- [ ] Publicar **solo de forma orgánica** en cuentas que tú controlas. **No pagues para impulsar ni promocionar** el post y no lo subas a TikTok Shop ni a Marketplace. (II)(B)(1)(d)(e), (VI)(B)(1)
- [ ] Opcional: enviarlo a revisión a `bsm@amway.com` (nombre + número de IBO + video + uso previsto). (IV)(B)(2)(f), (IX)
