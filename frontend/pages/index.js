import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { authService } from '../services/authService';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const user = authService.getUser();
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  }, []);

  return null;
}
