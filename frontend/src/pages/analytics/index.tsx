import { Box, Typography } from '@mui/material';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { themeConfig } from '../../theme';
import AnalyticsFilter, { OptionsT } from './components/AnalyticsFIlter';
import BarChart from './components/Chart';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '../project/api';
import { useEffect, useState } from 'react';
import { getAccuracyReports } from './api/getReports';
import { FieldAccuracyT } from './types';
import AccuracyTable from './components/AccuracyTable';
import { format } from 'date-fns';

const AnalyticsDashboard = () => {
  const LIMIT = 100;
  const PAGE = 1;
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() - 7);
  const [dateValue, setDateValue] = useState({
    startDate: currentDate.toISOString(),
    endDate: new Date().toISOString(),
  });
  const [projects, setProjects] = useState<OptionsT[]>([]);
  const [docTypes, setDoctypes] = useState<OptionsT[]>([]);
  const [projectId, setProjectId] = useState('');
  const [docTypeValue, setDoctypeValue] = useState('');
  const [chartLabels, setChartLabels] = useState<string[]>([]);
  const [chartData, setChartData] = useState<{ x: number; y: number }[]>([]);
  const [fieldAccuracy, setFieldAccuracy] = useState<FieldAccuracyT[]>([]);
  const [lineData, setLineData] = useState<number[]>([]);
  const [fileAccuracy, setFileAccuracy] = useState(0);
  const [docTypeAccuracy, setDocTypeAccuracy] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isEmptyResponse, setIsEmptyResponse] = useState(false);
  const [reportDate, setDailyReportDate] = useState('');

  const { data } = useQuery({
    queryKey: ['projects_analytics'],
    queryFn: async () => {
      return await getProjects(LIMIT, PAGE);
    },
  });

  useEffect(() => {
    if (data && data.length) {
      const projectArr: OptionsT[] = [];
      for (const project of data) {
        projectArr.push({
          id: project._id,
          label: project.name,
          value: project._id,
        });
      }
      setProjects(projectArr);
    }
  }, [data]);

  const handleProjectChange = (projectId: string) => {
    if (data) {
      const docTypeArr: OptionsT[] = [];
      data
        .filter((project) => project._id === projectId)
        .forEach((filteredProject) => {
          for (const config of filteredProject.projectConfiguration) {
            docTypeArr.push({
              id: config._id,
              label: config.docType,
              value: config.docType,
            });
          }
        });
      setProjectId(projectId);
      setDoctypes(docTypeArr);
    }
  };

  const handleDocTypeChange = (value: string) => {
    setDoctypeValue(value);
  };

  const handleDateChange = (date: { startDate: string; endDate: string }) => {
    setDateValue({
      startDate: date.startDate,
      endDate: date.endDate,
    });
  };

  useEffect(() => {
    if (projectId || docTypeValue.length) {
      if (dateValue.startDate && dateValue.endDate) {
        setShowResult(true);
        getAccuracyReports({
          projectId,
          docType: docTypeValue,
          startDate: dateValue.startDate,
          endDate: dateValue.endDate,
        })
          .then((res) => {
            const fileAccuracy = res.file.accuracy;
            const docAccuracy = res.doctype.accuracy;
            const filesCompleted = res.filesCompleted;
            const dateLevelFileAccuracy = res.dateLevelAccuracy.file;
            const dateLevelFieldAccuracy = res.dateLevelAccuracy.field;
            const calculatedDate = res.calculatedDate;

            const labels: string[] = [];
            const chartData: { y: number; x: number }[] = [];
            const fileCompletedArray: number[] = [];

            for (const item of dateLevelFileAccuracy) {
              const obj = {
                x: item.frequency,
                y: item.accuracy,
              };
              const val = filesCompleted.filter(
                (file: { _id: string; count: number }) =>
                  file._id === item.month
              );
              labels.push(item.month);
              chartData.push(obj);
              fileCompletedArray.push(val[0].count);
            }

            const overallFileAccuracy = Number(fileAccuracy).toFixed(2);
            const overallDoctypeAccuracy = Number(docAccuracy).toFixed(2);
            setChartLabels(labels);
            setChartData(chartData);
            setLineData(fileCompletedArray);
            setFileAccuracy(Number(overallFileAccuracy));
            setDocTypeAccuracy(Number(overallDoctypeAccuracy));
            setFieldAccuracy(dateLevelFieldAccuracy);
            setDailyReportDate(calculatedDate);
            if (!dateLevelFieldAccuracy.length) {
              setIsEmptyResponse(true);
            } else {
              setIsEmptyResponse(false);
            }
          })
          .catch((error) => {
            console.log(`Unable to fetch data for accuracy`, error);
          });
      }
    }
  }, [projectId, docTypeValue, dateValue.startDate, dateValue.endDate]);

  return (
    <div>
      <div
        style={{
          paddingRight: '20px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Breadcrumb items={[{ label: 'Analytics', path: '/analytics' }]} />
        </div>
        <Typography
          component={'h1'}
          variant="h2"
          sx={{
            mt: 3,
            mb: 3,
            color: themeConfig.PRIMARY_MAIN_COLOR,
            fontWeight: 600,
          }}
        >
          Analytics
        </Typography>
        <AnalyticsFilter
          projects={projects}
          docTypes={docTypes}
          dateValue={dateValue}
          docTypeValue={docTypeValue}
          onDocTypeChange={handleDocTypeChange}
          onDateChange={handleDateChange}
          onProjectChange={handleProjectChange}
        />
        {showResult && (
          <div>
            <Box
              sx={{
                mt: 2,
                mb: 2,
                p: 2,
                borderRadius: '2px',
                boxShadow: '.5px .5px 2px .5px #c3c3c4',
              }}
            >
              {isEmptyResponse && (
                <div
                  style={{
                    textAlign: 'center',
                    fontWeight: 500,
                    color: 'black',
                  }}
                >
                  No Records Found
                </div>
              )}
              {!isEmptyResponse && (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      fontSize: '0.85em',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{ textTransform: 'uppercase' }}
                    >
                      Accuracy Report - Updated On
                    </Typography>
                    <p
                      style={{
                        fontSize: '.95rem',
                        fontWeight: '600',
                        color: themeConfig.PRIMARY_MAIN_COLOR,
                        marginLeft: '10px',
                      }}
                    >
                      {reportDate &&
                        `[
                        ${format(reportDate, 'dd MMM, yyyy - hh.mm a')}
                      ]`}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      fontSize: '0.85em',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{ textTransform: 'uppercase' }}
                    >
                      Overall Project Accuracy :
                    </Typography>
                    <p
                      style={{
                        fontSize: '1rem',
                        fontWeight: '600',
                        color: themeConfig.PRIMARY_MAIN_COLOR,
                        marginLeft: '10px',
                      }}
                    >
                      {fileAccuracy && fileAccuracy + '%'}
                    </p>
                  </div>
                </div>
              )}
              {docTypeValue && (
                <div
                  style={{
                    display: 'flex',
                    fontSize: '.85rem',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="h6" sx={{ textTransform: 'uppercase' }}>
                    Overall Doctype Accuracy - {docTypeValue}
                  </Typography>
                  <p
                    style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: themeConfig.PRIMARY_MAIN_COLOR,
                      marginLeft: '10px',
                    }}
                  >
                    {docTypeAccuracy ? docTypeAccuracy + '%' : 0}
                  </p>
                </div>
              )}
            </Box>
            <Box
              sx={{
                mt: 2,
                mb: 2,
                p: 2,
                borderRadius: '2px',
                boxShadow: '.5px .5px 2px .5px #c3c3c4',
              }}
            >
              <Typography variant="h6" sx={{ textTransform: 'uppercase' }}>
                {docTypeValue
                  ? `Day wise Accuracy - ${docTypeValue}`
                  : 'Day wise Accuracy'}
              </Typography>
              <BarChart
                labels={chartLabels}
                barDatasets={chartData}
                lineDatasets={lineData}
              />
            </Box>
            <Box
              sx={{
                p: 2,
                borderRadius: '2px',
                boxShadow: '.5px .5px 2px .5px #c3c3c4',
              }}
            >
              <Typography
                variant="h6"
                sx={{ textTransform: 'uppercase', mb: 2 }}
              >
                Field Accuracy
              </Typography>
              <AccuracyTable fieldAccuracyData={fieldAccuracy} />
              {isEmptyResponse && (
                <div style={{ textAlign: 'center' }}>No Records found</div>
              )}
            </Box>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
