import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { useCards, Card as CardType } from "@/hooks/use-cards";
import PracticeCanvas from "@/components/PracticeCanvas";
import { Eye, EyeOff, BookA, BookAudio, Text } from "lucide-react";
import Navigation from '@/components/Navigation';
import ContentWrapper from '@/components/ContentWrapper';
import NoCardsFound from './NoCardsFound';
import WordCard from './WordCard';

const Practice = () => {
    const { cards, isLoaded, saveToggleMode, toggleMode, fingerDraw, saveToggleDrawMode } = useCards();
    const [currentIndex, setCurrentIndex] = useState<number>(-1);
    const [showMeaning, setShowMeaning] = useState(false);
    const [deck, setDeck] = useState<number[]>([]);

    useEffect(() => {
        if (isLoaded && cards.length > 0) {
            const initialDeck = [...cards.keys()];
            setDeck(initialDeck);
            setCurrentIndex(0);
            shuffleDeck();
        }
    }, [isLoaded, cards]);

    const nextCard = () => {
        if (deck.length === 0) return;
        let nextIdx = currentIndex + 1;
        if (nextIdx >= deck.length) {
            const newDeck = [...cards.keys()].sort(() => Math.random() - 0.5);
            setDeck(newDeck);
            nextIdx = 0;
        }
        setCurrentIndex(nextIdx);
        setShowMeaning(false);
    };

    const shuffleDeck = () => {
        const newDeck = [...cards.keys()];
        for (let i = newDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
        }
        setDeck(newDeck);
        setCurrentIndex(0);
        setShowMeaning(false);
    };

    const toggleShowMeaningFirst = () => {
        if (toggleMode < 2) {
            saveToggleMode(toggleMode + 1)
        }
        else {
            saveToggleMode(0)
        }
    }
    
    const CorrectIcon = [
        <BookA />,
        <BookAudio />,
        <Text />,
    ]

    const currentCard = deck[currentIndex] !== undefined ? cards[deck[currentIndex]] : null;

    if (!isLoaded) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

    const togglerForInfoType =  <Button 
                                    className='w-1/4'
                                    variant='outline'
                                    aria-label='Switch Places Meaning and Word'
                                    onClick={toggleShowMeaningFirst}
                                    size='sm'>
                                        {CorrectIcon[toggleMode]}
                                </Button>
    const showAnswer =  <Button 
                            className='w-1/4 md:w-1/3'
                            title={showMeaning ? "Hide Meaning" : "Show Meaning"} 
                            variant="secondary" 
                            size='sm' 
                            onClick={() => setShowMeaning(!showMeaning)}>
                            {showMeaning ? <EyeOff /> : <Eye />}
                        </Button>

    return (
        <ContentWrapper>
            <Navigation isBar />

            <div className="flex w-full justify-between items-center mb-4 md:mb-8 gap-x-2">
                <h1 className="text-3xl font-bold text-white">Practice</h1>
                <div className="text-sm text-slate-300 mt-2">
                    {cards.length > 0 ? `${currentIndex + 1} / ${cards.length}` : 'No cards available'}
                </div>
            </div>

            {cards.length === 0 ?
                (<NoCardsFound />)
                :
                (<div className="grid md:grid-cols-2 gap-6 w-full">
                    <WordCard card={currentCard} showMeaning={showMeaning} showMeaningFirst={toggleMode} />

                    <div className='grid gap-y-4'>
                        <PracticeCanvas 
                            nextCard={nextCard} 
                            shuffleDeck={shuffleDeck} 
                            canClickNext={deck.length} 
                            fingerDraw={fingerDraw}
                            saveToggleDrawMode={saveToggleDrawMode}
                            togglerForInfoType={togglerForInfoType}
                            showAnswer={showAnswer}
                        />
                    </div>
                </div>
            )}
        </ContentWrapper>
    );
};

export default Practice;
