import { JSX, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase/config";
import { CardData, Game } from "../types";
import { normalizeGame, toFirestore } from "../utils/game";
import { CardEditor } from "../components/Edit/CardEditor";

type EditingCard = { categoryIndex: number; cardIndex: number };

export const EditGame = (): JSX.Element => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const [user, authLoading] = useAuthState(auth);

  const [game, setGame] = useState<Game | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditingCard | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!gameId || authLoading) return;
    if (!user) {
      setError("Du må være logget inn for å redigere.");
      return;
    }
    const load = async () => {
      try {
        const snapshot = await getDoc(doc(db, "games", gameId));
        if (!snapshot.exists()) {
          setError("Fant ikke spillet.");
          return;
        }
        const loaded = normalizeGame(snapshot.id, snapshot.data());
        if (loaded.userId && loaded.userId !== user.uid) {
          setError("Du har ikke tilgang til å redigere dette spillet.");
          return;
        }
        setGame(loaded);
      } catch (err) {
        console.error(err);
        setError("Kunne ikke laste spillet.");
      }
    };
    load();
  }, [gameId, user, authLoading]);

  const persist = async (updated: Game) => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "games", updated.id), toFirestore(updated));
      setDirty(false);
    } finally {
      setSaving(false);
    }
  };

  const updateName = (name: string) => {
    if (!game) return;
    setGame({ ...game, name });
    setDirty(true);
  };

  const updateCategoryName = (index: number, name: string) => {
    if (!game) return;
    const categories = game.categories.map((c, i) => (i === index ? { ...c, name } : c));
    setGame({ ...game, categories });
    setDirty(true);
  };

  const saveCard = async (card: CardData) => {
    if (!game || !editing) return;
    const categories = game.categories.map((category, ci) =>
      ci !== editing.categoryIndex
        ? category
        : {
            ...category,
            cards: category.cards.map((c, i) => (i === editing.cardIndex ? card : c)),
          }
    );
    const updated = { ...game, categories };
    await persist(updated);
    setGame(updated);
    setEditing(null);
  };

  if (error) {
    return (
      <div className="page-message">
        <p>{error}</p>
        <Link to="/">Tilbake til forsiden</Link>
      </div>
    );
  }

  if (!game || !user) {
    return <div className="page-message">Laster spill…</div>;
  }

  const editingCategory = editing ? game.categories[editing.categoryIndex] : null;
  const editingCard = editing && editingCategory ? editingCategory.cards[editing.cardIndex] : null;

  return (
    <div className="edit-game">
      <div className="edit-header">
        <label htmlFor="edit-game-name">Spillnavn</label>
        <input
          id="edit-game-name"
          type="text"
          value={game.name}
          onChange={(e) => updateName(e.target.value)}
        />
        <button
          className="btn-primary"
          onClick={() => persist(game)}
          disabled={saving || !dirty}
        >
          {saving ? "Lagrer…" : dirty ? "Lagre navn" : "Lagret"}
        </button>
        <button className="btn-secondary" onClick={() => navigate(`/play/${game.id}`)}>
          Spill
        </button>
      </div>

      <p className="card-editor-hint">
        Klikk på et kort for å legge inn spørsmål, svar og bilde/video (via URL). Kortene
        lagres med en gang.
      </p>

      <div className="edit-grid">
        {game.categories.map((category, ci) => (
          <div className="edit-category" key={category.id}>
            <input
              className="edit-category-name"
              type="text"
              value={category.name}
              onChange={(e) => updateCategoryName(ci, e.target.value)}
              placeholder={`Kategori ${ci + 1}`}
            />
            {category.cards.map((card, i) => (
              <button
                key={card.id}
                className={`edit-card${card.question || card.media ? " filled" : ""}`}
                onClick={() => setEditing({ categoryIndex: ci, cardIndex: i })}
              >
                <span className="edit-card-value">{card.value}$</span>
                <span className="edit-card-question">
                  {card.question || (card.media ? "" : "Tomt kort")}
                </span>
                {card.media && <span className="edit-card-badge">{card.media.type}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>

      {editingCard && editingCategory && (
        <CardEditor
          key={editingCard.id}
          card={editingCard}
          categoryName={editingCategory.name}
          onSave={saveCard}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
};
