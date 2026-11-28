// Einstellungen für die öffentliche Webseite (index.html).
// Für die öffentliche Rangliste: Supabase-Projekt anlegen, supabase/setup.sql ausführen
// und hier die Projekt-URL und den "anon public" Schlüssel eintragen (der darf öffentlich sein).
// Leer lassen = Rangliste nur auf dem eigenen Gerät.
window.VOLLGAS_CONFIG = {
  supabaseUrl: "",   // z. B. "https://abcdefgh.supabase.co"
  supabaseKey: "",   // "anon public" key aus Project Settings → API
  publicUrl: "https://antid0te-arch.github.io/german-krillion/"      // eure Adresse, erscheint im Teilen-Text, z. B. "https://name.github.io/vollgas"
};
