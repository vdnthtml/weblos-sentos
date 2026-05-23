'use client';

import React from 'react';
import { ToastContainer } from './Toast';
import { useUIStore } from '@/stores/uiStore';

export function ToastProvider() {
  const { toasts, removeToast } = useUIStore();

  return <ToastContainer toasts={toasts} onClose={removeToast} />;
}