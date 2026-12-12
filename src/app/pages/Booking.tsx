
import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  MapPin,
  IndianRupee,
  Minus,
  Plus,
  CreditCard,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { motion } from 'motion/react';

export const Booking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { events, user, addBooking } = useApp();

  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingId, setBookingId] = useState('');

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const event = events.find(e => e.id === id);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to book tickets');
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (event && event.availableSeats > 0) {
      setQuantity(1);
    }
  }, [event?.id]);

  const totalPrice = useMemo(
    () => event ? event.price * quantity : 0,
    [event, quantity]
  );

  const convenienceFee = totalPrice * 0.05;
  const finalTotal = totalPrice + convenienceFee;

  useEffect(() => {
    if (!isSuccess) return;

    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 3000);

    return () => clearTimeout(timer);
  }, [isSuccess, navigate]);

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">
            Event not found
          </h2>
          <Button onClick={() => navigate('/events')}>
            Browse Events
          </Button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const handleQuantityChange = (delta: number) => {
    setQuantity(current => {
      const next = current + delta;

      if (
        next < 1 ||
        next > Math.min(event.availableSeats, 10)
      ) {
        return current;
      }

      return next;
    });
  };

  const validatePaymentDetails = () => {
    const digits = cardNumber.replace(/\s/g, '');

    if (!cardName.trim()) {
      toast.error('Please enter cardholder name');
      return false;
    }

    if (!/^\d{16}$/.test(digits)) {
      toast.error('Please enter a valid 16-digit card number');
      return false;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      toast.error('Please enter expiry in MM/YY format');
      return false;
    }

    const [month, year] = expiry.split('/').map(Number);
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    if (
      year < currentYear ||
      (year === currentYear && month < currentMonth)
    ) {
      toast.error('Card has expired');
      return false;
    }

    if (!/^\d{3}$/.test(cvv)) {
      toast.error('Please enter a valid CVV');
      return false;
    }

    return true;
  };

  const handleBooking = async () => {
    if (isProcessing || isSuccess) return;

    if (event.availableSeats < quantity || event.availableSeats <= 0) {
      toast.error('Not enough seats available');
      return;
    }

    if (!validatePaymentDetails()) return;

    setIsProcessing(true);

    try {
      // Mock payment simulation only.
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newBookingId = crypto.randomUUID();

      const booking = {
        eventId: event.id,
        quantity,
        bookingId: newBookingId
      };

      addBooking(booking as any);

      setBookingId(newBookingId);
      setIsSuccess(true);

      toast.success('Booking confirmed successfully!');
    } catch (error) {
      toast.error('Booking failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl text-center"
        >
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="h-10 w-10 text-white" />
          </div>

          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
            Booking Confirmed!
          </h2>

          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Your tickets for {event.title} have been successfully booked.
          </p>

          <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Booking ID
            </p>
            <p className="font-mono font-bold text-gray-900 dark:text-white break-all">
              {bookingId}
            </p>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Redirecting to dashboard...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">
          Complete Your Booking
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-6">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Event Details
              </h2>

              <div className="flex gap-4">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-32 h-32 object-cover rounded-xl"
                />

                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                    {event.title}
                  </h3>

                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{event.date} • {event.time}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{event.venue}, {event.city}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {t('booking.selectTickets')}
              </h2>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    General Admission
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    ₹{event.price} per ticket
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isProcessing}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>

                  <span className="text-xl font-bold w-12 text-center text-gray-900 dark:text-white">
                    {quantity}
                  </span>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    disabled={
                      quantity >= Math.min(event.availableSeats, 10) ||
                      isProcessing
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Maximum 10 tickets per booking
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Payment Details
              </h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="cardName">
                    Cardholder Name
                  </Label>
                  <Input
                    id="cardName"
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    placeholder="John Doe"
                    autoComplete="cc-name"
                    className="mt-1"
                    disabled={isProcessing}
                  />
                </div>

                <div>
                  <Label htmlFor="cardNumber">
                    Card Number
                  </Label>

                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />

                    <Input
                      id="cardNumber"
                      value={cardNumber}
                      onChange={e =>
                        setCardNumber(
                          e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 16)
                            .replace(/(\d{4})(?=\d)/g, '$1 ')
                        )
                      }
                      placeholder="1234 5678 9012 3456"
                      autoComplete="cc-number"
                      inputMode="numeric"
                      className="pl-10 mt-1"
                      maxLength={19}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">
                      Expiry Date
                    </Label>
                    <Input
                      id="expiry"
                      value={expiry}
                      onChange={e =>
                        setExpiry(e.target.value.slice(0, 5))
                      }
                      placeholder="MM/YY"
                      autoComplete="cc-exp"
                      className="mt-1"
                      disabled={isProcessing}
                    />
                  </div>

                  <div>
                    <Label htmlFor="cvv">
                      CVV
                    </Label>
                    <Input
                      id="cvv"
                      type="password"
                      value={cvv}
                      onChange={e =>
                        setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))
                      }
                      placeholder="123"
                      autoComplete="cc-csc"
                      inputMode="numeric"
                      maxLength={3}
                      className="mt-1"
                      disabled={isProcessing}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg sticky top-24"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Tickets ({quantity}x)</span>
                  <span className="flex items-center">
                    <IndianRupee className="h-4 w-4" />
                    {totalPrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Convenience Fee</span>
                  <span className="flex items-center">
                    <IndianRupee className="h-4 w-4" />
                    {convenienceFee.toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                  <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                    <span>Total</span>
                    <span className="flex items-center">
                      <IndianRupee className="h-5 w-5" />
                      {finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleBooking}
                disabled={isProcessing || event.availableSeats <= 0}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isProcessing
                  ? 'Processing...'
                  : event.availableSeats <= 0
                    ? 'Sold Out'
                    : `Pay ₹${finalTotal.toFixed(2)}`
                }
              </Button>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
                This is a mock payment. No actual transaction will occur.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
