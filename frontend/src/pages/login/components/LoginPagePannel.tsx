import Box from '@mui/material/Box';
import Typography, { TypographyProps } from '@mui/material/Typography';
import { themeConfig } from '../../../theme';
import { AppConfig } from '../../../utils/appConfig';
import { Button } from '../../../components/atom/button';
import { Form } from '../../../components/molecules/Form';
import TextField from '@mui/material/TextField';
import { ZodType, ZodTypeDef } from 'zod';
import InputLabel from '@mui/material/InputLabel';
import { IconButton, InputAdornment } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useState } from 'react';

export type updatePasswordValues = {
  newPassword: string;
  confirmPassword: string;
};

type Props = {
  title: string;
  subtitle: string;
  schema: ZodType<unknown, ZodTypeDef, unknown> | undefined;
  handleSubmit: (value: updatePasswordValues) => Promise<void>;
};

function Copyright(props: TypographyProps) {
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      component="footer"
      align="center"
      {...props}
    >
      {`Copyright ©${new Date().getFullYear()} ${AppConfig.organization}.`}
    </Typography>
  );
}

export const LeftPannel = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '80vw',
        height: '100vh',
        mt: 0,
        mx: 0,
        background: `${themeConfig.PRIMARY_MAIN_COLOR}`,
      }}
    >
      <img src={AppConfig.logo} alt="verifyme-logo" style={{ width: '20%' }} />
      <Typography
        component="h2"
        variant="h4"
        sx={{ fontSize: '2em', mt: 4, color: '#fff' }}
      >
        {AppConfig.title}
      </Typography>
      <Copyright sx={{ position: 'fixed', bottom: 20, color: '#fff' }} />
    </Box>
  );
};

export const RightPannelForResetAndNewPassword = ({
  title,
  subtitle,
  schema,
  handleSubmit,
}: Props) => {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  return (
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
        {title}
      </Typography>
      <Typography component={'h1'} variant="subtitle2">
        {subtitle}
      </Typography>
      <Form schema={schema} onSubmit={handleSubmit}>
        {({ register, formState }) => (
          <>
            <div style={{ width: '40vw' }}>
              <InputLabel
                htmlFor="new-password"
                required
                sx={{
                  fontWeight: 600,
                  fontSize: '0.775rem',
                  color: '#333',
                  mb: '-11px',
                  position: 'static',
                  transform: 'none',
                }}
              >
                New Password
              </InputLabel>
              <TextField
                margin="normal"
                required
                fullWidth
                type={showNewPassword ? 'text' : 'password'}
                id="new-password"
                autoFocus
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
                  password must be at least 8 characters long
                </p>
              ) : (
                ''
              )}
            </div>
            <div>
              <InputLabel
                htmlFor="confirm-password"
                required
                sx={{
                  fontWeight: 600,
                  fontSize: '0.775rem',
                  color: '#333',
                  mb: '-11px',
                  position: 'static',
                  transform: 'none',
                }}
              >
                Confirm Password
              </InputLabel>
              <TextField
                margin="normal"
                required
                fullWidth
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirm-password"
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
                  password must be at least 8 characters long
                </p>
              ) : (
                ''
              )}
            </div>
            <Button
              sx={{ mt: 1 }}
              variant="primary"
              type="submit"
              fullWidth
              size="small"
            >
              Submit
            </Button>
          </>
        )}
      </Form>
    </Box>
  );
};