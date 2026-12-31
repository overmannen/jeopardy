import { JSX, useState } from "react";
import ReactDOM from "react-dom";
import { CardData, Media } from "../../types";
import { MediaView } from "../Game/MediaView";
import { detectMediaTypeFromUrl, parseMediaUrl } from "../../utils/media";

type CardEditorProps = {
  card: CardData;
  categoryName: string;
  onSave: (card: CardData) => Promise<void>;
  onCancel: () => void;
};

export const CardEditor = ({
  card,
  categoryName,
  onSave,
  onCancel,
}: CardEditorProps): JSX.Element => {
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);
  const [media, setMedia] = useState<Media | null>(card.media ?? null);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleUrl = () => {
    if (!urlInput.trim()) return;
    const result = parseMediaUrl(urlInput);
    if (!result.ok) {
      setError(result.error);
      setNote(null);
      return;
    }
    setError(null);
    setNote(result.note ?? null);
    setMedia({ type: detectMediaTypeFromUrl(result.url), url: result.url });
    setUrlInput("");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ ...card, question, answer, media });
    } catch (err) {
      console.error(err);
      setError("Kunne ikke lagre kortet.");
      setSaving(false);
    }
  };

  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal-content card-editor">
        <h4>
          {categoryName || "Kategori"} – {card.value}$
        </h4>

        <label htmlFor="card-question">Spørsmål</label>
        <textarea
          id="card-question"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <label htmlFor="card-answer">Svar</label>
        <textarea
          id="card-answer"
          rows={2}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />

        <label htmlFor="card-media-url">Bilde / video</label>
        {media ? (
          <div className="card-editor-media">
            <MediaView
              media={media}
              className="card-editor-preview"
              onError={() => {
                setNote(null);
                setError(
                  "Lenken kunne ikke vises. Sjekk at den peker direkte til en bilde- eller videofil (f.eks. slutter på .jpg, .png eller .mp4). Noen nettsteder blokkerer også at bildene deres vises andre steder."
                );
              }}
            />
            <button
              type="button"
              className="close-button"
              onClick={() => {
                setMedia(null);
                setError(null);
                setNote(null);
              }}
            >
              Fjern media
            </button>
          </div>
        ) : (
          <p className="card-editor-hint">Ingen media lagt til.</p>
        )}

        <div className="card-editor-row">
          <input
            id="card-media-url"
            type="url"
            placeholder="Lim inn URL (bilde, video eller YouTube)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUrl()}
          />
          <button type="button" className="btn-primary" onClick={handleUrl}>
            Bruk URL
          </button>
        </div>

        {note && <p className="card-editor-note">{note}</p>}
        {error && <p className="error-message">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="add-button" onClick={handleSave} disabled={saving}>
            {saving ? "Lagrer…" : "Lagre kort"}
          </button>
          <button type="button" className="close-button" onClick={onCancel} disabled={saving}>
            Avbryt
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
