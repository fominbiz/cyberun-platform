// Modal.tsx
import React, { ReactNode } from 'react';
import classes from './Modal.module.scss';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className={classes['modal-overlay']} onClick={onClose}>
      <div className={classes['modal-content']} onClick={e => e.stopPropagation()}>
        <button className={classes['modal-close']} onClick={onClose}>&times;</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
