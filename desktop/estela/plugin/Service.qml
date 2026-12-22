import QtQuick
import Quickshell
import Quickshell.Hyprland
import Quickshell.Wayland
import qs.Commons

// Estela NERV en cada clic y al escribir. Hyprland manda "nerv-click,x,y" (ver
// hypr/estela.lua) y bin/nerv-estela-cursor manda "nerv-cursor,x0,y0,x1,y1,w,h".
Item {
  id: root

  property var shell: null
  property var manifest: null

  readonly property color tinte: "#9d6bff"   // el mismo del cursor de Ghostty
  readonly property real medioAncho: 5
  readonly property real medioAlto: 10

  property bool hayPrevio: false
  property point previo: Qt.point(0, 0)
  readonly property real largoCola: 8 // máximo de la goma al escribir, en letras
  signal clic(point desde, point hasta)
  signal cursor(point desde, point hasta, real ancho, real alto)

  Connections {
    target: Hyprland
    function onRawEvent(event) {
      if (event.name !== "custom") return
      var c = /^nerv-cursor,(-?\d+),(-?\d+),(-?\d+),(-?\d+),(\d+),(\d+)$/.exec(event.data)
      if (c) {
        if (Style.duration(100) !== 0)
{
          var w = Number(c[5]), h = Number(c[6])
          root.cursor(Qt.point(Number(c[1]) + w / 2, Number(c[2]) + h / 2), Qt.point(Number(c[3]) + w / 2, Number(c[4]) + h / 2), w, h)
        }
        return
      }
      var m = /^nerv-click,(-?\d+),(-?\d+)$/.exec(event.data)
      if (!m) return
      var p = Qt.point(Number(m[1]), Number(m[2]))
      var antes = Qt.point(root.previo.x, root.previo.y)   // copia: root.previo es una referencia viva
      var sirve = root.hayPrevio
      root.previo = p
      root.hayPrevio = true
      if (!sirve || Style.duration(100) === 0) return
      if (Math.hypot(p.x - antes.x, p.y - antes.y) < 4) return
      root.clic(antes, p)
    }
  }

  Variants {
    model: Quickshell.screens

    PanelWindow {
      id: win
      required property var modelData
      screen: modelData
      anchors { top: true; bottom: true; left: true; right: true }
      color: "transparent"
      mask: Region {}
      visible: false
      WlrLayershell.namespace: "nerv-estela"
      WlrLayershell.layer: WlrLayer.Overlay
      WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
      exclusionMode: ExclusionMode.Ignore

      Connections {
        target: root
        function onClic(desde, hasta) {
          win.lanzar(fxClic, desde, hasta)
        }
        function onCursor(desde, hasta, ancho, alto) {
          fxTexto.hs = Qt.vector2d(ancho / 2, alto / 2)
          var dx = hasta.x - desde.x
          var letra = Math.abs(hasta.y - desde.y) < alto / 2 && Math.abs(dx) <= ancho * 3.5
          // escribiendo de corrido la cola sigue desde donde venía, como goma, en vez de
          // volver a empezar en la letra anterior
          if (letra && fxTexto.visible && fxTexto.texto === 2) {
            var cola = fxTexto.cola() + win.modelData.x
            if (Math.abs(fxTexto.cur.y + win.modelData.y - desde.y) < 1 && (desde.x - cola) * dx > 0)
              desde = Qt.point(hasta.x - Math.sign(dx) * Math.min(Math.abs(hasta.x - cola), ancho * root.largoCola), desde.y)
          }
          fxTexto.texto = letra ? 2 : 1
          win.lanzar(fxTexto, desde, hasta)
        }
      }

      function lanzar(fx, desde, hasta) {
        var x = hasta.x - win.modelData.x, y = hasta.y - win.modelData.y
        if (x < 0 || y < 0 || x >= win.modelData.width || y >= win.modelData.height) return
        fx.prev = Qt.vector2d(desde.x - win.modelData.x, desde.y - win.modelData.y)
        fx.cur = Qt.vector2d(x, y)
        win.visible = true
        ocultar.restart()
        fx.animar()
      }

      // queda montada unos segundos para que el próximo clic salga sin demora
      Timer { id: ocultar; interval: 30000; onTriggered: win.visible = false }

      Estela { id: fxTexto; tinte: root.tinte; texto: 1 }
      Estela { id: fxClic; tinte: root.tinte; hs: Qt.vector2d(root.medioAncho, root.medioAlto) }
    }
  }
}
