import QtQuick

// Un trazo de goma + ráfaga de prev a cur (px de la pantalla).
ShaderEffect {
  id: fx
  readonly property real margen: 40
  property vector2d prev: Qt.vector2d(0, 0)
  property vector2d cur: Qt.vector2d(0, 0)
  property vector2d hs: Qt.vector2d(4, 8)
  property vector2d origen: Qt.vector2d(x, y)
  property vector2d tam: Qt.vector2d(width, height)
  property color tinte
  property real texto: 0
  property real t: 1

  function animar() { anim.restart() }
  // x donde va la punta de la goma al escribir (misma cuenta que estela.frag)
  function cola() { var s = Math.min(1, t / 0.4); return prev.x + (cur.x - prev.x) * s * s }

  x: Math.min(prev.x, cur.x) - margen
  y: Math.min(prev.y, cur.y) - margen
  width: Math.abs(prev.x - cur.x) + margen * 2
  height: Math.abs(prev.y - cur.y) + margen * 2
  visible: anim.running
  blending: true
  fragmentShader: Qt.resolvedUrl("estela.frag.qsb")

  NumberAnimation { id: anim; target: fx; property: "t"; from: 0; to: 0.52; duration: 520 }
}
