import { useState, useEffect, SetStateAction } from 'react';
import { toast } from 'sonner';

export interface Card {
  id: string;
  word: string;
  meaning: string;
  context: string;
}

const STORAGE_KEY = 'language_learning_cards';
const TOGGLE_MODE_KEY = 'language_learning_toggle_mode';
const TOGGLE_DRAW_MODE_KEY = 'language_learning_draw_mode'

export const useCards = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [toggleMode, setToggleMode] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [fingerDraw, setFingerDraw] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setCards(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse cards", e);
      }
    }

    const drawMode = localStorage.getItem(TOGGLE_DRAW_MODE_KEY);
    if (drawMode) {
      setFingerDraw(JSON.parse(drawMode));
    }

    const savedMode = localStorage.getItem(TOGGLE_MODE_KEY);
    if (savedMode !== null) {
      const parsed = parseInt(savedMode, 10);
      if (!isNaN(parsed)) setToggleMode(parsed);
    }

    setIsLoaded(true);
  }, []);

  const saveCards = (newCards: Card[]) => {
    setCards(newCards);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCards));
  };

  const saveToggleMode = (mode: number) => {
    setToggleMode(mode);
    localStorage.setItem(TOGGLE_MODE_KEY, String(mode));
  };

  const saveToggleDrawMode = (mode: boolean) => {
    setFingerDraw(mode);
    localStorage.setItem(TOGGLE_DRAW_MODE_KEY, String(mode));
  }

  const addCard = (card: Omit<Card, 'id'>) => {
    const newCard = { ...card, id: crypto.randomUUID() };
    saveCards([...cards, newCard]);
    toast.success('Card added!');
  };

  const updateCard = (updatedCard: Card) => {
    saveCards(cards.map(c => (c.id === updatedCard.id ? updatedCard : c)));
    toast.success('Card updated!');
  };

  const deleteCard = (id: string) => {
    saveCards(cards.filter(c => c.id !== id));
    toast.warning('Card is deleted!');
  };

  const deleteMultipleCards = (ids: string[]) => {
    saveCards(cards.filter(c => !ids.includes(c.id)));
    toast.warning('Selected cards were deleted!');
  };

  const clearAllCards = () => {
    if (confirm("Are you sure you want to delete all cards? This cannot be undone.")) {
      saveCards([]);
      toast.warning('All cards were deleted!');
    }
  };

  type ToasterResponse = {
    type: "success" | "error";
    text: string;
  }
  const exportCards = (): ToasterResponse => {
    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) {
      return { type: "error", text: "No saved data found to export." }
    }

    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}`;

    link.href = url;
    link.download = `language_learning_cards-${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return { type: "success", text: "Data exported successfully." }
  };

  const isValidCardsData = (data: unknown): boolean => {
    return Array.isArray(data) && data.every(
      (card) => typeof card === "object" && card !== null
    );
  }

  const importCards = (e: React.ChangeEvent<HTMLInputElement>): ToasterResponse => {
    const file = e.target.files?.[0];

    if (!file) {
      return { type: "error", text: "No file selected." };
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        if (!isValidCardsData(parsed)) {
          return { type: "error", text: "Invalid data file. Import failed." };
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        setTimeout(() => window.location.reload(), 1000);
        return { type: "success", text: "Data imported successfully. Reloading..." };
      } catch (err) {
        return { type: "error", text: "Invalid JSON file. Import failed." };
      }
    };
    reader.onerror = () => {
      return { type: "error", text: "Could not read the file." };
    };
    reader.readAsText(file);

    // reset so selecting the same file again still fires onChange
    e.target.value = "";
  };

  // const importCards = (e: React.ChangeEvent<HTMLInputElement>): ToasterResponse => {
  //   const file = e.target.files?.[0];
  //   if (!file) return { type: "error", text: "No file selected." };

  //   const reader = new FileReader();
  //   reader.onload = async (event) => {
  //     try {
  //       const text = event.target?.result as string;
  //       const parsed = JSON.parse(text);
  //       if (!importCards(parsed)) {
  //         return { type: "error", text: "Invalid data file. Import failed." };
  //       }

  //       setTimeout(() => window.location.reload(), 1000);
  //       return { type: "success", text: "Data imported successfully. Reloading..." };
  //     } catch (err) {
  //       return { type: "error", text: "Invalid JSON file. Import failed." };
  //     }
  //   };
  //   reader.onerror = () => {
  //     return { type: "error", text: "Could not read the file." };
  //   };
  //   reader.readAsText(file);

  //   // reset so selecting the same file again still fires onChange
  //   e.target.value = ""; // might need a return string here
  // }

  return {
    cards,
    isLoaded,
    toggleMode,
    fingerDraw,
    addCard,
    updateCard,
    deleteCard,
    deleteMultipleCards,
    clearAllCards,
    saveToggleMode,
    saveToggleDrawMode,
    exportCards,
    importCards
  };
};