# Creatina+ XS™: promo vertical 9:16 (Reels / TikTok / Shorts)

Video de motion graphics de 28.3 s, 1080×1920, 30 fps, H.264 + AAC, editado a 140 BPM.
Los textos, animaciones y efectos se generan con código. Los fondos cinematográficos y la música se generaron en **Higgsfield**.
No usa personas, música con licencia de terceros ni imágenes de producto creadas con IA.

## Entregables (`entregables/`)

| Archivo | Uso |
|---|---|
| `creatina-xs-final.mp4` | Video final: voz en off (Marisol) + música de Higgsfield editada a la imagen + diseño sonoro (−14 LUFS, estándar de redes). |
| `creatina-xs-sin-musica.mp4` | Mismo video con **voz + efectos, sin música**. Sirve para ponerle una pista de **Amway Signature Tracks** en el editor de la app. |
| `portada.jpg` | Portada con el hook ("ESTO NO ES SOLO CREATINA."). |
| `portada-producto.jpg` | Portada alternativa con el producto y el nombre: mejor para la cuadrícula del perfil. |
| `caption.txt` | Texto de la publicación con divulgación, CTA, nota FDA y aviso de IA. |

## Recursos generados con Higgsfield (≈46 créditos)

| Archivo (`assets/hf/`) | Modelo | Dónde aparece |
|---|---|---|
| `powder.mp4`: polvo cristalino explotando | Kling 3.0 Pro, 5 s, 9:16 | Hook y escena de 5 g |
| `energy.mp4`: rayos de energía lima | Kling 3.0 Pro | Triple acción y lista "SIN…" |
| `gym.mp4`: disco de pesas + polvo de magnesia | Kling 3.0 Pro | Escena de 2 g HMB (con desenfoque: la IA inventó letras en el disco) |
| `water.mp4`: splash de agua cian | Kling 3.0 Pro | Escena de electrolitos |
| `gymwide.mp4`: gym vacío con haces de luz | Kling 3.0 Pro | Afirmación "Diseñado para…" |
| `music_a.mp3`: instrumental trap 140 BPM | ElevenLabs Music v2.5 | Banda sonora, reeditada con `audio/assemble_hf.py` |

La pista original trae un intro largo y un solo drop a los 13.8 s. `assemble_hf.py` la corta en límites de beat (misma posición dentro del compás)
para que su drop caiga en el hook, en el drop 1 y en el drop 2. También agrega el tape-stop, el break filtrado, el stutter, el silencio antes del drop 2 y un EQ para celulares.
La versión sintetizada 100% por código queda como `out/mix_synth.wav`.

## Voz en off

- **Voz fija de la serie:** Marisol (`text2speech_v2`, motor ElevenLabs en Higgsfield, `voice_id` en `src/vo.json`). Úsala en todos los videos para que tu contenido tenga una identidad sonora reconocible.
- **Guion:** `src/vo.json`, 11 frases. Cada una está anclada a un beat y tiene un límite de fin. `tts` es lo que se envía a la voz: así se escribe la pronunciación, como "Creatina plus, equis ese" o "hache eme be".
- **Regla de oro (DCS VII.B.1.f):** la voz de IA habla como **narrador en 3ª persona**, nunca como tú ni como un cliente ("yo la uso", "mi tienda"). El "VISITA MI TIENDA" se queda como texto en pantalla.
- **Mezcla automática** (`audio/assemble_hf.py`): recorta silencios y acelera hasta 1.3× (sin cambiar el tono) si una frase no cabe. Mientras habla la voz, baja la música −10 dB y los efectos −6 dB, para que la voz quede ≈ +8.5 dB por encima.
- **Cambiar una frase:** edita su `tts`, genérala en Higgsfield con la misma voz, guárdala como `voz/lineas/NN.mp3` y corre `npm run audio && npm run render`.

## Estructura y hooks

| Tiempo | Escena | Función |
|---|---|---|
| 0.0–1.7 s | **ESTO NO ES / SOLO / CREATINA.** (golpes en cada beat + glitch) | Hook: rompe el patrón y abre un hueco de curiosidad desde el frame 0 |
| 1.7–3.4 s | Wipe "+" → **FÓRMULA DE TRIPLE ACCIÓN** + 3 chips | Respuesta rápida al hook |
| 3.4–6.0 s | **DROP** → packshot oficial + CREATINA+ XS™ | Presenta producto y marca al inicio |
| 6.0–6.9 s | **MIRA LO QUE TRAE 👇** (tape-stop, la música se corta) | Re-hook para retener |
| 6.9–14.6 s | 5 g → +2 g → +772 mg (contadores, anillo HUD, cambio de color por ingrediente) | Prueba concreta, ritmo de 2.6 s por idea |
| 14.6–18.9 s | **DISEÑADO PARA IMPULSAR TUS ENTRENAMIENTOS…** | Afirmación aprobada (clímax emocional) |
| 18.9–22.3 s | SIN SABOR / SIN ENDULZAR / SIN AZÚCAR / SIN CAFEÍNA / APTO PARA VEGANOS → build + silencio | Ráfaga de beneficios + tensión |
| 22.3–24.9 s | **DROP 2**: packshot + insignias 5 g / 2 g / 772 mg (debajo, sin tapar la etiqueta) + 30 PORCIONES | Resumen visual |
| 24.9–28.3 s | Foto lifestyle + **VISITA MI TIENDA / LINK EN MI BIO** (botón que late con el beat) + #IBOdeAmway | CTA. Cierra a negro para un loop limpio |

