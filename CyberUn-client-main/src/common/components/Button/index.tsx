import React from 'react';
import classes from './style.module.scss';

interface Props {
  styles?: React.CSSProperties;
  className?: string;
  children: JSX.Element | JSX.Element[] | string | string[];
  onClick?: () => void;
  disabled?: boolean;  // Добавляем свойство disabled
}

export const Button: React.FC<Props> = ({ styles, className, children, onClick, disabled }: Props) => {
  return (
    <button
      className={`${classes['button']} ${className}`}
      style={styles}
      onClick={onClick}
      disabled={disabled}  // Передаем disabled в элемент button
    >
      {children}
    </button>
  );
};
