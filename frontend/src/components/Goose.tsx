import { useState } from 'react';
import styles from './Goose.module.css';

interface GooseProps {
    onClick?: () => void;
    disabled?: boolean;
}

export function Goose({ onClick, disabled }: GooseProps) {
    const [scale, setScale] = useState(1);

    const handleClick = () => {
        if (disabled || !onClick) return;
        setScale(0.9);
        setTimeout(() => setScale(1), 100);
        onClick();
    };

    return (
        <div
            onClick={handleClick}
            className={`${styles.goose} ${disabled ? styles.disabled : ''}`}
            style={{transform: `scale(${scale})`}}
        >
            🦆
        </div>
    );
}
