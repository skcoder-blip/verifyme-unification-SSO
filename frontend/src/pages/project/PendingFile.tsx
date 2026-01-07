
import React, { useState } from 'react';
import { getAllPendingFiles } from './api/getAllPendingFile';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Chip,
  Paper
} from '@mui/material';
import { Button } from '../../components/atom/button';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import Input from '../../components/atom/input/Input';
import Header from '../../components/molecules/Header';
import Sidebar from '../../components/molecules/Sidebar';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';

export default function PendingFile(): React.ReactElement {
  const { projectId } = useParams<{ projectId: string }>();
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Function to fetch pending files for InfiniteScrollTable
  const fetchPendingFiles = async (): Promise<any[] | null> => {
    if (!projectId) return null;
    
    try {
      const data = await getAllPendingFiles(projectId);
      // Filter data based on search term
      const filteredData = data.filter((file: any) =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return filteredData;
    } catch (err) {
      console.log("err", err);
      throw err;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // Breadcrumb items
  const breadcrumbItems = [
    {label: 'Projects', path: '/projects'},
    { label: 'Pending Files', path: '/pending-files' }
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header />
      <Sidebar />
      <Box sx={{ marginTop: '60px', paddingRight: '20px', marginLeft: '8px', flexGrow: 1 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Breadcrumb items={breadcrumbItems} />
      </Box>
      <Box>
        <Typography
          component={'h1'}
          variant="h2"
          sx={{
            mt: 3,
            mb: 3,
            color: '#6666CC',
            fontWeight: 600,
          }}
        >
          Pending Files
        </Typography>
      </Box>
      <Box
        key="filters"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Input
            inputVariant="regular"
            size="small"
            sx={{ width: '25.5vw' }}
            placeholder="Search files by name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button
            variant="secondary"
            sx={{ fontWeight: 500 }}
          >
            Search
          </Button>
        </div>
      </Box>
      <Box sx={{ marginTop: '1rem' }}>
        <InfiniteScrollTable<any>
          queryKey={'pending-files'}
          queryFn={fetchPendingFiles}
          refetchParams={[searchTerm]}
          sx={{
            height: 'fit-content',
            maxHeight: '64.6vh',
            marginTop: '1rem',
          }}
          component={Paper}
        >
          <TableValues columname="S.no" rendercell={(_, index) => index} />
          <TableValues<any>
            columname="Name"
            rendercell={(row) => {
              if (row) {
                return (
                  <Typography variant="body2" sx={{ fontWeight: 500, color: '#333333' }}>
                    {row.name}
                  </Typography>
                );
              }
            }}
          />
          <TableValues<any>
            columname="Priority"
            rendercell={(row) => {
              if (row) {
                return row.priority ? (
                  <Chip 
                    label="High Priority" 
                    sx={{ 
                      backgroundColor: '#6666CC', 
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: 500,
                      borderRadius: '12px'
                    }} 
                  />
                ) : (
                  <Chip 
                    label="Normal" 
                    variant="outlined"
                    sx={{ 
                      fontSize: '12px',
                      fontWeight: 500,
                      borderRadius: '12px',
                      borderColor: '#e0e0e0',
                      color: '#666666'
                    }}
                  />
                );
              }
            }}
          />
          <TableValues<any>
            columname="Created On"
            rendercell={(row) => {
              if (row) {
                return (
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(row.createdAt)}
                  </Typography>
                );
              }
            }}
          />
        </InfiniteScrollTable>
      </Box>
      </Box>
    </Box>
  );
}