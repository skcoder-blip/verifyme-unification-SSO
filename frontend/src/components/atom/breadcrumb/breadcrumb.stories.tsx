import { Meta, StoryObj } from '@storybook/react';
import { BrowserRouter } from 'react-router-dom';
import Breadcrumb from './Breadcrumb';

const meta: Meta<typeof Breadcrumb> = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  decorators: [(Story) => <BrowserRouter>{Story()}</BrowserRouter>],
  argTypes: {
    items: { control: 'object' },
    homeLabel: { control: 'text' },
  },
};

export default meta;

type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Projects', path: '/projects' },
      { label: 'Quality Check', path: '/projects/quality-check' },
    ],
  },
};

export const SingleItem: Story = {
  args: {
    items: [{ label: 'Projects', path: '/projects' }],
  },
};

export const MultipleItems: Story = {
  args: {
    items: [
      { label: 'Projects', path: '/projects' },
      { label: 'Quality Check', path: '/projects/quality-check' },
      { label: 'Report', path: '/projects/quality-check/report' },
      { label: 'Details', path: '/projects/quality-check/report/details' },
    ],
  },
};

export const CustomHomeLabel: Story = {
  args: {
    homeLabel: 'Dashboard',
    items: [
      { label: 'Projects', path: '/projects' },
      { label: 'Quality Check', path: '/projects/quality-check' },
    ],
  },
};

export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <Breadcrumb
        {...args}
        items={[
          { label: 'Projects', path: '/projects' },
          { label: 'Quality Check', path: '/projects/quality-check' },
        ]}
      />
      <Breadcrumb
        {...args}
        items={[{ label: 'Projects', path: '/projects' }]}
      />
      <Breadcrumb
        {...args}
        items={[
          { label: 'Projects', path: '/projects' },
          { label: 'Quality Check', path: '/projects/quality-check' },
          { label: 'Report', path: '/projects/quality-check/report' },
          { label: 'Details', path: '/projects/quality-check/report/details' },
        ]}
      />
      <Breadcrumb
        {...args}
        homeLabel="Dashboard"
        items={[
          { label: 'Projects', path: '/projects' },
          { label: 'Quality Check', path: '/projects/quality-check' },
        ]}
      />
    </div>
  ),
};
