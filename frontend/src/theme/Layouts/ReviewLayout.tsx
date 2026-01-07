import { makeStyles } from '@mui/styles';

import { Header } from '../../components/molecules';
import { Outlet } from 'react-router-dom';
import AuthWrapper from './AuthWrapper';

const useStyles = makeStyles(() => ({
  main: {
    marginTop: '50px',
    marginLeft: '2px',
  },
}));

const ReviewLayout = () => {
  const classes = useStyles();

  return (
    <div>
      <AuthWrapper>
        <Header />
        <div>
          <div className={classes.main}>
            <Outlet />
          </div>
        </div>
      </AuthWrapper>
    </div>
  );
};

export default ReviewLayout;
