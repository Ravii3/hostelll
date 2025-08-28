export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  password: string;
  roomNumber?: string;
  allottedAt?: Date;
}

export interface Room {
  id: string;
  number: string;
  floor: number;
  capacity: number;
  occupancy: number;
  students: string[];
  amenities: string[];
  isAvailable: boolean;
}

export interface AuthContextType {
  currentStudent: Student | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (student: Omit<Student, 'id'>) => Promise<boolean>;
  logout: () => void;
  updateStudent: (student: Student) => void;
}

export interface HostelContextType {
  rooms: Room[];
  students: Student[];
  allocateRoom: (studentId: string, roomId: string) => boolean;
  deallocateRoom: (studentId: string) => boolean;
  getAvailableRooms: () => Room[];
  getRoomByNumber: (roomNumber: string) => Room | undefined;
}