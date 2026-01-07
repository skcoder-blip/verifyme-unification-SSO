// import { useState } from 'react';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import { makeStyles } from '@mui/styles';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';

import type { RootState } from '../../store/store';
import { useSelector, useDispatch } from 'react-redux';
import { update } from '../../store/Slice/sidebarSelectionSlice';

import Tooltip from '../atom/tooltip/Tooltip';

import ProjectIcon from '../../assets/icons/sidebarElementsIcon/ProjectIcon';
import UserIcon from '../../assets/icons/sidebarElementsIcon/UserIcon';
import ReportIcon from '../../assets/icons/sidebarElementsIcon/ReportIcon';
import AnalyticsIcon from '../../assets/icons/sidebarElementsIcon/AnalyticsIcon';
import AssignmentIcon from '@mui/icons-material/Assignment';

import { drawerWidth } from '../../constants/style';
import { useEffect, useState } from 'react';
import AuditLogsIcon from '../../assets/icons/sidebarElementsIcon/AuditLogs';

const useStyles = makeStyles(() => ({
  drawer: {
    marginTop: '30px',
    width: drawerWidth,
    flexShrink: 1,
    [`& .MuiDrawer-paper`]: {
      width: drawerWidth,
      boxSizing: 'border-box',
      backgroundColor: 'white',
      marginTop: '38px',
    },
  },
}));

const modulesName = {
  PROJECTS: 'Projects',
  DOCUMENT_TYPES: 'Document Types',
  REPORTS: 'Reports',
  ANALYTICS: 'Analytics',
  AUDIT_LOGS: 'Audit Logs',
  USERS: 'Users',
};

const sidebarElements = [
  {
    id: '1',
    name: modulesName.PROJECTS,
    icon: {
      active: <ProjectIcon active={true} />,
      inactive: <ProjectIcon />,
    },
    path: '/projects',
  },
  {
    id: '2',
    name: modulesName.DOCUMENT_TYPES,
    icon: {
      active: <AssignmentIcon sx={{ color: '#6666CC' }} />,
      inactive: <AssignmentIcon />,
    },
    path: '/documenttypes',
  },
  {
    id: '3',
    name: modulesName.REPORTS,
    icon: {
      active: <ReportIcon active={true} />,
      inactive: <ReportIcon />,
    },
    path: '/reports',
  },
  {
    id: '4',
    name: modulesName.ANALYTICS,
    icon: {
      active: <AnalyticsIcon active={true} />,
      inactive: <AnalyticsIcon />,
    },
    path: '/analytics',
  },
  {
    id: '5',
    name: modulesName.AUDIT_LOGS,
    icon: {
      active: <AuditLogsIcon active={true} />,
      inactive: <AuditLogsIcon />,
    },
    path: '/auditlogs',
  },
  {
    id: '6',
    name: modulesName.USERS,
    icon: {
      active: <UserIcon active={true} />,
      inactive: <UserIcon />,
    },
    path: '/users',
  },
];

const moduleAccessManagement = {
  superadmin: [modulesName.USERS, modulesName.AUDIT_LOGS],
  org_admin: [
    modulesName.PROJECTS,
    modulesName.DOCUMENT_TYPES,
    modulesName.REPORTS,
    modulesName.ANALYTICS,
    modulesName.AUDIT_LOGS,
    modulesName.USERS,
  ],
  qc_lead: [
    modulesName.PROJECTS,
    modulesName.DOCUMENT_TYPES,
    modulesName.REPORTS,
  ],
  qc_analyst: [modulesName.PROJECTS],
};

const Sidebar = () => {
  const classes = useStyles();
  const location = useLocation();
  const { selectedTab, user } = useSelector((state: RootState) => {
    return {
      selectedTab: state.sidebarSelection.currentPage,
      user: state.userDetailsSelection.user,
    };
  });
  const [filteredTab, setFilteredTab] = useState<
    {
      id: string;
      name: string;
      icon: {
        active: JSX.Element;
        inactive: JSX.Element;
      };
      path: string;
    }[]
  >(sidebarElements);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const filterElements = sidebarElements.filter((element) =>
        moduleAccessManagement[user.role].includes(element.name)
      );
      const currentTab = filterElements.filter(
        (element) => element.path === `/${location.pathname.split('/')[1]}`
      )[0];
      if (currentTab) {
        dispatch(update(currentTab.name));
        setFilteredTab(filterElements);
      } else {
        const selectedRole = sidebarElements.filter(
          (element) => moduleAccessManagement[user.role][0] === element.name
        )[0];
        <Navigate to={selectedRole.path} />;
      }
    }
  }, [user]);

  const DrawerList = (
    <Box role="presentation" sx={{ overflow: 'hidden' }}>
      <List
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        {filteredTab.map((element) => (
          <ListItem key={element.id} disablePadding sx={{ marginTop: '24px' }}>
            <Tooltip title={element.name} placement="right">
              <ListItemButton
                onClick={() => {
                  dispatch(update(element.name));
                  navigate(element.path);
                }}
              >
                <ListItemIcon>
                  {selectedTab === element.name
                    ? element.icon.active
                    : element.icon.inactive}
                </ListItemIcon>
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer open={true} variant="permanent" className={classes.drawer}>
      {DrawerList}
    </Drawer>
  );
};

export default Sidebar;
