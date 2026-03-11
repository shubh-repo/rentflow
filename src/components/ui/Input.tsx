import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, fullWidth = true, className = '', ...props }, ref) => {
        return (
            <div className={`${fullWidth ? 'w-full' : ''} mb-4`}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {label}
                </label>
                <input
                    ref={ref}
                    className={`
            block w-full rounded-2xl border border-gray-200/50 shadow-sm text-gray-900 bg-white/50 backdrop-blur-sm
            focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 focus:bg-white sm:text-sm px-4 py-3 transition-all duration-300
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'hover:border-gray-300'}
            ${className}
          `}
                    {...props}
                />
                {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
