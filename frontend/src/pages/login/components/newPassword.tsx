import { z } from 'zod';
import { Box } from '@mui/material';
import { AuthResponse } from '../types';
//import storage from '../../../utils/storage';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import EmailVerified from './emailVerified';
import {
  LeftPannel,
  RightPannelForResetAndNewPassword,
  updatePasswordValues,
} from './LoginPagePannel';
import { cookies } from '../../../utils/cookies';

const schema = z.object({
  newPassword: z.string().min(8, 'password must be at least 8 characters long'),
  confirmPassword: z
    .string()
    .min(8, 'password must be at least 8 characters long'),
});

type LoginProps = {
  success: () => void;
};

const NewPasswordPage = ({ success }: LoginProps) => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [userId, setUserId] = useState('');

  const handleSubmit = async (data: updatePasswordValues) => {
    try {
      if (data.newPassword !== data.confirmPassword) {
        toast.error('New and Confirm password mismatch');
        return;
      }
      const url = import.meta.env.VITE_APP_API_URL;
      axios
        .put(
          `${url}/auth/change-password`,
          { newPassword: data.confirmPassword, userId: userId },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((res) => {
          if (res) {
            navigate('/login');
            toast.success('Password updated successfully');
            const { accessToken } = res as unknown as AuthResponse;
            // storage.setToken(accessToken);
            cookies.set('token', accessToken);
            success();
          } else {
            // storage.clearToken();
            cookies.remove('token');
            toast.error('This link has expired');
            navigate('/login');
          }
        })
        .catch((err) => {
          console.log(err);
          // storage.clearToken();
          cookies.remove('token');
          toast.error('The link has expired');
          navigate('/login');
        });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (token) {
      const url = import.meta.env.VITE_APP_API_URL;
      axios
        .put(
          `${url}/auth/verify-email`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((res) => {
          if (res) {
            setIsEmailVerified(res.data.userData.isEmailVerified);
            setUserId(res.data.userData._id);
            setTimeout(() => {
              setIsEmailVerified(false);
            }, 3000);
          } else {
            //storage.clearToken();
            cookies.remove('token');
            toast.error('This link has expired');
            navigate('/login');
          }
        })
        .catch((err) => {
          console.log(err);
          //storage.clearToken();
          cookies.remove('token');
          toast.error('The link has expired');
          navigate('/login');
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (isEmailVerified) {
    return <EmailVerified />;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        minWidth: '100vw',
      }}
    >
      <LeftPannel />
      <RightPannelForResetAndNewPassword
        title="New Password"
        subtitle="Enter your new password"
        schema={schema}
        handleSubmit={handleSubmit}
      />
    </Box>
  );
};

export default NewPasswordPage;
