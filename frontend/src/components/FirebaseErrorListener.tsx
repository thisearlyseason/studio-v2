'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { toast } from '@/hooks/use-toast';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * Shows a user-friendly toast instead of crashing the app.
 * To fix: deploy firestore.rules to your Firebase project.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    let lastToastTime = 0;

    const handleError = (error: FirestorePermissionError) => {
      // Throttle to avoid toast spam
      const now = Date.now();
      if (now - lastToastTime < 5000) return;
      lastToastTime = now;

      toast({
        title: "Firebase Permissions",
        description: "Firestore security rules need to be deployed. Visit your Firebase Console → Firestore → Rules and publish the rules.",
        variant: "destructive",
        duration: 8000,
      });
    };

    errorEmitter.on('permission-error', handleError);
    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  return null;
}

