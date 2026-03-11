import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
}

export function Button({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    className = '',
    ...props
}: ButtonProps) {
    const baseStyle = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-300 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

    const variants: Record<string, string> = {
        primary: "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white border border-white/10 shadow-[0_0_15px_rgba(217,70,239,0.3)] hover:shadow-[0_0_25px_rgba(217,70,239,0.5)] hover:-translate-y-0.5",
        secondary: "bg-[#0E0E1B] hover:bg-[#161628] text-gray-200 border border-white/10 hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]",
        outline: "bg-transparent hover:bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:border-purple-400 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]",
        danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]",
        ghost: "bg-transparent hover:bg-white/5 text-gray-300",
    };

    const sizes: Record<string, string> = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-5 py-2.5 text-sm",
        lg: "px-7 py-3 text-base",
    };

    const classes = `${baseStyle} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`;

    return (
        <button className={classes} {...props}>
            {children}
        </button>
    );
}
