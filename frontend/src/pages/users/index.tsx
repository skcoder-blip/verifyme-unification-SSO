import UserDashboardMemo from './userSummary';
import { OptionsT } from './Dialog/CreateUser';
import React, { useEffect, useState } from 'react';
import { getAllOrgs } from './api/getAllOrgsApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

const UsersPageMemo = React.memo(function Users() {
  const user = useSelector((state: RootState) => state.userDetailsSelection.user);
  const [options, setOptions] = useState<OptionsT[]>([]);
  const [currentUserOrgs, setCurrentUserOrgs] = useState<string[]>([]);
  const [initialRender, setInitialRender] = useState(true);

  useEffect(() => {
    if (!user) return;

    if (user) {
      const optionArr: OptionsT[] = [];
      const orgIds: string[] = [];
      if (user.role !== 'superadmin') {
        if (user.organizationIds && user.organizationIds.length > 0) {
          for (const org of user.organizationIds) {
            optionArr.push({
              label: org.name,
              id: org._id,
              value: org._id,
            });
            orgIds.push(org._id);
          }
        }
        setCurrentUserOrgs(orgIds);
        setOptions(optionArr);
      } else {
        if (!initialRender) return;
        const fetchOrgs = async () => {
          const orgs = await getAllOrgs();
          if (orgs) {
            for (const org of orgs) {
              optionArr.push({
                label: org.name,
                id: org._id,
                value: org._id,
              });
              orgIds.push(org._id);
            }
          }
          setCurrentUserOrgs(orgIds);
          setOptions(optionArr);
          setInitialRender(false);
        };

        fetchOrgs();
      }
    }
  }, [user, options, setOptions, setCurrentUserOrgs, initialRender]);

  return user ? (
    <UserDashboardMemo
      options={options}
      currentUser={user}
      currentUserOrgs={currentUserOrgs}
    />
  ) : (
    <React.Fragment>Loading...</React.Fragment>
  );
});

export default UsersPageMemo;
