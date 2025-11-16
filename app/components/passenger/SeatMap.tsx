// components/passenger/SeatMap.tsx
'use client';

import { useState, useEffect } from 'react';
import { Trip } from '../../types';

interface Seat {
  id: number;
  number: number;
  row: number;
  col: number;
  available: boolean;
}

interface SeatMapProps {
  trip: Trip;
  selectedSeats: number[];
  onSeatSelect: (seatNumber: number) => void;
  heldSeats: number[];
}

interface BusLayout {
  rows: number;
  cols: number;
  aisleAfter: number;
}

export default function SeatMap({ trip, selectedSeats, onSeatSelect, heldSeats }: SeatMapProps) {
  const [seats, setSeats] = useState<Seat[][]>([]);

  useEffect(() => {
    if (trip?.bus?.layout) {
      try {
        const layout: BusLayout = JSON.parse(trip.bus.layout);
        setSeats(generateSeatMap(layout));
      } catch (error) {
        console.error('Error parsing bus layout:', error);
        // Fallback layout
        setSeats(generateSeatMap({ rows: 8, cols: 4, aisleAfter: 2 }));
      }
    }
  }, [trip]);

  const generateSeatMap = (layout: BusLayout): Seat[][] => {
    const seatMap: Seat[][] = [];
    let seatNumber = 1;
    
    for (let row = 0; row < layout.rows; row++) {
      const rowSeats: (Seat | null)[] = [];
      for (let col = 0; col < layout.cols; col++) {
        if (layout.aisleAfter === col) {
          rowSeats.push(null); // Aisle
        }
        const isAvailable = !heldSeats.includes(seatNumber);
        rowSeats.push({
          id: seatNumber,
          number: seatNumber,
          row: row + 1,
          col: col + 1,
          available: isAvailable,
        });
        seatNumber++;
      }
      seatMap.push(rowSeats as Seat[]);
    }
    return seatMap;
  };

  const getSeatStatus = (seat: Seat): 'available' | 'selected' | 'held' => {
    if (!seat.available) return 'held';
    if (selectedSeats.includes(seat.number)) return 'selected';
    return 'available';
  };

  const handleSeatClick = (seat: Seat): void => {
    if (seat.available) {
      onSeatSelect(seat.number);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold">Select Your Seats</h3>
        <p className="text-sm text-gray-600">Click on available seats to select</p>
      </div>

      <div className="flex justify-center">
        <div className="space-y-2">
          {seats.map((row, rowIndex) => (
            <div key={rowIndex} className="flex space-x-2">
              {row.map((seat, colIndex) => (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleSeatClick(seat)}
                  disabled={!seat.available}
                  className={`
                    w-8 h-8 rounded text-xs font-medium transition-colors
                    ${getSeatStatus(seat) === 'selected' ? 'bg-blue-600 text-white' : ''}
                    ${getSeatStatus(seat) === 'available' ? 'bg-green-200 hover:bg-green-300' : ''}
                    ${getSeatStatus(seat) === 'held' ? 'bg-red-200 cursor-not-allowed' : ''}
                  `}
                >
                  {seat.number}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center space-x-6 mt-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-200 rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-600 rounded"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-200 rounded"></div>
          <span>Occupied</span>
        </div>
      </div>
    </div>
  );
}