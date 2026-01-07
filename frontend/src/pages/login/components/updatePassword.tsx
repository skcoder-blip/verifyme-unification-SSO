import { z } from 'zod';
import Typography from '@mui/material/Typography';
import { Box, IconButton, InputAdornment } from '@mui/material';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Form } from '../../../components/molecules/Form';
import { AuthResponse } from '.././types';
import { useMutation } from '@tanstack/react-query';
// import storage from '../../../utils/storage';
import { updatePassword } from '../api/updatePasswordApi';
import toast from 'react-hot-toast';
import { LeftPannel } from './LoginPagePannel';
import { cookies } from '../../../utils/cookies';
import { VisibilityOff, Visibility } from '@mui/icons-material';
import { useState } from 'react';

const schema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'password must be at least 8 characters long'),
  confirmPassword: z
    .string()
    .min(8, 'password must be at least 8 characters long'),
});

export type updatePasswordValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type LoginProps = {
  success: () => void;
};

const UpdatePasswordPage = ({ success }: LoginProps) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updatePasswordMutation = useMutation({
    mutationFn: async (data: {
      currentPassword: string;
      newPassword: string;
    }) => {
      return await updatePassword(data);
    },
    onSuccess: (res) => {
      toast.success('Password updated successfully');
      const { accessToken } = res as unknown as AuthResponse;
      // storage.setToken(accessToken);
      cookies.set('token', accessToken);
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
      await updatePasswordMutation.mutateAsync(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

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
      <Box
        sx={{
          mt: 8,
          mb: 16,
          mx: 4,
          width: '50vw',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          alignItems: 'flex-start',
        }}
      >
        <Typography
          component="h1"
          variant="h1"
          sx={{
            mb: 2,
            fontWeight: 600,
          }}
        >
          Update Password
        </Typography>
        <Typography component={'h1'} variant="subtitle2">
          Enter your current password and new password
        </Typography>
        <Form<updatePasswordValues> schema={schema} onSubmit={handleSubmit}>
          {({ register, formState }) => (
            <>
              <div style={{ width: '40vw' }}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  type={showCurrentPassword ? 'text' : 'password'}
                  id="current-password"
                  label="Current Password"
                  autoFocus
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                        >
                          {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={formState.errors.currentPassword ? true : false}
                  {...register('currentPassword')}
                />
                {formState.errors.currentPassword ? (
                  <p style={{ color: 'red', margin: 0 }}>
                    This field is required
                  </p>
                ) : (
                  ''
                )}
              </div>
              <div>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  type={showNewPassword ? 'text' : 'password'}
                  id="new-password"
                  label="New Password"
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                        >
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={formState.errors.newPassword ? true : false}
                  {...register('newPassword')}
                />
                {formState.errors.newPassword ? (
                  <p style={{ color: 'red', margin: 0 }}>
                    This field is required
                  </p>
                ) : (
                  ''
                )}
              </div>
              <div>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirm-password"
                  label="Confirm Password"
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={formState.errors.confirmPassword ? true : false}
                  {...register('confirmPassword')}
                />
                {formState.errors.confirmPassword ? (
                  <p style={{ color: 'red', margin: 0 }}>
                    This field is required
                  </p>
                ) : (
                  ''
                )}
              </div>
              <Button
                sx={{ mt: 1 }}
                variant="contained"
                type="submit"
                fullWidth
                size="small"
              >
                Update
              </Button>
            </>
          )}
        </Form>
      </Box>
    </Box>
  );
};

export default UpdatePasswordPage;