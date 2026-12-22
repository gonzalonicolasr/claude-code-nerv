#!/usr/bin/env bash
# Instala la estela: plugin del shell de Omarchy, aviso de clics de Hyprland y seguidor del cursor de Herdr.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

/usr/lib/qt6/bin/qsb --qt6 -o "$here/plugin/estela.frag.qsb" "$here/plugin/estela.frag"
install -Dm644 -t "$HOME/.config/omarchy/plugins/gon.nerv-estela" "$here"/plugin/*
install -Dm644 "$here/hypr/estela.lua" "$HOME/.config/hypr/estela.lua"
grep -q 'require("hypr.estela")' "$HOME/.config/hypr/hyprland.lua" ||
  printf '\n-- Estela NERV en cada clic (plugin gon.nerv-estela)\nrequire("hypr.estela")\n' >> "$HOME/.config/hypr/hyprland.lua"
install -Dm755 "$here/bin/nerv-estela-cursor" "$HOME/.local/bin/nerv-estela-cursor"
install -Dm644 "$here/systemd/nerv-estela-cursor.service" "$HOME/.config/systemd/user/nerv-estela-cursor.service"
omarchy plugin enable gon.nerv-estela || true
omarchy restart shell   # el shell guarda el QML en caché: sin esto sigue la versión vieja
systemctl --user daemon-reload
systemctl --user enable nerv-estela-cursor.service
systemctl --user restart nerv-estela-cursor.service
