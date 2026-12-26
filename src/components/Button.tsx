import React from 'react';
import classNames from 'classnames';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    size?: 'sm' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size,
    className,
    children,
    ...props
}) => {
    return (
        <button
            className={classNames(
                'btn',
                `btn-${variant}`,
                { [`btn-${size}`]: size },
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
};