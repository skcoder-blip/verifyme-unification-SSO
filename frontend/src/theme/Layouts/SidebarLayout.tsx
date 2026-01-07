import { makeStyles } from '@mui/styles';
import { Outlet } from 'react-router-dom';

import { Header, Sidebar } from '../../components/molecules';
import AuthWrapper from './AuthWrapper';

const useStyles = makeStyles(() => ({
  main: {
    marginTop: '82px',
    marginLeft: '72px',
  },
}));

const SidebarLayout = () => {
  const classes = useStyles();
  return (
    <div>
      <AuthWrapper>
        <Header />
        <div>
          <div>
            <Sidebar />
          </div>
          <div className={classes.main}>
            <Outlet />
          </div>
        </div>
      </AuthWrapper>
    </div>
  );
};

export default SidebarLayout;
