// src/components/StudentList.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Student, studentApi } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import ConfirmModal from './ConfirmModal';

const StudentList: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await studentApi.getAll();
            setStudents(data);
        } catch (err) {
            setError('Failed to fetch students. Please try again.');
            console.error('Error fetching students:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClick = (student: Student) => {
        setStudentToDelete(student);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!studentToDelete) return;

        try {
            setDeleting(true);
            await studentApi.delete(studentToDelete.id);
            setStudents(students.filter(s => s.id !== studentToDelete.id));
            setDeleteModalOpen(false);
            setStudentToDelete(null);
        } catch (err) {
            setError('Failed to delete student. Please try again.');
            console.error('Error deleting student:', err);
        } finally {
            setDeleting(false);
        }
    };

    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setStudentToDelete(null);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="row">
            <div className="col-12">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>
                        <i className="fas fa-users me-2"></i>
                        Students ({students.length})
                    </h2>
                    <Link to="/students/add" className="btn btn-success">
                        <i className="fas fa-plus me-2"></i>
                        Add New Student
                    </Link>
                </div>

                {error && (
                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        {error}
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setError(null)}
                        ></button>
                    </div>
                )}

                {students.length === 0 ? (
                    <div className="card">
                        <div className="card-body text-center py-5">
                            <i className="fas fa-user-graduate fa-3x text-muted mb-3"></i>
                            <h4 className="text-muted">No Students Found</h4>
                            <p className="text-muted mb-4">
                                There are no students in the system yet.
                            </p>
                            <Link to="/students/add" className="btn btn-primary">
                                <i className="fas fa-plus me-2"></i>
                                Add First Student
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="card">
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Age</th>
                                            <th>Grade</th>
                                            <th>Email</th>
                                            <th>Created Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student) => (
                                            <tr key={student.id}>
                                                <td>
                                                    <span className="badge bg-secondary">{student.id}</span>
                                                </td>
                                                <td>
                                                    <strong>{student.name}</strong>
                                                </td>
                                                <td>{student.age}</td>
                                                <td>
                                                    <span className="badge bg-primary">{student.grade}</span>
                                                </td>
                                                <td>{student.email || 'N/A'}</td>
                                                <td>{formatDate(student.createdDate)}</td>
                                                <td>
                                                    <div className="btn-group btn-group-sm" role="group">
                                                        <Link
                                                            to={`/students/edit/${student.id}`}
                                                            className="btn btn-outline-primary"
                                                            title="Edit Student"
                                                        >
                                                            <i className="fas fa-edit"></i>
                                                        </Link>
                                                        <button
                                                            className="btn btn-outline-danger"
                                                            onClick={() => handleDeleteClick(student)}
                                                            title="Delete Student"
                                                        >
                                                            <i className="fas fa-trash"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                <ConfirmModal
                    isOpen={deleteModalOpen}
                    title="Delete Student"
                    message={
                        studentToDelete
                            ? `Are you sure you want to delete "${studentToDelete.name}"? This action cannot be undone.`
                            : ''
                    }
                    onConfirm={handleDeleteConfirm}
                    onCancel={handleDeleteCancel}
                    confirmText="Delete"
                    confirmButtonClass="btn-danger"
                    loading={deleting}
                />
            </div>
        </div>
    );
};

export default StudentList;