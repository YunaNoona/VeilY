import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';
import { toast } from 'sonner';

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check active sessions and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for changes on auth state (logged in, signed out, etc.)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signInWithEmail = async (email: string) => {
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: window.location.origin,
            },
        });
        if (error) {
            toast.error(error.message);
            throw error;
        }
        toast.success('Verification code sent to your email!');
    };

    const signInWithPhone = async (phone: string) => {
        const { error } = await supabase.auth.signInWithOtp({
            phone,
        });
        if (error) {
            toast.error(error.message);
            throw error;
        }
        toast.success('Verification code sent to your phone!');
    };

    const verifyOtp = async (emailOrPhone: string, token: string, type: 'email' | 'sms' | 'magiclink') => {
        const { error } = await (type === 'sms'
            ? supabase.auth.verifyOtp({ phone: emailOrPhone, token, type: 'sms' })
            : supabase.auth.verifyOtp({ email: emailOrPhone, token, type: type === 'magiclink' ? 'magiclink' : 'email' })
        );
        if (error) {
            toast.error(error.message);
            throw error;
        }
        toast.success('Successfully signed in!');
    };

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            toast.error(error.message);
        } else {
            toast.success('Signed out successfully');
        }
    };

    return {
        user,
        loading,
        signInWithEmail,
        signInWithPhone,
        verifyOtp,
        signOut,
    };
};
