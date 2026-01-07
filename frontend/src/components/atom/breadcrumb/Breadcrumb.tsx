import { Breadcrumbs, Link, Typography } from '@mui/material';
import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import HomeIcon from '../../../assets/icons/Home';
import LeftArrowIcon from '../../../assets/icons/LeftArrow';

interface BreadcrumbItem {
  label: string;
  path: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  homeLabel?: string;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <Breadcrumbs aria-label="breadcrumb" separator={<LeftArrowIcon />}>
      <HomeIcon
        style={{
          marginLeft: '-0.25rem',
          marginRight: '0.25rem',
          display: 'flex',
          alignItems: 'center',
        }}
        fontSize="inherit"
      />
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return isLast ? (
          <Typography key={item.path} color="primary.main" variant="h5">
            {item.label}
          </Typography>
        ) : (
          <Link
            underline="none"
            key={item.path}
            component={RouterLink}
            to={item.path}
            color="inherit"
            sx={{ '&:hover': { color: 'primary.main' } }}
          >
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
};

export default Breadcrumb;
