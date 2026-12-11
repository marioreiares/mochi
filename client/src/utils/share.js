// Comparte la URL pública del perfil con el menú del sistema o, si no existe, la copia al portapapeles
export async function shareProfile(profile) {
  const url = `${window.location.origin}/${encodeURIComponent(profile?.username || "")}`;
  try {
    if (navigator.share) await navigator.share({ title: profile?.name || profile?.username, url });
    else await navigator.clipboard.writeText(url);
  } catch {
    // El usuario canceló el menú de compartir
  }
}
