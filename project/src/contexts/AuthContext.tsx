import React, { createContext, useContext, useEffect, useState } from 'react';
import { Student, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);

  useEffect(() => {
    const savedStudent = localStorage.getItem('currentStudent');
    if (savedStudent) {
      setCurrentStudent(JSON.parse(savedStudent));
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find((s: Student) => s.email === email && s.password === password);
    
    if (student) {
      setCurrentStudent(student);
      localStorage.setItem('currentStudent', JSON.stringify(student));
      return true;
    }
    return false;
  };

  const register = async (studentData: Omit<Student, 'id'>): Promise<boolean> => {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    
    // Check if email or student ID already exists
    const existingStudent = students.find((s: Student) => 
      s.email === studentData.email || s.studentId === studentData.studentId
    );
    
    if (existingStudent) {
      return false;
    }

    const newStudent: Student = {
      ...studentData,
      id: Date.now().toString(),
    };

    students.push(newStudent);
    localStorage.setItem('students', JSON.stringify(students));
    return true;
  };

  const logout = () => {
    setCurrentStudent(null);
    localStorage.removeItem('currentStudent');
  };

  const updateStudent = (student: Student) => {
    setCurrentStudent(student);
    localStorage.setItem('currentStudent', JSON.stringify(student));
    
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const updatedStudents = students.map((s: Student) => 
      s.id === student.id ? student : s
    );
    localStorage.setItem('students', JSON.stringify(updatedStudents));
  };

  return (
    <AuthContext.Provider value={{
      currentStudent,
      login,
      register,
      logout,
      updateStudent
    }}>
      {children}
    </AuthContext.Provider>
  );
};