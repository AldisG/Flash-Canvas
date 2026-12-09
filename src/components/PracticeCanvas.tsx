import React, { useRef, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Eraser, Shuffle, PenLine, Hand } from "lucide-react";
import { getStroke } from 'perfect-freehand';

type Props = {
    nextCard: () => void;
    showAnswer: React.ReactNode;
    togglerForInfoType: React.ReactNode;
    shuffleDeck: () => void;
    canClickNext: number;
    fingerDraw: boolean;
    saveToggleDrawMode: (mode: boolean) => void;
}

const getSvgPathFromStroke = (stroke: number[][]): string => {
    if (!stroke.length) return '';
    const d = stroke.reduce(
        (acc: (string | number)[], [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ['M', ...stroke[0], 'Q']
    );
    d.push('Z');
    return d.join(' ');
}

const PracticeCanvas = ({ nextCard, togglerForInfoType, showAnswer, shuffleDeck, canClickNext, fingerDraw, saveToggleDrawMode }: Props) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const [strokes, setStrokes] = useState<number[][][]>([]);
    const currentStroke = useRef<number[][]>([]);
    const activePointerId = useRef<number | null>(null);
    const [, forceUpdate] = useState(0);

    const isAllowedInput = (e: PointerEvent | React.PointerEvent<SVGSVGElement>): boolean => {
        if (!fingerDraw) return true;
        return e.pointerType === 'pen' || e.pointerType === 'mouse';
    };

    const getPoint = (e: PointerEvent): [number, number, number] => {
        const rect = svgRef.current!.getBoundingClientRect();
        const rawPressure = e.pressure ?? 0.5;
        const MIN_PRESSURE = 0.02;
        const boostedPressure = rawPressure < MIN_PRESSURE
            ? 0
            : Math.min(1, 0.3 + rawPressure * 0.9);
        return [e.clientX - rect.left, e.clientY - rect.top, boostedPressure];
    };

    const startDrawing = (e: React.PointerEvent<SVGSVGElement>) => {
        if (!isAllowedInput(e)) return;
        if (activePointerId.current !== null) return;
        activePointerId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        currentStroke.current = [getPoint(e.nativeEvent)];
        forceUpdate(n => n + 1);
    };

    const draw = (e: React.PointerEvent<SVGSVGElement>) => {
        if (e.pointerId !== activePointerId.current) return;
        if (!currentStroke.current.length) return;
        const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
        for (const ce of events) {
            currentStroke.current.push(getPoint(ce));
        }
        forceUpdate(n => n + 1);
    };

    const stopDrawing = (e: React.PointerEvent<SVGSVGElement>) => {
        if (e.pointerId !== activePointerId.current) return;
        const points = [...currentStroke.current];
        activePointerId.current = null;
        if (!points.length) return;
        currentStroke.current = [];
        setStrokes(prev => [...prev, points]);
        forceUpdate(n => n + 1);
    };

    const clearCanvas = () => {
        setStrokes([]);
        currentStroke.current = [];
        forceUpdate(n => n + 1);
    };

    const handleNextCardEmit = () => {
        clearCanvas();
        nextCard();
    };

    const handleClickShuffle = () => {
        clearCanvas();
        shuffleDeck();
    };

    const handleToggleDrawMode = () => {
        saveToggleDrawMode(!fingerDraw);
    }

    const disableNextBtn = canClickNext <= 0;

    const strokeOptions = { size: 6, thinning: 0.5, smoothing: 0.5, streamline: 0.5 };

    return (
        <div className="w-full">
            <div className={`flex items-center mb-2 gap-x-2 ${togglerForInfoType && 'justify-evenly'}`}>
                <Button
                    className='w-1/4 bg-transparent text-white'
                    variant="outline"
                    size='sm'
                    title='Erase board'
                    onClick={clearCanvas}>
                    <Eraser />
                </Button>
                <Button
                    className='w-1/4 bg-transparent text-white'
                    variant="outline"
                    title={fingerDraw ? 'Pen only (tap to allow finger)' : 'Finger allowed (tap for pen only)'}
                    size='sm'
                    onClick={handleToggleDrawMode}
                >
                    {fingerDraw ? <PenLine /> : <Hand />}
                </Button>
                <Button
                    className='w-1/4'
                    variant="outline"
                    title='Shuffle deck'
                    size='sm'
                    onClick={handleClickShuffle}>
                    <Shuffle />
                </Button>

                {togglerForInfoType}
            </div>

            <div className="border-2 border-dashed border-muted rounded-xl overflow-hidden bg-white mb-2">
                <svg
                    ref={svgRef}
                    onPointerDown={startDrawing}
                    onPointerMove={draw}
                    onPointerUp={stopDrawing}
                    onPointerCancel={stopDrawing}
                    onPointerLeave={stopDrawing}
                    style={{ touchAction: 'none', userSelect: 'none', display: 'block' }}
                    className="w-full h-[calc(45vh-4rem)] md:h-[calc(66vh-8rem+2px)] cursor-crosshair"
                >
                    {strokes.map((stroke, i) => (
                        <path
                            key={i}
                            d={getSvgPathFromStroke(getStroke(stroke, strokeOptions))}
                            fill="#333"
                        />
                    ))}
                    {currentStroke.current.length > 0 && (
                        <path
                            d={getSvgPathFromStroke(getStroke(currentStroke.current, strokeOptions))}
                            fill="#333"
                        />
                    )}
                </svg>
            </div>

            <div className="flex gap-2 mb-6 justify-end">
                {showAnswer}
                <Button
                    className='text-white bg-transparent w-1/4 md:w-1/3'
                    variant="outline"
                    size='sm'
                    title="Next Word"
                    disabled={disableNextBtn}
                    onClick={handleNextCardEmit}>
                    Next
                </Button>
            </div>
        </div>
    );
};

export default PracticeCanvas;
