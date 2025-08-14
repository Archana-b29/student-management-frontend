/* eslint-disable @typescript-eslint/no-unused-vars */
// src/components/StudentForm.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Student, StudentCreateRequest, StudentUpdateRequest, studentApi } from '../services/api';
import LoadingSpinner from './LoadingSpinner';

interface FormData {
    name: string;
    age: string;
    grade: string;
    email: string;
}

interface FormErrors {
    name?: string;
    age?: string;
    grade?: string;
    email?: string;
}

const StudentForm: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [formData, setFormData] = useState<FormData>({
        name: '',
        age: '',
        grade: '',
        email: ''
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        if (isEditing && id) {
            fetchStudent(parseInt(id));
        }
    }, [id, isEditing]);

    const fetchStudent = async (studentId: number) => {
        try {
            setLoading(true);
            setFetchError(null);
            const student = await studentApi.getById(studentId);
            if (student) {
                setFormData({
                    name: student.name,
                    age: student.age.toString(),
                    grade: student.grade,
                    email: student.email || ''
                });
            } else {
                setFetchError('Student not found');
            }
        } catch (err) {
            setFetchError('Failed to fetch student details');
            console.error('Error fetching student:', err);
        } finally {
            setLoading(false);
        }
    };

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Name validation
        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        } else if (formData.name.length > 100) {
            newErrors.name = 'Name cannot exceed 100 characters';
        }

        // Age validation
        const age = parseInt(formData.age);
        if (!formData.age.trim()) {
            newErrors.age = 'Age is required';
        } else if (isNaN(age) || age < 16 || age > 100) {
            newErrors.age = 'Age must be between 16 and 100';
        }

        // Grade validation
        if (!formData.grade.trim()) {
            newErrors.grade = 'Grade is required';
        } else if (formData.grade.length > 10) {
            newErrors.grade = 'Grade cannot exceed 10 characters';
        }

        // Email validation
        if (formData.email.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                newErrors.email = 'Please enter a valid email address';
            } else if (formData.email.length > 100) {
                newErrors.email = 'Email cannot exceed 100 characters';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user starts typing
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({
                ...prev,
                [name]: undefined
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            setSubmitting(true);

            const studentData = {
                name: formData.name.trim(),
                age: parseInt(formData.age),
                grade: formData.grade.trim(),
                email: formData.email.trim() || undefined
            };

            if (isEditing && id) {
                await studentApi.update(parseInt(id), studentData as StudentUpdateRequest);
            } else {
                await studentApi.create(studentData as StudentCreateRequest);
            }

            navigate('/students');
        } catch (err) {
            console.error('Error saving student:', err);
            setErrors({ name: 'Failed to save student. Please try again.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (fetchError) {
        return (
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="alert alert-danger">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        {fetchError}
                    </div>
                    <Link to="/students" className="btn btn-secondary">
                        <i className="fas fa-arrow-left me-2"></i>
                        Back to Students
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-8">
                <div className="card">
                    <div className="card-header">
                        <h4 className="mb-0">
                            <i className={`fas ${isEditing ? 'fa-edit' : 'fa-plus'} me-2`}></i>
                            {isEditing ? 'Edit Student' : 'Add New Student'}
                        </h4>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="name" className="form-label">
                                    Name <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter student name"
                                    disabled={submitting}
                                />
                                {errors.name && (
                                    <div className="invalid-feedback">{errors.name}</div>
                                )}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="age" className="form-label">
                                    Age <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="number"
                                    className={`form-control ${errors.age ? 'is-invalid' : ''}`}
                                    id="age"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    placeholder="Enter age (16-100)"
                                    min="16"
                                    max="100"
                                    disabled={submitting}
                                />
                                {errors.age && (
                                    <div className="invalid-feedback">{errors.age}</div>
                                )}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="grade" className="form-label">
                                    Grade <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className={`form-control ${errors.grade ? 'is-invalid' : ''}`}
                                    id="grade"
                                    name="grade"
                                    value={formData.grade}
                                    onChange={handleInputChange}
                                    placeholder="Enter grade (e.g., A, B+, C-)"
                                    disabled={submitting}
                                />
                                {errors.grade && (
                                    <div className="invalid-feedback">{errors.grade}</div>
                                )}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="email" className="form-label">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter email address (optional)"
                                    disabled={submitting}
                                />
                                {errors.email && (
                                    <div className="invalid-feedback">{errors.email}</div>
                                )}
                            </div>

                            <div className="d-flex gap-2">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            {isEditing ? 'Updating...' : 'Creating...'}
                                        </>
                                    ) : (
                                        <>
                                            <i className={`fas ${isEditing ? 'fa-save' : 'fa-plus'} me-2`}></i>
                                            {isEditing ? 'Update Student' : 'Create Student'}
                                        </>
                                    )}
                                </button>

                                <Link
                                    to="/students"
                                    className="btn btn-secondary"
                                >
                                    <i className="fas fa-times me-2"></i>
                                    Cancel
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentForm;