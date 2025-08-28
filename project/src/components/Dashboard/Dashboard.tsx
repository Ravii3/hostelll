import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useHostel } from '../../contexts/HostelContext';
import { RoomCard } from './RoomCard';
import { Header } from './Header';
import { Search, Filter, CheckCircle, AlertCircle, Home, Users } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentStudent, updateStudent } = useAuth();
  const { rooms, allocateRoom, deallocateRoom, getAvailableRooms } = useHostel();
  const [searchTerm, setSearchTerm] = useState('');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filteredRooms, setFilteredRooms] = useState(rooms);

  useEffect(() => {
    let filtered = rooms;
    
    if (searchTerm) {
      filtered = filtered.filter(room => 
        room.number.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (floorFilter !== 'all') {
      filtered = filtered.filter(room => room.floor === parseInt(floorFilter));
    }
    
    setFilteredRooms(filtered);
  }, [rooms, searchTerm, floorFilter]);

  const handleRoomAllocation = (roomId: string) => {
    if (!currentStudent) return;

    if (currentStudent.roomNumber) {
      setMessage({ type: 'error', text: 'You already have a room allocated!' });
      return;
    }

    const success = allocateRoom(currentStudent.id, roomId);
    if (success) {
      const room = rooms.find(r => r.id === roomId);
      const updatedStudent = {
        ...currentStudent,
        roomNumber: room?.number,
        allottedAt: new Date()
      };
      updateStudent(updatedStudent);
      setMessage({ type: 'success', text: `Room ${room?.number} allocated successfully!` });
    } else {
      setMessage({ type: 'error', text: 'Failed to allocate room. Room may be full.' });
    }

    setTimeout(() => setMessage(null), 5000);
  };

  const handleRoomDeallocation = () => {
    if (!currentStudent || !currentStudent.roomNumber) return;

    const success = deallocateRoom(currentStudent.id);
    if (success) {
      const { roomNumber, allottedAt, ...updatedStudent } = currentStudent;
      updateStudent(updatedStudent);
      setMessage({ type: 'success', text: 'Room deallocated successfully!' });
    } else {
      setMessage({ type: 'error', text: 'Failed to deallocate room.' });
    }

    setTimeout(() => setMessage(null), 5000);
  };

  const availableRooms = getAvailableRooms();
  const currentRoom = currentStudent?.roomNumber 
    ? rooms.find(r => r.number === currentStudent.roomNumber)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Current Allocation Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Home className="h-5 w-5" />
            <span>Your Room Status</span>
          </h2>
          
          {currentStudent?.roomNumber ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    Room {currentStudent.roomNumber} Allocated
                  </p>
                  <p className="text-sm text-gray-500">
                    {currentRoom && (
                      <>
                        Floor {currentRoom.floor} • {currentRoom.occupancy}/{currentRoom.capacity} occupied
                      </>
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={handleRoomDeallocation}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Vacate Room
              </button>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Room Allocated</h3>
              <p className="text-gray-500 mb-4">Browse available rooms below to request allocation</p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <span className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{availableRooms.length} rooms available</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by room number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="sm:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={floorFilter}
                  onChange={(e) => setFloorFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                >
                  <option value="all">All Floors</option>
                  <option value="1">Floor 1</option>
                  <option value="2">Floor 2</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Room Grid */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentStudent?.roomNumber ? 'All Rooms' : 'Available Rooms'}
          </h2>
          
          {filteredRooms.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onAllocate={handleRoomAllocation}
                  canAllocate={!currentStudent?.roomNumber}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};