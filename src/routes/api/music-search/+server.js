import { json } from "@sveltejs/kit";

export async function GET({ url }) {
  const term = url.searchParams.get("q")?.trim();
  if (!term || term.length < 3) return json({ results: [] });

  const apiUrl = new URL("https://itunes.apple.com/search");
  apiUrl.searchParams.set("term", term);
  apiUrl.searchParams.set("entity", "song");
  apiUrl.searchParams.set("limit", "");
  apiUrl.searchParams.set("country", "ID");

  try {
    const res = await fetch(apiUrl);
    if (!res.ok) return json({ results: [] });

    const data = await res.json();
    const results = (data.results ?? []).map((r) => ({
      trackId: r.trackId,
      title: r.trackName,
      artist: r.artistName,
      cover: r.artworkUrl100?.replace("100x100", "300x300") ?? null,
      previewUrl: r.previewUrl ?? null,
    }));

    return json({ results });
  } catch {
    return json({ results: [] });
  }
}
