import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { Mail, Phone, ArrowLeft, Loader2 } from 'lucide-react';

interface AuthDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ isOpen, onOpenChange }: AuthDialogProps) {
    const { signInWithEmail, signInWithPhone, verifyOtp } = useAuth();
    const [method, setMethod] = useState<'email' | 'phone'>('email');
    const [step, setStep] = useState<'input' | 'otp'>('input');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (method === 'email') {
                await signInWithEmail(email);
            } else {
                await signInWithPhone(phone);
            }
            setStep('otp');
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerifyOtp = async () => {
        setIsSubmitting(true);
        try {
            const emailOrPhone = method === 'email' ? email : phone;
            await verifyOtp(emailOrPhone, otp, method === 'email' ? 'email' : 'sms');
            onOpenChange(false);
            resetFlow();
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetFlow = () => {
        setStep('input');
        setOtp('');
        setMethod('email');
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            onOpenChange(open);
            if (!open) resetFlow();
        }}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                        {step === 'otp' && (
                            <Button variant="ghost" size="icon" onClick={() => setStep('input')} className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        )}
                        <DialogTitle>{step === 'input' ? 'Login / Sign In' : 'Verify Code'}</DialogTitle>
                    </div>
                    <DialogDescription>
                        {step === 'input'
                            ? 'Enter your email or phone number to receive a verification code.'
                            : `Enter the 6-digit code sent to ${method === 'email' ? email : phone}.`}
                    </DialogDescription>
                </DialogHeader>

                {step === 'input' ? (
                    <Tabs value={method} onValueChange={(v) => setMethod(v as 'email' | 'phone')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="email" className="flex items-center gap-2">
                                <Mail className="h-4 w-4" /> Email
                            </TabsTrigger>
                            <TabsTrigger value="phone" className="flex items-center gap-2">
                                <Phone className="h-4 w-4" /> Phone
                            </TabsTrigger>
                        </TabsList>

                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <TabsContent value="email" className="space-y-2 mt-0">
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </TabsContent>

                            <TabsContent value="phone" className="space-y-2 mt-0">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="+1234567890"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                />
                            </TabsContent>

                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Send Code
                            </Button>
                        </form>
                    </Tabs>
                ) : (
                    <div className="flex flex-col items-center space-y-6 py-4">
                        <InputOTP
                            maxLength={6}
                            value={otp}
                            onChange={(value) => setOtp(value)}
                            onComplete={handleVerifyOtp}
                        >
                            <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                            </InputOTPGroup>
                        </InputOTP>

                        <Button
                            onClick={handleVerifyOtp}
                            className="w-full"
                            disabled={otp.length !== 6 || isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Verify & Login
                        </Button>

                        <button
                            onClick={handleSendOtp}
                            className="text-sm text-muted-foreground hover:text-primary transition-colors"
                            disabled={isSubmitting}
                        >
                            Didn't receive a code? Resend
                        </button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
