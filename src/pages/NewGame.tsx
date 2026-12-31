import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config";
import { Category } from "../types";
import { createEmptyCards, newId } from "../utils/game";

export const NewGame = () => {
  const navigate = useNavigate();

  const [gameName, setGameName] = useState("");
  const [categories, setCategories] = useState<string[]>(["", "", "", "", ""]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateCategory = (index: number, value: string) => {
    const newCategories = [...categories];
    newCategories[index] = value;
    setCategories(newCategories);
  };

  const filledCategories = categories.map((c) => c.trim()).filter(Boolean);
  const isValid = gameName.trim().length > 0 && filledCategories.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const categoryObjects: Category[] = filledCategories.map((name) => ({
        id: newId(),
        name,
        cards: createEmptyCards(),
      }));

      const gameDocRef = await addDoc(collection(db, "games"), {
        name: gameName.trim(),
        categories: categoryObjects,
        userId: auth.currentUser?.uid,
      });

      navigate(`/edit/${gameDocRef.id}`);
    } catch (err) {
      console.error(err);
      setError("Kunne ikke lagre spillet.");
      setSaving(false);
    }
  };

  return (
    <form className="creation-container" onSubmit={handleSubmit}>
      <label htmlFor="game-name">Game Name</label>
      <input
        type="text"
        id="game-name"
        value={gameName}
        onChange={(e) => setGameName(e.target.value)}
      />
      <div className="new-categories">
        {categories.map((category, index) => (
          <div key={index}>
            <label htmlFor={`category-${index + 1}`}>Category {index + 1}</label>
            <input
              id={`category-${index + 1}`}
              type="text"
              value={category}
              onChange={(e) => updateCategory(index, e.target.value)}
            />
          </div>
        ))}
      </div>
      {!isValid && (
        <p className="card-editor-hint">Gi spillet et navn og minst én kategori.</p>
      )}
      {error && <p className="error-message">{error}</p>}
      <button type="submit" className="btn-primary" disabled={!isValid || saving}>
        {saving ? "Lagrer…" : "Ready"}
      </button>
    </form>
  );
};
