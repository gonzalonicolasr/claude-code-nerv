-- Estela NERV: avisa cada clic izquierdo al plugin gon.nerv-estela sin consumirlo.
-- SOLO limita en qué apps se ve; vacío ({}) = en todo el escritorio.
local SOLO = { ["herdr-app"] = true }

hl.layer_rule({ match = { namespace = "^nerv-estela$" }, no_anim = true, animation = "none" })

hl.bind("mouse:272", function()
  local p = hl.get_cursor_pos()
  if not p then return end
  if next(SOLO) then
    local w = hl.get_active_window()
    if not w or not SOLO[w.class] then return end
    -- en el clic la ventana activa todavía es la anterior: vale solo si el puntero está adentro
    local x, y = p.x - w.at.x, p.y - w.at.y
    if x < 0 or y < 0 or x >= w.size.x or y >= w.size.y then return end
  end
  hl.dispatch(hl.dsp.event(string.format("nerv-click,%d,%d", math.floor(p.x), math.floor(p.y))))
end, { non_consuming = true, description = "Estela NERV del clic" })
