# NERV · Estela

La goma y la ráfaga del cursor de Ghostty (`nerv-trail.glsl`) en Herdr app: en cada clic (del clic anterior al nuevo) y al escribir.

- `hypr/estela.lua`: Hyprland avisa cada clic izquierdo sin consumirlo (evento `nerv-click,x,y`). `SOLO` limita las apps; vacío (`{}`) = todo el escritorio.
- `bin/nerv-estela-cursor`: servicio que sigue el cursor de texto de la terminal enfocada en Herdr (evento `nerv-cursor,…`). Mira con `hc attach --observe`, sin escribir ni redimensionar, y ubica la grilla con una captura de la ventana que no se guarda. Si el programa oculta el cursor, no hay goma. Prueba: `nerv-estela-cursor --self-test`.
- `plugin/`: servicio del shell de Omarchy que dibuja encima, sin tomar el mouse. Color y grosor del clic en `Service.qml`; duración y brillo en `estela.frag`.

Instalar o aplicar cambios: `./install.sh`.

Sacarla: `omarchy plugin disable gon.nerv-estela`, `systemctl --user disable --now nerv-estela-cursor` y borrar el `require("hypr.estela")` de `~/.config/hypr/hyprland.lua`.
