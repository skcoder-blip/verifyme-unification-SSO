import { ReactNode, useEffect } from 'react';
// import storage from '../../utils/storage';
import { cookies } from '../../utils/cookies';
import { useLocation, useNavigate } from 'react-router-dom';
import { MeApi } from '../../pages/users/api/meApi';
import { useDispatch } from 'react-redux';
import { updateUser } from '../../store/Slice/userDetailSlice';

const isAutenticated = () => {
  return cookies.get('token') !== undefined;
  //return storage.getToken() !== null;
};

const AuthWrapper = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!isAutenticated()) {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      MeApi()
        .then((data) => {
          dispatch(updateUser(data));
        })
        .catch(() => {
          navigate('/login');
        });
    }
  });

  return children;
};

export default AuthWrapper;
