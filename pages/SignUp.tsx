
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Esta página foi descontinuada. O fluxo de cadastro agora ocorre dentro de /pages/Login.tsx
export const SignUp: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/login', { replace: true });
  }, [navigate]);

  return null;
};