## Fotos del producto

- `assets/packshot.png`: packshot oficial con fondo transparente (690×690). Aparece en el hero y en el payoff, a resolución nativa y **sin editar**: solo se escala y posiciona.
- `assets/lifestyle.png`: foto lifestyle oficial. Aparece en el CTA dentro de un marco, sin recortar ni retocar.

Si reemplazas estos archivos (por ejemplo, con versiones de mayor resolución del repositorio de descargas para IBO), vuelve a renderizar:

```bash
cd videos/creatina-xs
npm install            # fuentes (Anton, Archivo)
pip install scipy numpy
npm run audio          # SFX + música Higgsfield editada → out/mix.wav y out/mix_sfx_only.wav
npm run render         # ~4 min → out/creatina-xs-final.mp4 y out/creatina-xs-sin-musica.mp4
```

Si `packshot.png` es opaco (fondo blanco), el motor lo muestra en una tarjeta blanca. Si no existe, usa un emblema "+" propio.
Si `lifestyle.png` no existe, el CTA muestra el packshot.

> Fuente de las imágenes, DCS VIII: la sección (VIII)(B)(2)(f) acepta las páginas de producto de amway.com y el repositorio para IBO como fuentes aprobadas. Pero el ejemplo "No permitido" (VIII)(E)(1)(a) desaconseja guardarlas con clic derecho desde la página. Lo más seguro es usar las versiones del repositorio de descargas para IBO.

Para editar textos, cambia `src/copy.json` y vuelve a renderizar. Los tiempos y golpes están en `src/timeline.json`, compartido por el video y el audio.
Para ver una vista previa en el navegador, sirve la carpeta con `npx serve .` y abre `/src/index.html`.

## Checklist de cumplimiento (Estándares de comunicaciones digitales de Amway, EE. UU.)

- [x] **Afirmaciones textuales** de la página es_US del producto (artículo 128463), leídas el 20-nov-2026, sin modificar. La fuente de cada línea está en `src/copy.json`. (II)(B)(3)(b)
- [x] **Sin precios ni descuentos**. (II)(B)(1)(b)
- [x] **Divulgación IBO** `#IBOdeAmway` visible todo el video, grande en el cierre y en la primera línea del caption. (II)(B)(3)(d)(i), (II)(B)(3)(e)
- [x] **CTA permitido**: "Visita mi tienda / link en mi bio" (MyShop). (II)(B)(2)(a)
- [x] Nota **FDA (†)** junto a las afirmaciones de estructura/función y en el cierre.
- [x] **Sin personas generadas con IA**, sin imágenes de producto creadas o alteradas con IA, sin imitar la identidad visual de Amway. (VII)(B)(1)(f), ejemplos VII.C.2
- [x] **Aviso de IA** visible: "Video creado con ayuda de IA (fondos, música y voz generados con IA)", en pantalla y en el caption. (VII)(B)(3)(d)
- [x] **Voz de IA como narrador en 3ª persona** con frases aprobadas. No clona voces ni representa al IBO ni a clientes. (VII)(B)(1)(d)(f)
- [x] **Fondos generados con IA sin personas, manos, textos legibles ni producto**: no representan clientes, usuarios ni IBO, ni imitan imágenes de Amway. (VII)(B)(1)(f)
- [x] **Música generada para ti** en Higgsfield (ElevenLabs Music), no es una canción comercial de terceros. Revisa que tu plan de Higgsfield incluya uso comercial. Alternativa 100% segura: la versión sin música + Signature Tracks. (VIII)(B)(1)(c), (VIII)(B)(2)(e)
- [x] Sin antes/después, sin demostraciones de uso, sin productos ni marcas de terceros, sin testimonios. (II)(B)(1)(k)(l)
- [ ] Publicar **solo de forma orgánica** en cuentas que tú controlas. **No pagues para impulsar ni promocionar** el post y no lo subas a TikTok Shop ni a Marketplace. (II)(B)(1)(d)(e), (VI)(B)(1)
- [ ] Opcional: enviarlo a revisión a `bsm@amway.com` (nombre + número de IBO + video + uso previsto). (IV)(B)(2)(f), (IX)
