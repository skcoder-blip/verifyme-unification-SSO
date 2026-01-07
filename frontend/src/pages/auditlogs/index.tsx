import AuditLogDashboard from './AuditlogSummary';
import { OptionT } from './types';
import React, { useEffect, useState } from 'react';
import { getAllOrgs } from '../users/api/getAllOrgsApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { UsersT } from '../users/types';
import { getUserApi } from '../users/api/getUserApi';

const AuditLogs = () => {
  const [options, setOptions] = useState<OptionT[]>([]);
  const [userFilter, setUserFilter] = useState<OptionT[]>([]);
  const entityTypeFilter = [
    {
      id: '1',
      label: 'Auth',
      value: 'Auth',
    },
    {
      id: '2',
      label: 'Document Type',
      value: 'Document Type',
    },
    {
      id: '3',
      label: 'Project',
      value: 'Project',
    },
    {
      id: '4',
      label: 'Project Document Type',
      value: 'Project Document Type',
    },
    {
      id: '5',
      label: 'Qc Screen',
      value: 'Qc Screen',
    },
    {
      id: '6',
      label: 'User',
      value: 'User',
    },
  ];
  const [currentUserOrgs, setCurrentUserOrgs] = useState<string[]>([]);

  const user = useSelector(
    (state: RootState) => state.userDetailsSelection.user
  );

  useEffect(() => {
    if (user) {
      const optionArr: OptionT[] = [];
      const orgIds: string[] = [];
      if (user.role !== 'superadmin') {
        for (const org of user.organizationIds) {
          optionArr.push({
            label: org.name,
            id: org._id,
            value: org._id,
          });
          orgIds.push(org._id);
        }
        const userOrgs = orgIds.join(',');
        getUserApi({ pageNumber: 0, orgIds: userOrgs, limit: 100 })
          .then((res) => {
            if (res) {
              const userOptions: OptionT[] = res.map((user: UsersT) => {
                return {
                  label: user.display_name,
                  id: user._id,
                  value: user._id,
                };
              });
              setUserFilter(userOptions);
            }
          })
          .catch((error) => {
            console.log('Error', error);
          });
        setCurrentUserOrgs(orgIds);
        setOptions(optionArr);
      } else {
        getAllOrgs().then((res) => {
          const orgs = res;
          for (const org of orgs) {
            optionArr.push({
              label: org.name,
              id: org._id,
              value: org._id,
            });
            orgIds.push(org._id);
          }
          const userOrgs = orgIds.join(',');
          getUserApi({ pageNumber: 0, orgIds: userOrgs, limit: 100 })
            .then((res) => {
              if (res) {
                const userOptions: OptionT[] = res.map((user: UsersT) => {
                  return {
                    label: user.display_name,
                    id: user._id,
                    value: user._id,
                  };
                });
                setUserFilter(userOptions);
              }
            })
            .catch((error) => {
              console.log('Error', error);
            });
          setCurrentUserOrgs(orgIds);
          setOptions(optionArr);
        });
      }
    }
  }, [user]);

  return user ? (
    <AuditLogDashboard
      options={options}
      userOptions={userFilter}
      entityOptions={entityTypeFilter}
      currentUserOrgs={currentUserOrgs}
    />
  ) : (
    <React.Fragment>Loading...</React.Fragment>
  );
};

export default AuditLogs;
