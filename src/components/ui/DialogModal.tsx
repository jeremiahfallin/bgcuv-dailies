'use client';

import * as React from 'react';
import { Dialog } from '@base-ui/react/dialog';
import styles from './DialogModal.module.css';

interface DialogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
}

export function DialogModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  actionText = 'Ok',
  onAction,
}: DialogModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <div className={styles.positioner}>
          <Dialog.Popup className={styles.popup}>
            <div className={styles.header}>
              <Dialog.Title className={styles.title}>{title}</Dialog.Title>
              <Dialog.Description className={styles.description}>
                {description}
              </Dialog.Description>
            </div>
            
            {children && <div className={styles.content}>{children}</div>}

            <div className={styles.actions}>
              <Dialog.Close className={styles.closeButton} onClick={onAction}>
                {actionText}
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
