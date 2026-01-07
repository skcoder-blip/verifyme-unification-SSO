import React from 'react';
import VerifyMeIcon from '../../../assets/verifymeLogo/verify-me.svg';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { themeConfig } from '../../../theme';

const EmailVerified: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        textAlign: 'center',
        margin: 'auto',
      }}
    >
      <div>
        <div
          style={{
            backgroundColor: themeConfig.PRIMARY_MAIN_COLOR,
            display: 'flex',
            alignSelf: 'center',
          }}
        >
          <img
            src={VerifyMeIcon}
            alt="VerifyMe icon"
            style={{
              height: '100px',
              width: '200px',
              margin: '0 auto',
            }}
          />
        </div>
        <CheckCircleIcon
          sx={{
            color: 'green',
          }}
        />
        <h1>Email Verified!</h1>
        <h3>Redirecting to the Password Setup Page ...</h3>
      </div>
    </div>
  );
};

export default EmailVerified;
