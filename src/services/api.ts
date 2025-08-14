// src/services/api.ts
import axios from 'axios';

// Types
export interface Student {
    id: number;
    name: string;
    age: number;
    grade: string;
    email?: string;
    createdDate: string;
    updatedDate: string;
}

export interface StudentCreateRequest {
    name: string;
    age: number;
    grade: string;
    email?: string;
}

export interface StudentUpdateRequest {
    name: string;
    age: number;
    grade: string;
    email?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    errors?: string[];
}

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5190';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// API Methods
export const studentApi = {
    // Get all students
    getAll: async (): Promise<Student[]> => {
        try {
            const response = await api.get<ApiResponse<Student[]>>('/api/students');
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching students:', error);
            throw error;
        }
    },

    // Get student by ID
    getById: async (id: number): Promise<Student | null> => {
        try {
            const response = await api.get<ApiResponse<Student>>(`/api/students/${id}`);
            return response.data.data || null;
        } catch (error) {
            console.error(`Error fetching student with ID ${id}:`, error);
            throw error;
        }
    },

    // Create new student
    create: async (student: StudentCreateRequest): Promise<Student> => {
        try {
            const response = await api.post<ApiResponse<Student>>('/api/students', student);
            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to create student');
            }
            return response.data.data!;
        } catch (error) {
            console.error('Error creating student:', error);
            throw error;
        }
    },

    // Update existing student
    update: async (id: number, student: StudentUpdateRequest): Promise<Student> => {
        try {
            const response = await api.put<ApiResponse<Student>>(`/api/students/${id}`, student);
            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to update student');
            }
            return response.data.data!;
        } catch (error) {
            console.error(`Error updating student with ID ${id}:`, error);
            throw error;
        }
    },

    // Delete student
    delete: async (id: number): Promise<void> => {

        try {
            const response = await api.delete<ApiResponse<any>>(`/api/students/${id}`);
            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to delete student');
            }
        } catch (error) {
            console.error(`Error deleting student with ID ${id}:`, error);
            throw error;
        }
    },
};