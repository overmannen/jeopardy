import { MediaType } from "../types";

export const getYoutubeId = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1) || null;
    }
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
};

export const detectMediaTypeFromUrl = (url: string): MediaType => {
  if (getYoutubeId(url)) return "youtube";
  const path = url.split("?")[0].toLowerCase();
  if (/\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(path)) return "video";
  return "image";
};

export type ParsedMediaUrl =
  | { ok: true; url: string; note?: string }
  | { ok: false; error: string };

const isGoogleHost = (host: string) =>
  /(^|\.)google\.[a-z.]+$/.test(host.replace(/^www\./, ""));

/**
 * Turns share links from common hosting services into direct file links.
 * Returns null when the URL is not from one of these services.
 */
const convertShareLink = (parsed: URL): ParsedMediaUrl | null => {
  const host = parsed.hostname.replace(/^www\./, "");

  // Google Drive: /file/d/<id>/view, /open?id=<id>, /uc?id=<id>
  if (host === "drive.google.com") {
    const id =
      parsed.pathname.match(/^\/file\/d\/([^/]+)/)?.[1] ?? parsed.searchParams.get("id");
    if (!id) {
      return {
        ok: false,
        error:
          "Fant ikke fil-ID i Google Drive-lenken. Høyreklikk på filen i Drive → Del → Kopier link.",
      };
    }
    return {
      ok: true,
      url: `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w2000`,
      note:
        "Gjorde om Google Drive-lenken til en direkte bildelenke. Husk at filen må være delt med «Alle som har linken». Videoer fra Drive støttes ikke – bruk YouTube for video.",
    };
  }

  // Dropbox: ?dl=0 shows a web page; raw=1 serves the file itself.
  if (host === "dropbox.com" && !parsed.searchParams.has("raw")) {
    const direct = new URL(parsed.toString());
    direct.searchParams.delete("dl");
    direct.searchParams.set("raw", "1");
    return {
      ok: true,
      url: direct.toString(),
      note: "Gjorde om Dropbox-lenken til en direkte fil-lenke.",
    };
  }

  // Imgur
  if (host === "imgur.com" || host === "m.imgur.com") {
    if (/^\/(a|gallery|t)\//.test(parsed.pathname)) {
      return {
        ok: false,
        error:
          "Dette er et Imgur-album. Åpne bildet, høyreklikk og velg «Kopier bildeadresse» (lenken skal starte med https://i.imgur.com/).",
      };
    }
    const id = parsed.pathname.match(/^\/([a-zA-Z0-9]+)(\.[a-z0-9]+)?$/)?.[1];
    if (id) {
      return {
        ok: true,
        url: `https://i.imgur.com/${id}.jpg`,
        note: "Gjorde om Imgur-lenken til en direkte bildelenke.",
      };
    }
  }

  // Imgur .gifv is a web page; the matching .mp4 is the actual video.
  if (host === "i.imgur.com" && parsed.pathname.endsWith(".gifv")) {
    return {
      ok: true,
      url: `https://i.imgur.com${parsed.pathname.replace(/\.gifv$/, ".mp4")}`,
      note: "Gjorde om Imgur-.gifv til video (.mp4).",
    };
  }

  return null;
};

/**
 * Validates a pasted media URL and turns common "wrong" links into direct ones.
 * Google Images links point to a Google page, not the image. For google.com/imgres the
 * real image address is in the imgurl parameter, so it is pulled out of it. Other Google
 * links (google.com/url?url=… points to the source web page) are rejected.
 * Share links from Google Drive, Dropbox and Imgur are converted to direct links.
 */
export const parseMediaUrl = (input: string): ParsedMediaUrl => {
  const trimmed = input.trim();

  if (trimmed.toLowerCase().startsWith("data:")) {
    return {
      ok: false,
      error:
        "Dette er et innebygd bilde (data:), ikke en lenke. Åpne bildet på nettsiden det kommer fra, høyreklikk og velg «Kopier bildeadresse».",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Ugyldig URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "URL-en må starte med https://" };
  }

  const converted = convertShareLink(parsed);
  if (converted) return converted;

  if (isGoogleHost(parsed.hostname)) {
    const inner =
      parsed.pathname === "/imgres" ? parsed.searchParams.get("imgurl") : null;

    if (inner) {
      const result = parseMediaUrl(inner);
      return result.ok
        ? { ok: true, url: result.url, note: "Hentet den direkte bildeadressen fra Google-lenken." }
        : result;
    }

    return {
      ok: false,
      error:
        "Dette er en lenke til en Google-side, ikke til selve bildet. Høyreklikk på bildet og velg «Kopier bildeadresse».",
    };
  }

  return { ok: true, url: parsed.toString() };
};
