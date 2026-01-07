import { z } from 'zod';
import { Box } from '@mui/material';
import { AuthResponse } from '../types';
import { useMutation } from '@tanstack/react-query';
// import storage from '../../../utils/storage';
import toast from 'react-hot-toast';
import { newPasswordApi } from '../api/newPassword';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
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

const ResetPasswordPage = ({ success }: LoginProps) => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');

  const updatePasswordMutation = useMutation({
    mutationFn: async (data: { newPassword: string; userId: string }) => {
      return await newPasswordApi(data);
    },
    onSuccess: (res) => {
      toast.success('Password updated successfully');
      const { accessToken } = res as unknown as AuthResponse;
      cookies.set('token', accessToken);
      // storage.setToken(accessToken);
      success();
    },
    onError: () => {
      toast.error('Failed to update password');
    },
  });

  const handleSubmit = async (data: updatePasswordValues) => {
    try {
      if (data.newPassword !== data.confirmPassword) {
        toast.error('New and Confirm password mismatch');
        return;
      }
      await updatePasswordMutation.mutateAsync({
        newPassword: data.newPassword,
        userId,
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
            cookies.set('token', token);
            // storage.setToken(token);
            setUserId(res.data.userData._id);
          } else {
            toast.error('The link has expired');
            navigate('/login');
          }
        })
        .catch((err) => {
          console.log(err);
          toast.error('The link has expired');
          navigate('/login');
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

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
        title="Reset Password"
        subtitle="Enter your new password"
        schema={schema}
        handleSubmit={handleSubmit}
      />
    </Box>
  );
};

export default ResetPasswordPage;
