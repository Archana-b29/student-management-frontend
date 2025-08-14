// src/components/LoadingSpinner.tsx
import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
    size?: 'sm' | 'md' | 'lg';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    message = 'Loading...',
    size = 'md'
}) => {
    const spinnerSizeClass = {
        sm: 'spinner-border-sm',
        md: '',
        lg: 'spinner-border-lg'
    };

    return (
        <div className="d-flex flex-column align-items-center justify-content-center py-5">
            <div
                className={`spinner-border text-primary ${spinnerSizeClass[size]}`}
                role="status"
            >
                <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">{message}</p>
        </div>
    );
};

export default LoadingSpinner;