import { z } from 'zod';
import Typography from '@mui/material/Typography';
import { Box } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Form } from '../../components/molecules/Form';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useState } from 'react';
import { loginWithEmailAndPassword } from './api/LoginApi';
import { userAuth } from './types';
import { useMutation } from '@tanstack/react-query';
// import storage from '../../utils/storage';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LeftPannel } from './components/LoginPagePannel';
import { useDispatch } from 'react-redux';
import { updateUser } from '../../store/Slice/userDetailSlice';
import { AxiosError } from 'axios';
import { cookies } from '../../utils/cookies';

const schema = z.object({
  email: z.string().min(1, 'Required').email(),
  password: z.string().min(8, 'password must be at least 8 characters long'),
});

export type LoginValues = {
  email: string;
  password: string;
};

type LoginProps = {
  successLogin: (data: userAuth | null) => void;
};

const LoginPage = ({ successLogin }: LoginProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();

  const userLoginMutation = useMutation({
    mutationFn: async (data: LoginValues) => {
      const res = await loginWithEmailAndPassword(data);
      const { accessToken, user } = res.data;
      // storage.setToken(accessToken);
      cookies.set('token', accessToken);
      successLogin(user);
      dispatch(updateUser(user));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message || 'Invalid email or password');
    },
  });

  const handleSubmit = async (data: LoginValues) => {
    try {
      await userLoginMutation.mutateAsync(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = () => setShowPassword(!showPassword);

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
            fontWeight: 600,
          }}
        >
          Login
        </Typography>
        <Typography component={'h1'} variant="subtitle2" sx={{ mt: 2, mb: -2 }}>
          Enter your email and password
        </Typography>
        <Form<LoginValues> schema={schema} onSubmit={handleSubmit}>
          {({ register, formState }) => (
            <>
              <div style={{ width: '40vw' }}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  autoFocus
                  size="small"
                  error={formState.errors.email ? true : false}
                  {...register('email')}
                />
                {formState.errors.email ? (
                  <p style={{ color: 'red', margin: 0 }}>Email is required</p>
                ) : (
                  ''
                )}
              </div>
              <div>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  label="Password"
                  autoFocus
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          onMouseDown={handleMouseDownPassword}
                        >
                          {showPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={formState.errors.password ? true : false}
                  {...register('password')}
                />
                {formState.errors.password ? (
                  <p style={{ color: 'red', margin: 0 }}>
                    Password is required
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
                Login
              </Button>
            </>
          )}
        </Form>
        <Link to={'/forgetpassword'} style={{ color: 'black' }}>
          Forget Password?
        </Link>
      </Box>
    </Box>
  );
};

export default LoginPage;
