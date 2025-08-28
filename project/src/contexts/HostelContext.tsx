import React, { createContext, useContext, useEffect, useState } from 'react';
import { Room, Student, HostelContextType } from '../types';

const HostelContext = createContext<HostelContextType | undefined>(undefined);

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (context === undefined) {
    throw new Error('useHostel must be used within a HostelProvider');
  }
  return context;
};

// Initial room data
const initialRooms: Room[] = [
  { id: '1', number: '101', floor: 1, capacity: 3, occupancy: 2, students: ['1', '2'], amenities: ['WiFi', 'AC', 'Study Table'], isAvailable: true },
  { id: '2', number: '102', floor: 1, capacity: 3, occupancy: 3, students: ['3', '4', '5'], amenities: ['WiFi', 'Fan', 'Study Table'], isAvailable: false },
  { id: '3', number: '103', floor: 1, capacity: 3, occupancy: 1, students: ['6'], amenities: ['WiFi', 'AC', 'Study Table', 'Balcony'], isAvailable: true },
  { id: '4', number: '104', floor: 1, capacity: 3, occupancy: 0, students: [], amenities: ['WiFi', 'Fan', 'Study Table'], isAvailable: true },
  { id: '5', number: '201', floor: 2, capacity: 3, occupancy: 2, students: ['7', '8'], amenities: ['WiFi', 'AC', 'Study Table'], isAvailable: true },
  { id: '6', number: '202', floor: 2, capacity: 3, occupancy: 1, students: ['9'], amenities: ['WiFi', 'AC', 'Study Table', 'Balcony'], isAvailable: true },
  { id: '7', number: '203', floor: 2, capacity: 3, occupancy: 0, students: [], amenities: ['WiFi', 'Fan', 'Study Table'], isAvailable: true },
  { id: '8', number: '204', floor: 2, capacity: 3, occupancy: 3, students: ['10', '11', '12'], amenities: ['WiFi', 'AC', 'Study Table'], isAvailable: false },
];

export const HostelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    // Load rooms from localStorage or use initial data
    const savedRooms = localStorage.getItem('rooms');
    if (savedRooms) {
      setRooms(JSON.parse(savedRooms));
    } else {
      setRooms(initialRooms);
      localStorage.setItem('rooms', JSON.stringify(initialRooms));
    }

    // Load students
    const savedStudents = localStorage.getItem('students');
    if (savedStudents) {
      setStudents(JSON.parse(savedStudents));
    }
  }, []);

  const allocateRoom = (studentId: string, roomId: string): boolean => {
    const room = rooms.find(r => r.id === roomId);
    if (!room || room.occupancy >= room.capacity) {
      return false;
    }

    const updatedRooms = rooms.map(r => {
      if (r.id === roomId) {
        return {
          ...r,
          students: [...r.students, studentId],
          occupancy: r.occupancy + 1,
          isAvailable: r.occupancy + 1 < r.capacity
        };
      }
      return r;
    });

    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          roomNumber: room.number,
          allottedAt: new Date()
        };
      }
      return s;
    });

    setRooms(updatedRooms);
    setStudents(updatedStudents);
    localStorage.setItem('rooms', JSON.stringify(updatedRooms));
    localStorage.setItem('students', JSON.stringify(updatedStudents));
    return true;
  };

  const deallocateRoom = (studentId: string): boolean => {
    const student = students.find(s => s.id === studentId);
    if (!student || !student.roomNumber) {
      return false;
    }

    const room = rooms.find(r => r.number === student.roomNumber);
    if (!room) {
      return false;
    }

    const updatedRooms = rooms.map(r => {
      if (r.id === room.id) {
        return {
          ...r,
          students: r.students.filter(id => id !== studentId),
          occupancy: Math.max(0, r.occupancy - 1),
          isAvailable: true
        };
      }
      return r;
    });

    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        const { roomNumber, allottedAt, ...rest } = s;
        return rest;
      }
      return s;
    });

    setRooms(updatedRooms);
    setStudents(updatedStudents);
    localStorage.setItem('rooms', JSON.stringify(updatedRooms));
    localStorage.setItem('students', JSON.stringify(updatedStudents));
    return true;
  };

  const getAvailableRooms = (): Room[] => {
    return rooms.filter(room => room.isAvailable);
  };

  const getRoomByNumber = (roomNumber: string): Room | undefined => {
    return rooms.find(room => room.number === roomNumber);
  };

  return (
    <HostelContext.Provider value={{
      rooms,
      students,
      allocateRoom,
      deallocateRoom,
      getAvailableRooms,
      getRoomByNumber
    }}>
      {children}
    </HostelContext.Provider>
  );
};