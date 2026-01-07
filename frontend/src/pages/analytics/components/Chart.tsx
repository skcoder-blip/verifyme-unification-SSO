/* eslint-disable @typescript-eslint/no-explicit-any */
import { Bar } from 'react-chartjs-2';
import {
  Chart,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ChartType,
} from 'chart.js/auto';

import { themeConfig } from '../../../theme';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  Tooltip,
  Legend,
  PointElement
);

type BarChartProps = {
  labels: string[];
  barDatasets: { x: number; y: number }[];
  lineDatasets: number[];
};

const BarChart = ({ labels, barDatasets, lineDatasets }: BarChartProps) => {
  const data: any = {
    labels: labels,
    datasets: [
      {
        type: 'bar' as ChartType,
        label: 'Average Accuracy',
        data: barDatasets,
        backgroundColor: [themeConfig.PRIMARY_MAIN_COLOR],
        barThickness: 30,
        yAxisID: 'y',
        pointStyle: 'circle',
      },
      {
        type: 'line' as ChartType,
        label: 'Files Count',
        data: lineDatasets,
        fill: false,
        borderColor: themeConfig.SECONDARY_MAIN_COLOR,
        borderWidth: 1,
        backgroundColor: themeConfig.SECONDARY_MAIN_COLOR,
        tension: 0.1,
        yAxisID: 'y1',
        pointStyle: 'line',
      },
    ],
  };

  const options: any = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: themeConfig.WHITE_COLOR,
        padding: 15,
        titleColor: themeConfig.BLACK_COLOR,
        bodyColor: themeConfig.PRIMARY_MAIN_COLOR,
        yAlign: 'bottom' as const,
        borderColor: themeConfig.BLACK_COLOR,
        borderWidth: 0.2,
        textAlign: 'center',
        displayColors: false,
        callbacks: {
          title: () => null,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          label: (label: any) => {
            const index = label.dataIndex;
            const sampleSize = label.dataset.data[index].x;
            return [
              `Average Accuracy: ${label.formattedValue} %`,
              `Files Count: ${lineDatasets[index]}`,
              `Fields Count: ${sampleSize}`,
            ];
          },
          labelTextColor: () => {
            return 'black';
          },
        },
      },
    },
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        type: 'linear',
        beginAtZero: true,
        border: {
          display: false,
        },
        position: 'left',
        ticks: {
          color: themeConfig.PRIMARY_MAIN_COLOR,
        },
      },
      y1: {
        grid: {
          display: false,
        },
        type: 'linear',
        beginAtZero: true,
        border: {
          display: false,
        },
        position: 'right',
      },
    },
  };

  const calculateBarWidth = () => {
    if (labels.length > 9) {
      return 700 + labels.length * 30;
    }
    return '100%';
  };

  return (
    <div
      style={{
        margin: '20px auto',
        maxWidth: '668px',
      }}
    >
      <div
        style={{
          overflowX: 'scroll',
        }}
      >
        <div
          style={{
            width: calculateBarWidth(),
            height: '365px',
          }}
        >
          <Bar data={data} options={options} />
        </div>
      </div>
    </div>
  );
};

export default BarChart;
