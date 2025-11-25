import React, { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';

interface SuccessProps {
  onReturnHome: () => void;
}

const Success: React.FC<SuccessProps> = ({ onReturnHome }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onReturnHome();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onReturnHome]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
      <div className="bg-white p-12 rounded-3xl shadow-xl text-center max-w-md w-full animate-fade-in-up">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Vote Recorded!</h1>
        <p className="text-gray-600 mb-8">Thank you for exercising your right to vote.</p>

        <div className="bg-gray-100 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-500">Redirecting to home screen in</p>
          <p className="text-2xl font-bold text-gray-800">{countdown} seconds</p>
        </div>

        <button 
          onClick={onReturnHome}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
        >
          Return immediately
        </button>
      </div>
    </div>
  );
};

export default Success;