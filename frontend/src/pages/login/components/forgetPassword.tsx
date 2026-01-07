import { z } from 'zod';
import Typography from '@mui/material/Typography';
import { Box } from '@mui/material';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Form } from '../../../components/molecules/Form';
import { useMutation } from '@tanstack/react-query';
import { forgetPassword } from '../api/forgetPassword';
import toast from 'react-hot-toast';
import { LeftPannel } from './LoginPagePannel';
import { InputLabel } from '@mui/material';

const schema = z
  .object({
    email: z.string().min(1, 'Required').email(),
  })
  .strict();

export type forgetPasswordValue = {
  email: string;
};

const ForgotPasswordPage = () => {
  const forgetPasswordMutation = useMutation({
    mutationFn: async (data: forgetPasswordValue) => {
      await forgetPassword(data);
    },
    onSuccess: () => {
      toast.success('Request for reset password has sent to registered email');
    },
    onError: () => {
      toast.error('User doesnt exist');
    },
  });

  const handleSubmit = async (data: forgetPasswordValue) => {
    try {
      await forgetPasswordMutation.mutateAsync(data);
    } catch (error) {
      console.log(error);
    }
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
          Forgot Password
        </Typography>
        <Typography component={'h1'} variant="subtitle2">
          Enter your registered email
        </Typography>
        <Form<forgetPasswordValue> schema={schema} onSubmit={handleSubmit}>
          {({ register, formState }) => (
            <>
                           <InputLabel
                           htmlFor="email"
                           required
                           sx={{
                             fontWeight: 600,
                             fontSize: '0.775rem',
                             color: '#333',
                             mb: "-11px",
                             position:"static",
                             transform: 'none',
                           }}
                           >
                           Email Address
                           </InputLabel>
              <div style={{ width: '40vw' }}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  type={'email'}
                  id="email"
                  // label="Email"
                  autoFocus
                  size="small"
                  error={formState.errors.email ? true : false}
                  {...register('email')}
                />
                {formState.errors.email ? (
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
                Get Email
              </Button>
            </>
          )}
        </Form>
        <Typography component={'h1'} variant="subtitle2">
          A link to reset the password will be sent to your registered email
        </Typography>
      </Box>
    </Box>
  );
};

export default ForgotPasswordPage;
