import React, { useState } from 'react';
import { useCards, Card as CardModel } from "@/hooks/use-cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Edit2, Save, X, ChevronLeft, ChevronRight, Brush } from "lucide-react";
import Navigation from '@/components/Navigation';
import ContentWrapper from '@/components/ContentWrapper';

const ITEMS_PER_PAGE = 20;

const Manage = () => {
    const { cards, addCard, updateCard, deleteCard, deleteMultipleCards } = useCards();
    const [isAdding, setIsAdding] = useState(true);
    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [searchedWord, setsearchedWord] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);

    const [newCard, setNewCard] = useState({ word: '', meaning: '', context: '' });
    const [editCard, setEditCard] = useState<CardModel | null>(null);
    const [filteredCards, setfilteredCards] = useState<CardModel[]>([]);

    const handleAdd = () => {
        if (newCard.word && newCard.meaning) {
            addCard(newCard);
            setNewCard({ word: '', meaning: '', context: '' });
        }
    };

    const handleEditStart = (card: CardModel) => {
        setEditCard(card);
        setIsEditing(card.id);
    };

    const handleEditSave = () => {
        if (editCard) {
            updateCard(editCard);
            setIsEditing(null);
            setEditCard(null);
        }
    };

    const toggleSelect = (id: string) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleDeleteSelectedCards = () => {
        deleteMultipleCards(selectedIds);
        setSelectedIds([]);
    };

    const handleWriteSearchWords = (target: EventTarget & HTMLInputElement) => {
        const value = target.value;

        setsearchedWord(value);
        setCurrentPage(1);

        const cleanSearchWord = value.trim();
        
        const cleanTextFromSymbols = (value: string): string => {
            const cleanedInput = value.replace(/[^\p{L}\p{N}\s]/gu, "");
            return cleanedInput || ''
        }

        const filteredCardsList = cards.filter((card: CardModel) =>
            cleanTextFromSymbols(card.context).includes(cleanSearchWord) ||
            cleanTextFromSymbols(card.meaning).includes(cleanSearchWord) ||
            cleanTextFromSymbols(card.word).includes(cleanSearchWord)
        );
        setfilteredCards(filteredCardsList);
    };

    const allCards = searchedWord.length ? filteredCards : cards;
    const totalPages = Math.max(1, Math.ceil(allCards.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const cardsToDisplay = allCards.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);
    const displayCards = cards.length !== 0;

    return (
        <ContentWrapper>
            <Navigation isBar />

            <div className="flex gap-x-2 justify-between items-center w-full mb-4">
                <h1 className="text-3xl font-bold text-white">Manage Cards</h1>

                <div className="flex gap-x-2 content-between">
                    <Button disabled={!selectedIds.length} variant="destructive" onClick={handleDeleteSelectedCards}>
                        {selectedIds.length ? 'Delete Selected' : '0 Selected'}
                    </Button>

                    <Button variant="outline" className='w-10 sm:w-auto' onClick={() => setIsAdding(!isAdding)}>
                        <>
                            {isAdding ? <X className="text-xxl" /> : <Plus className="text-xxl" />}
                            <span className='hidden sm:block'>
                                {isAdding ? "Hide Form" : "Show Form"}
                            </span>
                        </>
                    </Button>
                </div>
            </div>

            {isAdding && (
                <Card className="w-full bg-slate-300 mb-4">
                    <CardHeader>
                        <CardTitle>New Card</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Word</Label>
                                <Input
                                    value={newCard.word}
                                    onChange={e => setNewCard({ ...newCard, word: e.target.value })}
                                    placeholder="A word..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Meaning</Label>
                                <Input
                                    value={newCard.meaning}
                                    onChange={e => setNewCard({ ...newCard, meaning: e.target.value })}
                                    placeholder="The meaning..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Context/Hint</Label>
                                <Input
                                    value={newCard.context}
                                    onChange={e => setNewCard({ ...newCard, context: e.target.value })}
                                    placeholder="A hint or context"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-2 pt-2">
                            <Button variant="secondary" className='bg-sky-600 hover:bg-sky-500 text-white' onClick={handleAdd}>Add Card</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className='mb-6 w-full flex justify-between items-center gap-x-2 sm:gap-x-4'>
                <div className='flex w-full gap-x-2 sm:gap-x-4 md:w-[66%]'>
                    <Input
                        value={searchedWord}
                        onChange={(e) => handleWriteSearchWords(e.target)}
                        placeholder="Search words..."
                    />

                    <Button disabled={!searchedWord} className='w-10 sm:w-auto bg-transparent text-white' variant='outline' onClick={() => { setsearchedWord(''); setCurrentPage(1); }}>
                        <Brush />
                        <span className='hidden sm:block'>Clear</span>
                    </Button>
                </div>

                {/* Pagination controls */}
                <div className='flex items-center gap-x-2 shrink-0'>
                    <Button
                        variant='outline'
                        size='icon'
                        onClick={() => setCurrentPage(p => p - 1)}
                        disabled={safePage <= 1}
                    >
                        <ChevronLeft className='w-4 h-4' />
                    </Button>
                    <span className='text-white text-sm whitespace-nowrap'>
                        {safePage} / {totalPages}
                    </span>
                    <Button
                        variant='outline'
                        size='icon'
                        onClick={() => setCurrentPage(p => p + 1)}
                        disabled={safePage >= totalPages}
                    >
                        <ChevronRight className='w-4 h-4' />
                    </Button>
                </div>
            </div>

            <div className="space-y-4 mb-4 w-full">
                {displayCards ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-2 gap-y-4">
                        {cardsToDisplay.map(card => (
                            <Card
                                key={card.id}
                                className={`h-fit ${selectedIds.includes(card.id) ? "bg-red-100" : ""}`}
                            >
                                <CardContent className="p-4 grid grid-cols-[auto_1fr_auto] gap-4">
                                    <Checkbox checked={selectedIds.includes(card.id)} onCheckedChange={() => toggleSelect(card.id)} />

                                    <div className="flex flex-col gap-2">
                                        <div className="font-bold text-xl break-words break-all">{card.word}</div>
                                        <div className='md:mt-1'>
                                            <div className="text-sm break-words break-all">{card.meaning}</div>
                                            <div className="text-sm text-muted-foreground italic break-words break-all">{card.context}</div>
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        {isEditing === card.id ? (
                                            <>
                                                <Button size="icon" variant="outline" onClick={handleEditSave}>
                                                    <Save className="w-4 h-4 text-green-600" />
                                                </Button>
                                                <Button size="icon" variant="outline" onClick={() => setIsEditing(null)}>
                                                    <X className="w-4 h-4 text-red-600" />
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Button size="icon" variant="ghost" onClick={() => handleEditStart(card)}>
                                                    <Edit2 className="w-4 h-4" />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteCard(card.id)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </CardContent>

                                {isEditing === card.id && (
                                    <div className="px-4 pb-4 space-y-3 border-t pt-4">
                                        <Input
                                            value={editCard?.word}
                                            onChange={e => setEditCard(prev => prev ? { ...prev, word: e.target.value } : null)}
                                            placeholder="Word"
                                        />
                                        <Input
                                            value={editCard?.meaning}
                                            onChange={e => setEditCard(prev => prev ? { ...prev, meaning: e.target.value } : null)}
                                            placeholder="Meaning"
                                        />
                                        <Input
                                            value={editCard?.context}
                                            onChange={e => setEditCard(prev => prev ? { ...prev, context: e.target.value } : null)}
                                            placeholder="Context"
                                        />
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center bg-slate-400 p-12 h-auto rounded-md">No cards found. Add your first card above!</div>
                )}
            </div>
        </ContentWrapper>
    );
};

export default Manage;