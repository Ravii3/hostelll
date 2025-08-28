import React from 'react';
import { Room } from '../../types';
import { Users, Wifi, Wind, Thermometer, Eye, MapPin } from 'lucide-react';

interface RoomCardProps {
  room: Room;
  onAllocate?: (roomId: string) => void;
  canAllocate?: boolean;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onAllocate, canAllocate }) => {
  const occupancyPercentage = (room.occupancy / room.capacity) * 100;
  
  const getOccupancyColor = () => {
    if (occupancyPercentage === 0) return 'bg-gray-200';
    if (occupancyPercentage < 50) return 'bg-green-500';
    if (occupancyPercentage < 100) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi': return <Wifi className="h-3 w-3" />;
      case 'ac': return <Thermometer className="h-3 w-3" />;
      case 'fan': return <Wind className="h-3 w-3" />;
      case 'balcony': return <Eye className="h-3 w-3" />;
      default: return <MapPin className="h-3 w-3" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Room {room.number}</h3>
          <p className="text-sm text-gray-500">Floor {room.floor}</p>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          room.isAvailable 
            ? 'bg-green-100 text-green-700' 
            : 'bg-red-100 text-red-700'
        }`}>
          {room.isAvailable ? 'Available' : 'Full'}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>Occupancy</span>
          </span>
          <span className="text-sm font-medium text-gray-900">
            {room.occupancy}/{room.capacity}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getOccupancyColor()}`}
            style={{ width: `${occupancyPercentage}%` }}
          />
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Amenities</h4>
        <div className="flex flex-wrap gap-1">
          {room.amenities.map((amenity, index) => (
            <span
              key={index}
              className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
            >
              {getAmenityIcon(amenity)}
              <span>{amenity}</span>
            </span>
          ))}
        </div>
      </div>

      {canAllocate && room.isAvailable && onAllocate && (
        <button
          onClick={() => onAllocate(room.id)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
        >
          Request This Room
        </button>
      )}
    </div>
  );
};