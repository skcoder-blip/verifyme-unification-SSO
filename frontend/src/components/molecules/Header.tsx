import { useState } from 'react';
import { makeStyles } from '@mui/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import AccountCircle from '@mui/icons-material/AccountCircle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import Logout from '@mui/icons-material/Logout';

import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
// import ViewCompactIcon from '@mui/icons-material/ViewCompact';
// import storage from '../../utils/storage';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { Roles } from '../../utils/constansts';
import { themeConfig } from '../../theme';
import { cookies } from '../../utils/cookies';
import AppLauncherIcon from '../../assets/icons/AppLauncher';
import toast from 'react-hot-toast';

const useStyles = makeStyles(() => ({
  toolbar: {
    height: '48px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
}));

const Header = () => {
  const classes = useStyles();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [productAnchorEl, setProductAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const open = Boolean(anchorEl);
  const productOpen = Boolean(productAnchorEl);
  const userDetails = useSelector(
    (state: RootState) => state.userDetailsSelection.user
  );

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProductClick = (event: React.MouseEvent<HTMLElement>) => {
    setProductAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setProductAnchorEl(null);
  };

  return (
    <AppBar
      position="fixed"
      variant="elevation"
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
    >
      <Toolbar variant="dense" className={classes.toolbar}>
        <Typography variant="h4" component="div">
          VerifyMe
        </Typography>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <IconButton
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onClick={handleProductClick}
          >
            <AppLauncherIcon />
            {/* <ViewCompactIcon fontSize="medium" sx={{ color: '#ffff' }} /> */}
          </IconButton>
          <IconButton
            sx={{
              '&.MuiButtonBase-root': {
                padding: '0px',
              },
            }}
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleClick}
            color="inherit"
          >
            <AccountCircle />
          </IconButton>
        </div>
      </Toolbar>
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              overflow: 'visible',
              backgroundColor: 'white',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
              },
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: 'background.paper',
                transform: 'translateY(-50%) rotate(45deg)',
                zIndex: 0,
              },
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        sx={{ minWidth: '50%' }}
      >
        <MenuItem style={{ width: '15%' }}>
          <ListItemAvatar>
            <Avatar
              sx={{
                backgroundColor: themeConfig.PRIMARY_MAIN_COLOR,
                fontWeight: 'bold',
              }}
            >
              {userDetails?.display_name[0].toUpperCase()}
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primaryTypographyProps={{
              style: {
                wordWrap: 'break-word',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
            }}
            primary={userDetails?.display_name.toUpperCase()}
            secondary={
              <>
                <Typography
                  sx={{ display: 'inline' }}
                  component="span"
                  variant="body2"
                  color="text.primary"
                >
                  {userDetails?.role ? Roles[userDetails.role] : ''}
                </Typography>
              </>
            }
          />
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            // storage.clearToken();
            cookies.remove('token');
            navigate('/login');
          }}
        >
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
      <Menu
        anchorEl={productAnchorEl}
        id="product-menu"
        open={productOpen}
        onClose={handleClose}
        onClick={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              overflow: 'visible',
              backgroundColor: 'white',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
              },
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: 'background.paper',
                transform: 'translateY(-50%) rotate(45deg)',
                zIndex: 0,
              },
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        sx={{ minWidth: '50%' }}
      >
        {import.meta.env.VITE_RAPBOT ? (
          <MenuItem>
            <a
              href={import.meta.env.VITE_RAPBOT}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              RAPBOT
            </a>
          </MenuItem>
        ) : (
          <MenuItem onClick={() => toast.error('Instance not installed')}>
            RAPBOT
          </MenuItem>
        )}
        {import.meta.env.VITE_RAPFLOW ? (
          <MenuItem>
            <a
              href={import.meta.env.VITE_RAPFLOW}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              RAPFLOW
            </a>
          </MenuItem>
        ) : (
          <MenuItem onClick={() => toast.error('Instance not installed')}>
            RAPFLOW
          </MenuItem>
        )}
        {import.meta.env.VITE_VERIFYME ? (
          <MenuItem>
            <a
              href={import.meta.env.VITE_VERIFYME}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              VERIFYME
            </a>
          </MenuItem>
        ) : (
          <MenuItem onClick={() => toast.error('Instance not installed')}>
            VERIFYME
          </MenuItem>
        )}
      </Menu>
    </AppBar>
  );
};

export default Header;
